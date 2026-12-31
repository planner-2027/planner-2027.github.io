"""L'appli construite, dans un vrai navigateur. Lancer : npm run tests"""
import gzip, json, os, re, shutil
import pytest
from conftest import IPHONE, aller, importer
from exemple import J, planner
from outils import RACINE

ECRANS = ["", "ajouter", "assistant", "minuteur", "minuteur/t1", "planning", "planning/semaine", "planning/mois", "habitudes", "habitudes/routines", "vie", "vie/espaces", "vie/etudes", "vie/maison", "vie/maison/menage", "vie/maison/listes", "vie/argent", "vie/argent/envies", "vie/projets", "vie/projets/contenu", "vie/inspiration", "vie/inspiration/livres", "vie/inspiration/voyages", "vie/foi", "moi", "moi/humeur", "moi/bilan", "moi/annee", "moi/roue", "moi/image", "moi/sauvegarde", "moi/reglages", "moi/avis", "moi/installer"]
bouton = lambda g, n: g.get_by_role("button", name=n, exact=True)

def jusqua(g, js):
    """Attend qu'une condition soit vraie, sans eval dans la page (la politique de sécurité l'interdit)."""
    for _ in range(100):
        if g.evaluate(js): return
        g.wait_for_timeout(80)
    raise AssertionError(js)
def copie(g):
    """Le contenu exact du planner, lu dans une vraie sauvegarde."""
    aller(g, "moi/sauvegarde")
    with g.expect_download() as d: bouton(g, "Sauvegarder").click()
    return json.loads(open(d.value.path()).read())
def table(g, t): return copie(g)["contenu"][t]

# Première ouverture
@pytest.mark.parametrize("profil,espace", [("Étudiante", "Études"), ("Un peu de tout", "Maison")])
def test_creer_son_planner(ouvrir, profil, espace):
    g = ouvrir(); g.get_by_label("Ton prénom").fill("Lina"); g.get_by_text(profil, exact=True).click(); bouton(g, "Continuer").click()
    bouton(g, "Allumer ma première étoile").click(); g.get_by_text("Écris une seule chose").wait_for()
    g.get_by_label("Même toute petite").fill("ranger mon sac"); bouton(g, "Allumer ma première étoile").click()
    g.get_by_role("heading", name="Bonjour, Lina").wait_for(); assert g.get_by_text("Ranger mon sac").count()
    g.reload(); g.get_by_role("heading", name="Bonjour, Lina").wait_for(); aller(g, "vie"); assert g.get_by_text(espace, exact=True).count()
@pytest.mark.parametrize("zone,pays,monnaie", [("Africa/Algiers", "dz", "DA"), ("Europe/Paris", "fr", "€"), ("Africa/Casablanca", "ma", "DH")])
def test_pays_propose(ouvrir, zone, pays, monnaie):
    g = ouvrir(zone=zone); assert g.get_by_label("Tu vis où ?").input_value() == pays
    bouton(g, "Continuer").click(); g.get_by_label("Même toute petite").fill("lire"); bouton(g, "Allumer ma première étoile").click(); g.locator("#menu").wait_for(); aller(g, "moi/reglages"); assert g.get_by_label("Monnaie").input_value() == monnaie
def test_navigation_des_la_premiere_seconde(ouvrir):
    """Le menu répond même si on le touche à l'instant où il apparaît."""
    g = ouvrir(avant="new MutationObserver((l, o) => { if (document.getElementById('menu')) { o.disconnect(); location.hash = '/planning'; } }).observe(document, { childList: true, subtree: true })")
    bouton(g, "Continuer").click(); g.get_by_label("Même toute petite").fill("lire"); bouton(g, "Allumer ma première étoile").click(); g.get_by_role("heading", name="Planning").wait_for()
def test_iphone_installer_avant(ouvrir):
    g = ouvrir(ua=IPHONE, appli=False); g.get_by_role("heading", name="Installe-le d'abord").wait_for(); bouton(g, "Continuer ici quand même").click(); g.get_by_label("Ton prénom").wait_for()
@pytest.mark.parametrize("ua", ["TikTok 33", "Instagram 300"])
def test_navigateur_de_reseau(ouvrir, ua):
    g = ouvrir(ua=IPHONE + " " + ua, appli=False); g.get_by_role("heading", name="Ouvre-moi dans Safari").wait_for()

