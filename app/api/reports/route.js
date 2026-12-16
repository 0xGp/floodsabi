import { createHash, timingSafeEqual } from 'node:crypto';
import { addReport, checkReport, publicReports } from '@/lib/reports';
import { NoStore, readReports, updateReports } from '@/lib/report-store';

export const dynamic = 'force-dynamic';
const fail = (error, status) => Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } });
const oops = (e) => {
  if (e instanceof NoStore) return fail('nostore', 503);
  console.error('reports', e);
  return fail('server', 500);
};

export async function GET() {
  try {
    // Shared by everyone for one minute, which keeps storage use low.
    return Response.json({ reports: publicReports(await readReports()) }, { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=60' } });
  } catch (e) { return oops(e); }
}

export async function POST(request) {
  const text = await request.text().catch(() => '');
  if (!request.headers.get('content-type')?.includes('application/json') || text.length > 2000) return fail('bad', 400);
  let body;
  try { body = JSON.parse(text); } catch { return fail('bad', 400); }
  const { report, error } = checkReport(body);
  if (error) return fail(error, 400);
  const ip = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'local';
  const secret = process.env.BLOB_READ_WRITE_TOKEN ?? process.env.BLOB_STORE_ID ?? 'local';
  const sender = createHash('sha256').update(`${secret}|${ip}`).digest('hex').slice(0, 16);
  try {
    const result = await updateReports((list) => addReport(list, report, sender));
    return result.error ? fail(result.error, 429) : Response.json({ report }, { status: 201 });
  } catch (e) { return oops(e); }
}

// Remove a false report: needs ADMIN_KEY set in the Vercel project settings.
export async function DELETE(request) {
  const want = Buffer.from(process.env.ADMIN_KEY ?? '');
  const got = Buffer.from(request.headers.get('x-admin-key') ?? '');
  if (want.length < 12 || want.length !== got.length || !timingSafeEqual(want, got)) return fail('denied', 403);
  const id = new URL(request.url).searchParams.get('id');
  try {
    await updateReports((list) => ({ list: list.filter((r) => r.id !== id) }));
    return Response.json({ ok: true });
  } catch (e) { return oops(e); }
}
