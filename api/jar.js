import { get, put } from '@vercel/blob';
import { authenticate } from './progress.js';

const PATH = 'jar/v1/count.json';
export const MAX_COOKIES = 100000;

export function validJarUpdate(body) {
  return !!body && Object.keys(body).length === 1 && (body.delta === 1 || body.delta === -1);
}

async function readCount() {
  const file = await get(PATH, { access: 'private', useCache: false });
  if (!file) return 0;
  if (file.statusCode !== 200) throw new Error('Storage read failed');
  const value = await new Response(file.stream).json();
  if (!Number.isInteger(value.count) || value.count < 0) throw new Error('Invalid saved jar');
  return value.count;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Vary', 'Authorization');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (!['GET', 'PATCH'].includes(req.method)) { res.setHeader('Allow', 'GET, PATCH'); return res.status(405).end(); }
  if (req.method === 'PATCH' && !(await authenticate(req))) return res.status(403).json({ error: 'Owner sign-in required.' });
  const configured = !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
  if (!configured) return res.status(503).json({ error: 'The cookie jar is not configured yet.', clientId: process.env.GOOGLE_CLIENT_ID || null });
  try {
    let count = await readCount();
    if (req.method === 'PATCH') {
      if (!validJarUpdate(req.body)) return res.status(400).json({ error: 'Invalid cookie jar update.' });
      count = Math.min(MAX_COOKIES, Math.max(0, count + req.body.delta));
      await put(PATH, JSON.stringify({ count }), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60 });
    }
    const owner = await authenticate(req);
    return res.status(200).json({ count, owner, clientId: process.env.GOOGLE_CLIENT_ID || null });
  } catch {
    return res.status(503).json({ error: 'The cookie jar could not be saved or loaded. Please retry.' });
  }
}
