"""Sert dist/ et ouvre l'appli comme sur un vrai téléphone."""
import functools, http.server, pathlib, threading
RACINE = pathlib.Path(__file__).resolve().parent.parent
class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def servir(port=0):
    s = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Muet, directory=str(RACINE / "dist")))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s, f"http://127.0.0.1:{s.server_address[1]}/"