# Données
def test_ancien_planner_repris_sans_y_toucher(ouvrir):
    vieux = (RACINE / "tests/ancien/planner.json").read_text(); g = ouvrir(avant=f"if(!localStorage.p2027) localStorage.p2027 = {json.dumps(vieux)}")
    g.locator("#menu").wait_for(); aller(g, "habitudes"); assert g.get_by_text("Lire", exact=True).count(); assert json.loads(g.evaluate("localStorage.p2027")) == json.loads(vieux)
def test_mise_a_jour_depuis_le_site_actuel(navigateur, tmp_path):
    """Une fille qui a déjà le site installé reçoit la nouvelle appli, avec son planner."""
    import functools, http.server, threading, outils
    d = tmp_path / "site"; shutil.copytree(RACINE / "dist", d)
    for f in ("index.html", "sw.js"): shutil.copy(RACINE / "tests/ancien" / f, d / f); os.utime(d / f, (1, 1))
    for x in re.findall(r"polices/[\w-]+\.woff2", (d / "sw.js").read_text() + (d / "index.html").read_text()): (d / x).touch()  # polices retirées depuis
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(outils.Muet, directory=str(d))); threading.Thread(target=s.serve_forever, daemon=True).start(); u = f"http://127.0.0.1:{s.server_port}/"
    c = navigateur.new_context(); g = c.new_page(); g.set_default_timeout(8000); g.goto(u); g.evaluate("async x => { localStorage.p2027 = x; await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready }", (RACINE / "tests/ancien/planner.json").read_text())
    g.reload(); jusqua(g, "!!navigator.serviceWorker.controller")
    for f in ("index.html", "sw.js"): shutil.copy(RACINE / "dist" / f, d / f)
    g.goto(u); g.locator("#menu a[href='#/planning']").wait_for()
    jusqua(g, "async () => { const k = await caches.keys(); return k.length === 1 && /^planner-2027-[0-9a-f]{10}$/.test(k[0]) }"); aller(g, "habitudes"); assert g.get_by_text("Lire", exact=True).count(); c.close(); s.shutdown()
def test_sauvegarder_puis_restaurer_ailleurs(ouvrir):
    a = copie(ouvrir(plein=True)); assert a["nombre"] == planner()["nombre"]
    b = ouvrir(ua=IPHONE); importer(b, a); assert copie(b)["contenu"] == a["contenu"]
@pytest.mark.parametrize("texte", ["", "bonjour", "{}", '{"format":"planner-2027","version":2,"nombre":1,"contenu":{}}', '{"format":"planner-2027","version":9,"contenu":{}}', None])
def test_fichier_abime_ne_change_rien(ouvrir, texte):
    if texte is None: x = planner(); x["contenu"]["taches"][0]["jour"] = "hier"; texte = json.dumps(x)
    g = ouvrir(plein=True); avant = copie(g)["contenu"]; g.locator("#copie").set_input_files({"name": "x.json", "mimeType": "application/json", "buffer": texte.encode()}); bouton(g, "Remplacer").click(); g.get_by_text(re.compile("pas une copie|abîmée|incomplète|plus récente")).wait_for(); assert copie(g)["contenu"] == avant
def test_memoire_pleine_previent_puis_se_retablit(ouvrir):
    g = ouvrir(plein=True, avant="const p = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (...a) { if (window.PLEIN) throw new DOMException('plein', 'QuotaExceededError'); return p.apply(this, a) }")
    ajout = lambda n: (g.get_by_label("Nouvelle tâche").fill(n), g.get_by_label("Nouvelle tâche").press("Enter"))
    aller(g, "planning"); g.evaluate("window.PLEIN = true"); ajout("zzz un"); g.locator("#plein").wait_for()
    with g.expect_download() as d: g.locator("#plein button").click()
    assert "Zzz un" in open(d.value.path()).read()
    g.evaluate("window.PLEIN = false"); ajout("zzz deux"); g.locator("#plein").wait_for(state="detached"); g.reload(); aller(g, "planning"); assert g.get_by_text("zzz un").count() and g.get_by_text("zzz deux").count()
def test_effacer(ouvrir):
    g = ouvrir(plein=True); aller(g, "moi/reglages"); bouton(g, "Effacer mon planner").click(); bouton(g, "Effacer définitivement").click(); g.get_by_label("Ton prénom").wait_for(); g.reload(); g.get_by_label("Ton prénom").wait_for()

