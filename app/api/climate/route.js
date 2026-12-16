import { ONI_URL, ensoPhase, parseOni } from '@/lib/climate';

// NOAA's site cannot be read from a browser, so the server reads it.
// The answer is shared for a day: the index changes once a month.
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const res = await fetch(ONI_URL, { signal: AbortSignal.timeout(15000), next: { revalidate: 86400 } });
    if (!res.ok) throw new Error(`NOAA answered ${res.status}`);
    const latest = parseOni(await res.text());
    return Response.json(
      { ...latest, phase: ensoPhase(latest.anomaly), source: 'NOAA CPC Oceanic Niño Index' },
      { headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400' } },
    );
  } catch (e) {
    console.error('climate', e.message);
    return Response.json({ error: 'server' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
