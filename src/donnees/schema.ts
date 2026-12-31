/** Forme attendue de chaque table. Sert à compléter un élément neuf et à vérifier un fichier importé. */
import type { Contenu, Element, NomTable, Tables } from './types';

type Test = (v: unknown) => boolean;
type Champs<T> = { [K in Exclude<keyof T, keyof Element>]: [defaut: () => T[K], valide: Test] };
const texte = (max = 200): Test => (v) => typeof v === 'string' && v.length <= max;
const nombre = (min = 0, max = 1e15): Test => (v) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
const entier = (min = 0, max = 1e12): Test => (v) => nombre(min, max)(v) && Number.isInteger(v);
const parmi = (...l: unknown[]): Test => (v) => l.includes(v);
const bool: Test = (v) => typeof v === 'boolean';
const objet = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
export const estJour: Test = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const jourOuVide: Test = (v) => v === '' || estJour(v);
export const estHeure: Test = (v) => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const heureOuVide: Test = (v) => v === '' || estHeure(v);
const listeDe = (t: Test, max = 500): Test => (v) => Array.isArray(v) && v.length <= max && v.every(t);
const etape: Test = (v) => objet(v) && texte(60)(v.id) && texte()(v.nom) && bool(v.fait);
const etapeRoutine: Test = (v) => objet(v) && texte(60)(v.id) && texte()(v.nom);
const table = (t: Test, cle: Test = texte(60)): Test => (v) => objet(v) && Object.entries(v).every(([k, x]) => cle(k) && t(x));
const coul = parmi('t', 'c', 'm', 'j', 'v', 'o');

const vide = () => '', zero = () => 0, faux = () => false;
export const SCHEMA: { [T in NomTable]: Champs<Tables[T]> } = {
  reglages: { prenom: [vide, texte(24)], pays: [() => 'dz', texte(4)], monnaie: [() => 'DA', texte(6)], ville: [() => 'Alger', texte(30)], premierJour: [zero as () => 0, parmi(0, 1)], nuit: [() => true, bool], espaces: [() => [], listeDe(parmi('etudes', 'maison', 'argent', 'projets', 'inspiration', 'foi'), 6)], reveil: [() => '06:30', estHeure], objectifEau: [() => 8, entier(1, 20)], listes: [() => ['Perso'], listeDe(texte(24), 8)], roue: [() => ({}), table(entier(1, 10))], creeLe: [zero, nombre()] },
  taches: { nom: [vide, texte()], jour: [vide, estJour], heure: [vide, heureOuVide], rep: [vide as () => '', parmi('', 'j', 's')], liste: [vide, texte(24)], prio: [zero, entier(0, 2)], fait: [faux, bool], faits: [() => ({}), table(bool, estJour)] },
  blocs: { nom: [vide, texte()], jour: [vide, estJour], debut: [() => 540, entier(0, 1439)], fin: [() => 600, entier(1, 1440)], coul: [() => 'v', coul] },
  habitudes: { nom: [vide, texte()], leger: [vide, texte()], ordre: [zero, nombre(-1e15, 1e15)] },
  suivis: { cible: [vide, texte(80)], jour: [vide, estJour], valeur: [zero, entier(0, 100000)] },
  routines: { nom: [vide, texte()], heure: [vide, heureOuVide], etapes: [() => [], listeDe(etapeRoutine)], ordre: [zero, nombre(-1e15, 1e15)] },
  journal: { humeur: [vide, parmi('', 't', 'c', 'm', 'j', 'v', 'o', 's', 'x', 'f', 'e', 'b', 'r')], une: [vide, texte()], bien: [vide, texte(2000)], coince: [vide, texte(2000)], demain: [vide, texte(2000)], sommeil: [zero, entier(0, 960)], eau: [zero, entier(0, 20)], focus: [zero, entier(0, 100)] },
  dates: { nom: [vide, texte()], jour: [vide, estJour], type: [() => 'rappel', parmi('rappel', 'anniversaire', 'examen', 'voyage')], coul: [() => 'c', coul], faits: [zero, entier(0, 999)], chapitres: [zero, entier(0, 999)], fin: [vide, jourOuVide], budget: [zero, entier()], valise: [() => [], listeDe(etape)], etapes: [() => [], listeDe(etape)] },
  mouvements: { nom: [vide, texte()], montant: [zero, entier()], categorie: [() => 'Autre', texte(30)], sens: [() => 'd', parmi('d', 'r')], jour: [vide, estJour] },
  limites: { montant: [zero, entier()] },
  listes: { nom: [vide, texte()], type: [() => 'libre', parmi('libre', 'courses')], elements: [() => [], listeDe(etape)] },
  repas: { jour: [vide, estJour], moment: [() => 'm', parmi('p', 'm', 's', 'g')], plat: [vide, texte(60)] },
  plats: { nom: [vide, texte()], ingredients: [vide, texte(500)], moments: [() => 'ms', texte(4)] },
  menage: { nom: [vide, texte()], piece: [vide, texte(30)], freq: [() => 'h', parmi('j', 'h', 'm')], dernier: [vide, jourOuVide] },
  projets: { type: [() => 'objectif', parmi('objectif', 'contenu', 'envie', 'livre')], nom: [vide, texte()], raison: [vide, texte(2000)], categorie: [vide, texte(30)], coul: [() => 'c', coul], etat: [zero, entier(0, 4)], note: [zero, entier(0, 5)], montant: [zero, entier()], etapes: [() => [], listeDe(etape)], ordre: [zero, nombre(-1e15, 1e15)] },
  vision: { type: [() => 'phrase', parmi('phrase', 'dessin', 'photo')], texte: [vide, texte()], dessin: [vide, texte(20)], coul: [() => 'c', coul], ordre: [zero, nombre(-1e15, 1e15)] },
  photos: { image: [vide, (v) => typeof v === 'string' && v.length < 4e6 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)] },
};
export const TABLES = Object.keys(SCHEMA) as NomTable[];

type Regle = [defaut: () => unknown, valide: Test];
const regles = (t: NomTable) => Object.entries(SCHEMA[t]) as [string, Regle][];

/** Complète les champs manquants. */
export function completer<T extends NomTable>(t: T, e: Partial<Tables[T]> & { id: string }): Tables[T] {
  const r: Record<string, unknown> = { ...e, maj: e.maj ?? Date.now() };
  for (const [k, [defaut]] of regles(t)) r[k] ??= defaut();
  return r as unknown as Tables[T];
}
/** Nom du premier champ invalide, ou null si tout est bon. */
export function erreurDe(t: NomTable, e: unknown): string | null {
  if (!objet(e) || !texte(90)(e.id) || e.id === '') return 'id';
  if (!nombre()(e.maj)) return 'maj';
  for (const [k, [, valide]] of regles(t)) if (!valide(e[k])) return k;
  return null;
}
/** Ne garde que les champs connus. */
export function nettoyer<T extends NomTable>(t: T, e: Tables[T]): Tables[T] {
  const source = e as unknown as Record<string, unknown>, r: Record<string, unknown> = { id: e.id, maj: e.maj };
  if (typeof e.sup === 'number') r.sup = e.sup;
  for (const [k] of regles(t)) r[k] = source[k];
  return r as unknown as Tables[T];
}
export const contenuVide = () => Object.fromEntries(TABLES.map((t) => [t, []])) as unknown as Contenu;
