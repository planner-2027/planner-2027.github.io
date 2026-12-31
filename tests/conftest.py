import json, re, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import pytest
from playwright.sync_api import sync_playwright
from exemple import planner
from outils import RACINE, servir

IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Version/18.1 Mobile/15E148 Safari/604.1"
ANDROID = "Mozilla/5.0 (Linux; Android 13; SM-A135F) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36"
MARDI = "2027-01-05T10:20:00+01:00"

@pytest.fixture(scope="session")
def url():
    if not (RACINE / "dist/index.html").exists(): pytest.exit("Lance d'abord : npm run build")
    s, u = servir(); yield u; s.shutdown()

@pytest.fixture(scope="session")
def navigateur():
    with sync_playwright() as p:
        b = p.chromium.launch(); yield b; b.close()

def importer(g, contenu=None):
    """Passe par le vrai bouton de restauration."""
    deja = g.locator("#menu").count()
    if deja: g.evaluate("location.hash = '/moi/sauvegarde'")
    g.locator("#copie").set_input_files({"name": "copie.json", "mimeType": "application/json", "buffer": json.dumps(contenu or planner()).encode()})
    if deja: g.get_by_role("button", name="Remplacer", exact=True).click()
    g.get_by_text("Planner restauré").wait_for()
    for _ in range(100):
        if g.evaluate("location.hash") == "#/": break
        g.wait_for_timeout(20)

def aller(g, r):
    g.evaluate("r => { location.hash = '/' + r }", r); g.locator("main.page:not([aria-busy])").wait_for(); g.wait_for_timeout(60)

@pytest.fixture
def ouvrir(navigateur, url):
    """Ouvre l'appli sur un téléphone simulé. Une erreur JavaScript ou un appel extérieur fait échouer le test."""
    contextes, erreurs, dehors = [], [], []
    def f(ua=ANDROID, appli=True, zone="Africa/Algiers", w=390, h=844, avant="", plein=False, heure=MARDI, langue="fr-FR", sw="block"):
        c = navigateur.new_context(user_agent=ua, viewport={"width": w, "height": h}, timezone_id=zone, locale=langue, reduced_motion="reduce", service_workers=sw)
        contextes.append(c)
        if appli: c.add_init_script("Object.defineProperty(navigator, 'standalone', { get: () => true })")
        if avant: c.add_init_script(avant)
        c.route(re.compile(r"^https?://(?!127\.0\.0\.1)"), lambda r: (dehors.append(r.request.url), r.fulfill(status=503, body="{}", headers={"access-control-allow-origin": "*"})))
        g = c.new_page(); g.set_default_timeout(5000)
        if heure: g.clock.set_fixed_time(heure)
        g.on("pageerror", lambda e: erreurs.append(str(e)))
        g.on("console", lambda m: erreurs.append(m.text) if m.type == "error" else None)
        g.goto(url); g.locator("main").wait_for()
        if plein: importer(g); aller(g, "")
        return g
    f.erreurs, f.dehors = erreurs, dehors
    yield f
    for c in contextes: c.close()
    assert not erreurs, erreurs
    assert not dehors, dehors
