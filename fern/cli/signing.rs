//! Lorikeet request signing: x-lorikeet-signature = base64url(HMAC-SHA256(secret, raw body)).
//! Same algorithm as generateSignature in @lorikeetai/node-sdk.
use base64::Engine;
use fern_cli_sdk::auth::{AuthProvider, EndpointAuthMetadata};
use fern_cli_sdk::error::CliError;
use hmac::{Hmac, Mac};
use sha2::Sha256;

#[derive(Debug)]
pub struct LorikeetSignature;

fn secret() -> Option<String> {
    std::env::var("LORIKEET_CLIENT_SECRET").ok().filter(|s| !s.is_empty())
}

impl AuthProvider for LorikeetSignature {
    fn name(&self) -> &str { "lorikeetSignatureAuthV1" }
    fn has_credentials(&self) -> bool { secret().is_some() }
    fn credential_hints(&self) -> Vec<String> { vec!["LORIKEET_CLIENT_SECRET".into()] }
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
        let mut mac = Hmac::<Sha256>::new_from_slice(secret.as_bytes()).expect("any key length");
        mac.update(&body);
        let sig = base64::engine::general_purpose::STANDARD
            .encode(mac.finalize().into_bytes())
            .replace('+', "-")
            .replace('/', "_");
        Ok(request.header("x-lorikeet-signature", sig))
    }
}
