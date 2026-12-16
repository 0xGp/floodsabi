// All calls to Open-Meteo. Free for non-commercial use, no key needed.
// River flow comes from GloFAS, the Copernicus Global Flood Awareness System.
import { buildBaseline, distanceKm } from './risk.js';

const FLOOD = 'https://flood-api.open-meteo.com/v1/flood';
const WEATHER = 'https://api.open-meteo.com/v1/forecast';
const PLACES = 'https://geocoding-api.open-meteo.com/v1/search';

// 20 years. Longer requests count as many calls against the free hourly limit.
const HISTORY = ['2002-01-01', '2021-12-31'];

export class DataError extends Error {
  constructor(kind) { super(kind); this.kind = kind; }
}

async function getJson(base, params, timeout = 25000) {
  const url = `${base}?${new URLSearchParams(params)}`;
  let res;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(timeout) });
  } catch {
    throw new DataError('network');
  }
  if (res.status === 429) throw new DataError('busy');
  if (!res.ok) throw new DataError('server');
  try { return await res.json(); } catch { throw new DataError('server'); }
}

const mean = (a) => {
  const v = (a ?? []).filter((x) => typeof x === 'number');
  return v.length ? v.reduce((s, x) => s + x, 0) / v.length : -1;
};

// The river grid is about 5 km wide, so a town's own square can miss the river.
// Look at the 9 squares around the town and keep the one carrying most water.
export async function findRiverPoint(place) {
  const pts = [];
  for (const dy of [-0.05, 0, 0.05]) {
    for (const dx of [-0.05, 0, 0.05]) {
      pts.push({ lat: +(place.lat + dy).toFixed(3), lon: +(place.lon + dx).toFixed(3) });
    }
  }
  const res = await getJson(FLOOD, {
    latitude: pts.map((p) => p.lat).join(','),
    longitude: pts.map((p) => p.lon).join(','),
    daily: 'river_discharge',
    start_date: '2020-09-15',
    end_date: '2020-09-28',
  });
  const list = Array.isArray(res) ? res : [res];
  let best = null;
  list.forEach((r, i) => {
    const flow = mean(r.daily?.river_discharge);
    // Prefer the point nearest the town when two squares carry similar water.
    const km = distanceKm(place, pts[i]);
    const score = flow * (1 - km / 200);
    if (flow >= 0 && (!best || score > best.score)) best = { ...pts[i], km, score };
  });
  if (!best) throw new DataError('noriver');
  return { lat: best.lat, lon: best.lon, km: +best.km.toFixed(1) };
}

export async function fetchBaseline(place) {
  const point = await findRiverPoint(place);
  const res = await getJson(FLOOD, {
    latitude: point.lat,
    longitude: point.lon,
    daily: 'river_discharge',
    start_date: HISTORY[0],
    end_date: HISTORY[1],
  }, 60000);
  const daily = res.daily?.river_discharge ?? [];
  if (!daily.some((v) => typeof v === 'number')) throw new DataError('noriver');
  try {
    return { point, ...buildBaseline(res.daily?.time ?? [], res.daily?.river_discharge ?? []) };
  } catch {
    throw new DataError('noriver');
  }
}

function combine(river, rain) {
  const byDate = new Map();
  const add = (res, field, key) => res?.daily?.time?.forEach((date, i) => {
    byDate.set(date, { date, flow: null, rain: null, ...byDate.get(date), [key]: res.daily[field]?.[i] ?? null });
  });
  add(river, 'river_discharge', 'flow');
  add(rain, 'precipitation_sum', 'rain');
  add(rain, 'apparent_temperature_max', 'feels'); // heat, from the same weather request
  add(rain, 'temperature_2m_max', 'tmax');
  return {
    fetchedAt: Date.now(),
    riverOk: Boolean(river),
    rainOk: Boolean(rain),
    days: [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date)),
  };
}

// River and rain are fetched separately so one failing does not hide the other.
export async function fetchForecast(place, point) {
  const [river, rain] = await Promise.allSettled([
    point
      ? getJson(FLOOD, {
        latitude: point.lat, longitude: point.lon, daily: 'river_discharge', forecast_days: 14,
      })
      : Promise.reject(new DataError('noriver')),
    getJson(WEATHER, {
      latitude: place.lat, longitude: place.lon, daily: 'precipitation_sum,apparent_temperature_max,temperature_2m_max', forecast_days: 14, timezone: 'Africa/Lagos',
    }),
  ]);
  if (river.status === 'rejected' && rain.status === 'rejected') throw rain.reason;

  return combine(river.value, rain.value);
}

// Forecasts for many places in two requests, used by the map.
// items: [{ place, point }]. Returns forecasts in the same order.
export async function fetchForecasts(items) {
  if (!items.length) return [];
  const ask = (url, key, params) => getJson(url, {
    latitude: items.map((i) => (i[key] ?? i.place).lat).join(','), longitude: items.map((i) => (i[key] ?? i.place).lon).join(','), forecast_days: 14, ...params,
  }).then((r) => (Array.isArray(r) ? r : [r]));
  const [river, rain] = await Promise.allSettled([
    ask(FLOOD, 'point', { daily: 'river_discharge' }),
    ask(WEATHER, 'place', { daily: 'precipitation_sum', timezone: 'Africa/Lagos' }),
  ]);
  if (river.status === 'rejected' && rain.status === 'rejected') throw rain.reason;
  return items.map((_, i) => combine(river.value?.[i], rain.value?.[i]));
}

export async function searchPlaces(name) {
  const res = await getJson(PLACES, { name, count: 20, language: 'en', format: 'json' });
  return (res.results ?? [])
    .filter((r) => r.country_code === 'NG')
    .slice(0, 8)
    .map((r) => ({
      id: `geo-${r.id}`, name: r.name, state: [r.admin2, r.admin1].filter(Boolean).join(', '), lat: r.latitude, lon: r.longitude,
    }));
}
