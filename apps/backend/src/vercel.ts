import type { IncomingMessage, ServerResponse } from 'node:http';
import { configuredApp } from './config.js';

type VercelRequest = IncomingMessage & { body?: unknown };

async function readBody(req: VercelRequest): Promise<Uint8Array | string | undefined> {
  const method = (req.method ?? 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD') return undefined;

  // Vercel's Node runtime pre-parses req.body and drains the stream before invoking
  // the handler; reading the stream again hangs until function timeout.
  if (req.body !== undefined) {
    if (typeof req.body === 'string') return req.body;
    if (Buffer.isBuffer(req.body)) return new Uint8Array(req.body);
    return JSON.stringify(req.body);
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : Buffer.from(chunk as Uint8Array));
  }
  return chunks.length > 0 ? new Uint8Array(Buffer.concat(chunks)) : undefined;
}

export function createVercelHandler(fetchFn: (req: Request) => Response | Promise<Response>) {
  return async function handler(req: VercelRequest, res: ServerResponse) {
    const rawProto = String(req.headers['x-forwarded-proto'] ?? 'https').split(',')[0]?.trim().toLowerCase();
    const proto = rawProto === 'http' ? 'http' : 'https';
    const rawHost = String(req.headers['x-forwarded-host'] ?? req.headers.host ?? 'localhost').split(',')[0]?.trim();

    let url: URL;
    try {
      url = new URL(req.url ?? '/', `${proto}://${rawHost}`);
    } catch {
      res.statusCode = 400;
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify({ ok: false, reason: 'invalid' }));
      return;
    }

    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value === undefined) continue;
      if (Array.isArray(value)) {
        for (const v of value) headers.append(key, v);
      } else {
        headers.set(key, value);
      }
    }

    const body = await readBody(req);
    if (body !== undefined) {
      headers.delete('content-length');
    }

    const request = new Request(url.toString(), {
      method: req.method ?? 'GET',
      headers,
      body: body as BodyInit | undefined,
    });

    const response = await fetchFn(request);
    res.statusCode = response.status;
    response.headers.forEach((value, key) => {
      res.setHeader(key, value);
    });
    const out = Buffer.from(await response.arrayBuffer());
    res.end(out);
  };
}

const app = configuredApp();
export default createVercelHandler(app.fetch.bind(app));
