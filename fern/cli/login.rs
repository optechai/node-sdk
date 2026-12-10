//! `lorikeet login` and `lorikeet logout`.
//!
//! Login: the CLI starts a sign-in request, a signed-in user approves it in
//! the Lorikeet app, and the server mints an API key pair for this machine.
//! The server seals the key pair to a one-time X25519 key that only this
//! process holds (HKDF-SHA256, AES-256-GCM, the request id as AAD). The CLI
//! stores the key pair in the OS keyring. With no OS keyring it refuses:
//! use LORIKEET_CLIENT_ID and LORIKEET_CLIENT_SECRET instead.
//!
//! Default mode: the browser returns to a listener on 127.0.0.1 with a
//! one-time code. `--no-browser`: the user types a short code on the
//! approval page instead.
use std::io::{BufRead, BufReader, Write};
use std::net::{TcpListener, TcpStream};
use std::time::{Duration, Instant};

use base64::engine::general_purpose::URL_SAFE_NO_PAD as B64;
use base64::Engine;
use fern_cli_sdk::app::CliApp;
use fern_cli_sdk::error::CliError;
use fern_cli_sdk::openapi::{AppContext, OpenApiBinding};
use rand::RngCore;
use ring::{aead, agreement, hkdf, rand::SystemRandom};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};

const SERVICE: &str = "lorikeet";
const CLIENT_ID_ACCOUNT: &str = "lorikeetClientId";
const SECRET_ACCOUNT: &str = "lorikeetSignatureAuthV1";
const INSTALL_ID_ACCOUNT: &str = "lorikeetInstallId";
const SEAL_INFO: &[u8] = b"lorikeet-cli-login-v1";
const SEAL_ALG: &str = "X25519-HKDF-SHA256-A256GCM";
/// The server keeps a request for 10 minutes.
const LOGIN_TIMEOUT: Duration = Duration::from_secs(10 * 60);

pub fn register(app: CliApp) -> CliApp {
    app.command(
        clap::Command::new("login")
            .about("Sign in with your browser and store an API key for this machine in the OS keyring")
            .arg(
                clap::Arg::new("no-browser")
                    .long("no-browser")
                    .action(clap::ArgAction::SetTrue)
                    .help("Do not open a browser. Open the link on any device and type the code shown here"),
            )
            .arg(
                clap::Arg::new("full-access")
                    .long("full-access")
                    .action(clap::ArgAction::SetTrue)
                    .help("Ask for a Full access key (admins only, expires after 30 days). Default: Standard key"),
            ),
        OpenApiBinding::handler(|matches, ctx: &AppContext| {
            let no_browser = matches.get_flag("no-browser");
            let full_access = matches.get_flag("full-access");
            run_async(login(ctx.effective_base_url(), no_browser, full_access))
        }),
    )
    .command(
        clap::Command::new("logout")
            .about("Revoke the key that `lorikeet login` stored and remove it from the OS keyring"),
        OpenApiBinding::handler(|_matches, ctx: &AppContext| run_async(logout(ctx.effective_base_url()))),
    )
}

fn run_async<F: std::future::Future<Output = Result<(), CliError>>>(future: F) -> Result<(), CliError> {
    tokio::task::block_in_place(|| tokio::runtime::Handle::current().block_on(future))
}

fn store() -> std::sync::Arc<dyn fern_cli_sdk::auth::keyring_store::KeyringStore> {
    fern_cli_sdk::auth::keyring_store::active_store()
}

/// The file store keeps secrets in plain text. Login does not write there.
fn require_os_keyring() -> Result<(), CliError> {
    let label = store().backend_label();
    if label.starts_with("file") || label.starts_with("mock") {
        return Err(CliError::Auth(
            "No OS keyring is available on this machine, so `lorikeet login` cannot store a key.\n\
             Use an API key from Settings > Lorikeet API instead:\n  \
             export LORIKEET_CLIENT_ID=...\n  export LORIKEET_CLIENT_SECRET=..."
                .into(),
        ));
    }
    Ok(())
}

fn random_b64(len: usize) -> String {
    let mut bytes = vec![0u8; len];
    rand::rngs::OsRng.fill_bytes(&mut bytes);
    B64.encode(bytes)
}

fn install_id() -> Result<String, CliError> {
    let store = store();
    if let Some(id) = store.get(SERVICE, INSTALL_ID_ACCOUNT)?.filter(|id| id.len() >= 22) {
        return Ok(id);
    }
    let id = random_b64(32);
    store.set(SERVICE, INSTALL_ID_ACCOUNT, &id)?;
    Ok(id)
}

