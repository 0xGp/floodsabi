// Heat from the daily "feels like" temperature (air temperature with humidity).
// The limits are our own starting values, based on the US National Weather
// Service heat index bands. They are not a Nigerian standard.
// Heat never changes the flood level.
export const HEAT_LEVELS = ['heatOk', 'heatCaution', 'heatDanger', 'heatExtreme'];
export const HEAT_LIMITS = [32, 41, 54]; // °C feels like: Caution, Danger, Extreme
const FORECAST_DAYS = 7;

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

export function heatLevel(feels) {
  if (!isNum(feels)) return null;
  return HEAT_LIMITS.filter((limit) => feels >= limit).length;
}

// days: [{ date, feels, tmax }]. Missing data is never shown as safe.
export function assessHeat(days, { today } = {}) {
  const upcoming = (days ?? []).filter((d) => !today || d.date >= today).slice(0, FORECAST_DAYS);
  const rated = upcoming.map((d) => ({ ...d, heat: heatLevel(d.feels) }));
  const known = rated.filter((d) => d.heat !== null);
  if (known.length < 3) return { level: 'heatUnknown', days: rated, peakDay: null };
  const peakDay = known.reduce((a, b) => (b.feels > a.feels ? b : a), known[0]);
  return { level: HEAT_LEVELS[peakDay.heat], index: peakDay.heat, days: rated, peakDay };
}

// Heat map colours, from mild to severe heat. Red only from the Danger level.
const STOPS = [[24, [255, 243, 196]], [32, [253, 180, 75]], [41, [232, 69, 44]], [54, [127, 0, 0]]];
export function heatColor(feels) {
  if (!isNum(feels)) return null;
  if (feels <= STOPS[0][0]) return `rgb(${STOPS[0][1]})`;
  for (let i = 1; i < STOPS.length; i += 1) {
    const [t1, c1] = STOPS[i];
    if (feels <= t1) {
      const [t0, c0] = STOPS[i - 1];
      const q = (feels - t0) / (t1 - t0);
      return `rgb(${c0.map((v, k) => Math.round(v + (c1[k] - v) * q))})`;
    }
  }
  return `rgb(${STOPS[STOPS.length - 1][1]})`;
}

// The heat map answer: { dates, points: [[lat, lon, feels[], tmax[]]] }.
// Returns the nearest point's heat for a place, or null when none is close enough.
export function heatNear(map, place, { today, maxKm = 110 } = {}) {
  if (!map?.points?.length || !place) return null;
  let best = null;
  for (const [lat, lon, feels, tmax] of map.points) {
    const d = Math.hypot((lat - place.lat) * 111, (lon - place.lon) * 111 * Math.cos(place.lat * Math.PI / 180));
    if (d <= maxKm && (!best || d < best.km)) best = { km: d, feels, tmax };
  }
  if (!best) return null;
  const days = map.dates.map((date, i) => ({ date, feels: best.feels[i] ?? null, tmax: best.tmax[i] ?? null }));
  return { ...assessHeat(days, { today }), km: Math.round(best.km) };
}

// Which advice list fits a heat level. Stronger levels get more, stronger steps.
export const ADVICE = { heatOk: 'adviceOk', heatCaution: 'adviceCaution', heatDanger: 'adviceDanger', heatExtreme: 'adviceExtreme', heatUnknown: 'heatList' };