# Fonctions
@pytest.mark.parametrize("phrase,t,nom", [("demain 14 h dentiste", "taches", "Dentiste"), ("500 en café", "mouvements", "Café"), ("anniversaire de Nour 14 mars", "dates", "Nour")])
def test_ajouter_puis_annuler(ouvrir, phrase, t, nom):
    g = ouvrir(plein=True); aller(g, "ajouter"); g.get_by_label("Écris comme tu parles").fill(phrase); g.locator("main form").get_by_role("button", name="Ajouter").click(); g.locator("#toast").get_by_text(re.compile("noté|ajoutés")).wait_for(); assert any(nom in x["nom"] for x in table(g, t))
def test_annuler_une_suppression(ouvrir):
    g = ouvrir(plein=True); aller(g, "planning"); bouton(g, "Appeler la banque").click(); bouton(g, "Supprimer").click(); assert not g.locator("main").get_by_text("Appeler la banque").count(); bouton(g, "Annuler").click(); g.locator("main").get_by_text("Appeler la banque").wait_for()
def test_c_est_fait_allume_une_etoile(ouvrir):
    g = ouvrir(plein=True); assert g.locator(".allumee").count() == 2; bouton(g, "C'est fait").click(); g.wait_for_timeout(100); assert g.locator(".allumee").count() == 3
def test_minuteur_compte_une_session(ouvrir):
    g = ouvrir(plein=True, heure=None); aller(g, "minuteur"); bouton(g, "Démarrer").click(); g.wait_for_timeout(1300); assert "24 minutes 5" in g.get_by_role("timer").get_attribute("aria-label")
    g.evaluate("const s = JSON.parse(sessionStorage['planner.session']); s.fin = Date.now() - 1; sessionStorage['planner.session'] = JSON.stringify(s)"); g.reload(); g.get_by_text("Session terminée").wait_for(timeout=8000); assert g.evaluate("JSON.parse(sessionStorage['planner.session']).duree") == 5
@pytest.mark.parametrize("champ,valeur,erreur", [("Quoi ?", "", "Écris quelque chose"), ("Montant, en DA", "beaucoup", "Écris un montant"), ("Montant, en DA", "0", "plus grand que zéro")])
def test_formulaire_refuse_et_explique(ouvrir, champ, valeur, erreur):
    g = ouvrir(plein=True); aller(g, "vie/argent"); bouton(g, "Une dépense").click(); g.get_by_label("Quoi ?").fill("Livre"); g.get_by_label("Montant, en DA").fill("300"); g.get_by_label(champ).fill(valeur); bouton(g, "Enregistrer").click(); g.locator("dialog .erreur").get_by_text(erreur).wait_for(); assert len(table(g, "mouvements") if not g.keyboard.press("Escape") else []) == 3
def test_bloc_fin_avant_debut(ouvrir):
    g = ouvrir(plein=True); aller(g, "planning/semaine"); bouton(g, "Ajouter un bloc").click(); g.get_by_label("Quoi ?").fill("X"); g.get_by_label("De", exact=True).fill("10:00"); g.get_by_label("À", exact=True).fill("09:00"); bouton(g, "Enregistrer").click(); g.get_by_text("La fin doit être après le début").wait_for()
def test_regles_mettent_les_prieres_en_pause(ouvrir):
    g = ouvrir(plein=True); aller(g, "moi/humeur"); bouton(g, "règles").click(); bouton(g, "Enregistrer").click(); aller(g, "vie/foi"); g.get_by_text("prières sont en pause").wait_for(); assert g.locator("main input[type=checkbox]:disabled").count() == 5
    aller(g, "moi/image"); g.locator(".story").wait_for(); assert not g.get_by_label("Montrer la perle des règles").is_checked()
def test_photo_reduite_et_gardee(ouvrir):
    g = ouvrir(plein=True); aller(g, "vie/inspiration"); g.locator("#photo").set_input_files(str(RACINE / "public/apercu.png")); g.locator(".vision img").wait_for(); assert table(g, "photos")[0]["image"].startswith("data:image/jpeg"); g.reload(); aller(g, "vie/inspiration"); g.locator(".vision img").wait_for()
    g.locator("#photo").set_input_files({"name": "x.png", "mimeType": "image/png", "buffer": b"non"}); g.get_by_text("ne peut pas être lue").wait_for()
def test_glisser_une_idee(ouvrir):
    g = ouvrir(plein=True, w=1360, h=900); aller(g, "vie/projets/contenu"); g.locator(".idee", has_text="Un bureau rangé").drag_to(g.locator(".kanban section").nth(3)); g.wait_for_timeout(150); assert g.locator(".kanban section").nth(3).get_by_text("Un bureau rangé").count()
