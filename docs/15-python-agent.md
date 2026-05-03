# ၁၅။ Python Agent ရေးခြင်း

## Python SDK Installation

```bash
pip install agent-client-protocol
```

## Basic Python Agent

### agent.py

```python
import asyncio
import sys
from agent_client_protocol import AgentSideConnection, SessionId

# Session များ သိမ်းဆည်းခြင်း
sessions: dict[str, list] = {}


async def main():
    # Agent connection ဖန်တီးခြင်း
    agent = AgentSideConnection(
        stdin=sys.stdin.buffer,
        stdout=sys.stdout.buffer,

        # Initialize
        initialize=lambda params: {
            "protocolVersion": 1,
            "agentCapabilities": {
                "loadSession": False,
                "promptCapabilities": {
                    "image": False,
                    "audio": False,
                    "embeddedContext": True,
                },
            },
            "agentInfo": {
                "name": "my-python-agent",
                "title": "My Python Agent",
                "version": "1.0.0",
            },
        },

        # Session အသစ် ဖန်တီးခြင်း
        session_new=lambda params: {
            "sessionId": f"sess_{asyncio.get_event_loop().time():.0f}"
        },

        # Prompt ကိုင်တွယ်ခြင်း
        session_prompt=session_prompt_handler,
    )

    # Agent run ခြင်း
    await agent.run()


async def session_prompt_handler(params):
    session_id = params["sessionId"]

    # User message ဖတ်ခြင်း
    user_text = ""
    for block in params.get("prompt", []):
        if block.get("type") == "text":
            user_text += block.get("text", "")

    print(f"User: {user_text}", file=sys.stderr)

    # Plan ပို့ခြင်း
    await agent.send_update(
        session_id=session_id,
        update={
            "sessionUpdate": "plan",
            "entries": [
                {"content": "Process user input", "priority": "high", "status": "in_progress"},
                {"content": "Generate response", "priority": "medium", "status": "pending"},
            ],
        },
    )

    # Agent response ပို့ခြင်း
    await agent.send_update(
        session_id=session_id,
        update={
            "sessionUpdate": "agent_message_chunk",
            "content": {
                "type": "text",
                "text": f"You said: '{user_text}'. I'm a Python ACP agent!",
            },
        },
    )

    return {"stopReason": "end_turn"}


if __name__ == "__main__":
    asyncio.run(main())
```

## Tool Call ပါဝင်သော Python Agent

```python
import asyncio
import os
from pathlib import Path


async def session_prompt_with_tools(agent, params):
    session_id = params["sessionId"]
    cwd = params.get("cwd", ".")

    user_text = extract_text(params.get("prompt", []))

    # Tool call ဖန်တီးခြင်း
    tool_call_id = f"call_{asyncio.get_event_loop().time():.0f}"

    await agent.send_update(
        session_id=session_id,
        update={
            "sessionUpdate": "tool_call",
            "toolCallId": tool_call_id,
            "title": "Reading project files",
            "kind": "read",
            "status": "pending",
        },
    )

    # Permission တောင်းခြင်း
    permission = await agent.request_permission(
        session_id=session_id,
        tool_call={"toolCallId": tool_call_id},
        options=[
            {"optionId": "allow", "name": "Allow", "kind": "allow_once"},
            {"optionId": "reject", "name": "Reject", "kind": "reject_once"},
        ],
    )

    if permission.get("outcome", {}).get("optionId") == "allow":
        # In_progress
        await agent.send_update(
            session_id=session_id,
            update={
                "sessionUpdate": "tool_call_update",
                "toolCallId": tool_call_id,
                "status": "in_progress",
            },
        )

        # ဖိုင်ဖတ်ခြင်း
        readme_path = Path(cwd) / "README.md"
        try:
            content = readme_path.read_text(encoding="utf-8")
        except FileNotFoundError:
            content = "README.md not found"

        # Completed
        await agent.send_update(
            session_id=session_id,
            update={
                "sessionUpdate": "tool_call_update",
                "toolCallId": tool_call_id,
                "status": "completed",
                "content": [
                    {"type": "content", "content": {"type": "text", "text": content}}
                ],
            },
        )

    # Agent response
    await agent.send_update(
        session_id=session_id,
        update={
            "sessionUpdate": "agent_message_chunk",
            "content": {"type": "text", "text": "I've read the project files for you."},
        },
    )

    return {"stopReason": "end_turn"}


def extract_text(prompt_blocks: list) -> str:
    """Prompt blocks မှ text content ကို extract လုပ်ခြင်း"""
    texts = []
    for block in prompt_blocks:
        if block.get("type") == "text":
            texts.append(block.get("text", ""))
        elif block.get("type") == "resource":
            resource = block.get("resource", {})
            if resource.get("text"):
                texts.append(f"[File: {resource.get('uri', 'unknown')}]\n{resource['text']}")
    return "\n".join(texts)
```

