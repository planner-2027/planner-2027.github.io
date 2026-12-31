/** Ce que le navigateur dit du téléphone, et petits rappels propres à cet appareil. */
const ua = navigator.userAgent;
export const IOS = /iPhone|iPad|iPod/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1);
export const ANDROID = /Android/.test(ua);
export const DANS_RESEAU = /TikTok|musical_ly|Bytedance|Instagram|FBAN|FBAV|Snapchat/i.test(ua);
export const INSTALLEE = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
export const CALME = matchMedia('(prefers-reduced-motion: reduce)').matches;
export function memo(k: string, v?: string | number): string | null { try { if (v !== undefined) localStorage.setItem('planner.' + k, String(v)); return localStorage.getItem('planner.' + k); } catch { return null; } }
const JOUR = 864e5;
/** Copie proposée après 7 jours, puis 30 jours après chaque réponse. */
export const sauvegardeDue = (creeLe: number) => Date.now() >= +(memo('sauvegarde') ?? creeLe + 7 * JOUR);
export const sauvegardeFaite = () => { memo('sauvegarde', Date.now() + 30 * JOUR); };
/** Avis proposé à 7 jours, puis à 30 jours, puis plus jamais. */
export const avisDu = (creeLe: number) => { const n = +(memo('avis') ?? 0); return n < 2 && Date.now() >= creeLe + [7, 30][n] * JOUR; };
export const avisVu = (creeLe: number) => { memo('avis', Date.now() >= creeLe + 30 * JOUR ? 2 : +(memo('avis') ?? 0) + 1); };
interface Invite extends Event { prompt(): Promise<void> }
let invite: Invite | null = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); invite = e as Invite; });
export const peutInstaller = () => !!invite;
export const installer = async () => { await invite?.prompt(); invite = null; };
export async function donnerFichier(f: File): Promise<boolean> {
  if (IOS && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return true; } catch (e) { if ((e as Error).name === 'AbortError') return false; } }
  const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); return true;
}
