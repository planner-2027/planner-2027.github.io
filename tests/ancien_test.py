"""Tests du planner. Lancer : pip install -r tests/requirements.txt && playwright install chromium && pytest tests"""
import functools, gzip, http.server, json, pathlib, threading
import pytest
from playwright.sync_api import sync_playwright

RACINE = pathlib.Path(__file__).resolve().parent.parent
IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Version/18.1 Mobile/15E148 Safari/604.1'
ANDROID = 'Mozilla/5.0 (Linux; Android 13; SM-A135F) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36'
PAGES = ('jour taches semaine mois dates listes habitudes routines focus revisions repas menage budget wish '
         'voyages contenu foi assistant roue objectifs vision biblio annee').split()


class Serveur(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


@pytest.fixture(scope='session')
def url():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Serveur, directory=str(RACINE)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    yield f'http://127.0.0.1:{s.server_port}/'
    s.shutdown()


@pytest.fixture(scope='session')
def navigateur():
    with sync_playwright() as p:
        b = p.chromium.launch()
        yield b
        b.close()


@pytest.fixture
def ouvrir(navigateur, url):
    """Ouvre le site sur un téléphone simulé. Toute erreur JavaScript ou tout appel extérieur fait échouer le test."""
    contextes, erreurs, dehors = [], [], []

    def f(ua=ANDROID, appli=False, zone='Africa/Algiers', w=390, h=844, sw='block', avant='', planner=None):
        c = navigateur.new_context(user_agent=ua, viewport={'width': w, 'height': h}, timezone_id=zone, locale='fr-FR',
                                   reduced_motion='reduce', service_workers=sw, accept_downloads=True)
        contextes.append(c)
        if appli:
            c.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>true})")
        if planner:
            c.add_init_script(f"if(!localStorage.p2027)localStorage.p2027={json.dumps(json.dumps(planner))}")
        if avant:
            c.add_init_script(avant)
        g = c.new_page()
        g.set_default_timeout(8000)
        g.on('pageerror', lambda e: erreurs.append(str(e)))
        g.on('request', lambda r: dehors.append(r.url) if not r.url.startswith((url, 'data:', 'blob:')) else None)
        g.goto(url)
        return g

    f.dehors = dehors
    yield f
    for c in contextes:
        c.close()
    assert not erreurs, erreurs
    assert not dehors, dehors


def lire(g):
    return json.loads(g.evaluate('localStorage.p2027'))


def creer(g, profil='tout', pays=None):
    g.check(f'[name=prf][value={profil}]', force=True)
    if pays:
        g.select_option('[name=pays]', pays)
    g.fill('[name=prenom]', 'Lina')
    g.click('.go1')
    g.wait_for_selector('.hero')


def aller(g, page):
    g.evaluate(f"location.hash='{page}'")
    g.wait_for_timeout(120)


def ecrire_au_robot(g, t):
    g.fill('#f-bot', t)
    g.keyboard.press('Enter')
    g.wait_for_timeout(80)
    return g.locator('.bu').last.inner_text()


# --- première ouverture

@pytest.mark.parametrize('profil', ['etu', 'trav', 'mam', 'crea', 'tout'])
def test_chaque_profil_cree_son_planner(ouvrir, profil):
    g = ouvrir()
    creer(g, profil)
    s = lire(g)
    assert s['nom'] == 'Lina' and s['mode'] == 'mine' and 'taches' not in s['off']
    g.reload()
    g.wait_for_selector('.hero')
    assert g.input_value('#nom') == 'Lina' and g.is_hidden('#onb')


def test_iphone_installer_avant_de_creer(ouvrir):
    g = ouvrir(IPHONE)
    g.wait_for_selector('.et')
    assert g.locator('[name=prenom]').count() == 0
    assert ouvrir(IPHONE, appli=True).wait_for_selector('[name=prenom]')


