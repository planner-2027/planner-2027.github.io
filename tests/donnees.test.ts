import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { compter, migrer } from '../src/donnees/migration';
import { completer, erreurDe, SCHEMA, TABLES } from '../src/donnees/schema';

const ancien = JSON.parse(readFileSync('tests/ancien-planner.json', 'utf8'));
const stock = new Map<string, string>();
const neuf = async () => { vi.resetModules(); return { ...(await import('../src/donnees/base')), ...(await import('../src/donnees/sauvegarde')) }; };
beforeEach(() => {
  stock.clear(); globalThis.indexedDB = new IDBFactory();
  vi.stubGlobal('localStorage', { getItem: (k: string) => stock.get(k) ?? null, setItem: (k: string, v: string) => stock.set(k, v), removeItem: (k: string) => stock.delete(k) });
  vi.stubGlobal('addEventListener', () => {});
});
const moi = { id: 'moi', prenom: 'Lina' };
describe('schéma', () => {
  it('complète et valide', () => { expect(erreurDe('taches', completer('taches', { id: 'a', nom: 'x', jour: '2027-01-01' }))).toBeNull(); expect(erreurDe('taches', completer('taches', { id: 'a', nom: 'x', jour: '2027-13-01' }))).toBe('jour'); expect(erreurDe('photos', completer('photos', { id: 'a', image: 'javascript:alert(1)' }))).toBe('image'); });
  it('couvre toutes les tables', () => expect(TABLES.length).toBe(Object.keys(SCHEMA).length));
});
describe('stockage', () => {
  it('garde après fermeture', async () => { const b = await neuf(); await b.ouvrir(); b.enregistrer('reglages', moi); b.enregistrer('taches', { id: 't', nom: 'Dentiste', jour: '2027-01-01' }); await b.ecrire(); const c = await neuf(); await c.ouvrir(); expect(c.un('taches', 't')?.nom).toBe('Dentiste'); });
  it('refuse un élément invalide', async () => { const b = await neuf(); await b.ouvrir(); expect(() => b.enregistrer('taches', { nom: 'x', jour: 'demain' })).toThrow('taches.jour'); expect(b.tous('taches')).toHaveLength(0); });
  it('annule une suppression et un groupe', async () => { const b = await neuf(); await b.ouvrir(); b.enregistrer('taches', { id: 't', nom: 'x', jour: '2027-01-01' }); b.supprimer('taches', 't'); expect(b.tous('taches')).toHaveLength(0); b.annuler(); expect(b.tous('taches')).toHaveLength(1); b.ensemble(() => { b.enregistrer('taches', { nom: 'y', jour: '2027-01-01' }); b.supprimer('taches', 't'); }); b.annuler(); expect(b.tous('taches').map((x) => x.id)).toEqual(['t']); });
  it('signale un échec, garde tout, puis se rétablit', async () => {
    const b = await neuf(); await b.ouvrir(); const put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = () => { throw new DOMException('plein', 'QuotaExceededError'); };
    b.enregistrer('taches', { id: 't', nom: 'x', jour: '2027-01-01' }); await b.ecrire(); expect(b.etat.echec).toBe(true); expect(b.tous('taches')).toHaveLength(1);
    IDBObjectStore.prototype.put = put; await b.ecrire(); expect(b.etat.echec).toBe(false); const c = await neuf(); await c.ouvrir(); expect(c.tous('taches')).toHaveLength(1);
  });
});
describe('migration', () => {
  it('reprend l\'ancien planner sans le modifier', async () => { const t = JSON.stringify(ancien); stock.set('p2027', t); const b = await neuf(); await b.ouvrir(); expect(b.reglages()?.prenom).toBe('Lola'); expect(b.tous('taches')[0].nom).toBe('Ancienne tâche'); expect(b.tous('suivis')[0]).toMatchObject({ cible: 'h', jour: '2026-12-28', valeur: 2 }); expect(b.tous('journal')[0].humeur).toBe('c'); expect(stock.get('p2027')).toBe(t); });
  it('ne migre qu\'une fois', async () => { stock.set('p2027', JSON.stringify(ancien)); const b = await neuf(); await b.ouvrir(); b.supprimer('taches', 'a'); await b.ecrire(); const c = await neuf(); await c.ouvrir(); expect(c.tous('taches')).toHaveLength(0); });
  it('écarte un élément abîmé sans perdre les autres', () => { const c = migrer({ ...ancien, task: [...ancien.task, { id: 'z', n: 'x', d: 'hier' }, null, 5] }); expect(c.taches).toHaveLength(1); });
  it('convertit les montants et les versions légères', () => { const c = migrer({ ...ancien, cur: '€', bud: [{ id: 'b', n: 'Café', v: 2.5, c: 'Repas', i: 0, d: '2026-12-30' }], hab: [{ id: 'h', n: 'x', d: { '2026-12-30': 2 } }] }); expect(c.mouvements[0].montant).toBe(250); expect(c.suivis[0].valeur).toBe(1); });
});
describe('sauvegarde', () => {
  it('fait l\'aller-retour', async () => { const b = await neuf(); await b.ouvrir(); b.enregistrer('reglages', moi); b.enregistrer('taches', { nom: 'x', jour: '2027-01-01' }); b.enregistrer('photos', { id: 'p', image: 'data:image/png;base64,AAAA' }); const f = b.exporter(), avant = b.contenu(); globalThis.indexedDB = new IDBFactory(); const c = await neuf(); await c.ouvrir(); await c.importer(f); expect(c.contenu()).toEqual(avant); });
  it('accepte une copie de la première version', async () => { const b = await neuf(); expect(compter(b.lire(JSON.stringify(ancien)))).toBeGreaterThan(5); });
  it.each(['rien', '{}', '{"format":"planner-2027","contenu":{}}', '{"format":"planner-2027","version":9,"contenu":{}}', '{"format":"planner-2027","version":2,"nombre":1,"contenu":{"reglages":[{"id":"moi"}]}}'])('refuse %s sans rien toucher', async (t) => { const b = await neuf(); await b.ouvrir(); b.enregistrer('reglages', moi); await expect(b.importer(new File([t], 'x.json'))).rejects.toThrow(); expect(b.reglages()?.prenom).toBe('Lina'); });
});
