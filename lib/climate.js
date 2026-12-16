// El Niño and La Niña, from NOAA's Oceanic Niño Index (ONI): the sea temperature
// in the middle of the Pacific compared with normal, averaged over 3 months.
// It is a world-wide pattern, not a forecast for any town.
export const ONI_URL = 'https://www.cpc.ncep.noaa.gov/data/indices/oni.ascii.txt';
export const SEASONS = ['DJF', 'JFM', 'FMA', 'MAM', 'AMJ', 'MJJ', 'JJA', 'JAS', 'ASO', 'SON', 'OND', 'NDJ'];

// Returns the newest row: { season, year, anomaly }.
export function parseOni(text) {
  const rows = String(text ?? '').split('\n')
    .map((line) => line.trim().split(/\s+/))
    .filter(([season, year, , anomaly]) => SEASONS.includes(season) && /^\d{4}$/.test(year) && Number.isFinite(Number(anomaly)))
    .map(([season, year, , anomaly]) => ({ season, year: Number(year), anomaly: Number(anomaly) }));
  if (!rows.length) throw new Error('no ONI rows');
  return rows[rows.length - 1];
}

// NOAA's limits: +0.5 or more is El Niño, -0.5 or less is La Niña. 1.5 or more is strong.
export function ensoPhase(anomaly) {
  if (typeof anomaly !== 'number' || !Number.isFinite(anomaly)) return null;
  const strong = Math.abs(anomaly) >= 1.5;
  if (anomaly >= 0.5) return strong ? 'elninoStrong' : 'elnino';
  if (anomaly <= -0.5) return strong ? 'laninaStrong' : 'lanina';
  return 'neutral';
}

// "SON" -> months 8, 9, 10 (Sep to Nov). Returns first and last month, 0 = January.
export function seasonMonths(season) {
  const i = SEASONS.indexOf(season);
  return i < 0 ? null : [(i + 11) % 12, (i + 1) % 12];
}