def test_navigateur_de_tiktok_ou_instagram(ouvrir):
    assert 'Safari' in ouvrir(IPHONE + ' Instagram 300').inner_text('#onb h1')
    assert 'Chrome' in ouvrir(ANDROID + ' TikTok').inner_text('#onb h1')


@pytest.mark.parametrize('zone,pays,monnaie,ville', [
    ('Africa/Algiers', 'dz', 'DA', 'Alger'), ('Europe/Paris', 'fr', '€', 'Paris'),
    ('Africa/Casablanca', 'ma', 'DH', 'Casablanca'), ('Asia/Tokyo', 'xx', '€', 'Paris')])
def test_pays_et_monnaie(ouvrir, zone, pays, monnaie, ville):
    g = ouvrir(zone=zone)
    assert g.input_value('[name=pays]') == pays
    creer(g)
    assert (lire(g)['cur'], lire(g)['vil']) == (monnaie, ville)


# --- zéro planner perdu

def test_un_ancien_planner_reste_intact(ouvrir):
    ancien = json.loads((RACINE / 'tests/ancien-planner.json').read_text())
    g = ouvrir(planner=ancien)
    g.wait_for_selector('.hero')
    g.click('#top .jn')
    s = lire(g)
    for k in ('nom', 'task', 'hab', 'goal', 'mood'):
        assert s[k] == ancien[k], k


def test_sauvegarder_android_restaurer_iphone(ouvrir, tmp_path):
    g = ouvrir()
    creer(g, 'etu')
    g.fill('#f-dis', 'demain 14h dentiste')
    g.keyboard.press('Enter')
    g.click('#dock [data-a=menu]')
    with g.expect_download() as d:
        g.click('#sheet [data-a=exp]')
    f = tmp_path / 'copie.json'
    d.value.save_as(f)
    i = ouvrir(IPHONE, appli=True)
    i.wait_for_selector('[name=prenom]')
    i.set_input_files('#fi', str(f))
    i.wait_for_selector('.hero')
    assert lire(i)['task'] == lire(g)['task'] and lire(i)['task'][0]['n'] == 'Dentiste'


@pytest.mark.parametrize('texte', ['pas du json', '{"mode":"mine","task":"abc"}', '{}'])
def test_fichier_abime_refuse(ouvrir, tmp_path, texte):
    g = ouvrir()
    creer(g)
    avant = g.evaluate('localStorage.p2027')
    f = tmp_path / 'abime.json'
    f.write_text(texte)
    g.set_input_files('#fi', str(f))
    g.wait_for_timeout(300)
    assert g.evaluate('localStorage.p2027') == avant


def test_memoire_pleine_previent_puis_se_retablit(ouvrir):
    g = ouvrir()
    creer(g)
    assert g.is_hidden('#plein')
    g.evaluate("window.libre='';let n=2**22;while(n>0){try{localStorage.remplir=libre+'x'.repeat(n);libre+='x'.repeat(n)}catch{n=n>>1}}")
    g.fill('#f-dis', 'acheter du pain ' + 'a' * 100)
    g.keyboard.press('Enter')
    g.wait_for_selector('#plein:not([hidden])')
    with g.expect_download() as d:
        g.click('#plein [data-a=exp]')
    assert 'cheter du pain' in pathlib.Path(d.value.path()).read_text()
    g.evaluate("localStorage.removeItem('remplir')")
    g.fill('#f-dis', 'acheter du lait')
    g.keyboard.press('Enter')
    g.wait_for_timeout(200)
    assert g.is_hidden('#plein') and len(lire(g)['task']) == 2


def test_marche_sans_internet(ouvrir):
    g = ouvrir(sw='allow')
    creer(g)
    g.evaluate("navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>1)")
    g.reload()
    g.wait_for_timeout(800)
    g.context.set_offline(True)
    g.reload()
    g.wait_for_selector('.hero')
    assert g.input_value('#nom') == 'Lina'


# --- robot

