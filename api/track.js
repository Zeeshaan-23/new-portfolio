/* global Buffer, process */
/**
 * Vercel serverless function: POST /api/track
 * Records one anonymous page view. It reads Vercel's coarse geo headers
 * (country and city) and the browser user agent. It does not store the IP
 * address and it sets no cookies. The row goes to the Convex /track route.
 */

function browserFromUA(ua) {
  if (/Edg\//i.test(ua)) return 'Edge';
  if (/OPR\/|Opera/i.test(ua)) return 'Opera';
  if (/SamsungBrowser/i.test(ua)) return 'Samsung Internet';
  if (/Firefox\/|FxiOS/i.test(ua)) return 'Firefox';
  if (/Chrome\/|CriOS/i.test(ua)) return 'Chrome';
  if (/Safari\//i.test(ua)) return 'Safari';
  return 'Other';
}

function deviceFromUA(ua) {
  if (/iPad|Tablet/i.test(ua)) return 'tablet';
  if (/Mobi|Android|iPhone/i.test(ua)) return 'mobile';
  return 'desktop';
}

function headerValue(headers, name) {
  const raw = headers?.[name];
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== 'string') return undefined;

  const trimmed = value.trim();
  if (!trimmed) return undefined;

  try {
    return decodeURIComponent(trimmed);
  } catch {
    return trimmed;
  }
}

async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim()) return JSON.parse(req.body);

  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);

  const raw = Buffer.concat(chunks).toString('utf8');
  return raw.trim() ? JSON.parse(raw) : {};
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

export default async function handler(req, res) {
  if (req.method && req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { ok: false });
  }

  let body;
  try {
    body = await readJson(req);
  } catch {
    return send(res, 400, { ok: false });
  }

  const path = typeof body?.path === 'string' ? body.path.trim().slice(0, 200) : '';
  if (!path) return send(res, 400, { ok: false });

  const siteUrl = (
    process.env.CONVEX_SITE_URL ||
    process.env.VITE_CONVEX_SITE_URL ||
    ''
  ).replace(/\/+$/, '');

  if (!siteUrl) return send(res, 200, { ok: true, skipped: true });

  const headers = req.headers || {};
  const ua = typeof headers['user-agent'] === 'string' ? headers['user-agent'] : '';
  const bodyReferrer =
    typeof body.referrer === 'string' && body.referrer.trim()
      ? body.referrer.trim().slice(0, 300)
      : undefined;

  const payload = {
    path,
    referrer: bodyReferrer || headerValue(headers, 'referer'),
    country: headerValue(headers, 'x-vercel-ip-country'),
    city: headerValue(headers, 'x-vercel-ip-city'),
    browser: browserFromUA(ua),
    device: deviceFromUA(ua)
  };

  try {
    const response = await fetch(`${siteUrl}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    return send(res, 200, { ok: response.ok });
  } catch {
    return send(res, 200, { ok: false });
  }
}
