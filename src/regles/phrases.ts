/** Comprend une phrase simple, en français ou en anglais. Ne range rien : rend une proposition à confirmer. */
import type { Jour } from '../donnees/types';
import { enDate, majuscule, plus, versHeure } from './dates';
import { versEntier } from './argent';
export type Langue = 'fr' | 'en';
export interface Proposition { type: 'tache' | 'depense' | 'date' | 'anniversaire' | 'eau'; nom: string; jour: Jour; heure: string; montant: number; categorie: string; nombre: number }

const JOURS = ['dimanche|sunday', 'lundi|monday', 'mardi|tuesday', 'mercredi|wednesday', 'jeudi|thursday', 'vendredi|friday', 'samedi|saturday'];
const MOIS = ['janvier|january', 'février|fevrier|february', 'mars|march', 'avril|april', 'mai|may', 'juin|june', 'juillet|july', 'août|aout|august', 'septembre|september', 'octobre|october', 'novembre|november', 'décembre|decembre|december'];
const DEVISE = 'da|dinars?|dh|dirhams?|dt|fcfa|chf|francs?|€|euros?|\\$|£';
export const simplifier = (x: string) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, '\'').trim();
const FR = /\b(je|j'ai|que|quoi|mon|ma|mes|le|la|les|de|du|des|demain|aujourd'hui|ajoute|combien|c'est|quand|suis|il|faut|dois|merci|bonjour|salut|coucou|aide|en|pour|prochaine?|fatiguee?|moi|tu|t'es|acheter|appeler|soir|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\b/g;
const EN = /\b(what|when|how|should|my|the|i|i'm|im|is|are|am|add|remind|me|spent|paid|bought|tomorrow|today|tonight|tired|help|hello|hi|thanks|thank|do|prayer|eat|dinner|left|money|you|who|week|next|buy|call|at|need|have|goals?|habits?|sad|lonely|lazy|want|to|and|for|morning|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/g;
export function langueDe(t: string, defaut: Langue): Langue { const q = simplifier(t), f = (q.match(FR) ?? []).length, e = (q.match(EN) ?? []).length; return e === f ? defaut : e > f ? 'en' : 'fr'; }
const indice = (l: string[], t: string) => l.findIndex((x) => x.split('|').includes(t.toLowerCase()));

export function comprendre(phrase: string, auj: Jour, monnaie: string): Proposition {
  let q = ` ${phrase.trim().replace(/[’`]/g, '\'').replace(/[.!?]+$/, '')} `, jour = '', heure = '';
  q = q.replace(/^\s*(ajoute|note|rappelle|mets|programme|planifie|crée|cree|add|remind|schedule|put)(-moi| moi| me)?\s+(de |d'|que |to )?/i, ' ').replace(/^\s*(je dois|(il )?faut que je|i (need|have) to|i must)\s+/i, ' ');
  const base = { nom: '', jour: auj, heure: '', montant: 0, categorie: '', nombre: 0 };
  const prendre = (re: RegExp) => { const x = q.match(re); if (x) q = q.replace(re, ' '); return x; };
  const propre = (n: string) => { const x = n.replace(/\s+/g, ' ').trim().replace(/^(le|à|pour|de|du|des|en|au|on|for|to|at|i)\s+/i, '').replace(/\s+(on|at|à|le)$/i, '').trim(); return majuscule(x || 'sans titre').slice(0, 90); };
  const dateDe = (j: number, m: number) => { const a = +auj.slice(0, 4), f = (y: number) => { const d = new Date(y, m, j); return d.getMonth() === m ? `${y}-${String(m + 1).padStart(2, '0')}-${String(j).padStart(2, '0')}` : ''; }; const x = f(a); return x && x >= auj ? x : f(a + 1) || f(a); };
  let m: RegExpMatchArray | null;
  if ((m = q.match(/^\s*(?:j'ai\s+)?bu\s+(\d+)?/i) ?? q.match(/^\s*(?:i\s+)?(?:drank|had)\s+(\d+)\s+(?:glass|cup)/i))) return { ...base, type: 'eau', nombre: Math.min(12, Math.max(1, +(m[1] ?? 1))) };
  if (prendre(/\saujourd'hui(?=\s)/i) || prendre(/\s(ce soir|today|tonight)(?=\s)/i)) jour = auj;
  else if (prendre(/\s(après[- ]demain|(the )?day after tomorrow)(?=\s)/i)) jour = plus(auj, 2);
  else if (prendre(/\s(demain|tomorrow)(?=\s)/i)) jour = plus(auj, 1);
  else if ((m = prendre(new RegExp(`\\s(?:le\\s+|on\\s+)?(\\d{1,2})(?:er|st|nd|rd|th)?\\s+(?:of\\s+)?(${MOIS.join('|')})(?=\\s)`, 'i')))) jour = dateDe(+m[1], indice(MOIS, m[2]));
  else if ((m = prendre(new RegExp(`\\s(?:on\\s+)?(${MOIS.join('|')})\\s+(\\d{1,2})(?:st|nd|rd|th)?(?=\\s)`, 'i')))) jour = dateDe(+m[2], indice(MOIS, m[1]));
  else if ((m = q.match(/\s(?:le\s+|on\s+)?(\d{1,2})\/(\d{1,2})(?=\s)/)) && +m[2] > 0 && +m[2] < 13) { prendre(/\s(?:le\s+|on\s+)?(\d{1,2})\/(\d{1,2})(?=\s)/); jour = dateDe(+m[1], +m[2] - 1); }
  else if ((m = prendre(new RegExp(`\\s(?:ce\\s+|on\\s+|this\\s+|next\\s+)?(${JOURS.join('|')})(?=\\s)`, 'i')))) jour = plus(auj, (indice(JOURS, m[1]) - enDate(auj).getDay() + 7) % 7 || 7);
  if ((m = q.match(/\s(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s?([ap])m(?=\s)/i)) && +m[1] > 0 && +m[1] < 13 && +(m[2] ?? 0) < 60) { q = q.replace(m[0], ' '); heure = versHeure(((+m[1] % 12) + (m[3].toLowerCase() === 'p' ? 12 : 0)) * 60 + +(m[2] ?? 0)); }
  else if ((m = q.match(/\s(?:à\s+|at\s+)?(\d{1,2})\s?h\s?(\d{2})?(?=\s)/i) ?? q.match(/\s(?:à\s+|at\s+)?(\d{1,2}):(\d{2})(?=\s)/i)) && +m[1] < 24 && +(m[2] ?? 0) < 60) { q = q.replace(m[0], ' '); heure = versHeure(+m[1] * 60 + +(m[2] ?? 0)); }
  const verbe = /\s(dépensé|payé|acheté|spent|paid)e?s?\s/i.test(q) && /\d/.test(q);
  if (verbe || new RegExp(`\\d\\s?(${DEVISE})(?=\\s)`, 'i').test(q) || /^\s*\d[\d ]*(?:[.,]\d+)?\s+(en|de|pour|on|for)\s/i.test(q)) {
    const n = q.match(/\d[\d ]*(?:[.,]\d+)?/)![0], montant = versEntier(parseFloat(n.replace(/ /g, '').replace(',', '.')), monnaie);
    const nom = propre(q.replace(n, ' ').replace(new RegExp(`\\s(${DEVISE})(?=\\s)`, 'i'), ' ').replace(/\s(j'ai|i)(?=\s)/i, ' ').replace(/\s(dépensé|payé|acheté|spent|paid)e?s?(?=\s)/gi, ' ')), z = simplifier(nom);
    const categorie = /caf|coffee|resto|restaurant|repas|courses|groceries|pizza|food|lunch|dinner/.test(z) ? 'Repas' : /bus|taxi|tram|train|essence|yassir|gas\b|uber/.test(z) ? 'Transport' : /livre|cahier|cours\b|impression|book|print/.test(z) ? 'Études' : /skincare|maquillage|makeup|coiff|hair|parfum|perfume|vernis/.test(z) ? 'Beauté' : /pharmacie|medecin|dentiste|doctor|dentist/.test(z) ? 'Santé' : 'Autre';
    if (montant > 0) return { ...base, type: 'depense', nom, montant, categorie, jour: jour && jour <= auj ? jour : auj };
  }
  const nom = propre(q);
  if (/anniversaire|birthday/i.test(nom)) return { ...base, type: 'anniversaire', nom, jour: jour || auj };
  return { ...base, type: 'tache', nom, jour: jour || auj, heure };
}
