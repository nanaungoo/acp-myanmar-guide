/// ACP Agent - Rust ဥပမာ
///
/// ဤ agent သည် ACP protocol ကို implement လုပ်ထားပြီး
/// user prompt များကို လက်ခံကာ response ပြန်ပေးပါသည်။
///
/// Run ရန်: cargo run

use serde_json::{json, Value};
use std::collections::HashMap;
use std::io::{self, BufRead, Write};

struct Session {
    history: Vec<Value>,
    cwd: String,
    created_at: String,
}

struct Agent {
    sessions: HashMap<String, Session>,
}

impl Agent {
    fn new() -> Self {
        Self {
            sessions: HashMap::new(),
        }
    }

    fn handle_initialize(&self, params: &Value) -> Value {
        let client_info = params.get("clientInfo").unwrap_or(&json!({}));
        let title = client_info
            .get("title")
            .and_then(|v| v.as_str())
            .unwrap_or("Unknown");
        eprintln!("[Agent] Client connected: {title}");

        json!({
            "protocolVersion": 1,
            "agentCapabilities": {
                "loadSession": true,
                "promptCapabilities": {
                    "image": false,
                    "audio": false,
                    "embeddedContext": true,
                },
            },
            "agentInfo": {
                "name": "my-rust-agent",
                "title": "My Rust Agent",
                "version": "1.0.0",
            },
            "authMethods": []
        })
    }

    fn handle_session_new(&mut self, params: &Value) -> Value {
        let session_id = format!(
            "sess_{}",
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_secs()
        );

        let cwd = params
            .get("cwd")
            .and_then(|v| v.as_str())
            .unwrap_or(".")
            .to_string();

        self.sessions.insert(
            session_id.clone(),
            Session {
                history: Vec::new(),
                cwd,
                created_at: chrono::Utc::now().to_rfc3339(),
            },
        );

        eprintln!("[Agent] New session: {session_id}");
        json!({ "sessionId": session_id })
    }

    fn handle_session_prompt(&mut self, params: &Value) -> Value {
        let session_id = params
            .get("sessionId")
            .and_then(|v| v.as_str())
            .unwrap_or("");

        let prompt = params
            .get("prompt")
            .and_then(|v| v.as_array())
            .cloned()
            .unwrap_or_default();

        // User message ဖတ်ခြင်း
        let user_text: String = prompt
            .iter()
            .filter(|block| block.get("type").and_then(|v| v.as_str()) == Some("text"))
            .filter_map(|block| block.get("text").and_then(|v| v.as_str()))
            .collect::<Vec<_>>()
            .join("\n");

        eprintln!("[Agent] User: {user_text}");

        // Session history သိမ်းခြင်း
        if let Some(session) = self.sessions.get_mut(session_id) {
            session.history.push(json!({
                "sessionUpdate": "user_message_chunk",
                "content": {"type": "text", "text": user_text}
            }));
        }

        // Response
        let response_text = format!(
            "Hello! You said: \"{user_text}\". I'm a Rust ACP agent!"
        );

        // Session history တွင် response သိမ်းခြင်း
        if let Some(session) = self.sessions.get_mut(session_id) {
            session.history.push(json!({
                "sessionUpdate": "agent_message_chunk",
                "content": {"type": "text", "text": response_text}
            }));
        }

        json!({
            "stopReason": "end_turn"
        })
    }
}

fn main() {
    let mut agent = Agent::new();
    eprintln!("[Agent] Rust ACP Agent started. Waiting for connections...");

    let stdin = io::stdin();
    let stdout = io::stdout();

    for line in stdin.lock().lines() {
        let line = match line {
            Ok(l) => l,
            Err(_) => break,
        };

        let request: Value = match serde_json::from_str(&line) {
            Ok(r) => r,
            Err(e) => {
                eprintln!("[Agent] Invalid JSON: {e}");
                continue;
            }
        };

        let method = request
            .get("method")
            .and_then(|v| v.as_str())
            .unwrap_or("");
        let params = request.get("params").cloned().unwrap_or(json!({}));
        let request_id = request.get("id").cloned();

        // Method routing
        let result = match method {
            "initialize" => agent.handle_initialize(&params),
            "session/new" => agent.handle_session_new(&params),
            "session/prompt" => agent.handle_session_prompt(&params),
            _ => {
                if let Some(id) = request_id {
                    let error_response = json!({
                        "jsonrpc": "2.0",
                        "id": id,
                        "error": {
                            "code": -32601,
                            "message": format!("Method not found: {method}")
                        }
                    });
                    let mut out = stdout.lock();
                    writeln!(out, "{}", serde_json::to_string(&error_response).unwrap()).ok();
                    out.flush().ok();
                }
                continue;
            }
        };

        // Response ပို့ခြင်း
        if let Some(id) = request_id {
            let response = json!({
                "jsonrpc": "2.0",
                "id": id,
                "result": result
            });
            let mut out = stdout.lock();
            writeln!(out, "{}", serde_json::to_string(&response).unwrap()).ok();
            out.flush().ok();
        }
    }
}
