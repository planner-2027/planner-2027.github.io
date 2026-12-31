import { render, type ComponentType } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import './style/style.css';
import { Bouton, dire, Icone, Messages, usePlanner, useRoute } from './composants/base';
import { donnerFichier, sauvegardeFaite } from './donnees/appareil';
import { etat, ouvrir, reglages } from './donnees/base';
import { exporter } from './donnees/sauvegarde';
import Accueil, { Chargement } from './ecrans/Accueil';
import Ajouter from './ecrans/Ajouter';
import { Debut } from './ecrans/Debut';
import Habitudes from './ecrans/Habitudes';
import Planning from './ecrans/Planning';
import Minuteur, { verifierSession } from './ecrans/Minuteur';

type Vue = ComponentType<Record<string, string | undefined>>;
/** Un écran secondaire se charge quand on l'ouvre. */
const A_LA_DEMANDE: Record<string, () => Promise<unknown>> = {
  assistant: () => import('./ecrans/Assistant').then((m) => m.default), vie: () => import('./ecrans/Vie').then((m) => m.default), 'vie/espaces': () => import('./ecrans/Vie').then((m) => m.Espaces),
  'vie/etudes': () => import('./ecrans/Etudes').then((m) => m.default), 'vie/maison': () => import('./ecrans/Maison').then((m) => m.default), 'vie/argent': () => import('./ecrans/Argent').then((m) => m.default), 'vie/projets': () => import('./ecrans/Projets').then((m) => m.default), 'vie/inspiration': () => import('./ecrans/Inspiration').then((m) => m.default), 'vie/foi': () => import('./ecrans/Foi').then((m) => m.default),
  moi: () => import('./ecrans/Moi').then((m) => m.default), 'moi/humeur': () => import('./ecrans/Moi').then((m) => m.MonHumeur), 'moi/bilan': () => import('./ecrans/Moi').then((m) => m.Bilan), 'moi/annee': () => import('./ecrans/Moi').then((m) => m.Annee), 'moi/roue': () => import('./ecrans/Moi').then((m) => m.Roue), 'moi/image': () => import('./ecrans/Moi').then((m) => m.Story),
  'moi/sauvegarde': () => import('./ecrans/Reglages').then((m) => m.Sauvegarde), 'moi/reglages': () => import('./ecrans/Reglages').then((m) => m.default), 'moi/avis': () => import('./ecrans/Reglages').then((m) => m.Avis), 'moi/installer': () => import('./ecrans/Reglages').then((m) => m.Installer),
};
const prets = new Map<string, Vue>();
function Demande({ cle, p }: { cle: string; p: Record<string, string | undefined> }) {
  const [, f] = useState(0), [faux, setFaux] = useState(false), V = prets.get(cle);
  useEffect(() => { setFaux(false); if (!prets.has(cle)) A_LA_DEMANDE[cle]().then((v) => { prets.set(cle, v as Vue); f(Date.now()); }, () => setFaux(true)); }, [cle]);
  return V ? <V {...p} /> : faux ? <main class="page"><h1>Cet écran ne s'ouvre pas</h1><p>Vérifie ta connexion, puis réessaie. Ton planner n'a rien perdu.</p><Bouton clic={() => location.reload()}>Réessayer</Bouton></main> : <Chargement />;
}
const JOUR = /^\d{4}-\d{2}-\d{2}$/;
function Ecran() {
  const [a = '', b, c] = useRoute();
  if (a === 'planning') return <Planning vue={b} />;
  if (a === 'habitudes') return <Habitudes vue={b} />;
  if (a === 'ajouter') return <Ajouter />;
  if (a === 'minuteur') return <Minuteur id={b} />;
  if (a === 'assistant') return <Demande cle={a} p={{}} />;
  if ((a === 'vie' || a === 'moi') && (!b || A_LA_DEMANDE[`${a}/${b}`])) { const k = b ? `${a}/${b}` : a; return <Demande key={k + (a === 'moi' ? c ?? '' : '')} cle={k} p={{ vue: c, jour: c && JOUR.test(c) ? c : undefined }} />; }
  return <Accueil />;
}
const ONGLETS: [string, string, string][] = [['', 'jour', 'Aujourd\'hui'], ['planning', 'plan', 'Planning'], ['habitudes', 'hab', 'Habitudes'], ['vie', 'vie', 'Ma vie']];
function Menu() {
  const [a = ''] = useRoute(), on = a === 'moi' ? 'vie' : a, lien = ([r, i, n]: [string, string, string]) => <a key={r} href={`#/${r}`} aria-current={on === r ? 'page' : undefined}><Icone n={i} />{n}</a>;
  return <nav id="menu" aria-label="Navigation principale"><b class="marque">Planner 2027</b>{ONGLETS.slice(0, 2).map(lien)}<a class="ajout" href="#/ajouter" aria-label="Ajouter"><span><Icone n="plus" /></span><em>Ajouter</em></a>{ONGLETS.slice(2).map(lien)}</nav>;
}
function Appli() {
  usePlanner();
  const r = reglages(), nuit = r?.nuit ?? true;
  useEffect(() => { document.documentElement.dataset.mode = nuit ? 'nuit' : 'jour'; document.querySelector('meta[name=theme-color]')?.setAttribute('content', nuit ? '#120C15' : '#F5F3F8'); }, [nuit]);
  useEffect(() => { const i = setInterval(verifierSession, 5000); return () => clearInterval(i); }, []);
  return <>{etat.echec && <div id="plein" role="alert"><b>Tes derniers changements ne sont pas enregistrés</b><p>La mémoire du téléphone est peut-être pleine, ou la navigation est privée. Garde une copie maintenant.</p>{r && <Bouton clic={() => void donnerFichier(exporter()).then((ok) => { if (ok) sauvegardeFaite(); })}>Sauvegarder</Bouton>}</div>}{r ? <><Menu /><Ecran /></> : <Debut />}<Messages /></>;
}
const racine = document.getElementById('app')!;
ouvrir().then(() => render(<Appli />, racine), () => { racine.textContent = 'Le planner ne s\'ouvre pas. Ferme cette page, puis rouvre-la.'; });
addEventListener('unhandledrejection', () => dire('Quelque chose n\'a pas marché. Ton planner est toujours là.'));
if ('serviceWorker' in navigator && import.meta.env.PROD && location.protocol !== 'file:') void navigator.serviceWorker.register('sw.js').catch(() => null);
