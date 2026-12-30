//! `lorikeet whoami`.
//!
//! The generated CLI puts every operation in a group, so this one is `account whoami`.
//! Offer it at the root, where people expect it, and hide the group.

use fern_cli_sdk::app::CliApp;
use fern_cli_sdk::formatter::{resolve_format_from_raw_args, OutputFormat};
use fern_cli_sdk::openapi::OpenApiBinding;
use serde_json::{Map, Value};
use std::ffi::OsString;

/// Lists `whoami` in the help and in tab completion. `args` sends it to `account whoami`.
pub fn register(app: CliApp) -> CliApp {
    app.hide(&["account"])
        .command(
            clap::Command::new("whoami")
                .about("Show who the current credential belongs to and what it may do"),
            OpenApiBinding::handler(|_, _| unreachable!("args() sends whoami to account whoami")),
        )
        .transform_response(&["account", "whoami"], |value, _| async move {
            Ok(for_table(value))
        })
}

/// The table view prints a reply with exactly one list as that list, which
/// would show only `scopes`. So, for the table alone, group the scopes by
/// resource (`scopes.tickets  read, write`), and the reply prints as one
/// key and value per line. Every other format, and `--query`, gets the reply
/// as the API sent it.
fn for_table(mut value: Value) -> Value {
    let args: Vec<String> = std::env::args().collect();
    let table = resolve_format_from_raw_args(&args, "lorikeet") == OutputFormat::Table;
    if !table || args.iter().any(|a| a == "--query" || a.starts_with("--query=")) {
        return value;
    }
    if let Some(Value::Array(scopes)) = value.get("scopes").cloned() {
        let mut grouped: Map<String, Value> = Map::new();
        for scope in scopes.iter().filter_map(Value::as_str) {
            let (resource, action) = scope.split_once(':').unwrap_or((scope, "yes"));
            let cell = match grouped.get(resource).and_then(Value::as_str) {
                Some(actions) => format!("{actions}, {action}"),
                None => action.to_string(),
            };
            grouped.insert(resource.to_string(), Value::String(cell));
        }
        value["scopes"] = Value::Object(grouped);
    }
    value
}

/// The command line, with `whoami` as `account whoami`.
pub fn args() -> Vec<OsString> {
    let mut args: Vec<OsString> = std::env::args_os().collect();
    let is_flag = |i: usize| args[i].to_string_lossy().starts_with('-');
    // Only flags and their values can come before the command.
    let command = (1..args.len()).find(|&i| args[i] == "whoami" || !(is_flag(i) || is_flag(i - 1)));
    if let Some(i) = command.filter(|&i| args[i] == "whoami") {
        args.insert(i, "account".into());
    }
    args
}
