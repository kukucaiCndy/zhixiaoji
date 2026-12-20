#!/usr/bin/env python3
"""Send HTML designs to Pixso MCP via code_to_design tool."""
import json
import urllib.request
import sys

MCP_URL = "http://<MCP_HOST>:<PORT>/mcp"

def get_session():
    """Initialize MCP session and return session ID."""
    req = urllib.request.Request(
        MCP_URL,
        data=json.dumps({
            "jsonrpc": "2.0",
            "method": "initialize",
            "params": {
                "protocolVersion": "2024-11-05",
                "capabilities": {},
                "clientInfo": {"name": "trae", "version": "1.0"}
            },
            "id": 1
        }).encode(),
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream"
        },
        method="POST"
    )
    resp = urllib.request.urlopen(req)
    session_id = resp.headers.get("mcp-session-id")
    print(f"Session ID: {session_id}")
    return session_id

def send_code_to_design(session_id, html_str, label):
    """Send HTML to Pixso via code_to_design."""
    req = urllib.request.Request(
        MCP_URL,
        data=json.dumps({
            "jsonrpc": "2.0",
            "method": "tools/call",
            "params": {
                "name": "code_to_design",
                "arguments": {
                    "htmlStr": html_str
                }
            },
            "id": 2
        }).encode(),
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream",
            "mcp-session-id": session_id
        },
        method="POST"
    )
    try:
        resp = urllib.request.urlopen(req)
        body = resp.read().decode()
        print(f"[{label}] Response: {body[:500]}...")
        return True
    except Exception as e:
        print(f"[{label}] Error: {e}")
        return False

def main():
    if len(sys.argv) < 3:
        print("Usage: python3 send_to_pixso.py <html_file> <label>")
        sys.exit(1)

    html_file = sys.argv[1]
    label = sys.argv[2]

    with open(html_file, 'r', encoding='utf-8') as f:
        html_str = f.read()

    session_id = get_session()
    if not session_id:
        print("Failed to get session")
        sys.exit(1)

    success = send_code_to_design(session_id, html_str, label)
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()