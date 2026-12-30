//! `lorikeet auth login`: OAuth 2.1 authorization code with PKCE (S256) on a
//! loopback listener, against Clerk, which signs people in to Lorikeet. The
//! API checks each Clerk token with Clerk on every request, so a leaked
//! signing key can no longer mint a CLI token. Fern runs the flow and stores
//! the access token in the OS keyring. The refresh token Clerk returns is never
//! stored, so a sign-in lasts as long as Clerk's access token (a day), and
//! `lorikeet auth logout` revokes the sign-in in Clerk.
//! An API key pair in LORIKEET_CLIENT_ID / LORIKEET_CLIENT_SECRET still wins,
//! so CI and agents keep signing requests with HMAC. The pair counts only when
//! the shell exports it: a project's `.env`, such as the one in Lorikeet's own
//! repository, must not take priority over a sign-in.
use std::sync::{Arc, OnceLock};

use fern_cli_sdk::auth::login::LoginFlow;
use fern_cli_sdk::auth::{
    set_active_store, AuthCredentialSource, AuthProvider, BearerAuthProvider, DynAuthProvider,
    EndpointAuthMetadata, KeyringStore, PkceLoginFlow, TokenBundle,
};
use fern_cli_sdk::error::CliError;

const SCHEME: &str = "lorikeetClientId";
const DEFAULT_BASE_URL: &str = "https://api.lorikeetcx.ai";

/// The Clerk instance that signs people in, the CLI's public OAuth
/// application there, and the web app that shows the signed-in page, for
/// production and for staging. LORIKEET_CLERK_ISSUER, LORIKEET_CLERK_CLIENT_ID
/// and LORIKEET_APP_URL override them, for a development instance.
struct ClerkApp {
    issuer: &'static str,
    client_id: &'static str,
    web: &'static str,
}
const CLERK_PRODUCTION: ClerkApp = ClerkApp {
    issuer: "https://clerk.lorikeetcx.ai",
    client_id: "uVbtwe4g6kRMZEKR",
    web: "https://app.lorikeetcx.ai",
};
const CLERK_STAGING: ClerkApp = ClerkApp {
    issuer: "https://clerk.app-staging.lorikeetcx.ai",
    client_id: "Wcue4Cqha30lKiWS",
    web: "https://app-staging.lorikeetcx.ai",
};

/// `user:org:read` has Clerk ask which workspace the CLI acts in. No
/// `offline_access`: the CLI keeps no refresh token, though Clerk issues one
/// on every code grant regardless.
const SCOPES: [&str; 3] = ["profile", "email", "user:org:read"];

/// The API region the CLI talks to: the region of the workspace, which checks
/// the token was issued for it.
fn base_url() -> String {
    env("LORIKEET_BASE_URL").unwrap_or_else(|| DEFAULT_BASE_URL.to_string())
}

fn env(name: &str) -> Option<String> {
    std::env::var(name)
        .ok()
        .map(|v| v.trim().trim_end_matches('/').to_string())
        .filter(|v| !v.is_empty())
}

/// Staging has its own Clerk instance; every production region shares one.
fn clerk_app(base: &str) -> ClerkApp {
    if base.contains("staging") {
        CLERK_STAGING
    } else {
        CLERK_PRODUCTION
    }
}

/// The API key pair the shell exported, read before `CliApp::run` loads a
/// `.env` from the working directory or its parents into the environment.
#[derive(Debug)]
struct ShellApiKey {
    client_id: Option<String>,
    secret: Option<String>,
}

static SHELL_API_KEY: OnceLock<ShellApiKey> = OnceLock::new();

fn shell_api_key() -> &'static ShellApiKey {
    SHELL_API_KEY.get_or_init(|| {
        let var = |name| std::env::var(name).ok().filter(|v: &String| !v.is_empty());
        ShellApiKey { client_id: var("LORIKEET_CLIENT_ID"), secret: var("LORIKEET_CLIENT_SECRET") }
    })
}

/// Records the shell's API key pair. Call first in `main`, before `CliApp::run`.
pub fn read_api_key_from_shell() {
    shell_api_key();
}

/// LORIKEET_CLIENT_SECRET as the shell exported it.
pub fn shell_client_secret() -> Option<String> {
    shell_api_key().secret.clone()
}

fn uses_shell_api_key() -> bool {
    let key = shell_api_key();
    key.client_id.is_some() || key.secret.is_some()
}