## MCP Server ချိတ်ဆက်သော Python Agent

```python
import asyncio
import json


async def session_new_with_mcp(params):
    """MCP servers ချိတ်ဆက်ခြင်း"""
    mcp_servers = params.get("mcpServers", [])

    for server_config in mcp_servers:
        name = server_config.get("name")
        command = server_config.get("command")
        args = server_config.get("args", [])
        env = server_config.get("env", [])

        print(f"Connecting to MCP server: {name}", file=sys.stderr)
        print(f"  Command: {command} {' '.join(args)}", file=sys.stderr)

        # MCP server connection logic here
        # ...

    session_id = f"sess_{asyncio.get_event_loop().time():.0f}"
    return {"sessionId": session_id}
```

## Session Persistence ပါဝင်သော Python Agent

```python
import json
from pathlib import Path

SESSIONS_DIR = Path("./sessions")


def save_session(session_id: str, history: list):
    """Session history ကို file တွင် သိမ်းဆည်းခြင်း"""
    SESSIONS_DIR.mkdir(exist_ok=True)
    session_file = SESSIONS_DIR / f"{session_id}.json"
    session_file.write_text(json.dumps(history, indent=2))


def load_session(session_id: str) -> list:
    """Session history ကို file မှ ပြန်ဖတ်ခြင်း"""
    session_file = SESSIONS_DIR / f"{session_id}.json"
    if session_file.exists():
        return json.loads(session_file.read_text())
    return []


async def session_load_handler(params):
    """Session ပြန်ဖွင့်ခြင်း"""
    session_id = params["sessionId"]
    history = load_session(session_id)

    # History replay
    for entry in history:
        await agent.send_update(session_id=session_id, update=entry)

    return None  # load ပြီးကြောင်း


async def session_prompt_with_persistence(agent, params):
    session_id = params["sessionId"]

    # User message သိမ်းခြင်း
    user_entry = {
        "sessionUpdate": "user_message_chunk",
        "content": {"type": "text", "text": extract_text(params.get("prompt", []))},
    }

    history = load_session(session_id)
    history.append(user_entry)

    # Response
    response_entry = {
        "sessionUpdate": "agent_message_chunk",
        "content": {"type": "text", "text": "Response from persistent agent"},
    }
    history.append(response_entry)
    save_session(session_id, history)

    await agent.send_update(session_id=session_id, update=response_entry)

    return {"stopReason": "end_turn"}
```

## Embedded Content ကိုင်တွယ်ခြင်း

```python
def extract_embedded_resources(prompt_blocks: list) -> list[dict]:
    """Embedded resources များကို extract လုပ်ခြင်း"""
    resources = []
    for block in prompt_blocks:
        if block.get("type") == "resource":
            resource = block.get("resource", {})
            resources.append({
                "uri": resource.get("uri"),
                "mime_type": resource.get("mimeType"),
                "text": resource.get("text"),
                "blob": resource.get("blob"),
            })
    return resources


async def analyze_code(params):
    """Embedded code ကို analyze လုပ်ခြင်း"""
    resources = extract_embedded_resources(params.get("prompt", []))

    for resource in resources:
        if resource["text"]:
            print(f"Analyzing: {resource['uri']}", file=sys.stderr)
            # Code analysis logic here
            # ...
```

## နောက်တစ်ဆင့်

- [Rust Agent ရေးခြင်း](16-rust-agent.md) ကို ဆက်လေ့လာပါ