/// The name the approval page shows, labelled there as reported by this device.
fn machine_name() -> String {
    let from_env = std::env::var("HOSTNAME").or_else(|_| std::env::var("COMPUTERNAME")).ok();
    let name = from_env.or_else(os_hostname).unwrap_or_else(|| "unknown".into());
    name.chars().filter(|c| !c.is_control()).take(64).collect()
}

#[cfg(unix)]
fn os_hostname() -> Option<String> {
    let mut buf = [0u8; 256];
    // SAFETY: the buffer is valid for its length; gethostname writes at most that.
    let rc = unsafe { libc::gethostname(buf.as_mut_ptr().cast(), buf.len()) };
    if rc != 0 {
        return None;
    }
    let end = buf.iter().position(|b| *b == 0).unwrap_or(buf.len());
    String::from_utf8(buf[..end].to_vec()).ok().filter(|s| !s.is_empty())
}

#[cfg(not(unix))]
fn os_hostname() -> Option<String> {
    None
}

fn http() -> Result<reqwest::Client, CliError> {
    reqwest::Client::builder()
        .user_agent(concat!("lorikeet-cli/", env!("CARGO_PKG_VERSION")))
        .timeout(Duration::from_secs(30))
        .build()
        .map_err(|e| CliError::Network(e.to_string()))
}

/// Opens a sealed credential with the private key that only this process holds.
fn open_sealed(
    private_key: agreement::EphemeralPrivateKey,
    public_key: &[u8],
    sealed: &Value,
    request_id: &str,
) -> Result<Vec<u8>, CliError> {
    let field = |name: &str| -> Result<Vec<u8>, CliError> {
        let text = sealed.get(name).and_then(Value::as_str).unwrap_or_default();
        B64.decode(text).map_err(|_| CliError::Auth(format!("The server sent a bad `{name}`.")))
    };
    if sealed.get("alg").and_then(Value::as_str) != Some(SEAL_ALG) {
        return Err(CliError::Auth("Update the Lorikeet CLI: the server uses a newer key format.".into()));
    }
    let epk = field("epk")?;
    let nonce = field("nonce")?;
    let mut ciphertext = field("ciphertext")?;
    let bad = || CliError::Auth("Could not open the key from the server. Run `lorikeet login` again.".into());

    let peer = agreement::UnparsedPublicKey::new(&agreement::X25519, epk.clone());
    let key_bytes = agreement::agree_ephemeral(private_key, &peer, |shared| {
        let mut salt = epk.clone();
        salt.extend_from_slice(public_key);
        let mut okm = [0u8; 32];
        hkdf::Salt::new(hkdf::HKDF_SHA256, &salt)
            .extract(shared)
            .expand(&[SEAL_INFO], &aead::AES_256_GCM)
            .and_then(|out| out.fill(&mut okm))
            .map(|()| okm)
    })
    .map_err(|_| bad())?
    .map_err(|_| bad())?;

    let key = aead::LessSafeKey::new(aead::UnboundKey::new(&aead::AES_256_GCM, &key_bytes).map_err(|_| bad())?);
    let nonce = aead::Nonce::try_assume_unique_for_key(&nonce).map_err(|_| bad())?;
    let plain = key
        .open_in_place(nonce, aead::Aad::from(request_id.as_bytes()), &mut ciphertext)
        .map_err(|_| bad())?;
    Ok(plain.to_vec())
}

/// Reads one HTTP request from the browser and answers it.
/// Returns the one-time code when the request is the expected callback.
fn read_callback(mut stream: TcpStream, request_id: &str) -> Option<String> {
    stream.set_read_timeout(Some(Duration::from_secs(5))).ok()?;
    let mut line = String::new();
    BufReader::new(&stream).read_line(&mut line).ok()?;
    let target = line.split_whitespace().nth(1).unwrap_or_default();
    let url = reqwest::Url::parse(&format!("http://127.0.0.1{target}")).ok();
    let code = url.as_ref().filter(|u| u.path() == "/callback").and_then(|u| {
        let param = |k: &str| u.query_pairs().find(|(n, _)| n == k).map(|(_, v)| v.into_owned());
        (param("request").as_deref() == Some(request_id)).then(|| param("code")).flatten()
    });
    let (status, body) = if code.is_some() {
        ("200 OK", "Lorikeet CLI: sign-in complete. You can close this tab and go back to your terminal.")
    } else {
        ("404 Not Found", "Lorikeet CLI: this is not the sign-in callback.")
    };
    let page = format!(
        "<!doctype html><meta charset=utf-8><title>Lorikeet CLI</title><p style=\"font:16px system-ui;margin:4rem auto;max-width:32rem\">{body}</p>"
    );
    let _ = write!(
        stream,
        "HTTP/1.1 {status}\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: {}\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n{page}",
        page.len()
    );
    code
}