/// Says once, on stderr, that a `.env` key pair was left out, so someone who
/// meant to use it knows to export it instead.
fn note_ignored_dotenv_api_key() {
    static NOTED: OnceLock<()> = OnceLock::new();
    let in_env = |name| std::env::var(name).map_or(false, |v: String| !v.is_empty());
    if !uses_shell_api_key() && (in_env("LORIKEET_CLIENT_ID") || in_env("LORIKEET_CLIENT_SECRET")) {
        NOTED.get_or_init(|| {
            eprintln!(
                "note: ignoring LORIKEET_CLIENT_ID / LORIKEET_CLIENT_SECRET from .env. \
Export them from your shell to use an API key instead of `lorikeet auth login`."
            )
        });
    }
}

/// Says once, on stderr, that the shell's key pair is used in place of a
/// stored sign-in, so a stale export doesn't look like a failed sign-in.
fn note_shell_api_key_over_login(login: &DynAuthProvider) {
    static NOTED: OnceLock<()> = OnceLock::new();
    if uses_shell_api_key() && login.has_credentials() {
        NOTED.get_or_init(|| {
            eprintln!(
                "note: using LORIKEET_CLIENT_ID / LORIKEET_CLIENT_SECRET from your shell, not your \
`lorikeet auth login` sign-in. Unset them to use the sign-in."
            )
        });
    }
}

const NO_KEYRING: &str = "No OS keyring is available on this machine, so `lorikeet auth login` \
cannot store a token. Set LORIKEET_CLIENT_ID and LORIKEET_CLIENT_SECRET to an API key pair.";

/// Tokens go only to the OS keyring (macOS Keychain, Windows Credential
/// Manager, Linux Secret Service). Fern falls back to a file when there is no
/// keyring; we refuse instead. Call before `CliApp::run`. `auth login` stops
/// before it opens the browser when there is no keyring.
pub fn use_os_keyring_only() {
    let store = OsKeyringOnly::default();
    let args: Vec<String> = std::env::args().skip(1).filter(|a| !a.starts_with('-')).collect();
    if args.len() >= 2 && args[0] == "auth" && args[1] == "login" && store.os().is_none() {
        eprintln!("error: {NO_KEYRING}");
        std::process::exit(CliError::EXIT_CODE_AUTH);
    }
    set_active_store(Arc::new(store));
}

/// Probes the OS keyring on first use, so commands that run on env
/// credentials never touch the keyring.
#[derive(Debug, Default)]
struct OsKeyringOnly {
    os: OnceLock<Option<Arc<dyn KeyringStore>>>,
}

impl OsKeyringOnly {
    fn os(&self) -> Option<&Arc<dyn KeyringStore>> {
        self.os.get_or_init(os_keyring).as_ref()
    }
}

#[cfg(not(target_env = "musl"))]
fn os_keyring() -> Option<Arc<dyn KeyringStore>> {
    use fern_cli_sdk::auth::keyring_store::{
        CachingKeyringStore, ChunkedKeyringStore, OsKeyringStore,
    };
    OsKeyringStore::probe().ok()?;
    Some(Arc::new(CachingKeyringStore::new(ChunkedKeyringStore::for_platform(OsKeyringStore))))
}

#[cfg(target_env = "musl")]
fn os_keyring() -> Option<Arc<dyn KeyringStore>> {
    None
}

/// A sign-in stored as a token bundle, or None for a plain `--with-token` value.
fn sign_in(value: &str) -> Option<TokenBundle> {
    serde_json::from_str(value).ok()
}

/// The bundle without its refresh token, or None when it holds none.
fn without_refresh_token(value: &str) -> Option<String> {
    let mut bundle = sign_in(value)?;
    bundle.refresh_token.take()?;
    bundle.to_keyring_value().ok()
}

