// The page is split into ui/index.html + ui/tokens.css + ui/app.css + ui/app.js (OZ-017). Tests that look at "the page" read the
// three parts put back where they are linked, so a check sees exactly what the browser sees, whichever file a rule lives in.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const uiDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'ui');
const rd = (f) => fs.readFileSync(path.join(uiDir, f), 'utf8');

/** index.html with every local <link rel="stylesheet"> and <script src> replaced by the file's text (same order as the browser loads them) */
export function uiCombined() {
  return rd('index.html')
    .replace(/<link rel="stylesheet" href="([\w.-]+\.css)">/g, (_, f) => `<style>\n${rd(f)}</style>`)
    .replace(/<script src="([\w.-]+\.js)"><\/script>/g, (_, f) => `<script>\n${rd(f)}</script>`);
}
export const uiParts = () => ({ html: rd('index.html'), tokens: rd('tokens.css'), css: rd('app.css'), js: rd('app.js') });
