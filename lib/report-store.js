// Where shared reports are kept: one private file in Vercel Blob.
// On your own computer, with no Blob store, they go in .data/reports.json.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { BlobError, get, put } from '@vercel/blob';

const FILE = 'reports.json';
const hasBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
export class NoStore extends Error {}

async function readBlob() {
  const res = await get(FILE, { access: 'private', useCache: false });
  if (!res || res.statusCode !== 200) return { list: [], etag: null };
  return { list: await new Response(res.stream).json(), etag: res.blob.etag };
}

async function readLocal() {
  if (process.env.VERCEL) throw new NoStore();
  try { return { list: JSON.parse(await readFile(`.data/${FILE}`, 'utf8')) }; } catch { return { list: [] }; }
}

export const readReports = async () => (await (hasBlob() ? readBlob() : readLocal())).list;

// change(list) returns { list } to save, or anything else to leave the file alone.
// If two people report at once the second write is refused, so read again and retry.
export async function updateReports(change) {
  if (!hasBlob()) {
    const result = change((await readLocal()).list);
    if (result.list) { await mkdir('.data', { recursive: true }); await writeFile(`.data/${FILE}`, JSON.stringify(result.list)); }
    return result;
  }
  for (let tries = 0; ; tries += 1) {
    const { list, etag } = await readBlob();
    const result = change(list);
    if (!result.list || result.same) return result;
    try {
      await put(FILE, JSON.stringify(result.list), {
        access: 'private', contentType: 'application/json', cacheControlMaxAge: 60,
        ...(etag ? { allowOverwrite: true, ifMatch: etag } : { allowOverwrite: false }),
      });
      return result;
    } catch (e) {
      if (!(e instanceof BlobError) || tries >= 8) throw e;
      await new Promise((r) => setTimeout(r, 80 * 2 ** tries + Math.random() * 100));
    }
  }
}
