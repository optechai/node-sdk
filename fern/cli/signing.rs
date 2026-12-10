//! Lorikeet request signing: x-lorikeet-signature = base64url(HMAC-SHA256(secret, raw body)).
//! Same algorithm as generateSignature in @lorikeetai/node-sdk.
use base64::Engine;
use fern_cli_sdk::auth::{AuthProvider, EndpointAuthMetadata};
use fern_cli_sdk::error::CliError;
use hmac::{Hmac, Mac};
use sha2::Sha256;

#[derive(Debug)]
pub struct LorikeetSignature;

/// Keyring slot that `lorikeet auth login --scheme lorikeetSignatureAuthV1` writes.
const SECRET_ACCOUNT: &str = "lorikeetSignatureAuthV1";

fn stored_secret() -> Option<String> {
    fern_cli_sdk::auth::keyring_store::active_store()
        .get("lorikeet", SECRET_ACCOUNT)
        .ok()
        .flatten()
        .filter(|s| !s.is_empty())
}

/// LORIKEET_CLIENT_SECRET wins over the keyring, as LORIKEET_CLIENT_ID does.
fn secret() -> Option<String> {
    std::env::var("LORIKEET_CLIENT_SECRET").ok().filter(|s| !s.is_empty()).or_else(stored_secret)
}

impl AuthProvider for LorikeetSignature {
    fn name(&self) -> &str { "lorikeetSignatureAuthV1" }
    fn has_credentials(&self) -> bool { secret().is_some() }
    fn has_stored_credentials(&self) -> bool { stored_secret().is_some() }
    fn credential_hints(&self) -> Vec<String> {
        vec![
            "LORIKEET_CLIENT_SECRET".into(),
            "or: lorikeet auth login --with-token --scheme lorikeetSignatureAuthV1".into(),
        ]
    }
    fn apply(
        &self,
        request: reqwest::RequestBuilder,
        _endpoint: &EndpointAuthMetadata,
    ) -> Result<reqwest::RequestBuilder, CliError> {
        let Some(secret) = secret() else { return Ok(request) };
        // Build a clone to read the exact body bytes that will go on the wire.
        let body: Vec<u8> = request
            .try_clone()
            .and_then(|b| b.build().ok())
            .and_then(|r| r.body().and_then(|b| b.as_bytes()).map(|b| b.to_vec()))
            .unwrap_or_default();
        Ok(request.header("x-lorikeet-signature", sign(&secret, &body)))
    }
}

/// x-lorikeet-signature for `body`.
pub fn sign(secret: &str, body: &[u8]) -> String {
    let mut mac = Hmac::<Sha256>::new_from_slice(secret.as_bytes()).expect("any key length");
    mac.update(body);
    base64::engine::general_purpose::STANDARD
        .encode(mac.finalize().into_bytes())
        .replace('+', "-")
        .replace('/', "_")
}
