# SPDX-License-Identifier: Apache-2.0
"""Anchoris MCP example. Python 3.10+. Default: discover tools only."""
import argparse
import json
import subprocess
import sys

def requests(tool=None, arguments=None):
    def message(method, params, number=None):
        data = dict(jsonrpc="2.0", method=method, params=params)
        if number is not None:
            data["id"] = number
        return data
    yield message("initialize", dict(protocolVersion="2025-06-18", capabilities={},
        clientInfo=dict(name="anchoris-example", version="0.1")), 1)
    yield message("notifications/initialized", {})
    yield message("tools/list", {}, 2)
    if tool:
        yield message("tools/call", dict(name=tool, arguments=arguments), 3)

def run():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--app", default="/Applications/Anchoris.app/Contents/MacOS/Anchoris")
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--history", metavar="RELATIVE_PATH")
    group.add_argument("--search", metavar="QUERY")
    group.add_argument("--skill", metavar="INSTALLED_ID")
    group.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    tool, params = None, {}
    if args.history:
        tool, params = "history", {"path":args.history}
    elif args.search:
        tool, params = "search", {"query":args.search, "limit":5}
    elif args.skill:
        tool, params = "skill_get", {"id":args.skill}
    stream = "".join(json.dumps(m)+"\n" for m in requests(tool, params))
    if args.dry_run:
        print(stream, end="")
        return
    result = subprocess.run([args.app,"mcp"], input=stream, text=True,
                            capture_output=True, timeout=45, check=True)
    replies = {m["id"]:m for m in map(json.loads,result.stdout.splitlines()) if "id" in m}
    for i in ([1,2,3] if tool else [1,2]):
        if i not in replies or "error" in replies[i] or replies[i]["result"].get("isError"):
            sys.exit("Request failed. Check the app, connection and workspace permissions.")
    if tool:
        print(json.dumps(replies[3]["result"], indent=2, ensure_ascii=True))
    else:
        print(json.dumps([t["name"] for t in replies[2]["result"]["tools"]]))

if __name__ == "__main__":
    run()
