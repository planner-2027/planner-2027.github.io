"""Un planner bien rempli, au format de sauvegarde de l'appli."""
import json
J = "2027-01-05"
DEFAUTS = {
 "reglages": dict(prenom="Lina", pays="dz", monnaie="DA", ville="Oran", premierJour=0, nuit=True, espaces=["etudes","maison","argent","projets","inspiration","foi"], reveil="06:30", objectifEau=8, listes=["Perso","Fac"], roue={"sante":4}, creeLe=1798700000000),
 "taches": dict(nom="", jour=J, heure="", rep="", liste="Perso", prio=0, fait=False, faits={}),
 "blocs": dict(nom="", jour=J, debut=540, fin=600, coul="v"),
 "habitudes": dict(nom="", leger="", ordre=0), "suivis": dict(cible="", jour=J, valeur=2),
 "routines": dict(nom="", heure="07:00", etapes=[], ordre=0),
 "journal": dict(humeur="", une="", bien="", coince="", demain="", sommeil=0, eau=0, focus=0),
 "dates": dict(nom="", jour=J, type="rappel", coul="c", faits=0, chapitres=0, fin="", budget=0, valise=[], etapes=[]),
 "mouvements": dict(nom="", montant=0, categorie="Autre", sens="d", jour=J), "limites": dict(montant=0),
 "listes": dict(nom="", type="libre", elements=[]), "repas": dict(jour=J, moment="m", plat=""),
 "plats": dict(nom="", ingredients="", moments="ms"), "menage": dict(nom="", piece="", freq="h", dernier=""),
 "projets": dict(type="objectif", nom="", raison="", categorie="", coul="c", etat=0, note=0, montant=0, etapes=[], ordre=0),
 "vision": dict(type="phrase", texte="", dessin="", coul="c", ordre=0), "photos": dict(image=""),
}
def e(nom, fait=False): return {"id": nom[:20], "nom": nom, "fait": fait}
def planner(**reglages):
    c = {t: [] for t in DEFAUTS}
    def a(t, id, **k): c[t].append({"id": id, "maj": 1799000000000, **json.loads(json.dumps(DEFAUTS[t])), **k})
    a("reglages", "moi", **reglages)
    a("taches", "t1", nom="Finir le chapitre 3 d'algèbre", heure="11:00", prio=2, liste="Fac"); a("taches", "t2", nom="Appeler la banque"); a("taches", "t3", nom="Acheter des cahiers", heure="16:30")
    a("taches", "t4", nom="Ranger mon bureau", fait=True); a("taches", "t5", nom="Lire 10 pages", rep="j", jour="2027-01-01", faits={J: True, "2027-01-04": True}); a("taches", "t6", nom="Rendre le livre à la bibliothèque", jour="2027-01-02")
    a("blocs", "b1", nom="Cours d'algorithmique", debut=510, fin=600, coul="o"); a("blocs", "b2", nom="Réviser", debut=600, fin=720, coul="v"); a("blocs", "b3", nom="Sport", debut=690, fin=750, coul="c"); a("blocs", "b4", nom="Projet", jour="2027-01-06", debut=840, fin=960, coul="t")
    for i, (n, l) in enumerate([("Boire 2 litres d'eau", "Un grand verre"), ("Lire 10 pages", "Lire une page"), ("Bouger 20 minutes", "S'étirer")]):
        a("habitudes", f"h{i}", nom=n, leger=l, ordre=i)
        for d in range(3, 6): 
            if (d + i) % 3 or d < 5: a("suivis", f"h{i}|2027-01-0{d}", cible=f"h{i}", jour=f"2027-01-0{d}", valeur=2 if (d + i) % 2 else 1)
    a("suivis", "priere:f|"+J, cible="priere:f", jour=J, valeur=1); a("suivis", "coran|"+J, cible="coran", jour=J, valeur=3); a("suivis", "r1a|"+J, cible="r1a", jour=J, valeur=1)
    a("routines", "m", nom="Matin", etapes=[{"id": "r1a", "nom": "Un grand verre d'eau"}, {"id": "r1b", "nom": "Ouvrir la fenêtre"}]); a("routines", "s", nom="Soir", heure="21:00", etapes=[{"id": "r2a", "nom": "Ranger mon sac"}], ordre=1)
    for d, h in zip(range(1, 5), "tcxj"): a("journal", f"2027-01-0{d}", humeur=h, focus=2, eau=6, sommeil=450)
    a("dates", "d1", nom="Algèbre", type="examen", jour="2027-01-18", faits=3, chapitres=9); a("dates", "d2", nom="Anniversaire de Sara", type="anniversaire", jour="2003-01-12"); a("dates", "d3", nom="Tlemcen", type="voyage", jour="2027-03-20", fin="2027-03-23", budget=2500000, valise=[e("Chargeur", True), e("Veste")], etapes=[e("Réserver le train")])
    a("mouvements", "a1", nom="Bourse", montant=2000000, sens="r", jour="2027-01-02"); a("mouvements", "a2", nom="Café", montant=50000, categorie="Repas"); a("mouvements", "a3", nom="Taxi", montant=80000, categorie="Transport", jour="2027-01-04"); a("limites", "Transport", montant=60000); a("limites", "Repas", montant=500000)
    a("listes", "courses", nom="Courses", type="courses", elements=[e("Riz"), e("Citron", True)]); a("listes", "l2", nom="Idées cadeaux", elements=[e("Bougie pour Sara")])
    a("menage", "g1", nom="Changer les draps", dernier="2026-12-20"); a("menage", "g2", nom="Faire mon lit", freq="j", dernier=J)
    a("projets", "p1", nom="Valider mon semestre", raison="Pour choisir mon stage", categorie="Études", etapes=[e("Faire mes fiches", True), e("Refaire les annales")]); a("projets", "p2", type="contenu", nom="Ma routine de révision", etat=1); a("projets", "p3", type="contenu", nom="Un bureau rangé en 5 minutes", coul="v"); a("projets", "p4", type="envie", nom="Casque", montant=900000, note=2); a("projets", "p5", type="livre", nom="Un roman", categorie="Livre", etat=1); a("projets", "p6", type="livre", nom="Un podcast", categorie="Podcast", etat=2, note=4)
    a("vision", "v1", texte="je prends ma place, doucement"); a("vision", "v2", texte="une année calme", coul="v", ordre=1)
    return {"format": "planner-2027", "version": 2, "date": "2027-01-05T09:00:00.000Z", "nombre": sum(map(len, c.values())), "contenu": c}
