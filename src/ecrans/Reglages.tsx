import { useState } from 'preact/hooks';
import { aller, Bouton, Choix, dire, Feuille, Lien, Page, tenter } from '../composants/base';
import { Importer } from '../composants/Importer';
import { avisVu, donnerFichier, INSTALLEE, IOS, installer, memo, peutInstaller, sauvegardeFaite } from '../donnees/appareil';
import { CHOIX, envoyerAvis } from '../donnees/avis';
import { effacer } from '../donnees/base';
import { exporter } from '../donnees/sauvegarde';
import { MONNAIES } from '../regles/argent';
import { aujourdhui } from '../regles/dates';
import { ESPACES, PAYS } from '../regles/profils';
import { R, regler } from './actions';
import { EtapesIphone } from './Debut';

export function Sauvegarde() {
  return <Page titre="Mettre à l'abri" sous="Garde une copie dans tes fichiers." retour="moi"><div class="etroit"><section class="carte"><p><b>Dans la copie</b> : tâches, habitudes, budget, humeurs, bilans, listes, repas, projets et photos.</p><p><b>Pas dans la copie</b> : la conversation avec l'assistant et le minuteur en cours.</p><p class="q">Ce fichier contient tout ce que tu écris. Garde-le pour toi.</p></section><Bouton plein clic={() => void donnerFichier(exporter()).then((ok) => { if (ok) { sauvegardeFaite(); dire('Copie prête'); } })}>Sauvegarder</Bouton><Importer /><p class="q">Restaurer remplace le planner déjà présent sur ce téléphone.</p></div></Page>;
}
export function Avis() {
  const [v, setV] = useState({ u: '', e: '', a: '', p: '', t: '' }), [faux, setFaux] = useState(''), [envoi, setEnvoi] = useState(false);
  const envoyer = async (e: Event) => { e.preventDefault(); if (!v.u || !v.e || !v.a) return setFaux('Réponds aux trois premières questions.'); setEnvoi(true); setFaux(''); try { await envoyerAvis({ ...v, t: v.t.trim(), d: aujourdhui() }); avisVu(R().creeLe); dire('Merci, c\'est bien reçu'); aller('moi'); } catch (x) { setFaux((x as Error).message); setEnvoi(false); } };
  const groupe = (k: 'u' | 'e' | 'a', nom: string) => <fieldset><legend>{nom}</legend><div class="tags">{CHOIX[k].map((x) => <button type="button" class="tag" key={x} aria-pressed={v[k] === x} onClick={() => setV({ ...v, [k]: x })}>{x}</button>)}</div></fieldset>;
  return <Page titre="Ton avis" sous="Anonyme, une minute. Ni ton nom, ni ton planner ne sont envoyés." retour="moi/reglages"><form class="fiche etroit" onSubmit={(e) => void envoyer(e)}>{groupe('u', 'Tu utilises le planner…')}{groupe('e', 'Tu l\'as envoyé à une amie ?')}{groupe('a', 'Ton téléphone ?')}<div class="champ"><label for="page">Ce que tu utilises le plus</label><select id="page" class="in" value={v.p} onChange={(e) => setV({ ...v, p: e.currentTarget.value })}><option value="">Je ne sais pas</option>{['Aujourd\'hui', 'Planning', 'Habitudes', ...Object.values(ESPACES).map((x) => x.nom), 'Humeur et bilan'].map((x) => <option key={x}>{x}</option>)}</select></div><div class="champ"><label for="change">Qu'est-ce que tu enlèverais ou changerais ?</label><textarea id="change" class="in" rows={3} maxLength={500} placeholder="N'écris rien de personnel" value={v.t} onInput={(e) => setV({ ...v, t: e.currentTarget.value })} /></div>{faux && <p class="erreur" role="alert">{faux}</p>}<Bouton type="submit" plein inactif={envoi}>{envoi ? 'Envoi…' : 'Envoyer'}</Bouton></form></Page>;
}
export function Installer() { return <Page titre="Installer l'appli" retour="moi/reglages"><div class="etroit">{INSTALLEE ? <p>C'est déjà fait : tu es dans l'appli.</p> : IOS ? <><p>L'appli s'ouvre vide. Avant de l'installer, fais une copie, puis choisis « J'ai déjà une sauvegarde » à la première ouverture.</p><Bouton plein clic={() => void donnerFichier(exporter()).then((ok) => { if (ok) sauvegardeFaite(); })}>Sauvegarder d'abord</Bouton><EtapesIphone /></> : peutInstaller() ? <Bouton plein clic={() => void installer().then(() => memo('installe', 1))}>Installer</Bouton> : <p>Dans Chrome : touche les trois points, puis « Ajouter à l'écran d'accueil ». Sur ordinateur, utilise l'icône d'installation dans la barre d'adresse.</p>}</div></Page>; }
export default function Reglages() {
  const r = R(), [sur, setSur] = useState(false), [listes, setListes] = useState(r.listes.join(', '));
  const choix = (id: string, nom: string, v: string, l: [string, string][], change: (v: string) => void) => <div class="champ"><label for={id}>{nom}</label><select id={id} class="in" value={v} onChange={(e) => { const x = e.currentTarget.value; tenter(() => change(x)); }}>{l.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>;
  return <Page titre="Réglages" retour="moi"><div class="etroit fiche"><Choix nom="Affichage" l={[['nuit', 'Nuit'], ['jour', 'Jour']]} v={r.nuit ? 'nuit' : 'jour'} change={(v) => tenter(() => regler({ nuit: v === 'nuit' }))} />
    <div class="champ"><label for="nom">Ton prénom</label><input id="nom" class="in" maxLength={24} value={r.prenom} autocomplete="off" onInput={(e) => { const v = e.currentTarget.value; tenter(() => regler({ prenom: v })); }} /></div>
    {choix('pays', 'Pays', r.pays, Object.entries(PAYS).map(([k, [n]]) => [k, n]), (k) => { const [, monnaie, ville, premierJour] = PAYS[k]; regler({ pays: k, monnaie: r.monnaie === PAYS[r.pays]?.[1] ? monnaie : r.monnaie, ville, premierJour }); })}
    {choix('monnaie', 'Monnaie', r.monnaie, [...new Set([...MONNAIES, r.monnaie])].map((m) => [m, m]), (monnaie) => regler({ monnaie }))}<p class="q">Changer de monnaie ne convertit pas les montants déjà notés.</p>
    {choix('premier', 'La semaine commence', String(r.premierJour), [['0', 'Dimanche'], ['1', 'Lundi']], (v) => regler({ premierJour: +v as 0 | 1 }))}
    {choix('eau', 'Objectif d\'eau', String(r.objectifEau), Array.from({ length: 12 }, (_, i) => [String(i + 1), `${i + 1} verre${i ? 's' : ''}`]), (v) => regler({ objectifEau: +v }))}
    <div class="champ"><label for="listes">Mes listes de tâches, séparées par des virgules</label><input id="listes" class="in" value={listes} maxLength={200} onInput={(e) => setListes(e.currentTarget.value)} onBlur={() => { const l = [...new Set(listes.split(',').map((x) => x.trim().slice(0, 24)).filter(Boolean))].slice(0, 8); setListes(l.join(', ')); tenter(() => regler({ listes: l.length ? l : ['Perso'] })); }} /></div>
    <Lien vers="moi/installer" nom="Installer l'appli" /><Lien vers="moi/avis" nom="Donner mon avis" /><a class="ligne" href="confidentialite.html"><span class="texte">Confidentialité</span></a><Bouton sec danger plein clic={() => setSur(true)}>Effacer mon planner</Bouton><p class="q centre">Version {__VERSION__}</p></div>
    {sur && <Feuille titre="Tout effacer ?" ferme={() => setSur(false)}><p>Tout ce qui est sur ce téléphone sera effacé, photos comprises. C'est définitif si tu n'as pas de copie.</p><Bouton plein clic={() => { setSur(false); aller('moi/sauvegarde'); }}>Sauvegarder d'abord</Bouton><Bouton sec danger plein clic={() => void effacer().then(() => aller(''), () => dire('Ça n\'a pas marché. Réessaie.'))}>Effacer définitivement</Bouton></Feuille>}</Page>;
}
