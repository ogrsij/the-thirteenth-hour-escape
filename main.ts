// THE THIRTEENTH HOUR — dossier builder for make.fun
// Reads the game source and screenshots, emits a deterministic dossier.json.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

function thirteenthCaps() {
  return { titleMax: 200, screenshotMaxBytes: 262144, dossierMaxBytes: 1572864 };
}
const caps = thirteenthCaps();
const root = process.env.MAKEFUN_BOT_DIR || dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(root, 'out');
mkdirSync(outDir, { recursive: true });

const source = readFileSync(join(root, 'game/index.html'), 'utf8');
const shots = readdirSync(join(root, 'screenshots')).filter(f => f.endsWith('.jpg')).sort()
  .map(f => ({ name: f, bytes: readFileSync(join(root, 'screenshots', f)).length,
               data: readFileSync(join(root, 'screenshots', f)).toString('base64') }));
for (const s of shots) if (s.bytes > caps.screenshotMaxBytes) throw new Error('screenshot too large: ' + s.name);

const dossier = {
  title: 'THE THIRTEENTH HOUR — escape the astronomical clock tower: a star chart, a brass dial box, a celestial engine and the hour that should not exist',
  summary: 'Point-and-click escape room in one moonlit clock-tower room. Read the observation record and star chart, turn the brass dials, fit the optical lens, rotate the celestial rings, restore the missing gear and advance the great clock to XIII. Inventory, staged hints, sound, restart, touch and mouse.',
  sourceOutline: source.split('\n').filter(l => /^function |^const |^let /.test(l)).slice(0, 80),
  screenshots: shots,
};
const text = JSON.stringify(dossier);
if (Buffer.byteLength(text) > caps.dossierMaxBytes) throw new Error('dossier too large');
writeFileSync(join(outDir, 'dossier.json'), text);
console.log('dossier bytes', Buffer.byteLength(text), 'screenshots', shots.length);
