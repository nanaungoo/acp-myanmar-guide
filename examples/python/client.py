"""
ACP Client - Python ဥပမာ

ဤ client သည် ACP agent ကို subprocess အဖြစ် run ပြီး
user input ဖတ်ကာ prompt ပို့ပေးပါသည်။

Run ရန်: python client.py
"""

import asyncio
import json
import sys
from typing import Any


class ACPClient:
    """Basic ACP Client"""

    def __init__(self, agent_command: str = "python agent.py"):
        self.agent_command = agent_command
        self.process: asyncio.subprocess.Process | None = None
        self.request_id = 0
        self.pending_requests: dict[int, asyncio.Future] = {}

    async def start(self):
        """Agent subprocess စတင်ခြင်း"""
        self.process = await asyncio.create_subprocess_shell(
            self.agent_command,
            stdin=asyncio.subprocess.PIPE,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        # stderr reader
        asyncio.create_task(self._read_stderr())

    async def _read_stderr(self):
        """Agent stderr ဖတ်ခြင်း"""
        if self.process and self.process.stderr:
            async for line in self.process.stderr:
                print(f"[Agent] {line.decode().strip()}", file=sys.stderr)

    async def send_request(self, method: str, params: dict[str, Any] = None) -> Any:
        """JSON-RPC request ပို့ခြင်း"""
        self.request_id += 1
        request = {
            "jsonrpc": "2.0",
            "id": self.request_id,
            "method": method,
            "params": params or {},
        }

        if not self.process or not self.process.stdin:
            raise Exception("Agent not started")

        # Request ပို့ခြင်း
        self.process.stdin.write(json.dumps(request).encode() + b"\n")
        await self.process.stdin.drain()

        # Response စောင့်ခြင်း
        if self.process.stdout:
            line = await self.process.stdout.readline()
            response = json.loads(line.decode().strip())

            if "error" in response:
                raise Exception(f"RPC Error: {response['error']}")

            return response.get("result")

        return None

    async def send_notification(self, method: str, params: dict[str, Any] = None):
        """JSON-RPC notification ပို့ခြင်း"""
        notification = {
            "jsonrpc": "2.0",
            "method": method,
            "params": params or {},
        }

        if self.process and self.process.stdin:
            self.process.stdin.write(json.dumps(notification).encode() + b"\n")
            await self.process.stdin.drain()

    async def initialize(self) -> dict:
        """Initialize request"""
        return await self.send_request("initialize", {
            "protocolVersion": 1,
            "clientCapabilities": {
                "fs": {"readTextFile": True, "writeTextFile": True},
                "terminal": True,
            },
            "clientInfo": {
                "name": "my-python-client",
                "title": "My Python Client",
                "version": "1.0.0",
            },
        })

    async def session_new(self, cwd: str = ".") -> dict:
        """Session အသစ် ဖန်တီးခြင်း"""
        return await self.send_request("session/new", {
            "cwd": cwd,
            "mcpServers": [],
        })

    async def session_prompt(self, session_id: str, text: str) -> dict:
        """User prompt ပို့ခြင်း"""
        return await self.send_request("session/prompt", {
            "sessionId": session_id,
            "prompt": [{"type": "text", "text": text}],
        })

    async def close(self):
        """Agent process ပိတ်ခြင်း"""
        if self.process:
            self.process.terminate()
            await self.process.wait()


async def main():
    """Main entry point"""
    print("=== ACP Client (Python) ===\n")

    client = ACPClient()

    # Agent စတင်ခြင်း
    print("[Client] Starting agent...")
    await client.start()

    # Initialize
    print("[Client] Connecting to agent...")
    init_result = await client.initialize()
    agent_info = init_result.get("agentInfo", {})
    print(f"[Client] Connected to: {agent_info.get('title', 'Unknown')}")
    print(f"[Client] Version: {agent_info.get('version', 'Unknown')}")

    # Session ဖန်တီးခြင်း
    print("\n[Client] Creating session...")
    session = await client.session_new(cwd=".")
    session_id = session.get("sessionId", "")
    print(f"[Client] Session ID: {session_id}")

    # User input loop
    print("\n[Client] Ready! Type your message (or 'exit' to quit):\n")

    while True:
        try:
            user_input = input("You: ").strip()

            if user_input.lower() in ("exit", "quit"):
                print("\n[Client] Goodbye!")
                break

            if not user_input:
                continue

            # Prompt ပို့ခြင်း
            print("\nAgent: ", end="")
            result = await client.session_prompt(session_id, user_input)
            stop_reason = result.get("stopReason", "unknown")
            print(f"\n[Stop reason: {stop_reason}]")

        except KeyboardInterrupt:
            print("\n\n[Client] Interrupted!")
            break
        except EOFError:
            break

    await client.close()


if __name__ == "__main__":
    asyncio.run(main())
