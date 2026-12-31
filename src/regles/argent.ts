/** Montants entiers : 1 050 centimes et non 10,5 euros, pour ne jamais perdre une fraction. */
export const MONNAIES = ['DA', 'DH', 'DT', 'FCFA', '€', '$', 'CHF', '£'];
export const CATEGORIES = ['Repas', 'Transport', 'Études', 'Abonnements', 'Santé', 'Beauté', 'Plaisir', 'Autre'];
export const decimales = (m: string) => (m === 'DT' ? 3 : m === 'FCFA' ? 0 : 2);
export const versEntier = (v: number, m: string) => Math.max(0, Math.round(v * 10 ** decimales(m)));
export const versNombre = (v: number, m: string) => v / 10 ** decimales(m);
/** Lit « 12,50 » ou « 1 200 ». Rend null si ce n'est pas un montant. */
export function lireMontant(t: string, m: string): number | null {
  const x = t.replace(/[\s\u202f\u00a0]/g, '').replace(',', '.');
  return /^\d{1,9}(\.\d{1,3})?$/.test(x) ? versEntier(+x, m) : null;
}
export function afficher(v: number, m: string) {
  const d = versNombre(v, m), rond = Number.isInteger(d);
  return d.toLocaleString('fr-FR', { minimumFractionDigits: rond ? 0 : 2, maximumFractionDigits: rond ? 0 : decimales(m) }) + '\u00a0' + m;
}
/** Pour une estimation : sans les centimes, arrondi vers le bas. */
export const environ = (v: number, m: string) => { const u = 10 ** decimales(m); return afficher(v >= u ? Math.floor(v / u) * u : v, m); };
interface Mvt { montant: number; sens: 'd' | 'r'; jour: string; categorie: string }
export function bilanDuMois(l: Mvt[], mois: string, jour: string) {
  const x = l.filter((e) => e.jour.startsWith(mois)), somme = (s: string) => x.filter((e) => e.sens === s).reduce((n, e) => n + e.montant, 0);
  const [a, b] = mois.split('-').map(Number), fin = new Date(a, b, 0).getDate(), reste = jour.startsWith(mois) ? fin - +jour.slice(8) + 1 : 0;
  const recu = somme('r'), depense = somme('d'), cat: Record<string, number> = {};
  for (const e of x) if (e.sens === 'd') cat[e.categorie] = (cat[e.categorie] ?? 0) + e.montant;
  return { recu, depense, reste: recu - depense, parJour: reste > 0 && recu > depense ? Math.floor((recu - depense) / reste) : 0, jours: reste, cat, nombre: x.length };
}
