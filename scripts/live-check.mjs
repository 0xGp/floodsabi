// Tests the real river, rain and search services, then the report system.
//   npm run check                          real data only
//   npm run check -- http://localhost:3000 also the report system of a running app
// Results are printed and saved in test-results.txt.
import { writeFile } from 'node:fs/promises';
import { fetchBaseline, fetchForecast, findRiverPoint, searchPlaces } from '../lib/data.js';
import { assess, todayInNigeria } from '../lib/risk.js';

const site = process.argv[2]?.replace(/\/$/, '');
const key = process.env.ADMIN_KEY;
const lines = [];
let failed = 0;
const say = (text) => { console.log(text); lines.push(text); };
async function step(name, run) {
  try { say(`PASS  ${name}: ${await run()}`); } catch (e) { failed += 1; say(`FAIL  ${name}: ${e.kind ?? e.message}`); }
}
const need = (ok, why) => { if (!ok) throw new Error(why); };

say(`FloodSabi live test, ${new Date().toISOString()}, Node ${process.version}`);
say('\nREAL DATA');
await step('Village search (Hadejia)', async () => {
  const found = await searchPlaces('Hadejia');
  need(found.length, 'nothing found');
  return `${found[0].name}, ${found[0].state} at ${found[0].lat.toFixed(2)}, ${found[0].lon.toFixed(2)}`;
});
const PLACES = [['Lokoja, Kogi', 7.80, 6.74], ['Makurdi, Benue', 7.73, 8.54], ['Yenagoa, Bayelsa', 4.93, 6.27], ['Warri, Delta', 5.52, 5.75], ['Hadejia, Jigawa', 12.45, 10.04], ['Jos, Plateau', 9.92, 8.89]];
for (const [name, lat, lon] of PLACES) {
  await step(name, async () => {
    const place = { lat, lon };
    const point = await findRiverPoint(place);
    const f = await fetchForecast(place, point);
    need(f.riverOk, 'river forecast missing');
    need(f.rainOk, 'rain forecast missing');
    const next = f.days.filter((d) => d.date >= todayInNigeria()).slice(0, 7);
    need(next.length === 7, `only ${next.length} days`);
    const top = (k) => Math.max(...next.map((d) => d[k] ?? -1));
    return `river ${Math.round(top('flow'))} m3/s (checked ${point.km} km away), most rain in a day ${top('rain')} mm`;
  });
}
await step('Full risk check with 20 years of records (Makurdi)', async () => {
  const place = { lat: 7.73, lon: 8.54 };
  const base = await fetchBaseline(place);
  const { days } = await fetchForecast(place, base.point);
  const r = assess(days, base, { today: todayInNigeria() });
  need(r.level !== 'unknown', 'risk level is "cannot tell"');
  return `${r.level}. Watch ${Math.round(base.watch)}, Warning ${Math.round(base.warning)}, Severe ${Math.round(base.severe)} m3/s, record flood ${base.replay.dates[base.replay.peak]}`;
});

if (site) {
  say('\nREPORT SYSTEM');
  const id = `test-${Date.now()}`;
  const send = (body) => fetch(`${site}/api/reports`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const list = async () => (await (await fetch(`${site}/api/reports?now=${Date.now()}`)).json()).reports;
  const report = { id, level: 'dry', place: 'FloodSabi test village', state: 'Kogi', note: 'TEST, please ignore' };
  await step('App is running', async () => { const r = await fetch(site); need(r.ok, `status ${r.status}`); return site; });
  await step('Report from a village that is not on the map', async () => { const r = await send(report); need(r.status === 201, `status ${r.status}: ${await r.text()}`); return 'accepted'; });
  await step('Everyone can see it', async () => {
    const r = (await list()).find((x) => x.id === id);
    need(r, 'not in the shared list');
    need(!('sender' in r), 'private sender code is visible');
    return `${r.place}, ${r.state}. Sender code is hidden`;
  });
  await step('Sending the same report twice counts once', async () => { await send(report); const n = (await list()).filter((x) => x.id === id).length; need(n === 1, `shown ${n} times`); return 'yes'; });
  for (const [name, change] of [['phone number', { note: 'call 08031234567' }], ['link', { note: 'www.example.com' }], ['wrong state', { state: 'Texas' }], ['empty place', { place: '' }]]) {
    await step(`Refuses a ${name}`, async () => { const r = await send({ ...report, ...change, id: `${id}-x` }); need(r.status === 400, `status ${r.status}`); return (await r.json()).error; });
  }
  await step('A stranger cannot delete reports', async () => { const r = await fetch(`${site}/api/reports?id=${id}`, { method: 'DELETE' }); need(r.status === 403, `status ${r.status}`); return 'refused'; });
  if (key) await step('The owner can delete it', async () => { const r = await fetch(`${site}/api/reports?id=${id}`, { method: 'DELETE', headers: { 'x-admin-key': key } }); need(r.ok, `status ${r.status}`); need(!(await list()).some((x) => x.id === id), 'still shown'); return 'test report removed'; });
  else say('NOTE  The test report stays for 48 hours, marked "Dry".');
}
say(`\n${failed ? `${failed} FAILED` : 'EVERYTHING PASSED'}`);
await writeFile(new URL('../test-results.txt', import.meta.url), `${lines.join('\n')}\n`);
process.exitCode = failed ? 1 : 0;
