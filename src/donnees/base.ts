/** Seul endroit qui parle au stockage du téléphone. Les écrans lisent la mémoire, l'écriture suit. */
import { openDB, type IDBPDatabase } from 'idb';
import { estAncien, migrer } from './migration';
import { completer, contenuVide, erreurDe, nettoyer, TABLES } from './schema';
import type { Contenu, NomTable, Reglages, Tables } from './types';

type Memoire = { [T in NomTable]: Map<string, Tables[T]> };
type Avant = [NomTable, string, Tables[NomTable] | undefined];
const NOM = 'planner', ANCIEN = 'p2027', GARDE = 90 * 864e5;
const neuve = () => Object.fromEntries(TABLES.map((t) => [t, new Map()])) as unknown as Memoire;
let mem = neuve(), idb: IDBPDatabase | null = null, prevu = false, groupe: Avant[] | null = null, dernier: Avant[] = [];
const aEcrire = new Map<string, [NomTable, string]>(), abonnes = new Set<() => void>();
export const etat = { echec: false };

const prevenir = () => abonnes.forEach((f) => f());
export const sAbonner = (f: () => void) => { abonnes.add(f); return () => { abonnes.delete(f); }; };
export const nouvelId = () => crypto.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);

export const tous = <T extends NomTable>(t: T): Tables[T][] => [...mem[t].values()].filter((x) => !x.sup) as Tables[T][];
export const un = <T extends NomTable>(t: T, id: string): Tables[T] | undefined => { const x = mem[t].get(id) as Tables[T] | undefined; return x?.sup ? undefined : x; };
export const reglages = (): Reglages | undefined => un('reglages', 'moi');

function poser<T extends NomTable>(t: T, id: string, e: Tables[T] | undefined) {
  const m = mem[t] as Map<string, Tables[T]>, avant: Avant = [t, id, m.get(id)];
  if (e) m.set(id, e); else m.delete(id);
  if (groupe) groupe.push(avant); else dernier = [avant];
  aEcrire.set(`${t}/${id}`, [t, id]);
  if (!prevu) { prevu = true; queueMicrotask(() => { prevu = false; void ecrire(); }); } // tout de suite : fermer l'appli juste après un ajout ne perd rien
  if (!groupe) prevenir();
}
/** Ajoute ou modifie. Refuse un élément invalide au lieu de l'enregistrer à moitié. */
export function enregistrer<T extends NomTable>(t: T, e: Partial<Tables[T]> & { id?: string }): Tables[T] {
  const id = e.id ?? nouvelId(), x = nettoyer(t, completer(t, { ...(mem[t].get(id) as object), ...e, id, maj: Date.now(), sup: undefined } as Partial<Tables[T]> & { id: string }));
  const faux = erreurDe(t, x);
  if (faux) throw new Error(`Champ invalide : ${t}.${faux}`);
  poser(t, id, x);
  return x;
}
export function supprimer(t: NomTable, id: string) { const x = mem[t].get(id); if (x) poser(t, id, { ...x, sup: Date.now(), maj: Date.now() } as never); }
/** Plusieurs changements annulables en une fois. */
export function ensemble(f: () => void) { groupe = []; try { f(); } finally { dernier = groupe; groupe = null; prevenir(); } }
export function annuler() { const l = dernier; dernier = []; groupe = []; for (const [t, id, e] of [...l].reverse()) poser(t, id, e as never); groupe = null; prevenir(); }

/** Écrit tout ce qui a changé, en une seule transaction. */
export async function ecrire(): Promise<void> {
  if (!aEcrire.size) return;
  const lot = [...aEcrire.values()]; aEcrire.clear();
  try {
    if (!idb) throw new Error('Stockage indisponible');
    const tr = idb.transaction([...new Set(lot.map((x) => x[0]))], 'readwrite');
    for (const [t, id] of lot) { const e = mem[t].get(id); void (e ? tr.objectStore(t).put(e) : tr.objectStore(t).delete(id)); }
    await tr.done;
    if (etat.echec) { etat.echec = false; prevenir(); }
  } catch {
    for (const x of lot) aEcrire.set(x.join('/'), x);
    if (!etat.echec) { etat.echec = true; prevenir(); }
  }
}
const charger = (c: Contenu) => { mem = neuve(); for (const t of TABLES) for (const e of c[t]) (mem[t] as Map<string, unknown>).set(e.id, e); };
/** Remplace tout le planner : le nouveau est écrit en entier, ou l'ancien reste. */
export async function remplacer(c: Contenu) {
  if (!idb) throw new Error('Stockage indisponible');
  const tr = idb.transaction(TABLES, 'readwrite');
  for (const t of TABLES) { void tr.objectStore(t).clear(); for (const e of c[t]) void tr.objectStore(t).put(e); }
  await tr.done;
  aEcrire.clear(); dernier = []; charger(c); prevenir();
}
export const contenu = (): Contenu => { const c = contenuVide(); for (const t of TABLES) (c[t] as unknown[]) = tous(t); return c; };
export async function effacer() { await remplacer(contenuVide()); try { localStorage.removeItem(ANCIEN); } catch { /* rien à effacer */ } }

async function anciennesPhotos(ids: string[]): Promise<Record<string, string>> {
  if (!ids.length) return {};
  try {
    const v = await openDB(ANCIEN, 1, { upgrade: (d) => { d.createObjectStore('ph'); } }), r: Record<string, string> = {};
    for (const id of ids) { const x = await v.get('ph', id); if (typeof x === 'string') r[id] = x; }
    v.close(); return r;
  } catch { return {}; }
}
/** Ouvre le stockage et reprend, une seule fois, un planner de la première version. */
export async function ouvrir(): Promise<void> {
  try {
    idb = await openDB(NOM, 1, { upgrade: (d) => { for (const t of TABLES) d.createObjectStore(t, { keyPath: 'id' }); }, blocking: () => idb?.close() });
    const c = contenuVide();
    for (const t of TABLES) (c[t] as unknown[]) = (await idb.getAll(t)).filter((x) => !x.sup || Date.now() - x.sup < GARDE);
    charger(c);
  } catch { etat.echec = true; }
  if (!mem.reglages.size) {
    let v: unknown = null;
    try { v = JSON.parse(localStorage.getItem(ANCIEN) ?? 'null'); } catch { /* illisible : on repart de zéro, l'original reste */ }
    if (estAncien(v)) {
      const c = migrer(v, await anciennesPhotos((v.vis ?? []).filter((x: { k: string }) => x.k !== 't' && x.k !== 'a').map((x: { id: string }) => x.id)));
      try { await remplacer(c); } catch { etat.echec = true; charger(c); }
    }
  }
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') void ecrire(); });
  addEventListener('pagehide', () => void ecrire());
  prevenir();
}