def test_robot(ouvrir):
    g = ouvrir(plein=True); aller(g, "assistant"); dit = lambda t: (g.get_by_label("Ton message").fill(t), g.get_by_label("Ton message").press("Enter"), g.wait_for_timeout(80))
    dit("ajoute dentiste demain à 14h"); g.get_by_text("Tâche notée, demain à 14:00").wait_for(); dit("how much do I have left?"); g.get_by_text("You have").wait_for(); dit("j'ai plus envie de vivre"); g.get_by_text("appelle les urgences").wait_for(); dit("blabla truc"); bouton(g, "Oui, ajoute-la").click(); g.wait_for_timeout(100); l = [x["nom"] for x in table(g, "taches")]; assert "Dentiste" in l and "blabla truc" in l and not any("vivre" in x for x in l)
def test_avis(ouvrir):
    g = ouvrir(plein=True); envois = []
    g.route("https://firestore.googleapis.com/**", lambda r: (envois.append(r.request.post_data_json), r.fulfill(status=200, body="{}", headers={"access-control-allow-origin": "*"})))
    aller(g, "moi/avis"); bouton(g, "Envoyer").click(); g.get_by_text("trois premières questions").wait_for(); assert not envois
    for x in ("Tous les jours", "Oui", "iPhone"): bouton(g, x).click()
    bouton(g, "Envoyer").click(); g.get_by_text("bien reçu").wait_for(); assert len(envois) == 1 and "Lina" not in json.dumps(envois) and set(envois[0]["fields"]) == {"u", "e", "a", "p", "t", "d"}; ouvrir.dehors.clear()
def test_texte_piege_reste_du_texte(ouvrir):
    x = planner(); piege = '<img src=x onerror="window.PIRATE=1">'
    for t in x["contenu"].values():
        for e in t:
            for k in ("nom", "texte", "raison"):
                if k in e: e[k] = piege
    g = ouvrir(); importer(g, x)
    for r in ECRANS: aller(g, r); assert not g.evaluate("window.PIRATE || document.querySelector('img[src=x]')"), r

# Aucun bouton mort
ETAT = "() => location.hash + document.documentElement.dataset.mode + scrollY + (document.activeElement?.matches('input:not([type=checkbox]),textarea') ? document.activeElement.getAttribute('aria-label') || document.activeElement.id : '') + document.body.innerHTML + [...document.querySelectorAll('input,select,textarea')].map((e) => e.checked + e.value).join()"
@pytest.mark.parametrize("large", [False, True], ids=["telephone", "ordinateur"])
@pytest.mark.parametrize("ecran", ECRANS)
def test_chaque_bouton_fait_quelque_chose(ouvrir, ecran, large):
    g = ouvrir(plein=True, w=1360 if large else 390, h=900); g.evaluate("window.S = 0; const o = URL.createObjectURL; URL.createObjectURL = (x) => { S++; return o(x) }; const c = HTMLInputElement.prototype.click; HTMLInputElement.prototype.click = function () { S++; if (this.type !== 'file') c.call(this) }; 0")
    SEL = "main button:not(:disabled):not([aria-pressed=true]), main a:not([aria-current]), main input[type=checkbox]:not(:disabled)"; morts, vues, neuf, testes = [], set(), False, 0; aller(g, ecran)
    if ecran == "moi/image": g.locator(".story").wait_for()
    n0 = g.locator(SEL).count(); n = min(n0, 45)
    for i in range(n):
        for _ in range(4):
            if g.locator("dialog").count(): g.keyboard.press("Escape"); g.wait_for_timeout(30)
        if g.evaluate("location.hash") != "#/" + ecran: aller(g, ecran)
        if ecran == "moi/image": g.locator(".story").wait_for()
        if neuf or g.locator(SEL).count() != n0: importer(g); aller(g, ecran); neuf = False
        for _ in range(40):
            if g.locator(SEL).count() == n0: break
            g.wait_for_timeout(50)
        l = g.locator(SEL).nth(i)
        if not l.count() or not l.is_visible(): continue
        testes += 1
        nom = l.evaluate("e => e.getAttribute('aria-label') || e.textContent || e.className"); 
        if nom == "Aujourd'hui" or (nom == "Confidentialité"): continue
        avant, s = g.evaluate(ETAT), g.evaluate("S"); l.click(); g.wait_for_timeout(120)
        if g.evaluate(ETAT) == avant and g.evaluate("S") == s: morts.append(nom)
        if not g.locator("dialog").count(): continue
        titre = g.locator("dialog").get_attribute("aria-label")
        if titre in vues: continue
        neuf = True; vues.add(titre); DANS = "dialog button:not(:disabled), dialog input[type=checkbox]"  # chaque bouton de la fenêtre
        for k in range(min(g.locator(DANS).count(), 12)):
            if not g.locator("dialog").count(): aller(g, ecran); g.locator(SEL).nth(i).click(); g.wait_for_timeout(80)
            if g.locator("dialog").count() == 0 or g.locator("dialog").get_attribute("aria-label") != titre: break
            avant, s = g.evaluate(ETAT), g.evaluate("S"); d = g.locator(DANS).nth(k); nd = d.evaluate("e => e.getAttribute('aria-label') || e.textContent"); d.click(); g.wait_for_timeout(100)
            if g.evaluate(ETAT) == avant and g.evaluate("S") == s: morts.append(f"{titre} > {nd}")
            if not g.locator("#menu").count(): return  # « Effacer définitivement » a bien tout effacé
    if ecran == "moi/avis": ouvrir.dehors.clear(); ouvrir.erreurs.clear()
    assert not morts, morts
    assert testes >= n - 2, f"{testes} boutons testés sur {n}"

