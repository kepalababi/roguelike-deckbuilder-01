"""Render the four entry screenshots with headless Chrome.

Serves game/ on a local port, loads each ?shot= pose from shots.json at
1280x720, and fails loudly if a shot is missing or over the 256 KiB cap.
The poses stage real mid-run states through the game's own state code.
"""
import functools
import http.server
import json
import subprocess
import sys
import threading
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CHROME = "/home/hatch/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome"
PORT = 8097


def main() -> int:
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT / "game"))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    shots = json.loads((ROOT / "shots.json").read_text())
    (ROOT / "screenshots").mkdir(exist_ok=True)
    for shot in shots:
        out = ROOT / "screenshots" / shot["name"]
        cmd = [CHROME, "--headless=new", "--no-sandbox", "--disable-gpu",
               "--window-size=1280,720", "--hide-scrollbars",
               "--virtual-time-budget=5000",
               f"--screenshot={out}", f"http://127.0.0.1:{PORT}/{shot['query']}"]
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=90)
        if not out.exists():
            print(f"FAILED {shot['name']}: {result.stdout} {result.stderr}")
            return 1
        size = out.stat().st_size
        print(f"{shot['name']}: {size} bytes")
        if size > 262144:
            print("  OVER 256 KiB")
            return 1
    server.shutdown()
    print("all shots ok")
    return 0


if __name__ == "__main__":
    sys.exit(main())
