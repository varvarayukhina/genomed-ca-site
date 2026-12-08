"""Локальный просмотр: python3 serve.py → http://127.0.0.1:8765 (без кэша)."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class NoStore(SimpleHTTPRequestHandler):
    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    handler = partial(NoStore, directory=str(Path(__file__).parent))
    ThreadingHTTPServer(("127.0.0.1", 8765), handler).serve_forever()
