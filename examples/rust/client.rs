/// ACP Client - Rust ဥပမာ
///
/// ဤ client သည် ACP agent ကို subprocess အဖြစ် run ပြီး
/// user input ဖတ်ကာ prompt ပို့ပေးပါသည်။
///
/// Run ရန်: cargo run --bin client

use serde_json::{json, Value};
use std::io::{self, BufRead, Write};
use std::process::{Command, Stdio};

struct AgentConnection {
    request_id: i64,
}

impl AgentConnection {
    fn new() -> Self {
        Self { request_id: 0 }
    }

    fn send_request(
        &mut self,
        stdin: &mut impl Write,
        stdout: &mut impl BufRead,
        method: &str,
        params: Value,
    ) -> io::Result<Value> {
        self.request_id += 1;

        let request = json!({
            "jsonrpc": "2.0",
            "id": self.request_id,
            "method": method,
            "params": params
        });

        // Request ပို့ခြင်း
        writeln!(stdin, "{}", serde_json::to_string(&request).unwrap())?;
        stdin.flush()?;

        // Response ဖတ်ခြင်း
        let mut line = String::new();
        stdout.read_line(&mut line)?;
        let response: Value = serde_json::from_str(&line)?;

        if let Some(error) = response.get("error") {
            return Err(io::Error::new(
                io::ErrorKind::Other,
                format!("RPC Error: {}", error),
            ));
        }

        Ok(response.get("result").cloned().unwrap_or(json!(null)))
    }
}

fn main() {
    println!("=== ACP Client (Rust) ===\n");

    // Agent subprocess စတင်ခြင်း
    println!("[Client] Starting agent...");
    let mut child = Command::new("cargo")
        .args(["run", "--bin", "agent"])
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .expect("Failed to start agent");

    let mut stdin = child.stdin.take().expect("Failed to open stdin");
    let mut stdout = io::BufReader::new(child.stdout.take().expect("Failed to open stdout"));

    let mut conn = AgentConnection::new();

    // Initialize
    println!("[Client] Connecting to agent...");
    let init_result = conn
        .send_request(
            &mut stdin,
            &mut stdout,
            "initialize",
            json!({
                "protocolVersion": 1,
                "clientCapabilities": {
                    "fs": {"readTextFile": true, "writeTextFile": true},
                    "terminal": true
                },
                "clientInfo": {
                    "name": "my-rust-client",
                    "title": "My Rust Client",
                    "version": "1.0.0"
                }
            }),
        )
        .expect("Failed to initialize");

    let agent_info = init_result.get("agentInfo").unwrap_or(&json!({}));
    println!(
        "[Client] Connected to: {}",
        agent_info.get("title").and_then(|v| v.as_str()).unwrap_or("Unknown")
    );

    // Session ဖန်တီးခြင်း
    println!("\n[Client] Creating session...");
    let session = conn
        .send_request(
            &mut stdin,
            &mut stdout,
            "session/new",
            json!({
                "cwd": ".",
                "mcpServers": []
            }),
        )
        .expect("Failed to create session");

    let session_id = session
        .get("sessionId")
        .and_then(|v| v.as_str())
        .unwrap_or("");
    println!("[Client] Session ID: {session_id}");

    // User input loop
    println!("\n[Client] Ready! Type your message (or 'exit' to quit):\n");

    let user_stdin = io::stdin();
    loop {
        print!("You: ");
        io::stdout().flush().ok();

        let mut input = String::new();
        if user_stdin.read_line(&mut input).is_err() {
            break;
        }

        let input = input.trim();
        if input.is_empty() {
            continue;
        }

        if input == "exit" || input == "quit" {
            println!("\n[Client] Goodbye!");
            break;
        }

        // Prompt ပို့ခြင်း
        match conn.send_request(
            &mut stdin,
            &mut stdout,
            "session/prompt",
            json!({
                "sessionId": session_id,
                "prompt": [{"type": "text", "text": input}]
            }),
        ) {
            Ok(result) => {
                let stop_reason = result
                    .get("stopReason")
                    .and_then(|v| v.as_str())
                    .unwrap_or("unknown");
                println!("\n[Stop reason: {stop_reason}]");
            }
            Err(e) => {
                println!("\n[Client] Error: {e}");
            }
        }
    }

    // Cleanup
    child.kill().ok();
}