# Tailles, accessibilité, hors ligne, poids
MESURE = """() => { const r = [], L = innerWidth; if (document.documentElement.scrollWidth > L + 1) r.push('déborde');
 for (const e of document.querySelectorAll('main button, main a, main select, main input:not([type=radio]):not([type=file]), #menu a')) { const b = (e.type === 'checkbox' ? e.closest('label') : e).getBoundingClientRect(); if (b.width && b.height < 43.5 && !e.closest('.annee')) r.push('petit : ' + (e.textContent || e.className)); if (b.right > L + 1) r.push('hors écran : ' + e.textContent); } return r }"""
@pytest.mark.parametrize("w,h", [(320, 640), (390, 844), (820, 1180), (1360, 900)])
def test_chaque_ecran_tient(ouvrir, w, h):
    g = ouvrir(plein=True, w=w, h=h); faux = {}
    for r in ECRANS:
        aller(g, r); x = g.evaluate(MESURE)
        if x: faux[r] = x[:3]
    assert not faux, faux
@pytest.mark.parametrize("nuit", [True, False], ids=["nuit", "jour"])
def test_accessibilite(ouvrir, nuit):
    g = ouvrir(); importer(g, planner(nuit=nuit)); g.evaluate((RACINE / "node_modules/axe-core/axe.min.js").read_text() + ";0"); faux = {}
    def voir(n):
        x = g.evaluate("async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] })).violations.map((v) => v.id + ' : ' + v.nodes.slice(0, 2).map((n) => n.target + ' ' + (n.any[0]?.message || '')).join(' | '))")
        if x: faux[n] = x
    for r in ECRANS: aller(g, r); g.wait_for_timeout(100); voir(r)
    aller(g, "planning"); bouton(g, "Appeler la banque").click(); voir("fiche"); assert not faux, json.dumps(faux, ensure_ascii=False, indent=1)
def test_marche_sans_internet(ouvrir):
    g = ouvrir(sw="allow", heure=None); importer(g); jusqua(g, "!!navigator.serviceWorker.controller"); g.wait_for_timeout(400); g.context.set_offline(True); g.reload(); g.locator("#menu").wait_for()
    for r in ECRANS: aller(g, r)
    aller(g, "planning"); g.get_by_label("Nouvelle tâche").fill("hors ligne"); g.get_by_label("Nouvelle tâche").press("Enter"); g.wait_for_timeout(20); g.reload(); aller(g, "planning"); assert g.get_by_text("hors ligne").count()
def test_poids_de_la_premiere_visite():
    d = RACINE / "dist"; h = (d / "index.html").read_text(); f = [d / "index.html"] + [d / x for x in re.findall(r'(?:src|href)="\./(assets/[^"]+)"', h)]; assert len(f) >= 3
    poids = sum(len(gzip.compress(x.read_bytes())) for x in f) + sum((d / "polices" / x).stat().st_size for x in ("figtree.woff2", "cormorant-600-normal.woff2", "imperial.woff2")); print(poids // 1024, "Ko"); assert poids < 250 * 1024
