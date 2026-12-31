import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

const version = '3.0.0';
const HORS_CACHE = ['apercu.png', 'LICENCE.txt', '.nojekyll', 'sw.js', 'index.html'];
const lister = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? lister(join(d, f.name)) : [join(d, f.name)]));
/** Écrit sw.js avec la liste exacte des fichiers. Un contenu différent donne un autre nom de cache. */
function horsLigne(): Plugin {
  return { name: 'hors-ligne', apply: 'build', closeBundle() {
    const f = lister('dist').filter((x) => !HORS_CACHE.some((h) => x.endsWith(h))).sort(), h = createHash('sha256');
    for (const x of [...f, 'dist/index.html']) h.update(x).update(readFileSync(x));
    writeFileSync('dist/sw.js', readFileSync('src/sw.js', 'utf8').replace("'__CACHE__'", JSON.stringify(`planner-2027-${h.digest('hex').slice(0, 10)}`)).replace('__FICHIERS__;', JSON.stringify(['./', ...f.map((x) => './' + relative('dist', x))]) + ';'));
  } };
}
export default defineConfig({ base: './', define: { __VERSION__: JSON.stringify(version) }, build: { target: 'es2020', assetsInlineLimit: 0, modulePreload: { polyfill: false } }, plugins: [horsLigne()] });