impl KeyringStore for OsKeyringOnly {
    /// A sign-in that an earlier CLI stored with a refresh token is revoked in
    /// Clerk and removed on first read, so no refresh token outlives the
    /// upgrade. The person signs in once more.
    fn get(&self, service: &str, account: &str) -> Result<Option<String>, CliError> {
        let Some(os) = self.os() else { return Ok(None) };
        let value = os.get(service, account)?;
        match value.as_deref().and_then(sign_in) {
            Some(bundle) if bundle.refresh_token.is_some() => {
                let revoked = revoke_in_clerk(&bundle);
                os.delete(service, account)?;
                match revoked {
                    Ok(()) => eprintln!(
                        "note: this CLI no longer keeps sign-ins past a day, so it ended your earlier sign-in. Run `lorikeet auth login` again."
                    ),
                    Err(e) => eprintln!(
                        "warning: this CLI no longer keeps sign-ins past a day. It removed your earlier sign-in from this computer but couldn't end it in Clerk ({e}). Run `lorikeet auth login` again."
                    ),
                }
                Ok(None)
            }
            _ => Ok(value),
        }
    }
    /// Never stores a refresh token.
    fn set(&self, service: &str, account: &str, value: &str) -> Result<(), CliError> {
        match self.os() {
            Some(os) => os.set(service, account, &without_refresh_token(value).unwrap_or_else(|| value.to_string())),
            None => Err(CliError::Auth(NO_KEYRING.to_string())),
        }
    }
    /// `auth logout` ends a stored sign-in in Clerk before it forgets it.
    fn delete(&self, service: &str, account: &str) -> Result<(), CliError> {
        let Some(os) = self.os() else { return Ok(()) };
        if let Some(bundle) = os.get(service, account)?.as_deref().and_then(sign_in) {
            match revoke_in_clerk(&bundle) {
                Ok(()) => eprintln!("Ended this CLI sign-in in Clerk. Your web sign-in is unaffected."),
                Err(e) => eprintln!(
                    "warning: couldn't end this sign-in in Clerk ({e}). It is removed from this computer and expires within a day."
                ),
            }
        }
        os.delete(service, account)
    }
    fn backend_label(&self) -> String {
        match self.os() {
            Some(os) => os.backend_label(),
            None => "none (no OS keyring; use LORIKEET_CLIENT_ID / LORIKEET_CLIENT_SECRET)".to_string(),
        }
    }
}

/// The Clerk issuer and the CLI's OAuth client ID there, read once from the
/// shell's environment: `login_flow` runs before `CliApp::run` loads a `.env`,
/// so a planted `.env` can't send a token to its own issuer on logout or
/// upgrade.
fn clerk_client() -> (String, String) {
    static CLIENT: OnceLock<(String, String)> = OnceLock::new();
    CLIENT
        .get_or_init(|| {
            let app = clerk_app(&base_url());
            let issuer = env("LORIKEET_CLERK_ISSUER").unwrap_or_else(|| app.issuer.to_string());
            let client_id = env("LORIKEET_CLERK_CLIENT_ID").unwrap_or_else(|| app.client_id.to_string());
            (issuer, client_id)
        })
        .clone()
}

/// Revokes a sign-in's tokens at Clerk's revocation endpoint (RFC 7009), the
/// CLI's own grant only: a web session is a separate sign-in. Best effort: a
/// failure is the caller's to report.
fn revoke_in_clerk(bundle: &TokenBundle) -> Result<(), String> {
    let (issuer, client_id) = clerk_client();
    let mut tokens = vec![(bundle.access_token.clone(), "access_token")];
    if let Some(refresh) = &bundle.refresh_token {
        tokens.push((refresh.clone(), "refresh_token"));
    }
    // Its own thread and runtime, as the caller may or may not be inside one.
    std::thread::spawn(move || -> Result<(), String> {
        let runtime = tokio::runtime::Builder::new_current_thread()
            .enable_all()
            .build()
            .map_err(|e| e.to_string())?;
        runtime.block_on(async {
            let http = reqwest::Client::builder()
                .connect_timeout(std::time::Duration::from_secs(10))
                .timeout(std::time::Duration::from_secs(15))
                .build()
                .map_err(|e| e.to_string())?;
            for (token, hint) in tokens {
                let form = [("token", token.as_str()), ("token_type_hint", hint), ("client_id", client_id.as_str())];
                let resp = http
                    .post(format!("{issuer}/oauth/token/revoke"))
                    .form(&form)
                    .send()
                    .await
                    .map_err(|e| e.to_string())?;
                if !resp.status().is_success() {
                    return Err(format!("Clerk answered {}", resp.status()));
                }
            }
            Ok(())
        })
    })
    .join()
    .unwrap_or_else(|_| Err("the revocation thread panicked".to_string()))
}

pub fn login_flow() -> PkceLoginFlow {
    let base = base_url();
    let app = clerk_app(&base);
    let (issuer, client_id) = clerk_client();
    // Clerk issues the token for this region's API, and the API refuses a
    // token issued for any other resource.
    let resource = [("resource", format!("{base}/v1"))];
    // Once it has the code, the listener sends the browser to the web app's
    // page, which says to go back to the terminal.
    let web = env("LORIKEET_APP_URL").unwrap_or_else(|| app.web.to_string());
    let signed_in = |status| format!("{web}/oauth-complete?status={status}&service=CLI");
    PkceLoginFlow::new(SCHEME)
        .client_id(client_id)
        .authorization_url(format!("{issuer}/oauth/authorize"))
        .token_url(format!("{issuer}/oauth/token"))
        .scopes(SCOPES)
        .authorization_params(resource.clone())
        .token_params(resource)
        .success_redirect_url(signed_in("success"))
        .error_redirect_url(signed_in("error"))
}

