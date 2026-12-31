import { describe, expect, it } from 'vitest';
import { completer } from '../src/donnees/schema';
import { repondre, sujet, type Contexte } from '../src/regles/robot';
import { completerSemaine, courses, MOMENTS, proposer } from '../src/regles/repas';
import { PLATS } from '../src/regles/catalogue';

const J = '2027-01-05';
const t = (nom: string, x = {}) => completer('taches', { id: nom, nom, jour: J, ...x } as never) as never;
const ctx = (x: Partial<Contexte> = {}): Contexte => ({ r: completer('reglages', { id: 'moi', prenom: 'Lina', monnaie: 'DA' } as never) as never, taches: [], blocs: [], habitudes: [], suivis: new Map() as never, dates: [], mouvements: [], projets: [], repas: [], plats: [], jour: J, demain: '2027-01-06', minutes: 600, heurePriere: 600, ...x });
const fr = (m: string, c = ctx()) => repondre(m, c, 'fr');

describe('robot', () => {
  it('range un ordre sans poser de question', () => {
    expect(fr('ajoute dentiste demain à 14h').ranger).toMatchObject({ type: 'tache', jour: '2027-01-06', heure: '14:00' });
    expect(fr('j\'ai dépensé 500 en café').ranger).toMatchObject({ type: 'depense', montant: 50000 });
    expect(repondre('I spent 500 on coffee', ctx(), 'en').ranger).toMatchObject({ type: 'depense', montant: 50000 });
    expect(fr('acheter du pain').ranger?.type).toBe('tache');
  });
  it('ne confond pas une question avec un ordre', () => {
    for (const m of ['combien il me reste ?', 'c\'est quand mon examen ?', 'on mange quoi ce soir ?', 'je fais quoi maintenant ?', 'je suis fatiguée']) expect(fr(m).ranger, m).toBeUndefined();
  });
  it('propose la tâche la plus importante, avec le minuteur', () => {
    const r = fr('je fais quoi maintenant ?', ctx({ taches: [t('petite'), t('grande', { prio: 2 })] }));
    expect(r.textes.join()).toContain('grande'); expect(r.boutons?.[0].action).toEqual({ type: 'aller', route: 'minuteur/grande' });
  });
  it('allège en gardant la plus importante', () => {
    const r = fr('je suis fatiguée', ctx({ taches: [t('a'), t('b', { prio: 2 }), t('c')] })), a = r.boutons![0].action;
    expect(a.type === 'reporter' && a.ids.sort()).toEqual(['a', 'c']);
  });
  it('oriente vers une personne en cas de détresse, avant toute autre règle', () => {
    for (const [m, l] of [['ajoute que je veux mourir demain à 14h', 'fr'], ['j\'ai plus envie de vivre', 'fr'], ['I want to die', 'en']] as const) { const r = repondre(m, ctx(), l); expect(r.ranger, m).toBeUndefined(); expect(r.textes.join(), m).toMatch(/urgences|emergency/); expect(r.boutons).toBeUndefined(); }
  });
  it('demande avant de ranger ce qu\'il ne comprend pas', () => { const r = fr('blabla truc'); expect(r.ranger).toBeUndefined(); expect(r.boutons?.[0].action.type).toBe('ranger'); });
  it('répond à chaque sujet dans les deux langues', () => {
    for (const k of ['bonjour', 'aide', 'quoi', 'demain', 'alleger', 'faible', 'chiffres', 'argent', 'exam', 'date', 'repas', 'priere', 'habit', 'but', 'fatigue', 'triste', 'regles', 'colere', 'urgence', 'bravo', 'merci', 'qui'] as const) for (const l of ['fr', 'en'] as const) { const x = sujet(k, ctx(), l).textes; expect(x.length, k).toBeGreaterThan(0); expect(x.join(), k + l).not.toMatch(/undefined|NaN|null/); }
  });
});
describe('repas', () => {
  it('complète sans toucher à ce qui est choisi', () => {
    const l = completerSemaine([J, '2027-01-06'], [completer('repas', { id: J + '|m', jour: J, moment: 'm', plat: PLATS[0].id } as never) as never]);
    expect(l).toHaveLength(7); expect(l.some((x) => x.jour === J && x.moment === 'm')).toBe(false);
    for (const x of l) expect(PLATS.find((p) => p.id === x.plat)!.moments).toContain(x.moment);
  });
  it('propose le même plat pour le même jour', () => { for (const [m] of MOMENTS) expect(proposer(m, J).id).toBe(proposer(m, J).id); });
  it('liste chaque ingrédient une seule fois', () => {
    const p = [{ id: 'x', nom: 'X', moments: 'm', ingredients: 'riz, Citron' }, { id: 'y', nom: 'Y', moments: 'm', ingredients: 'Riz, sel' }], r = (plat: string) => ({ plat }) as never;
    expect(courses([r('x'), r('y')], p, [{ id: '1', nom: 'sel', fait: false }])).toEqual(['Riz', 'Citron']);
  });
});
