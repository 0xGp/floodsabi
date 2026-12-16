// Flood risk rules. No network and no screen code, so the app, the daily alert
// script and the tests all use exactly the same rules.

export const LEVELS = ['low', 'watch', 'warning', 'severe'];
export const FORECAST_DAYS = 7;

// Our own rain rule, in millimetres per day. These are starting values, not an
// official standard. Tune them with NiMet or local records.
export const HEAVY_RAIN_MM = 50;
export const EXTREME_RAIN_MM = 100;

// Below this yearly peak (m3/s) the 5 km river model is seeing a stream, not a river.
export const MIN_RIVER_PEAK = 50;

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

export function quantile(values, q) {
  const s = values.filter(isNum).sort((a, b) => a - b);
  if (!s.length) return null;
  const pos = (s.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return s[lo] + (s[hi] - s[lo]) * (pos - lo);
}

// Turns ~20 years of daily river flow into the levels this river reaches about
// once in 2, 5 and 10 years, plus the record flood used for the replay.
export function buildBaseline(dates, flows) {
  const years = new Map();
  const months = Array.from({ length: 12 }, () => []);
  let peak = -1;
  dates.forEach((date, i) => {
    const flow = flows[i];
    if (!isNum(flow)) return;
    const year = date.slice(0, 4);
    const y = years.get(year) ?? { max: -Infinity, count: 0 };
    y.max = Math.max(y.max, flow);
    y.count += 1;
    years.set(year, y);
    months[Number(date.slice(5, 7)) - 1].push(flow);
    if (peak < 0 || flow > flows[peak]) peak = i;
  });
  const maxima = [...years.values()].filter((y) => y.count >= 300).map((y) => y.max);
  if (maxima.length < 10) throw new Error('not-enough-history');

  const from = Math.max(0, peak - 40);
  const to = Math.min(dates.length, peak + 27);
  return {
    watch: quantile(maxima, 0.5),
    warning: quantile(maxima, 0.8),
    severe: quantile(maxima, 0.9),
    monthly: months.map((m) => quantile(m, 0.5)),
    years: maxima.length,
    reliable: quantile(maxima, 0.5) >= MIN_RIVER_PEAK,
    replay: { dates: dates.slice(from, to), flows: flows.slice(from, to), peak: peak - from },
  };
}

export function riverLevel(flow, base) {
  if (!isNum(flow) || !base) return null;
  if (flow >= base.severe) return 3;
  if (flow >= base.warning) return 2;
  if (flow >= base.watch) return 1;
  return 0;
}

export function rainLevel(mm) {
  if (!isNum(mm)) return null;
  if (mm >= EXTREME_RAIN_MM) return 2;
  if (mm >= HEAVY_RAIN_MM) return 1;
  return 0;
}

// days: [{ date, flow, rain }]. Returns "unknown" instead of "low" whenever the
// data needed to say "low" is missing. Missing data must never look like safety.
export function assess(days, base, { today, riverOnly = false } = {}) {
  const upcoming = days.filter((d) => !today || d.date >= today).slice(0, FORECAST_DAYS);
  // Far from any big river the model has nothing to watch, so rain decides alone.
  const rainOnly = Boolean(base && !base.reliable);
  const useRiver = Boolean(base && base.reliable);
  const rated = upcoming.map((d) => {
    const river = useRiver ? riverLevel(d.flow, base) : null;
    const rain = riverOnly ? null : rainLevel(d.rain);
    const known = [river, rain].filter((v) => v !== null);
    return {
      ...d,
      river,
      rainRisk: rain,
      level: known.length ? Math.max(...known) : null,
      complete: (rainOnly || river !== null) && (riverOnly || rain !== null),
    };
  });

  const worst = rated.reduce((m, d) => Math.max(m, d.level ?? -1), -1);
  const enough = rated.filter((d) => d.complete).length >= 3;
  const level = worst > 0 ? LEVELS[worst] : worst === 0 && enough ? 'low' : 'unknown';

  const top = rated.filter((d) => d.level === worst);
  const peakDay = worst > 0
    ? top.reduce((a, b) => ((b.flow ?? 0) > (a.flow ?? 0) ? b : a), top[0])
    : null;
  return {
    level,
    rainOnly,
    days: rated,
    startDay: worst > 0 ? top[0] : null,
    peakDay,
    cause: worst > 0 ? (top.some((d) => d.river === worst) ? 'river' : 'rain') : null,
    maxFlow: rated.reduce((m, d) => (isNum(d.flow) ? Math.max(m ?? 0, d.flow) : m), null),
  };
}

// Height of the water on the drawn gauge, 0 to 1. This shows how the flow
// compares with past floods. It is not a water depth.
export function gaugeHeight(flow, base) {
  if (!isNum(flow) || !base) return 0;
  const stops = [[0, 0.04], [base.watch, 0.5], [base.warning, 0.68], [base.severe, 0.84]];
  for (let i = 1; i < stops.length; i += 1) {
    const [f0, h0] = stops[i - 1];
    const [f1, h1] = stops[i];
    if (flow <= f1) return f1 === f0 ? h1 : h0 + ((flow - f0) / (f1 - f0)) * (h1 - h0);
  }
  return Math.min(0.97, 0.84 + (flow / base.severe - 1) * 0.4);
}

export function distanceKm(a, b) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const s = Math.sin(dLat / 2) ** 2
    + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(s));
}

export function todayInNigeria(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now);
}
