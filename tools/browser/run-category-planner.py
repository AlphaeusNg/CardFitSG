"""Serve the repository on a temporary loopback port for the Chromium journey."""

import os
import subprocess
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.request import urlopen

with ThreadingHTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler) as server:
    url = f"http://127.0.0.1:{server.server_port}/"
    thread = Thread(target=server.serve_forever)
    thread.start()
    try:
        with urlopen(url, timeout=5) as response:
            response.read()
        result = subprocess.run(
            ["node", "tools/browser/category-planner.mjs"],
            env={**os.environ, "CARDFIT_URL": url},
        )
    finally:
        server.shutdown()
        thread.join()

raise SystemExit(result.returncode)
