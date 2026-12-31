/** Transforme un planner de la première version. L'original n'est jamais modifié. */
import { completer, contenuVide, erreurDe, estHeure, estJour, TABLES } from './schema';
import type { Contenu, Couleur, Etape, NomTable, Tables } from './types';
import { versEntier } from '../regles/argent';

type Brut = Record<string, any>; // eslint-disable-line -- ancien format, non typé
const C = (v: unknown): Couleur => ('tcmjvo'.includes(String(v)) && String(v).length === 1 ? (v as Couleur) : 'c');
const N = (v: unknown, max = 200) => String(v ?? '').slice(0, max);
const L = (v: unknown): Brut[] => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const O = (v: unknown): [string, any][] => (v && typeof v === 'object' ? Object.entries(v) : []);
const E = (v: unknown): Etape[] => L(v).map((x, i) => ({ id: N(x.id || i, 60), nom: N(x.n), fait: !!x.x }));
const entre = (v: unknown, a: number, b: number) => Math.min(b, Math.max(a, Math.round(+(v as number)) || 0));

export const estAncien = (v: unknown): v is Brut => !!v && typeof v === 'object' && (v as Brut).mode === 'mine' && Array.isArray((v as Brut).task);

export function migrer(s: Brut, photos: Record<string, string> = {}): Contenu {
  const r = contenuVide(), monnaie = N(s.cur || 'DA', 6), t0 = +s.t || Date.now();
  /** Un élément abîmé est écarté sans bloquer les autres. */
  const met = <T extends NomTable>(t: T, e: Partial<Tables[T]> & { id: string }) => { const x = completer(t, { ...e, maj: t0 }); if (!erreurDe(t, x)) (r[t] as Tables[T][]).push(x); };
  const off = new Set<string>(Array.isArray(s.off) ? s.off : []), ouvert = (...l: string[]) => l.some((x) => !off.has(x));
  const paysDe: Record<string, string> = { DA: 'dz', DH: 'ma', DT: 'tn', '€': 'fr', CHF: 'ch', FCFA: 'sn', $: 'ca' };
  met('reglages', { id: 'moi', prenom: N(s.nom, 24), pays: paysDe[monnaie] ?? 'xx', monnaie, ville: N(s.vil || 'Alger', 30), premierJour: 0, nuit: !!s.dk, reveil: estHeure(s.al) ? s.al : '06:30', objectifEau: entre(s.eg ?? 8, 1, 20), listes: (Array.isArray(s.lst) ? s.lst : ['Perso']).slice(0, 8).map((x: unknown) => N(x, 24)), roue: Object.fromEntries(O(s.roue).map(([k, v]) => [k, entre(v, 1, 10)])), creeLe: t0,
    espaces: ([['etudes', ouvert('revisions', 'focus')], ['maison', ouvert('repas', 'menage', 'listes')], ['argent', ouvert('budget', 'wish')], ['projets', ouvert('objectifs', 'contenu')], ['inspiration', ouvert('vision', 'biblio', 'voyages')], ['foi', ouvert('foi')]] as const).filter((x) => x[1]).map((x) => x[0]) });
  for (const x of L(s.task)) met('taches', { id: N(x.id, 60), nom: N(x.n), jour: x.d, heure: estHeure(x.h) ? x.h : '', rep: x.r ? (x.r === 'd' ? 'j' : 's') : '', liste: N(x.l, 24), prio: entre(x.p, 0, 2), fait: !x.r && !!x.x, faits: Object.fromEntries(O(x.dn).filter(([k, v]) => estJour(k) && v).map(([k]) => [k, true])) });
  for (const x of L(s.blk)) met('blocs', { id: N(x.id, 60), nom: N(x.n), jour: x.d, debut: entre(x.a, 0, 1439), fin: entre(x.z, 1, 1440), coul: C(x.c) });
  const suivi = (cible: string, jour: string, valeur: number) => { if (valeur > 0) met('suivis', { id: `${cible}|${jour}`, cible, jour, valeur }); };
  L(s.hab).forEach((x, i) => { met('habitudes', { id: N(x.id, 60), nom: N(x.n), leger: N(x.m), ordre: i }); for (const [k, v] of O(x.d)) suivi(N(x.id, 60), k, v === 2 ? 1 : v ? 2 : 0); });
  L(s.rou).forEach((x, i) => met('routines', { id: N(x.id, 60), nom: N(x.n), heure: estHeure(x.h) ? x.h : '', etapes: L(x.s).map((e) => ({ id: N(e.id, 60), nom: N(e.n) })), ordre: i }));
  for (const [jour, o] of O(s.rd)) for (const [id, v] of O(o)) suivi(id, jour, v ? 1 : 0);
  for (const [jour, o] of O(s.pri)) for (const [id, v] of O(o)) suivi('priere:' + id, jour, v ? 1 : 0);
  for (const [jour, o] of O(s.dhk)) for (const [id, v] of O(o)) suivi('dhikr:' + id, jour, entre(v, 0, 99999));
  for (const [jour, v] of O(s.qur)) suivi('coran', jour, entre(v, 0, 604));
  const jours = new Set(['mood', 'one', 'bil', 'dodo', 'eau', 'foc'].flatMap((k) => O(s[k]).map(([j]) => j)));
  for (const j of jours) { const b = s.bil?.[j] ?? {}; met('journal', { id: j, humeur: N(s.mood?.[j], 1), une: N(s.one?.[j]), bien: N(b.p, 2000), coince: N(b.c, 2000), demain: N(b.d, 2000), sommeil: entre((+s.dodo?.[j] || 0) * 60, 0, 960), eau: entre(s.eau?.[j], 0, 20), focus: entre(s.foc?.[j], 0, 100) }); }
  for (const x of L(s.rap)) met('dates', { id: N(x.id, 60), nom: N(x.n), jour: x.d, type: x.y ? 'anniversaire' : 'rappel' });
  for (const x of L(s.mod)) met('dates', { id: N(x.id, 60), nom: N(x.n), jour: x.d, type: 'examen', coul: C(x.c), faits: entre(x.f, 0, 999), chapitres: entre(x.c2, 0, 999) });
  for (const x of L(s.voy)) met('dates', { id: N(x.id, 60), nom: N(x.n), jour: x.d, fin: estJour(x.z) ? x.z : '', type: 'voyage', coul: C(x.c), budget: versEntier(+x.v || 0, monnaie), valise: E(x.va), etapes: E(x.et) });
  for (const x of L(s.bud)) met('mouvements', { id: N(x.id, 60), nom: N(x.n), montant: versEntier(+x.v || 0, monnaie), categorie: N(x.c || 'Autre', 30), sens: x.i ? 'r' : 'd', jour: x.d });
  for (const [k, v] of O(s.lim)) met('limites', { id: k, montant: versEntier(+v || 0, monnaie) });
  for (const x of L(s.lis)) met('listes', { id: N(x.id, 60), nom: N(x.n), elements: E(x.s) });
  met('listes', { id: 'courses', nom: 'Courses', type: 'courses', elements: E(s.cour) });
  const prios = [...O(s.top), ...O(s.mtop)].flatMap(([k, l]) => (Array.isArray(l) ? l : []).filter(Boolean).map((n: unknown, i: number) => ({ id: `${k}-${i}`, nom: N(n), fait: false })));
  if (prios.length) met('listes', { id: 'priorites', nom: 'Mes priorités', elements: prios });
  for (const [jour, o] of O(s.menu)) for (const [m, plat] of O(o)) if (plat) met('repas', { id: `${jour}|${m}`, jour, moment: m as 'p', plat: N(plat, 60) });
  for (const x of L(s.mx)) met('plats', { id: N(x.id, 60), nom: N(x.n), ingredients: N(x.i, 500), moments: N(x.s, 4) });
  for (const x of L(s.men)) met('menage', { id: N(x.id, 60), nom: N(x.n), piece: N(x.z, 30), freq: x.f, dernier: estJour(x.last) ? x.last : '' });
  L(s.goal).forEach((x, i) => met('projets', { id: N(x.id, 60), type: 'objectif', nom: N(x.n), raison: N(x.y, 2000), categorie: N(x.k, 30), coul: C(x.c), etapes: E(x.s), ordre: i }));
  L(s.cont).forEach((x, i) => met('projets', { id: N(x.id, 60), type: 'contenu', nom: N(x.n), etat: entre(x.e, 0, 4), coul: C(x.c), ordre: i }));
  L(s.wis).forEach((x, i) => met('projets', { id: N(x.id, 60), type: 'envie', nom: N(x.n), montant: versEntier(+x.v || 0, monnaie), note: entre(x.p, 0, 2), etat: x.x ? 1 : 0, ordre: i }));
  L(s.bib).forEach((x, i) => met('projets', { id: N(x.id, 60), type: 'livre', nom: N(x.n), categorie: N(x.k, 30), etat: entre(x.s, 0, 2), note: entre(x.r, 0, 5), coul: C(x.c), ordre: i }));
  L(s.vis).forEach((x, i) => { const type = x.k === 't' ? 'phrase' : x.k === 'a' ? 'dessin' : 'photo', id = N(x.id, 60); if (type === 'photo') { if (!photos[id]) return; met('photos', { id, image: photos[id] }); } met('vision', { id, type, texte: N(x.n), dessin: N(x.a, 20), coul: C(x.c), ordre: i }); });
  return r;
}
/** Compte les éléments, pour comparer avant et après. */
export const compter = (c: Contenu) => TABLES.reduce((n, t) => n + c[t].filter((x) => !x.sup).length, 0);