async fn login(base_url: String, no_browser: bool, full_access: bool) -> Result<(), CliError> {
    require_os_keyring()?;
    let rng = SystemRandom::new();
    let private_key = agreement::EphemeralPrivateKey::generate(&agreement::X25519, &rng)
        .map_err(|_| CliError::Auth("Could not make a key pair.".into()))?;
    let public_key = private_key
        .compute_public_key()
        .map_err(|_| CliError::Auth("Could not make a key pair.".into()))?
        .as_ref()
        .to_vec();
    let verifier = random_b64(32);
    let verifier_hash = hex(&Sha256::digest(verifier.as_bytes()));

    let listener = if no_browser {
        None
    } else {
        let listener = TcpListener::bind(("127.0.0.1", 0))
            .map_err(|e| CliError::Network(format!("Could not listen on 127.0.0.1: {e}. Try `lorikeet login --no-browser`.")))?;
        listener.set_nonblocking(true).map_err(|e| CliError::Network(e.to_string()))?;
        Some(listener)
    };

    let mut body = json!({
        "publicKey": B64.encode(&public_key),
        "verifierHash": verifier_hash,
        "mode": if no_browser { "code" } else { "loopback" },
        "access": if full_access { "full" } else { "standard" },
        "installId": install_id()?,
        "machineName": machine_name(),
        "cliVersion": env!("CARGO_PKG_VERSION"),
    });
    if let Some(listener) = &listener {
        let port = listener.local_addr().map_err(|e| CliError::Network(e.to_string()))?.port();
        body["redirectPort"] = json!(port);
    }

    let client = http()?;
    let started: Value = send(client.post(format!("{base_url}/v1/cli-login/requests")).json(&body)).await?;
    let request_id = started["requestId"].as_str().unwrap_or_default().to_string();
    let approve_url = started["approveUrl"].as_str().unwrap_or_default().to_string();
    let mut interval = Duration::from_secs(started["interval"].as_u64().unwrap_or(2).max(1));
    if request_id.is_empty() || approve_url.is_empty() {
        return Err(CliError::Auth("The server did not start a sign-in request.".into()));
    }

    if let Some(code) = started["userCode"].as_str() {
        eprintln!("Open this link on any device and sign in to Lorikeet:\n\n  {approve_url}\n");
        eprintln!("Then type this code: {code}\n");
    } else {
        eprintln!("Opening your browser to approve this sign-in. If it does not open, go to:\n\n  {approve_url}\n");
        if webbrowser::open(&approve_url).is_err() {
            eprintln!("Could not open a browser. Open the link above, or run `lorikeet login --no-browser`.");
        }
    }
    eprintln!("Waiting for approval...");

    let token_url = format!("{base_url}/v1/cli-login/requests/{request_id}/token");
    let deadline = Instant::now() + LOGIN_TIMEOUT;
    let mut callback_code: Option<String> = None;
    let mut next_poll = Instant::now() + interval;
    let result = loop {
        if Instant::now() > deadline {
            return Err(CliError::Auth("The sign-in request expired. Run `lorikeet login` again.".into()));
        }
        if let (Some(listener), None) = (&listener, &callback_code) {
            if let Ok((stream, _)) = listener.accept() {
                let _ = stream.set_nonblocking(false);
                if let Some(code) = read_callback(stream, &request_id) {
                    callback_code = Some(code);
                    next_poll = Instant::now();
                }
            }
        }
        if Instant::now() < next_poll {
            tokio::time::sleep(Duration::from_millis(100)).await;
            continue;
        }
        let mut poll = json!({ "verifier": verifier });
        if let Some(code) = &callback_code {
            poll["callbackCode"] = json!(code);
        }
        let response = client
            .post(&token_url)
            .json(&poll)
            .send()
            .await
            .map_err(|e| CliError::Network(e.to_string()))?;
        let answer: Value = response.json().await.map_err(|e| CliError::Network(e.to_string()))?;
        next_poll = Instant::now() + interval;
        match answer["status"].as_str() {
            Some("ok") => break answer,
            _ => match answer["error"].as_str().unwrap_or_default() {
                "authorization_pending" => {}
                "slow_down" => {
                    interval += Duration::from_secs(1);
                    next_poll = Instant::now() + interval;
                }
                "access_denied" => return Err(CliError::Auth("The sign-in was denied.".into())),
                "expired_token" => {
                    return Err(CliError::Auth("The sign-in request expired. Run `lorikeet login` again.".into()))
                }
                _ => {
                    let message = answer["message"].as_str().unwrap_or("The sign-in failed.");
                    return Err(CliError::Auth(format!("{message} Run `lorikeet login` again.")));
                }
            },
        }
    };

    let plain = open_sealed(private_key, &public_key, &result["sealed"], &request_id)?;
    let credential: Value =
        serde_json::from_slice(&plain).map_err(|_| CliError::Auth("The key from the server is not valid.".into()))?;
    let (Some(client_id), Some(client_secret)) =
        (credential["clientId"].as_str(), credential["clientSecret"].as_str())
    else {
        return Err(CliError::Auth("The key from the server is not valid.".into()));
    };
    let store = store();
    store.set(SERVICE, CLIENT_ID_ACCOUNT, client_id)?;
    store.set(SERVICE, SECRET_ACCOUNT, client_secret)?;

    let access = if result["access"].as_str() == Some("full") { "Full access" } else { "Standard" };
    let expires = result["expiresAt"].as_str().unwrap_or("unknown");
    eprintln!("Signed in. Stored a {access} key in the {}. It expires at {expires}.", store.backend_label());
    if std::env::var_os("LORIKEET_CLIENT_ID").is_some() || std::env::var_os("LORIKEET_CLIENT_SECRET").is_some() {
        eprintln!("Note: LORIKEET_CLIENT_ID or LORIKEET_CLIENT_SECRET is set, and wins over the stored key.");
    }
    Ok(())
}

