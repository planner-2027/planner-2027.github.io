import type { ComponentChildren } from 'preact';
import { useEffect, useReducer, useRef, useState } from 'preact/hooks';
import { sAbonner } from '../donnees/base';

/** Redessine quand le planner change. */
export function usePlanner() { const [, f] = useReducer((n: number) => n + 1, 0); useEffect(() => { const fin = sAbonner(() => f(0)); f(0); return fin; }, []); }
export function useEcran(requete: string) { const [v, set] = useState(() => matchMedia(requete).matches); useEffect(() => { const m = matchMedia(requete), f = () => set(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, [requete]); return v; }
export function useMinute() { const [, f] = useReducer((n: number) => n + 1, 0); useEffect(() => { const i = setInterval(() => f(0), 30000); return () => clearInterval(i); }, []); }

/* Navigation : une adresse par écran */
const lireRoute = () => location.hash.replace(/^#\/?/, '');
export const aller = (r: string) => { location.hash = '/' + r; };
export function useRoute() { const [r, set] = useState(lireRoute); useEffect(() => { const f = () => { set(lireRoute()); scrollTo(0, 0); }; addEventListener('hashchange', f); set(lireRoute()); /* l'adresse a pu changer avant l'écoute */ return () => removeEventListener('hashchange', f); }, []); return r.split('/').map(decodeURIComponent); }

const T: Record<string, string> = {
  jour: 'M12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M5 19l1.500-1.500M17.500 6.500 19 5', plan: 'M6.500 5h11a3 3 0 0 1 3 3v9.500a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3M3.500 10h17M8 3v4M16 3v4',
  hab: 'M4 11a8 8 0 0 1 14-4.500L20 8M20 4v4h-4M20 13a8 8 0 0 1-14 4.500L4 16M4 20v-4h4', vie: 'M5 3.500h4a1.500 1.500 0 0 1 1.500 1.500v4A1.500 1.500 0 0 1 9 10.500H5A1.500 1.500 0 0 1 3.500 9V5A1.500 1.500 0 0 1 5 3.500M15 3.500h4a1.500 1.500 0 0 1 1.500 1.500v4a1.500 1.500 0 0 1-1.500 1.500h-4A1.500 1.500 0 0 1 13.500 9V5A1.500 1.500 0 0 1 15 3.500M5 13.500h4a1.500 1.500 0 0 1 1.500 1.500v4A1.500 1.500 0 0 1 9 20.500H5A1.500 1.500 0 0 1 3.500 19v-4A1.500 1.500 0 0 1 5 13.500M15 13.500h4a1.500 1.500 0 0 1 1.500 1.500v4a1.500 1.500 0 0 1-1.500 1.500h-4a1.500 1.500 0 0 1-1.500-1.500v-4a1.500 1.500 0 0 1 1.500-1.500',
  plus: 'M12 5v14M5 12h14', moins: 'M5 12h14', livre: 'M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2M12 6v14', maison: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', argent: 'M6 6h12a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3M3 10h18M15.500 14.500h2',
  cible: 'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8', etoile: 'M12 3l2.200 6.800L21 12l-6.800 2.200L12 21l-2.200-6.800L3 12l6.800-2.200z', lune: 'M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z', coeur: 'M12 20C6 15.500 3.500 12.500 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 3.500-2.500 6.500-8.500 11z',
  suite: 'M9 5l7 7-7 7', retour: 'M15 5l-7 7 7 7', croix: 'M6 6l12 12M18 6 6 18', partage: 'M12 15V4M8 7.500l4-4 4 4M6 11H5v9.500h14V11h-1', bulle: 'M4 5h16v11H10l-5 4v-4H4z', reglage: 'M4 7h9M17 7h3M15 5v4M4 17h3M11 17h9M9 15v4',
};
export const Icone = ({ n, t = 24 }: { n: string; t?: number }) => <svg aria-hidden="true" class="ico" width={t} height={t} viewBox="0 0 24 24"><path d={T[n]} /></svg>;

interface PropsBouton { children: ComponentChildren; clic?: () => void; sec?: boolean; plein?: boolean; type?: 'button' | 'submit'; inactif?: boolean; danger?: boolean }
export const Bouton = ({ children, clic, sec, plein, type = 'button', inactif, danger }: PropsBouton) => <button type={type} disabled={inactif} class={`bt ${sec ? 'sec' : ''} ${plein ? 'plein' : ''} ${danger ? 'danger' : ''}`} onClick={clic}>{children}</button>;
export const BoutonIcone = ({ n, nom, clic, t, inactif }: { n: string; nom: string; clic: () => void; t?: number; inactif?: boolean }) => <button type="button" class="rond" disabled={inactif} aria-label={nom} title={nom} onClick={clic}><Icone n={n} t={t} /></button>;
export const Page = ({ titre, sous, retour, droite, children }: { titre: string; sous?: string; retour?: string; droite?: ComponentChildren; children: ComponentChildren }) => (
  <main class="page"><header class="tete">{retour !== undefined && <a class="rond nu" href={`#/${retour}`} aria-label="Retour"><Icone n="retour" /></a>}<div><h1>{titre}</h1>{sous && <p class="q">{sous}</p>}</div>{droite && <div class="droite">{droite}</div>}</header>{children}</main>
);
export const Onglets = ({ l, on }: { l: [route: string, nom: string][]; on: string }) => <nav class="seg" aria-label="Vues" style={`--n:${l.length}`}>{l.map(([r, n]) => <a key={r} href={`#/${r}`} aria-current={r === on ? 'page' : undefined}>{n}</a>)}</nav>;
export function Choix<V extends string | number>({ nom, l, v, change }: { nom: string; l: [V, string][]; v: V; change: (v: V) => void }) { return <div class="seg" role="group" aria-label={nom} style={`--n:${l.length}`}>{l.map(([k, n]) => <button type="button" key={k} aria-pressed={k === v} onClick={() => change(k)}>{n}</button>)}</div>; }
export function Etiquettes<V extends string>({ nom, l, v, change }: { nom: string; l: [V, string][]; v: V; change: (v: V) => void }) { return <div class="tags" role="group" aria-label={nom}>{l.map(([k, n]) => <button type="button" class="tag" key={k} aria-pressed={k === v} onClick={() => change(k)}>{n}</button>)}</div>; }
export const Carte = ({ titre, droite, children, classe = '' }: { titre?: string; droite?: ComponentChildren; children: ComponentChildren; classe?: string }) => <section class={`carte ${classe}`}>{titre && <div class="entre"><h2>{titre}</h2>{droite}</div>}{children}</section>;
export const Vide = ({ children }: { children: ComponentChildren }) => <p class="q vide">{children}</p>;
export const Barre = ({ v, nom, alerte }: { v: number; nom: string; alerte?: boolean }) => <div class={`barre ${alerte ? 'alerte' : ''}`} role="img" aria-label={`${nom} : ${Math.round(v * 100)} pour cent`}><i style={`width:${Math.min(100, Math.max(0, v * 100))}%`} /></div>;
/** Ligne à cocher. Toucher le texte ouvre le détail, s'il existe. */
export const Ligne = ({ nom, fait, cocher, droite, ouvrir, retirer }: { nom: string; fait: boolean; cocher: () => void; droite?: string; ouvrir?: () => void; retirer?: () => void }) => (
  <div class={`ligne ${fait ? 'fait' : ''}`}><label class="case"><input type="checkbox" checked={fait} onChange={cocher} aria-label={nom} /></label>{ouvrir ? <button type="button" class="texte" onClick={ouvrir}>{nom}</button> : <span class="texte" onClick={cocher}>{nom}</span>}{droite && <span class="q">{droite}</span>}{retirer && <BoutonIcone n="croix" t={18} nom={`Supprimer ${nom}`} clic={retirer} />}</div>
);
export const Lien = ({ vers, nom, droite, icone }: { vers: string; nom: string; droite?: string; icone?: string }) => <a class="ligne" href={`#/${vers}`}>{icone && <span class="accent"><Icone n={icone} /></span>}<span class="texte">{nom}</span>{droite && <span class="q">{droite}</span>}<Icone n="suite" t={18} /></a>;
/** Petit champ d'ajout. Le texte reste si l'ajout échoue. */
export function Saisie({ label, exemple, ajoute, bouton = 'Ajouter' }: { label: string; exemple?: string; ajoute: (t: string) => void; bouton?: string }) {
  const r = useRef<HTMLInputElement>(null);
  return <form class="saisie" onSubmit={(e) => { e.preventDefault(); const t = r.current!.value.trim(); if (!t) return r.current!.focus(); if (tenter(() => ajoute(t))) r.current!.value = ''; r.current!.focus(); }}><input ref={r} class="in" aria-label={label} placeholder={exemple ?? label} maxLength={200} autocomplete="off" enterkeyhint="done" /><Bouton type="submit">{bouton}</Bouton></form>;
}
/* Messages courts */
interface Message { texte: string; annule?: () => void }
let montrer: (m: Message | null) => void = () => {}, fin = 0;
export function dire(texte: string, annule?: () => void) { montrer({ texte, annule }); clearTimeout(fin); fin = setTimeout(() => montrer(null), annule ? 7000 : 4000) as unknown as number; }
export function Messages() { const [m, set] = useState<Message | null>(null); montrer = set; return <div id="toast" role="status">{m && <div><span>{m.texte}</span>{m.annule && <button type="button" onClick={() => { m.annule!(); set(null); }}>Annuler</button>}</div>}</div>; }
/** Exécute une action. En cas d'échec, l'explique au lieu de rester muet. */
export function tenter(f: () => void): boolean { try { f(); return true; } catch (e) { dire(/invalide/.test((e as Error).message) ? 'Ce champ n\'est pas valide. Vérifie la date, l\'heure ou la longueur du texte.' : 'Ça n\'a pas marché. Réessaie.'); return false; } }

/** Fenêtre du bas sur téléphone, au centre sur ordinateur. */
export function Feuille({ titre, ferme, children }: { titre: string; ferme: () => void; children: ComponentChildren }) {
  const r = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = r.current!; if (!d.open) d.showModal(); return () => d.close(); }, []);
  return <dialog ref={r} aria-label={titre} onCancel={(e) => { e.preventDefault(); ferme(); }} onClick={(e) => { if (e.target === r.current) ferme(); }}><div class="feuille"><div class="entre"><h2>{titre}</h2><BoutonIcone n="croix" nom="Fermer" clic={ferme} /></div>{children}</div></dialog>;
}
