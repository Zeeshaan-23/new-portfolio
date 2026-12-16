import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { extractAlbumColors, FALLBACK_COLORS } from '../lib/albumColors';

const POLL_MS = 30000;

async function fetchNowPlaying(signal) {
  const response = await fetch(`${import.meta.env.BASE_URL}api/now-playing`, { signal });
  if (!response.ok) throw new Error('Spotify request failed');
  return response.json();
}

function clampPercent(value) {
  return Math.min(100, Math.max(0, value));
}

function formatTime(ms) {
  const total = Math.max(0, Math.round((Number(ms) || 0) / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = String(total % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

/**
 * Compact Spotify card: album cover, track, artist, and a thin progress bar.
 * Shows "last played" when nothing is playing, and hides itself until the
 * Spotify environment variables are set. Clicking the card opens a centred
 * stage with a frosted backdrop and three colours from the album art.
 */
export default function SpotifyNow() {
  const [data, setData] = useState(null);
  const [tick, setTick] = useState(() => Date.now());
  const [open, setOpen] = useState(false);
  const [colors, setColors] = useState(FALLBACK_COLORS);
  const cardRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    let timer = 0;

    const load = async () => {
      window.clearTimeout(timer);
      try {
        const next = await fetchNowPlaying(controller.signal);
        if (active) setData(next);
      } catch {
        // Keep the previous card on a transient network error.
      }
      if (active) timer = window.setTimeout(load, POLL_MS);
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') load();
    };

    load();
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    if (!data?.playing) return undefined;
    const id = window.setInterval(() => setTick(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [data?.playing]);

  const art = data?.track?.art || '';

  useEffect(() => {
    let cancelled = false;
    extractAlbumColors(art).then((next) => {
      if (!cancelled) setColors(next);
    });
    return () => {
      cancelled = true;
    };
  }, [art]);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    const card = cardRef.current;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    if (closeRef.current) closeRef.current.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      if (card) card.focus();
    };
  }, [open]);

  if (!data || data.configured === false) return null;

  const track = data.track;

  if (!track) {
    return (
      <div className="spotify-now is-quiet" aria-label="Spotify">
        <span className="spotify-key">spotify</span>
        <span className="spotify-quiet">quiet right now</span>
      </div>
    );
  }

  const playing = Boolean(data.playing);
  const label = playing ? 'now playing' : 'last played';
  let progress = 0;
  let elapsedMs = 0;
  if (playing && track.durationMs > 0) {
    const since = data.collectedAt ? Math.max(0, tick - data.collectedAt) : 0;
    elapsedMs = Math.min(track.durationMs, (Number(data.progressMs) || 0) + since);
    progress = clampPercent((elapsedMs / track.durationMs) * 100);
  }

  const cover = track.art ? (
    <img
      className="spotify-cover"
      src={track.art}
      width="56"
      height="56"
      alt={`Album cover: ${track.album || track.title}`}
      crossOrigin="anonymous"
      loading="lazy"
    />
  ) : (
    <span className="spotify-cover spotify-cover-empty" aria-hidden="true">
      ♪
    </span>
  );

  const stateClass = playing ? ' is-playing' : ' is-last';

  return (
    <>
      <button
        type="button"
        ref={cardRef}
        className={`spotify-now${stateClass}`}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${playing ? 'Now playing' : 'Last played'} on Spotify: ${track.title} by ${track.artists}. Open details.`}
      >
        {cover}
        <span className="spotify-info">
          <span className="spotify-label">
            <span className="spotify-label-text">{label}</span>
            {playing ? (
              <span className="spotify-bars" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            ) : null}
          </span>
          <span className="spotify-title">{track.title}</span>
          <span className="spotify-artist">{track.artists}</span>
          {playing ? (
            <span className="spotify-progress" aria-hidden="true">
              <span style={{ width: `${progress}%` }} />
            </span>
          ) : null}
        </span>
      </button>

      {open
        ? createPortal(
            <div
              className="spotify-stage"
              role="dialog"
              aria-modal="true"
              aria-label={`${playing ? 'Now playing' : 'Last played'}: ${track.title} by ${track.artists}`}
              onClick={() => setOpen(false)}
            >
              <div className="spotify-frost" aria-hidden="true">
                <span className="spotify-splotch spotify-splotch-a" style={{ '--splotch': colors[0] }} />
                <span className="spotify-splotch spotify-splotch-b" style={{ '--splotch': colors[1] }} />
                <span className="spotify-splotch spotify-splotch-c" style={{ '--splotch': colors[2] }} />
              </div>

              <div className="spotify-stage-card" onClick={(event) => event.stopPropagation()}>
                <button
                  type="button"
                  ref={closeRef}
                  className="spotify-stage-close"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                >
                  ×
                </button>

                {track.art ? (
                  <img
                    className="spotify-stage-cover"
                    src={track.art}
                    alt={`Album cover: ${track.album || track.title}`}
                    crossOrigin="anonymous"
                  />
                ) : (
                  <span className="spotify-stage-cover spotify-cover-empty" aria-hidden="true">
                    ♪
                  </span>
                )}

                <p className="spotify-stage-label">
                  <span className="spotify-label-text">{label}</span>
                  {playing ? (
                    <span className="spotify-bars" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </span>
                  ) : null}
                </p>

                <h2 className="spotify-stage-title">{track.title}</h2>
                <p className="spotify-stage-artist">{track.artists}</p>
                {track.album ? <p className="spotify-stage-album">{track.album}</p> : null}

                {playing ? (
                  <div className="spotify-stage-progress-wrap">
                    <div className="spotify-stage-progress" aria-hidden="true">
                      <span style={{ width: `${progress}%` }} />
                    </div>
                    <div className="spotify-stage-times">
                      <span>{formatTime(elapsedMs)}</span>
                      <span>{formatTime(track.durationMs)}</span>
                    </div>
                  </div>
                ) : null}

                {track.url ? (
                  <a
                    className="spotify-stage-link"
                    href={track.url}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(event) => event.stopPropagation()}
                  >
                    open in spotify <span aria-hidden="true">↗</span>
                  </a>
                ) : null}
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
