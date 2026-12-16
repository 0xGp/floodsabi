// Town names and state outlines, loaded once and kept for the whole visit.
import { stateAt } from './map.js';
import { distanceKm } from './risk.js';

export const places = { geo: null, towns: null };
let loading = null;
const getFile = (url) => fetch(url).then((r) => { if (!r.ok) throw new Error(url); return r.json(); });

export function loadPlaces() {
  loading ??= Promise.all([getFile('/data/map.json'), getFile('/data/towns.json')])
    .then(([geo, towns]) => Object.assign(places, { geo, towns }))
    .catch((e) => { loading = null; throw e; });
  return loading;
}

export const townPlace = ([name, state, lat, lon]) => ({ id: `t-${lat},${lon}`, name, state, lat, lon });
export const plain = (x) => x.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase();

export function searchTowns(q, max) {
  const want = plain(q);
  if (!places.towns || want.length < 2) return [];
  const hits = places.towns.filter((x) => plain(x[0]).includes(want));
  const first = hits.filter((x) => plain(x[0]).startsWith(want));
  return [...first, ...hits.filter((x) => !first.includes(x))].slice(0, max).map(townPlace);
}

// Names a point after the closest town, so warnings say a place people know.
export function placeAt(lat, lon, t, extra = {}) {
  const state = stateAt(places.geo, lon, lat);
  if (!state) return null;
  let best = null;
  for (const town of places.towns) {
    const km = distanceKm({ lat, lon }, { lat: town[2], lon: town[3] });
    if (!best || km < best.km) best = { name: town[0], km };
  }
  let name = `${t('spotIn')} ${state}`;
  if (best && best.km <= 4) name = best.name;
  else if (best && best.km <= 40) name = `${t('near')} ${best.name}`;
  return { id: `pt-${lat},${lon}`, name, state, lat, lon, ...extra };
}

export function currentPosition() {
  return new Promise((ok, no) => {
    if (!navigator.geolocation) { no(new Error('none')); return; }
    navigator.geolocation.getCurrentPosition(
      // Rounded to about 1 km: enough for a 5 km river grid, kinder to privacy.
      ({ coords }) => ok({ lat: +coords.latitude.toFixed(2), lon: +coords.longitude.toFixed(2) }),
      no,
      { timeout: 20000, maximumAge: 600000 },
    );
  });
}
