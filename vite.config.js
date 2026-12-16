/* global process */
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

/**
 * Vercel serves /api/* as serverless functions. This dev-only middleware runs
 * the same handler on the Vite dev server, with non-VITE env vars from
 * .env.local passed in through process.env.
 */
function spotifyDevApi(env) {
  const keys = ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET', 'SPOTIFY_REFRESH_TOKEN'];
  let handlerPromise = null;

  return {
    name: 'spotify-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/now-playing', async (req, res, next) => {
        if (req.method !== 'GET') return next();

        for (const key of keys) {
          if (env[key]) process.env[key] = env[key];
        }

        try {
          if (!handlerPromise) {
            const file = pathToFileURL(resolve(process.cwd(), 'api/now-playing.js')).href;
            handlerPromise = import(file).then((mod) => mod.default);
          }
          const handler = await handlerPromise;
          await handler(req, res);
        } catch {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ configured: false, error: 'Spotify handler failed' }));
        }
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), spotifyDevApi(env)]
  };
});
