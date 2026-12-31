import { describe, expect, it } from 'vitest';
import { afficher, bilanDuMois, lireMontant, versEntier } from '../src/regles/argent';
import { debutSemaine, ecart, joursDuMois, plus, prochaineFois } from '../src/regles/dates';
import { comprendre, langueDe } from '../src/regles/phrases';
import { horaires } from '../src/regles/prieres';
import { indexer, resteMenage, serie, suivante } from '../src/regles/suivis';
import { basculer, duJour, estFaite, maintenant, planifier, rythme } from '../src/regles/taches';
import { completer } from '../src/donnees/schema';

const A = '2026-12-31'; // un jeudi
const tache = (o: object) => completer('taches', { id: Math.random().toString(), nom: 'x', jour: A, ...o });
describe('dates', () => {
  it('passe les mois, les années et les années bissextiles', () => { expect(plus('2028-02-28', 1)).toBe('2028-02-29'); expect(plus(A, 1)).toBe('2027-01-01'); expect(joursDuMois('2027-02')).toHaveLength(28); });
  it('compte juste au changement d\'heure', () => expect(ecart('2027-03-27', '2027-03-29')).toBe(2));
  it('commence la semaine dimanche ou lundi', () => { expect(debutSemaine(A, 0)).toBe('2026-12-27'); expect(debutSemaine(A, 1)).toBe('2026-12-28'); expect(debutSemaine('2026-12-27', 1)).toBe('2026-12-21'); });
  it('fait revenir un anniversaire', () => { expect(prochaineFois('2000-03-14', 'anniversaire', A)).toBe('2027-03-14'); expect(prochaineFois('2026-12-31', 'anniversaire', A)).toBe(A); });
});
describe('argent', () => {
  it('garde les centimes et les millimes', () => { expect(versEntier(19.99, '€')).toBe(1999); expect(versEntier(1.255, 'DT')).toBe(1255); expect(lireMontant('1 200,5', '€')).toBe(120050); expect(lireMontant('abc', '€')).toBeNull(); expect(lireMontant('-5', '€')).toBeNull(); });
  it('affiche simplement', () => { expect(afficher(50000, 'DA').replace(/\s/g, ' ')).toBe('500 DA'); expect(afficher(1250, '€').replace(/\s/g, ' ')).toBe('12,50 €'); });
  it('calcule ce qu\'il reste par jour', () => { const b = bilanDuMois([{ montant: 3000, sens: 'r', jour: '2027-01-02', categorie: '' }, { montant: 1000, sens: 'd', jour: '2027-01-03', categorie: 'Repas' }], '2027-01', '2027-01-22'); expect(b).toMatchObject({ reste: 2000, parJour: 200, jours: 10, cat: { Repas: 1000 } }); });
});
describe('tâches', () => {
  it('répète chaque jour ou chaque semaine, sans revenir en arrière', () => { const l = [tache({ rep: 'j' }), tache({ rep: 's' })]; expect(duJour(l, '2027-01-01')).toHaveLength(1); expect(duJour(l, '2027-01-07')).toHaveLength(2); expect(duJour(l, '2026-12-30')).toHaveLength(0); });
  it('coche une répétition seulement ce jour-là', () => { const x = basculer(tache({ rep: 'j' }), A); expect(estFaite(x, A)).toBe(true); expect(estFaite(x, '2027-01-01')).toBe(false); expect(estFaite(basculer(x, A), A)).toBe(false); });
  it('propose d\'abord ce qui presse', () => { const l = [tache({ nom: 'haute', prio: 2 }), tache({ nom: 'heure', heure: '10:00' })]; expect(maintenant(l, A, 600)?.nom).toBe('heure'); expect(maintenant(l, A, 480)?.nom).toBe('haute'); });
  it('ne pose jamais deux choses en même temps', () => { const p = planifier([tache({ prio: 2 }), tache({ nom: 'y' }), tache({ nom: 'z', heure: '10:00' })], [completer('blocs', { id: 'b', nom: 'cours', jour: A, debut: 540, fin: 600 })], A); const l = [{ debut: 540, fin: 600 }, ...p].sort((a, b) => a.debut - b.debut); expect(p).toHaveLength(3); l.slice(1).forEach((x, i) => expect(x.debut).toBeGreaterThanOrEqual(l[i].fin)); });
  it('donne un rythme de révision réaliste', () => { const e = (o: object) => completer('dates', { id: 'e', nom: 'x', type: 'examen', chapitres: 10, faits: 7, ...o }); expect(rythme(e({ jour: '2027-01-12' }), A)).toBe('1 chapitre tous les 4 jours'); expect(rythme(e({ jour: '2027-01-01' }), A)).toBe('3 chapitres par jour'); expect(rythme(e({ jour: '2027-01-12', faits: 10 }), A)).toBe('Tout est revu'); });
});
describe('suivis', () => {
  it('tourne : fait, légère, effacé', () => { expect([0, 2, 1].map(suivante)).toEqual([2, 1, 0]); });
  it('ne casse pas la série tant que la journée n\'est pas finie', () => { const v = indexer([1, 2, 3].map((i) => ({ id: `h|${plus(A, -i)}`, valeur: 1 }))); expect(serie(v, 'h', A)).toBe(3); expect(serie(v, 'h', plus(A, 1))).toBe(0); });
  it('fait revenir le ménage', () => { const m = (dernier: string) => completer('menage', { id: 'm', nom: 'x', freq: 'h', dernier }); expect(resteMenage(m('2026-12-22'), A)).toBe(-2); expect(resteMenage(m(A), A)).toBe(7); });
});
describe('prières', () => {
  it.each([['2026-12-31', 'Alger'], ['2027-06-21', 'Oran'], ['2027-06-21', 'Lille'], ['2027-02-08', 'Montréal'], ['2027-03-20', 'Dakar']])('reste dans l\'ordre le %s à %s', (j, v) => { const h = horaires(j, v); expect(h.every(Number.isFinite)).toBe(true); const [f, d, a, m] = h; expect(f < d && d < a && a < m).toBe(true); });
  it('donne le même Dhuhr que la version précédente', () => expect(horaires(A, 'Alger')[1]).toBe(12 * 60 + 51));
});
describe('phrases', () => {
  const c = (t: string, m = 'DA') => comprendre(t, A, m);
  it.each([
    ['demain 14h dentiste', { type: 'tache', nom: 'Dentiste', jour: '2027-01-01', heure: '14:00' }], ['add dentist tomorrow at 2pm', { type: 'tache', nom: 'Dentist', jour: '2027-01-01', heure: '14:00' }],
    ['ajoute coiffeur samedi à 10h30', { nom: 'Coiffeur', jour: '2027-01-02', heure: '10:30' }], ['acheter 2 cahiers', { type: 'tache', nom: 'Acheter 2 cahiers' }],
    ['500 en café', { type: 'depense', nom: 'Café', montant: 50000, categorie: 'Repas' }], ['I spent 500 on coffee', { type: 'depense', nom: 'Coffee' }], ['50 dh taxi', { type: 'depense', categorie: 'Transport' }],
    ['anniversaire de Sara le 14 mars', { type: 'anniversaire', nom: 'Anniversaire de Sara', jour: '2027-03-14' }], ['birthday of Sara on March 12', { type: 'anniversaire', jour: '2027-03-12' }],
    ['bu 2 verres', { type: 'eau', nombre: 2 }], ['réunion le 31/02', { type: 'tache' }], ['', { type: 'tache', nom: 'Sans titre' }],
  ])('%s', (t, attendu) => expect(c(t)).toMatchObject(attendu));
  it('lit les centimes', () => expect(c('j\'ai dépensé 12,50 € en café', '€').montant).toBe(1250));
  it('reconnaît la langue', () => { expect(langueDe('je suis fatiguée', 'en')).toBe('fr'); expect(langueDe('what should I do', 'fr')).toBe('en'); expect(langueDe('ok', 'fr')).toBe('fr'); });
});
