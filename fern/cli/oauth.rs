//! `lorikeet auth login`: OAuth 2.1 authorization code with PKCE (S256) on a
//! loopback listener, against the Lorikeet API's CLI client `lorikeet-cli`.
//! Fern runs the flow, stores the tokens in the OS keyring and refreshes them.
//! An API key pair in LORIKEET_CLIENT_ID / LORIKEET_CLIENT_SECRET still wins,
//! so CI and agents keep signing requests with HMAC.
use std::sync::Arc;

use fern_cli_sdk::auth::login::LoginFlow;
use fern_cli_sdk::auth::{
    AuthCredentialSource, AuthProvider, BearerAuthProvider, DynAuthProvider,
    EndpointAuthMetadata, PkceLoginFlow,
};
use fern_cli_sdk::error::CliError;

const SCHEME: &str = "lorikeetClientId";
const CLIENT_ID: &str = "lorikeet-cli";
const DEFAULT_BASE_URL: &str = "https://api.lorikeetcx.ai";

/// The API region the CLI talks to. The token endpoint must be the region
/// of the workspace, because that region signed the code.
fn base_url() -> String {
    std::env::var("LORIKEET_BASE_URL")
        .ok()
        .map(|v| v.trim().trim_end_matches('/').to_string())
        .filter(|v| !v.is_empty())
        .unwrap_or_else(|| DEFAULT_BASE_URL.to_string())
}

/// One web app serves every region; staging has its own.
fn web_url(base: &str) -> &'static str {
    if base.contains("staging") {
        "https://app-staging.lorikeetcx.ai"
    } else {
        "https://app.lorikeetcx.ai"
    }
}

pub fn login_flow() -> PkceLoginFlow {
    let base = base_url();
    PkceLoginFlow::new(SCHEME)
        .client_id(CLIENT_ID)
        .authorization_url(format!("{}/cli/authorize", web_url(&base)))
        .token_url(format!("{base}/v1/oauth/cli/token"))
        // The approval page grants Full access only when an admin ticks it.
        .scopes(["api", "api:full"])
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

    fn uses_login(&self) -> bool {
        !self.signature.has_credentials()
            && std::env::var("LORIKEET_CLIENT_ID").map_or(true, |v| v.is_empty())
            && self.login.has_credentials()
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

/// The `lorikeetClientId` scheme: the API key client ID from the environment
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
                AuthCredentialSource::from_env("LORIKEET_CLIENT_ID"),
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
        self.active().apply(request, endpoint)
    }
}