async fn logout(base_url: String) -> Result<(), CliError> {
    let store = store();
    let client_id = store.get(SERVICE, CLIENT_ID_ACCOUNT)?.filter(|s| !s.is_empty());
    let secret = store.get(SERVICE, SECRET_ACCOUNT)?.filter(|s| !s.is_empty());
    let (Some(client_id), Some(secret)) = (client_id, secret) else {
        eprintln!("No stored key. Nothing to do.");
        return Ok(());
    };
    let response = http()?
        .delete(format!("{base_url}/v1/cli-login/key"))
        .bearer_auth(&client_id)
        .header("x-lorikeet-signature", super::signing::sign(&secret, b""))
        .send()
        .await
        .map_err(|e| CliError::Network(e.to_string()))?;
    let status = response.status();
    // 401: the key already lapsed or was revoked. 403: a key that login did
    // not mint, so it stays valid on the server: say so.
    let revoked = status.is_success() || status.as_u16() == 401;
    if !revoked && status.as_u16() != 403 {
        return Err(CliError::Network(format!(
            "Could not revoke the key (HTTP {status}). It is still stored. Try again."
        )));
    }
    store.delete(SERVICE, CLIENT_ID_ACCOUNT)?;
    store.delete(SERVICE, SECRET_ACCOUNT)?;
    if revoked {
        eprintln!("Signed out. The key is revoked and removed from the {}.", store.backend_label());
    } else {
        eprintln!(
            "Removed the key from the {}. `lorikeet login` did not make this key, so it is still valid: \
             delete it in Settings > Lorikeet API if you no longer need it.",
            store.backend_label()
        );
    }
    Ok(())
}

async fn send(request: reqwest::RequestBuilder) -> Result<Value, CliError> {
    let response = request.send().await.map_err(|e| CliError::Network(e.to_string()))?;
    let status = response.status();
    let body: Value = response.json().await.unwrap_or(Value::Null);
    if status.is_success() {
        return Ok(body);
    }
    let message = body["message"].as_str().or(body["error"].as_str()).unwrap_or("no details");
    Err(match status.as_u16() {
        404 => CliError::Auth("Browser sign-in is not available yet. Use an API key from Settings > Lorikeet API.".into()),
        429 => CliError::Auth(format!("Too many sign-in attempts from this network: {message}")),
        _ => CliError::Auth(format!("Could not start the sign-in (HTTP {status}): {message}")),
    })
}

fn hex(bytes: &[u8]) -> String {
    bytes.iter().map(|b| format!("{b:02x}")).collect()
}
