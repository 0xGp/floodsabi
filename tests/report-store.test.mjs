// Checks shared reports against a stand-in for Vercel Blob that refuses stale writes, as the real one does.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';

class BlobError extends Error {}
let file = null;
let version = 0;
const wait = () => new Promise((r) => setTimeout(r, Math.random() * 8));
mock.module('@vercel/blob', { namedExports: {
  BlobError,
  async get() { await wait(); return file === null ? null : { statusCode: 200, stream: new Response(file).body, blob: { etag: String(version) } }; },
  async put(_name, body, options) {
    await wait();
    if (file !== null && options.ifMatch !== String(version)) throw new BlobError('changed');
    file = body;
    version += 1;
  },
} });
process.env.BLOB_STORE_ID = 'test';
const { readReports, updateReports } = await import('../lib/report-store.js');
const { addReport } = await import('../lib/reports.js');

test('25 people reporting at the same moment are all kept', async () => {
  const now = Date.now();
  await Promise.all(Array.from({ length: 25 }, (_, i) => updateReports((list) => addReport(list, { id: `person-${i}`, level: 'knee', place: 'X', state: 'Kogi', at: now }, `s${i}`, now))));
  assert.equal((await readReports()).length, 25);
});
