//! `lorikeet whoami`.
//!
//! The generated CLI puts every operation in a group, so this one is `account whoami`.
//! Offer it at the root, where people expect it, and hide the group.

use fern_cli_sdk::app::CliApp;
use fern_cli_sdk::openapi::OpenApiBinding;
use std::ffi::OsString;

/// Lists `whoami` in the help and in tab completion. `args` sends it to `account whoami`.
pub fn register(app: CliApp) -> CliApp {
    app.hide(&["account"]).command(
        clap::Command::new("whoami")
            .about("Show who the current credential belongs to and what it may do"),
        OpenApiBinding::handler(|_, _| unreachable!("args() sends whoami to account whoami")),
    )
}

/// The command line, with `whoami` as `account whoami`.
pub fn args() -> Vec<OsString> {
    grouped(std::env::args_os().collect())
}

fn grouped(mut args: Vec<OsString>) -> Vec<OsString> {
    let is_flag = |arg: &OsString| arg.to_string_lossy().starts_with('-');
    // Only flags and their values can come before the command.
    let command = (1..args.len())
        .find(|&i| args[i] == "whoami" || !(is_flag(&args[i]) || is_flag(&args[i - 1])));
    if let Some(i) = command.filter(|&i| args[i] == "whoami") {
        args.insert(i, "account".into());
    }
    args
}
