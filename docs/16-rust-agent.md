# ၁၆။ Rust Agent ရေးခြင်း

## Rust SDK Installation

`Cargo.toml` တွင် ထည့်ပါ-

```toml
[package]
name = "my-acp-agent"
version = "0.1.0"
edition = "2021"

[dependencies]
agent-client-protocol = "0.4"
tokio = { version = "1", features = ["full"] }
serde_json = "1"
```

## Basic Rust Agent

### src/main.rs

```rust
use agent_client_protocol::{
    AgentSideConnection, InitializeParams, InitializeResult,
    SessionNewParams, SessionNewResult, SessionPromptParams,
    SessionPromptResult, StopReason,
};
use std::io;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    // Agent connection ဖန်တီးခြင်း
    let agent = AgentSideConnection::new(io::stdin(), io::stdout());

    // Initialize handler
    agent
        .on_initialize(|params: InitializeParams| async move {
            eprintln!(
                "Client connected: {:?}",
                params.client_info.as_ref().map(|c| c.title.as_str())
            );

            Ok(InitializeResult {
                protocol_version: 1,
                agent_capabilities: Default::default(),
                agent_info: Some(AgentInfo {
                    name: "my-rust-agent".to_string(),
                    title: "My Rust Agent".to_string(),
                    version: "1.0.0".to_string(),
                }),
                auth_methods: vec![],
            })
        })
        .await;

    // Session new handler
    agent
        .on_session_new(|params: SessionNewParams| async move {
            let session_id = format!("sess_{}", chrono::Utc::now().timestamp());
            eprintln!("New session: {session_id}, cwd: {:?}", params.cwd);
            Ok(SessionNewResult { session_id })
        })
        .await;

    // Session prompt handler
    agent
        .on_session_prompt(|params: SessionPromptParams| async move {
            let session_id = params.session_id.clone();

            // User message ဖတ်ခြင်း
            let user_text: String = params
                .prompt
                .iter()
                .filter_map(|block| match block {
                    ContentBlock::Text(text) => Some(text.text.clone()),
                    _ => None,
                })
                .collect::<Vec<_>>()
                .join("\n");

            eprintln!("User: {user_text}");

            // Agent response ပို့ခြင်း
            agent
                .send_update(
                    &session_id,
                    SessionUpdate::AgentMessageChunk {
                        content: ContentBlock::Text(TextContent {
                            text: format!("You said: '{user_text}'. I'm a Rust ACP agent!"),
                            annotations: None,
                        }),
                    },
                )
                .await?;

            Ok(SessionPromptResult {
                stop_reason: StopReason::EndTurn,
            })
        })
        .await;

    // Agent run ခြင်း
    agent.run().await?;

    Ok(())
}
```

## Tool Call ပါဝင်သော Rust Agent

```rust
use agent_client_protocol::*;
use std::fs;

async fn handle_prompt_with_tools(
    agent: &AgentSideConnection,
    params: SessionPromptParams,
) -> Result<SessionPromptResult, Box<dyn std::error::Error>> {
    let session_id = &params.session_id;
    let cwd = params.cwd.as_deref().unwrap_or(".");

    // Plan ပို့ခြင်း
    agent
        .send_update(
            session_id,
            SessionUpdate::Plan {
                entries: vec![PlanEntry {
                    content: "Read project files".to_string(),
                    priority: Priority::High,
                    status: Status::Pending,
                }],
            },
        )
        .await?;

    // Tool call ဖန်တီးခြင်း
    let tool_call_id = format!("call_{}", chrono::Utc::now().timestamp_millis());

    agent
        .send_update(
            session_id,
            SessionUpdate::ToolCall {
                tool_call_id: tool_call_id.clone(),
                title: "Reading README".to_string(),
                kind: ToolKind::Read,
                status: ToolCallStatus::Pending,
                content: vec![],
                locations: vec![],
                raw_input: None,
                raw_output: None,
            },
        )
        .await?;

    // Permission တောင်းခြင်း
    let permission = agent
        .request_permission(
            session_id,
            ToolCallUpdate {
                tool_call_id: tool_call_id.clone(),
                ..Default::default()
            },
            vec![
                PermissionOption {
                    option_id: "allow".to_string(),
                    name: "Allow".to_string(),
                    kind: PermissionOptionKind::AllowOnce,
                },
                PermissionOption {
                    option_id: "reject".to_string(),
                    name: "Reject".to_string(),
                    kind: PermissionOptionKind::RejectOnce,
                },
            ],
        )
        .await?;

    if let PermissionOutcome::Selected { option_id } = permission.outcome {
        if option_id == "allow" {
            // In_progress
            agent
                .send_update(
                    session_id,
                    SessionUpdate::ToolCallUpdate {
                        tool_call_id: tool_call_id.clone(),
                        status: Some(ToolCallStatus::InProgress),
                        ..Default::default()
                    },
                )
                .await?;

            // ဖိုင်ဖတ်ခြင်း
            let readme_path = format!("{cwd}/README.md");
            let content = fs::read_to_string(&readme_path).unwrap_or_else(|_| "Not found".to_string());

            // Completed
            agent
                .send_update(
                    session_id,
                    SessionUpdate::ToolCallUpdate {
                        tool_call_id: tool_call_id.clone(),
                        status: Some(ToolCallStatus::Completed),
                        content: vec![ToolCallContent::Content {
                            content: ContentBlock::Text(TextContent {
                                text: content,
                                annotations: None,
                            }),
                        }],
                        ..Default::default()
                    },
                )
                .await?;
        }
    }

    // Agent response
    agent
        .send_update(
            session_id,
            SessionUpdate::AgentMessageChunk {
                content: ContentBlock::Text(TextContent {
                    text: "I've read the project files.".to_string(),
                    annotations: None,
                }),
            },
        )
        .await?;

    Ok(SessionPromptResult {
        stop_reason: StopReason::EndTurn,
    })
}
```

## Error Handling

```rust
use agent_client_protocol::ErrorCode;

match agent
    .session_prompt(params)
    .await
{
    Ok(result) => {
        println!("Stop reason: {:?}", result.stop_reason);
    }
    Err(AcpError {
        code: ErrorCode::MethodNotFound,
        message,
    }) => {
        eprintln!("Method not found: {message}");
    }
    Err(AcpError {
        code: ErrorCode::InvalidParams,
        message,
    }) => {
        eprintln!("Invalid params: {message}");
    }
    Err(e) => {
        eprintln!("Error: {e}");
    }
}
```

## Run ခြင်း

```bash
cargo run
```

## နောက်တစ်ဆင့်

- [MCP Integration](17-mcp-integration.md) ကို ဆက်လေ့လာပါ
