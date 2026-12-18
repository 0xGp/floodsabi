import { HEAT_GRID } from '@/lib/heat-grid';

// Heat for about 86 points across Nigeria in one request to Open-Meteo.
// The answer is shared by everyone for 3 hours, which keeps within the free limit.
export const dynamic = 'force-dynamic';
const round = (v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : null);

export async function GET() {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?${new URLSearchParams({
      latitude: HEAT_GRID.map((p) => p[0]).join(','),
      longitude: HEAT_GRID.map((p) => p[1]).join(','),
      daily: 'apparent_temperature_max,temperature_2m_max',
      forecast_days: 8,
      timezone: 'Africa/Lagos',
    })}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(20000), next: { revalidate: 10800 } });
    if (!res.ok) throw new Error(`Open-Meteo answered ${res.status}`);
    const list = await res.json();
    if (!Array.isArray(list) || list.length !== HEAT_GRID.length) throw new Error('unexpected answer');
    const dates = list[0].daily.time;
    const points = list.map((r, i) => [...HEAT_GRID[i], r.daily.apparent_temperature_max.map(round), r.daily.temperature_2m_max.map(round)]);
    return Response.json(
      { fetchedAt: Date.now(), dates, points },
      { headers: { 'Cache-Control': 'public, max-age=1800, s-maxage=10800, stale-while-revalidate=21600' } },
    );
  } catch (e) {
    console.error('heatmap', e.message);
    return Response.json({ error: 'server' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