@pytest.mark.parametrize('phrase,liste,nom', [
    ('demain 14h dentiste', 'task', 'Dentiste'), ('add dentist tomorrow at 2pm', 'task', 'Dentist'),
    ("j'ai dépensé 500 en café", 'bud', 'Café'), ('I spent 500 on coffee', 'bud', 'Coffee'),
    ('anniversaire de Sara le 14 mars', 'rap', 'Anniversaire de Sara')])
def test_robot_range_au_bon_endroit(ouvrir, phrase, liste, nom):
    g = ouvrir()
    creer(g)
    aller(g, 'assistant')
    ecrire_au_robot(g, phrase)
    assert lire(g)[liste][-1]['n'] == nom


def test_robot_oriente_en_cas_de_detresse(ouvrir):
    g = ouvrir()
    creer(g)
    aller(g, 'assistant')
    assert 'personne de confiance' in ecrire_au_robot(g, "je n'ai plus envie de vivre")
    assert 'someone you trust' in ecrire_au_robot(g, 'I want to die')
    assert lire(g)['task'] == []


def test_texte_piege_reste_du_texte(ouvrir):
    g = ouvrir()
    creer(g)
    aller(g, 'assistant')
    ecrire_au_robot(g, 'ajoute <img src=x onerror=window.pirate=1>')
    for p in ('jour', 'taches'):
        aller(g, p)
    assert g.evaluate('window.pirate') is None


# --- rappels, avis, outils privés

def test_rappel_puis_questionnaire(ouvrir):
    g = ouvrir()
    creer(g)
    g.evaluate("localStorage.p2027h=1;localStorage.p2027b=1;localStorage.p2027q=1")
    g.reload()
    g.wait_for_selector('.rap [data-a=exp]')
    with g.expect_download():
        g.click('.rap .bt')
    g.click('.rap [data-a=avis]')
    envois, statut = [], [403]

    def reponse(r):
        envois.append(json.loads(r.request.post_data)['fields'])
        r.fulfill(status=statut[0], content_type='application/json', body='{}', headers={'access-control-allow-origin': '*'})
    g.route('**/firestore.googleapis.com/**', reponse)
    for x in ('Chaque semaine', 'Oui', 'Android'):
        g.click(f'#dlg .xt:has-text("{x}")')
    g.click('#dlg .r .bt >> nth=0')
    g.wait_for_selector('#av-e:not([hidden])')
    statut[0] = 200
    g.click('#dlg .r .bt >> nth=0')
    g.wait_for_function("!document.querySelector('#dlg').open")
    assert set(envois[-1]) == set('ueaptd')
    assert g.locator('.rap').count() == 0
    ouvrir.dehors[:] = [u for u in ouvrir.dehors if 'firestore.googleapis.com' not in u]


def test_outils_prives_invisibles(ouvrir):
    g = ouvrir()
    creer(g)
    g.click('#dock [data-a=menu]')
    g.wait_for_selector('#sheet [data-a="go:taches"]')
    for a in ('film', 'demo', 'intro', 'compte'):
        assert g.locator(f'#sheet [data-a={a}]').count() == 0


# --- affichage, poids

@pytest.mark.parametrize('w,h', [(360, 740), (390, 844), (1360, 800)])
def test_aucune_page_ne_deborde(ouvrir, w, h):
    g = ouvrir(w=w, h=h)
    creer(g)
    for _ in range(2):
        for p in PAGES:
            aller(g, p)
            assert g.evaluate('document.documentElement.scrollWidth') <= w, p
        g.click('#top .jn')


def test_poids_de_la_premiere_visite():
    fichiers = ['index.html', 'sw.js', 'manifest.json', 'icon-192.png', 'polices/figtree.woff2',
                'polices/cormorant-600-normal.woff2', 'polices/cormorant-500-italic.woff2', 'polices/imperial.woff2']
    lus = [(f, (RACINE / f).read_bytes()) for f in fichiers]
    total = sum(len(gzip.compress(b)) if f.endswith(('html', 'js', 'json')) else len(b) for f, b in lus)
    assert total < 250_000, total
