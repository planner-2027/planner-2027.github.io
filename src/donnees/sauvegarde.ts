/** Copie du planner dans un fichier, et retour. Un fichier abîmé ne touche jamais au planner. */
import { contenu, remplacer } from './base';
import { compter, estAncien, migrer } from './migration';
import { contenuVide, erreurDe, nettoyer, TABLES } from './schema';
import type { Contenu } from './types';

const FORMAT = 'planner-2027', VERSION = 2, POIDS = 60e6;
export const exporter = () => { const c = contenu(); return new File([JSON.stringify({ format: FORMAT, version: VERSION, date: new Date().toISOString(), nombre: compter(c), contenu: c })], 'planner-2027.json', { type: 'application/json' }); };

export function lire(texte: string): Contenu {
  let v: unknown;
  try { v = JSON.parse(texte); } catch { throw new Error('Ce fichier n\'est pas une copie du planner.'); }
  if (estAncien(v)) return migrer(v);
  const o = v as { format?: string; version?: number; nombre?: number; contenu?: Record<string, unknown> } | null;
  if (o?.format !== FORMAT || !o.contenu) throw new Error('Ce fichier n\'est pas une copie du planner.');
  if ((o.version ?? 0) > VERSION) throw new Error('Cette copie vient d\'une version plus récente. Mets d\'abord l\'appli à jour.');
  const c = contenuVide();
  for (const t of TABLES) {
    const l = o.contenu[t] ?? [];
    if (!Array.isArray(l)) throw new Error('Cette copie est abîmée.');
    for (const e of l) { const faux = erreurDe(t, e); if (faux) throw new Error(`Cette copie est abîmée (${t}, ${faux}).`); }
    (c[t] as unknown[]) = l.map((e) => nettoyer(t, e as never));
  }
  if (!c.reglages.length || compter(c) !== o.nombre) throw new Error('Cette copie est incomplète.');
  return c;
}
export async function importer(f: File) {
  if (f.size > POIDS) throw new Error('Ce fichier est trop lourd.');
  await remplacer(lire(await f.text()));
}
