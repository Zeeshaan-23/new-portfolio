/* global process */
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const API_ROUTES = [
  {
    path: '/api/now-playing',
    method: 'GET',
    file: 'api/now-playing.js',
    envKeys: ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET', 'SPOTIFY_REFRESH_TOKEN'],
    errorBody: { configured: false, error: 'Spotify handler failed' }
  },
  {
    path: '/api/track',
    method: 'POST',
    file: 'api/track.js',
    envKeys: ['CONVEX_SITE_URL', 'VITE_CONVEX_SITE_URL'],
    errorBody: { ok: false }
  }
];

/**
 * Vercel serves /api/* as serverless functions. This dev-only middleware runs
 * the same handlers on the Vite dev server, with non-VITE env vars from
 * .env.local passed in through process.env.
 */
function devApi(env) {
  const handlers = new Map();

  return {
    name: 'dev-api',
    configureServer(server) {
      for (const route of API_ROUTES) {
        server.middlewares.use(route.path, async (req, res, next) => {
          if (req.method !== route.method) return next();

          for (const key of route.envKeys) {
            if (env[key]) process.env[key] = env[key];
          }

          try {
            if (!handlers.has(route.file)) {
              const file = pathToFileURL(resolve(process.cwd(), route.file)).href;
              handlers.set(route.file, import(file).then((mod) => mod.default));
            }
            const handler = await handlers.get(route.file);
            await handler(req, res);
          } catch {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify(route.errorBody));
          }
        });
      }
    }
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), devApi(env)]
  };
});
