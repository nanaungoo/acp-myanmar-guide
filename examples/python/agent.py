"""
ACP Agent - Python ဥပမာ

ဤ agent သည် ACP protocol ကို implement လုပ်ထားပြီး
user prompt များကို လက်ခံကာ response ပြန်ပေးပါသည်။

Run ရန်: python agent.py
"""

import asyncio
import json
import sys
from datetime import datetime


class ACPAgent:
    """Basic ACP Agent"""

    def __init__(self):
        self.sessions: dict[str, dict] = {}

    def handle_initialize(self, params: dict) -> dict:
        """Initialize request ကိုင်တွယ်ခြင်း"""
        client_info = params.get("clientInfo", {})
        print(f"[Agent] Client connected: {client_info.get('title', 'Unknown')}", file=sys.stderr)

        return {
            "protocolVersion": 1,
            "agentCapabilities": {
                "loadSession": True,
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
            "authMethods": [],
        }

    def handle_session_new(self, params: dict) -> dict:
        """Session အသစ် ဖန်တီးခြင်း"""
        session_id = f"sess_{int(datetime.now().timestamp())}"
        self.sessions[session_id] = {
            "history": [],
            "cwd": params.get("cwd", "."),
            "created_at": datetime.now().isoformat(),
        }
        print(f"[Agent] New session: {session_id}", file=sys.stderr)
        return {"sessionId": session_id}

    def handle_session_prompt(self, params: dict) -> dict:
        """User prompt ကိုင်တွယ်ခြင်း"""
        session_id = params.get("sessionId", "")
        prompt = params.get("prompt", [])

        # User message ဖတ်ခြင်း
        user_text = ""
        for block in prompt:
            if block.get("type") == "text":
                user_text += block.get("text", "")

        print(f"[Agent] User: {user_text}", file=sys.stderr)

        # Session history သိမ်းခြင်း
        if session_id in self.sessions:
            self.sessions[session_id]["history"].append({
                "sessionUpdate": "user_message_chunk",
                "content": {"type": "text", "text": user_text},
            })

        # Response text
        response_text = f"Hello! You said: \"{user_text}\". I'm a Python ACP agent!"

        # Session history တွင် response သိမ်းခြင်း
        if session_id in self.sessions:
            self.sessions[session_id]["history"].append({
                "sessionUpdate": "agent_message_chunk",
                "content": {"type": "text", "text": response_text},
            })

        return {
            "responseText": response_text,
            "stopReason": "end_turn",
        }

    def handle_session_load(self, params: dict) -> dict | None:
        """Session ပြန်ဖွင့်ခြင်း"""
        session_id = params.get("sessionId", "")
        session = self.sessions.get(session_id)

        if not session:
            raise Exception(f"Session not found: {session_id}")

        print(f"[Agent] Loading session: {session_id}", file=sys.stderr)

        return {
            "history": session["history"],
        }


async def main():
    """Main entry point"""
    agent = ACPAgent()
    print("[Agent] Python ACP Agent started. Waiting for connections...", file=sys.stderr)

    # Simple stdin/stdout JSON-RPC handler
    reader = asyncio.StreamReader()
    protocol = asyncio.StreamReaderProtocol(reader)
    await asyncio.get_event_loop().connect_read_pipe(lambda: protocol, sys.stdin)

    while True:
        try:
            line = await reader.readline()
            if not line:
                break

            request = json.loads(line.decode().strip())
            method = request.get("method", "")
            params = request.get("params", {})
            request_id = request.get("id")

            # Method routing
            result = None
            if method == "initialize":
                result = agent.handle_initialize(params)
            elif method == "session/new":
                result = agent.handle_session_new(params)
            elif method == "session/prompt":
                result = agent.handle_session_prompt(params)
            elif method == "session/load":
                result = agent.handle_session_load(params)

            # Response ပို့ခြင်း
            if request_id is not None:
                response = {
                    "jsonrpc": "2.0",
                    "id": request_id,
                    "result": result,
                }
                sys.stdout.write(json.dumps(response) + "\n")
                sys.stdout.flush()

        except json.JSONDecodeError:
            print("[Agent] Invalid JSON received", file=sys.stderr)
        except Exception as e:
            print(f"[Agent] Error: {e}", file=sys.stderr)
            if request_id is not None:
                error_response = {
                    "jsonrpc": "2.0",
                    "id": request_id,
                    "error": {"code": -32603, "message": str(e)},
                }
                sys.stdout.write(json.dumps(error_response) + "\n")
                sys.stdout.flush()


if __name__ == "__main__":
    asyncio.run(main())
