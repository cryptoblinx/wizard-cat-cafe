"""Tiny static server for local play-testing. Usage: python bin/serve.py [port] [host]

The host defaults to this computer only. Pass 0.0.0.0 to let a phone on the same wifi play.
"""
import http.server
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_PORT = 5173
DEFAULT_HOST = '127.0.0.1'

MIME_TYPES = {
    '.js': 'text/javascript',
    '.mjs': 'text/javascript',
    '.css': 'text/css',
    '.html': 'text/html; charset=utf-8',
    '.glb': 'model/gltf-binary',
    '.json': 'application/json',
}


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, **MIME_TYPES}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        if self.path in ('/', '/index.html'):
            self.send_response(302)
            self.send_header('Location', '/src/')
            self.end_headers()
            return
        super().do_GET()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_PORT
    host = sys.argv[2] if len(sys.argv) > 2 else DEFAULT_HOST
    with http.server.ThreadingHTTPServer((host, port), Handler) as server:
        print(f'Serving {ROOT} at http://{host}:{port}/', flush=True)
        server.serve_forever()


if __name__ == '__main__':
    main()
