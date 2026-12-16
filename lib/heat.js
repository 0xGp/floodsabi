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
