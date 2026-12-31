/** Réduit une photo avant de la garder : 1000 px au plus, en JPEG. */
export async function reduire(f: File): Promise<string> {
  if (!f.type.startsWith('image/')) throw new Error('Choisis une image.');
  const u = URL.createObjectURL(f);
  try {
    const i = new Image(); i.src = u;
    try { await i.decode(); } catch { throw new Error('Cette image ne peut pas être lue.'); }
    const k = Math.min(1, 1000 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
    const x = c.getContext('2d'); if (!x) throw new Error('Cette image ne peut pas être lue.');
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.82);
  } finally { URL.revokeObjectURL(u); }
}
