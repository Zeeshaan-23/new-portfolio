/**
 * One-time Spotify login helper.
 * 1. Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET to .env.local.
 * 2. In the Spotify app settings, add this redirect URI:
 *      http://127.0.0.1:8888/callback
 * 3. Run: npm run spotify:auth
 * 4. Open the printed URL and approve access. The refresh token is saved to
 *    .env.local as SPOTIFY_REFRESH_TOKEN.
 */
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const envLocalPath = resolve(root, '.env.local');

function parseEnvFile(path) {
  if (!existsSync(path)) return {};
  const values = {};
  for (const rawLine of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const index = line.indexOf('=');
    if (index === -1) continue;
    const key = line.slice(0, index).trim();
    let value = line.slice(index + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

const fileEnv = { ...parseEnvFile(resolve(root, '.env')), ...parseEnvFile(envLocalPath) };
const readEnv = (key) => process.env[key] || fileEnv[key] || '';

const clientId = readEnv('SPOTIFY_CLIENT_ID');
const clientSecret = readEnv('SPOTIFY_CLIENT_SECRET');

if (!clientId || !clientSecret) {
  console.error('Missing SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET.');
  console.error('Add both to .env.local first, then run "npm run spotify:auth" again.');
  process.exit(1);
}

const port = Number(readEnv('SPOTIFY_AUTH_PORT') || 8888);
const redirectUri = readEnv('SPOTIFY_REDIRECT_URI') || `http://127.0.0.1:${port}/callback`;
const callbackPath = new URL(redirectUri).pathname;
const state = randomBytes(10).toString('hex');
const scopes = 'user-read-currently-playing user-read-recently-played';

const authUrl = new URL('https://accounts.spotify.com/authorize');
authUrl.searchParams.set('client_id', clientId);
authUrl.searchParams.set('response_type', 'code');
authUrl.searchParams.set('redirect_uri', redirectUri);
authUrl.searchParams.set('scope', scopes);
authUrl.searchParams.set('state', state);

function saveRefreshToken(refreshToken) {
  let content = existsSync(envLocalPath) ? readFileSync(envLocalPath, 'utf8') : '';
  if (/^SPOTIFY_REFRESH_TOKEN=.*$/m.test(content)) {
    content = content.replace(/^SPOTIFY_REFRESH_TOKEN=.*$/m, `SPOTIFY_REFRESH_TOKEN=${refreshToken}`);
  } else {
    content = `${content.trimEnd()}\nSPOTIFY_REFRESH_TOKEN=${refreshToken}\n`.replace(/^\n/, '');
  }
  writeFileSync(envLocalPath, content);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, redirectUri);
  if (url.pathname !== callbackPath) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }

  const error = url.searchParams.get('error');
  if (error) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`Spotify login failed: ${error}`);
    console.error(`Spotify login failed: ${error}`);
    server.close();
    return;
  }

  if (url.searchParams.get('state') !== state) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('State mismatch. Run the auth command again.');
    return;
  }

  const code = url.searchParams.get('code');
  try {
    const basic = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basic}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri
      })
    });
    const token = await response.json();

    if (!response.ok || !token.refresh_token) {
      const message = token.error_description || token.error || `HTTP ${response.status}`;
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(`Token exchange failed: ${message}`);
      console.error(`Token exchange failed: ${message}`);
      server.close();
      return;
    }

    saveRefreshToken(token.refresh_token);
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Spotify is connected. You can close this tab and restart the dev server.');
    console.log('Saved SPOTIFY_REFRESH_TOKEN to .env.local.');
    console.log('Restart the dev server, then add the same variables in Vercel.');
    server.close();
  } catch (exchangeError) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Token exchange failed. Check the terminal.');
    console.error('Token exchange failed:', exchangeError.message);
    server.close();
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Spotify redirect URI: ${redirectUri}`);
  console.log('Make sure this exact URI is added in your Spotify app settings.');
  console.log('Open this URL to approve access:');
  console.log(authUrl.toString());
});
