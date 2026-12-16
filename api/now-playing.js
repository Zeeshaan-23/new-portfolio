/* global Buffer, process */
/**
 * Vercel serverless function: GET /api/now-playing
 * Returns the current Spotify track (or the last played one) without exposing
 * any credentials to the browser. Reads SPOTIFY_CLIENT_ID,
 * SPOTIFY_CLIENT_SECRET, and SPOTIFY_REFRESH_TOKEN from the environment.
 */

const TOKEN_URL = 'https://accounts.spotify.com/api/token';
const NOW_PLAYING_URL = 'https://api.spotify.com/v1/me/player/currently-playing?additional_types=track';
const RECENT_URL = 'https://api.spotify.com/v1/me/player/recently-played?limit=1';

let cachedToken = null;

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=20, stale-while-revalidate=40');
  res.end(JSON.stringify(body));
}

async function getAccessToken(clientId, clientSecret, refreshToken) {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60 * 1000) {
    return cachedToken.value;
  }

  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken
    })
  });

  if (!response.ok) {
    throw new Error(`Spotify token request failed (${response.status})`);
  }

  const data = await response.json();
  if (!data.access_token) throw new Error('Spotify returned no access token');

  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000
  };
  return cachedToken.value;
}

function pickTrack(track) {
  if (!track) return null;

  const images = track.album?.images || [];
  const art = images[0]?.url || images[images.length - 1]?.url || null;

  return {
    title: track.name || 'Unknown track',
    artists: (track.artists || []).map((artist) => artist.name).filter(Boolean).join(', ') || 'Unknown artist',
    album: track.album?.name || '',
    art,
    url: track.external_urls?.spotify || null,
    durationMs: Number(track.duration_ms) || 0
  };
}

export default async function handler(req, res) {
  if (req.method && req.method !== 'GET') {
    return send(res, 405, { error: 'Method not allowed' });
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    return send(res, 200, { configured: false });
  }

  try {
    const token = await getAccessToken(clientId, clientSecret, refreshToken);
    const headers = { Authorization: `Bearer ${token}` };

    let pausedTrack = null;
    const nowResponse = await fetch(NOW_PLAYING_URL, { headers });
    if (nowResponse.status === 200) {
      const data = await nowResponse.json();
      const track = pickTrack(data?.item);
      if (track && data.is_playing) {
        return send(res, 200, {
          configured: true,
          playing: true,
          lastPlayed: false,
          track,
          progressMs: Number(data.progress_ms) || 0,
          collectedAt: Date.now()
        });
      }
      // Paused: keep it only as the last resort below.
      if (track) pausedTrack = track;
    }

    // Nothing playing right now: fall back to the most recent track.
    const recentResponse = await fetch(RECENT_URL, { headers });
    if (recentResponse.ok) {
      const data = await recentResponse.json();
      const item = data?.items?.[0];
      const track = pickTrack(item?.track);
      if (track) {
        return send(res, 200, {
          configured: true,
          playing: false,
          lastPlayed: true,
          track,
          progressMs: 0,
          collectedAt: Date.now()
        });
      }
    }

    if (pausedTrack) {
      return send(res, 200, {
        configured: true,
        playing: false,
        lastPlayed: true,
        track: pausedTrack,
        progressMs: 0,
        collectedAt: Date.now()
      });
    }

    return send(res, 200, { configured: true, playing: false, lastPlayed: false, track: null });
  } catch (error) {
    console.error('Spotify now-playing failed:', error.message);
    return send(res, 200, { configured: true, playing: false, lastPlayed: false, track: null });
  }
}