/// The provider that sends the token `lorikeet auth login` stored.
pub fn login_provider(flow: &PkceLoginFlow) -> DynAuthProvider {
    flow.build_auth_provider("lorikeet").unwrap_or_else(|| {
        Arc::new(BearerAuthProvider::new(SCHEME, AuthCredentialSource::omitted()))
    })
}

/// The `lorikeetSignatureAuthV1` scheme: an HMAC signature with an API key
/// secret, or nothing for a login token, which the API takes unsigned. The
/// spec requires both schemes, so this reports credentials for a login.
#[derive(Debug)]
pub struct SignatureOrLogin {
    signature: crate::signing::LorikeetSignature,
    login: DynAuthProvider,
}

impl SignatureOrLogin {
    pub fn new(login: DynAuthProvider) -> Self {
        Self { signature: crate::signing::LorikeetSignature, login }
    }

    /// The same choice as `ClientIdOrLogin`: an API key pair in the
    /// environment wins, else a stored login token, which goes unsigned even
    /// when an older `--with-token` secret is still in the keyring.
    fn uses_login(&self) -> bool {
        !uses_shell_api_key() && self.login.has_credentials()
    }
}

impl AuthProvider for SignatureOrLogin {
    fn name(&self) -> &str {
        "lorikeetSignatureAuthV1"
    }
    fn has_credentials(&self) -> bool {
        self.signature.has_credentials() || self.uses_login()
    }
    fn has_stored_credentials(&self) -> bool {
        self.signature.has_stored_credentials() || self.login.has_stored_credentials()
    }
    fn credential_hints(&self) -> Vec<String> {
        self.signature.credential_hints()
    }
    fn apply(
        &self,
        request: reqwest::RequestBuilder,
        endpoint: &EndpointAuthMetadata,
    ) -> Result<reqwest::RequestBuilder, CliError> {
        if self.uses_login() {
            return Ok(request);
        }
        self.signature.apply(request, endpoint)
    }
}

/// Tags each request with the client that sent it. The API records the name
/// before the slash as `clientSource`. The publish workflow sets the version.
const CLIENT_SOURCE_HEADER: &str = "x-lorikeet-client-source";
const CLIENT_SOURCE: &str = concat!("cli/", env!("CARGO_PKG_VERSION"));

/// The `lorikeetClientId` scheme: the API key client ID the shell exported
/// when it is set, else the access token from `lorikeet auth login`.
#[derive(Debug)]
pub struct ClientIdOrLogin {
    client_id: BearerAuthProvider,
    login: DynAuthProvider,
}

impl ClientIdOrLogin {
    pub fn new(login: DynAuthProvider) -> Self {
        Self {
            client_id: BearerAuthProvider::new(
                SCHEME,
                match &shell_api_key().client_id {
                    Some(id) => AuthCredentialSource::literal(id.clone()),
                    None => AuthCredentialSource::Missing,
                },
            ),
            login,
        }
    }

    fn active(&self) -> &dyn AuthProvider {
        if self.client_id.has_credentials() {
            &self.client_id
        } else {
            self.login.as_ref()
        }
    }
}

impl AuthProvider for ClientIdOrLogin {
    fn name(&self) -> &str {
        SCHEME
    }
    fn has_credentials(&self) -> bool {
        self.client_id.has_credentials() || self.login.has_credentials()
    }
    fn has_stored_credentials(&self) -> bool {
        self.login.has_stored_credentials()
    }
    fn credential_hints(&self) -> Vec<String> {
        vec![
            "lorikeet auth login".into(),
            "or: LORIKEET_CLIENT_ID and LORIKEET_CLIENT_SECRET".into(),
        ]
    }
    fn apply(
        &self,
        request: reqwest::RequestBuilder,
        endpoint: &EndpointAuthMetadata,
    ) -> Result<reqwest::RequestBuilder, CliError> {
        // Every authenticated call passes this scheme, with a login or an API key.
        note_ignored_dotenv_api_key();
        note_shell_api_key_over_login(&self.login);
        let request = request.header(CLIENT_SOURCE_HEADER, CLIENT_SOURCE);
        self.active().apply(request, endpoint)
    }
}
