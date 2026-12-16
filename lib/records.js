// 20-year river records for a place: from this phone, then the ready-made list, then Open-Meteo.
import { fetchBaseline } from './data.js';
import { RECORDS_URL } from './config.js';
import { store } from './store.js';

let shipped = null;
const read = (url) => fetch(url, { signal: AbortSignal.timeout(6000) }).then((r) => { if (!r.ok) throw new Error(url); return r.json(); });

export async function readyBaseline(place) {
  const saved = store.get(`base:${place.id}`);
  if (saved) return saved;
  shipped ??= read(RECORDS_URL).catch(() => read('/data/baselines.json')).catch(() => { shipped = null; return {}; });
  return (await shipped)[place.id] ?? null;
}

export async function loadBaseline(place) {
  const base = await readyBaseline(place) ?? await fetchBaseline(place).catch((e) => {
    if (e.kind === 'noriver') return { reliable: false, point: null };
    throw e;
  });
  store.set(`base:${place.id}`, base);
  return base;
}
