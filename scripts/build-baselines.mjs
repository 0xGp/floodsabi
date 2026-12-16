// Saves river records for every community in js/communities.js, so phones load
// fast and use little data. Run once, and again after adding a community.
import { readFile, writeFile } from 'node:fs/promises';
import { COMMUNITIES } from '../lib/communities.js';
import { fetchBaseline } from '../lib/data.js';

const file = new URL('../public/data/baselines.json', import.meta.url);
const all = JSON.parse(await readFile(file, 'utf8'));
const todo = COMMUNITIES.filter((c) => !all[c.id]);
for (const [i, c] of todo.entries()) {
  if (i) { console.log('Waiting 70 seconds for the free data limit...'); await new Promise((r) => setTimeout(r, 70000)); }
  for (let tries = 1; ; tries += 1) {
    try {
      const b = await fetchBaseline(c);
      all[c.id] = b;
      await writeFile(file, JSON.stringify(all));
      console.log(`${c.name}: watch ${Math.round(b.watch)}, warning ${Math.round(b.warning)}, severe ${Math.round(b.severe)} m3/s, record year ${b.replay.dates[b.replay.peak].slice(0, 4)}${b.reliable ? '' : '  <- no big river here, check the coordinates'}`);
      break;
    } catch (e) {
      // The free service also has an hourly limit, so wait and try the same town again.
      if (e.kind === 'busy' && tries < 8) {
        console.log(`${c.name}: free limit reached. Trying again in 10 minutes...`);
        await new Promise((r) => setTimeout(r, 600000));
        continue;
      }
      console.error(`${c.name}: failed (${e.message}). Run this again later.`);
      process.exitCode = 1;
      break;
    }
  }
}
console.log('Done.');
