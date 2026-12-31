import { useEffect, useReducer } from 'preact/hooks';
import { aller, Bouton, dire, Etiquettes, Page, tenter } from '../composants/base';
import { un } from '../donnees/base';
import { aujourdhui } from '../regles/dates';
import { estFaite } from '../regles/taches';
import { cocherTache, journal, noter } from './actions';
/** Une seule session à la fois. L'heure de fin est gardée, donc fermer l'écran ne la dérègle pas. */
const CLE = 'planner.session';
interface Session { duree: number; reste: number; fin: number }
const lire = (): Session => { try { const x = JSON.parse(sessionStorage.getItem(CLE) ?? 'null') as Session | null; if (x && [25, 50, 5].includes(x.duree)) return x; } catch { /* illisible */ } return { duree: 25, reste: 1500, fin: 0 }; };
let s = lire();
const garder = (x: Session) => { s = x; try { sessionStorage.setItem(CLE, JSON.stringify(x)); } catch { /* sans gravité */ } };
/** Termine la session si son heure est passée, quel que soit l'écran ouvert. */
export function verifierSession() { if (!s.fin || Date.now() < s.fin) return; const pause = s.duree === 5; garder({ duree: pause ? 25 : 5, reste: pause ? 1500 : 300, fin: 0 }); if (!pause) tenter(() => noter({ focus: (journal()?.focus ?? 0) + 1 })); dire(pause ? 'Pause finie' : 'Session terminée, prends 5 minutes'); }
export default function Minuteur({ id }: { id?: string }) {
  const [, f] = useReducer((n: number) => n + 1, 0), j = aujourdhui(), t = id ? un('taches', id) : undefined;
  useEffect(() => { const i = setInterval(() => { verifierSession(); f(0); }, 500); return () => clearInterval(i); }, []);
  const reste = s.fin ? Math.max(0, Math.round((s.fin - Date.now()) / 1000)) : s.reste, c = 2 * Math.PI * 130, n = journal(j)?.focus ?? 0, mettre = (x: Session) => { garder(x); f(0); };
  return <Page titre={t?.nom ?? 'Minuteur'} sous={n ? `${n} session${n > 1 ? 's' : ''} aujourd'hui` : 'Une seule chose, rien d\'autre'} retour={t ? '' : 'vie/etudes'}><div class="etroit">
    <svg class="cadran" viewBox="0 0 280 280" role="timer" aria-label={`${Math.floor(reste / 60)} minutes ${reste % 60} secondes`}><circle cx="140" cy="140" r="130" /><circle class="plein" cx="140" cy="140" r="130" transform="rotate(-90 140 140)" stroke-dasharray={c} stroke-dashoffset={c * (1 - reste / (s.duree * 60))} /><text x="140" y="160" text-anchor="middle">{String(Math.floor(reste / 60)).padStart(2, '0')}:{String(reste % 60).padStart(2, '0')}</text></svg>
    <Etiquettes nom="Durée" l={[['25', '25 min'], ['50', '50 min'], ['5', 'Pause 5 min']]} v={String(s.duree)} change={(v) => mettre({ duree: +v, reste: +v * 60, fin: 0 })} />
    <Bouton plein clic={() => mettre(s.fin ? { ...s, reste, fin: 0 } : { ...s, fin: Date.now() + reste * 1000 })}>{s.fin ? 'Mettre en pause' : reste < s.duree * 60 ? 'Reprendre' : 'Démarrer'}</Bouton>
    {t && !estFaite(t, j) && <Bouton sec plein clic={() => { if (tenter(() => cocherTache(t, j))) { mettre({ duree: s.duree, reste: s.duree * 60, fin: 0 }); aller(''); dire('Une étoile de plus'); } }}>J'ai fini</Bouton>}
  </div></Page>;
}
