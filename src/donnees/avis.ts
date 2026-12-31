/** Envoi d'un avis anonyme. Les mêmes règles sont appliquées par Firestore (firestore.rules). */
export interface Avis { u: string; e: string; a: string; p: string; t: string; d: string }
export const CHOIX = { u: ['Tous les jours', 'Chaque semaine', 'Rarement', 'J\'ai arrêté'], e: ['Oui', 'Pas encore', 'Non'], a: ['iPhone', 'Android', 'Autre'] };
const ADRESSE = 'https://firestore.googleapis.com/v1/projects/planner-2027-78009/databases/(default)/documents/avis?key=AIzaSyACBenTJpwJa-r8bmyFXubzWF1oPp2VZKA';

export const avisValide = (a: Avis) => CHOIX.u.includes(a.u) && CHOIX.e.includes(a.e) && CHOIX.a.includes(a.a) && a.p.length <= 40 && a.t.length <= 500 && a.d.length === 10;
export async function envoyerAvis(a: Avis): Promise<void> {
  if (!avisValide(a)) throw new Error('Réponds aux trois premières questions.');
  if (!navigator.onLine) throw new Error('Tu es hors ligne. Réessaie avec internet.');
  let statut = 0;
  try { statut = (await fetch(ADRESSE, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: Object.fromEntries(Object.entries(a).map(([k, v]) => [k, { stringValue: v }])) }) })).status; } catch { /* statut 0 */ }
  if (statut === 200) return;
  throw new Error(statut === 403 ? 'L\'envoi n\'a pas marché. Écris à planner2027.contact@gmail.com.' : 'Réessaie dans un moment, ton texte est gardé.');
}
