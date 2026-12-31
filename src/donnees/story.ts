/** Image de la semaine, 1080 x 1920. Seulement des nombres et des couleurs, jamais de texte privé. */
export interface Semaine { prenom: string; cases: [number, string][]; perles: { lettre: string; coul: string | null }[]; fini: boolean }
export async function dessiner(s: Semaine): Promise<File> {
  await Promise.race([Promise.all(['120px "Imperial Script"', '600 90px "Cormorant Garamond"', '600 34px Figtree'].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2500))]).catch(() => null);
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
  const x = c.getContext('2d'); if (!x) throw new Error('L\'image n\'a pas pu être créée.');
  const alea = (n: number) => Math.abs(Math.sin(n * 12.9898 + 4.1) * 43758.5453) % 1, texte = (t: string, y: number, f: string, coul = '#F8ECEA', px = 540, max = 960) => { x.font = f; x.fillStyle = coul; x.fillText(t, px, y, max); };
  x.fillStyle = '#120C15'; x.fillRect(0, 0, 1080, 1920);
  for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(248,236,234,${0.15 + alea(i) * 0.5})`; x.beginPath(); x.arc(alea(i + 3) * 1080, alea(i + 99) * 1920, 1 + alea(i + 7) * 2.2, 0, 7); x.fill(); }
  x.textAlign = 'center'; texte('ma semaine' + (s.prenom ? ', ' + s.prenom : ''), 250, '600 38px Figtree, sans-serif'); texte(s.fini ? 'doucement, mais sûrement' : 'une page blanche', 400, '140px "Imperial Script", cursive', '#F0A9BF');
  s.cases.forEach(([n, t], i) => { const X = 80 + (i % 2) * 480, Y = 540 + Math.floor(i / 2) * 310; x.fillStyle = '#1D1521'; x.strokeStyle = '#3B2E41'; x.lineWidth = 2; x.beginPath(); if (x.roundRect) x.roundRect(X, Y, 440, 270, 40); else x.rect(X, Y, 440, 270); x.fill(); x.stroke(); texte(String(n), Y + 145, '600 128px "Cormorant Garamond", serif', '#F0A9BF', X + 220, 400); texte(t, Y + 210, '600 34px Figtree, sans-serif', '#F8ECEA', X + 220, 400); });
  texte('mes couleurs', 1260, '600 36px Figtree, sans-serif');
  s.perles.forEach((p, i) => { const X = 150 + i * 130; x.fillStyle = p.coul ?? '#2A1F2F'; x.beginPath(); x.arc(X, 1370, 46, 0, 7); x.fill(); texte(p.lettre, 1462, '600 30px Figtree, sans-serif', '#F8ECEA', X, 100); });
  texte('planner-2027.github.io', 1690, '600 46px "Cormorant Garamond", serif');
  const b = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png')); if (!b) throw new Error('L\'image n\'a pas pu être créée.');
  return new File([b], 'ma-semaine.png', { type: 'image/png' });
}
