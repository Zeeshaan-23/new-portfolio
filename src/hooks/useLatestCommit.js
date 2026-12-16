import { useEffect, useState } from 'react';
import { buildCommitLine, formatRelativeTime } from '../lib/commitLine';

const REPO = 'Zeeshaan-23/new-portfolio';
const BRANCH = 'main';
const CACHE_KEY = 'zsh.latestCommit.v1';
const CACHE_TTL = 5 * 60 * 1000;
const LIVE_TIMEOUT = 6000;

function readCache() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw);
    if (!cached?.commit?.sha || !cached.fetchedAt) return null;
    if (Date.now() - cached.fetchedAt > CACHE_TTL) return null;
    return cached.commit;
  } catch {
    return null;
  }
}

function writeCache(commit) {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ commit, fetchedAt: Date.now() }));
  } catch {
    // Storage can be blocked; the live line still renders.
  }
}

function withTimeout(signal, ms) {
  if (typeof AbortSignal.timeout !== 'function' || typeof AbortSignal.any !== 'function') {
    return signal;
  }
  return AbortSignal.any([signal, AbortSignal.timeout(ms)]);
}

function normalizeGithub(data) {
  const message = data?.commit?.message || '';
  const [subject, ...rest] = message.split('\n');
  return {
    sha: data.sha || '',
    subject: subject || '',
    body: rest.join('\n').trim(),
    date: data.commit?.committer?.date || data.commit?.author?.date || null,
    url: data.html_url || null,
    files: Array.isArray(data.files) ? data.files.length : 0,
    additions: data.stats?.additions ?? 0,
    deletions: data.stats?.deletions ?? 0
  };
}

function normalizeSnapshot(data) {
  return {
    sha: data.sha || '',
    subject: data.subject || '',
    body: data.body || '',
    date: data.date || null,
    url: data.url || null,
    files: Number(data.files) || 0,
    additions: Number(data.additions) || 0,
    deletions: Number(data.deletions) || 0
  };
}

async function fetchFromGithub(signal) {
  const response = await fetch(
    `https://api.github.com/repos/${REPO}/commits/${BRANCH}`,
    {
      signal: withTimeout(signal, LIVE_TIMEOUT),
      headers: { Accept: 'application/vnd.github+json' }
    }
  );
  if (!response.ok) throw new Error(`GitHub commit request failed (${response.status})`);
  return normalizeGithub(await response.json());
}

async function fetchSnapshot(signal) {
  const response = await fetch(`${import.meta.env.BASE_URL}data/latest-commit.json`, {
    signal
  });
  if (!response.ok) throw new Error('No commit snapshot is available');
  return normalizeSnapshot(await response.json());
}

/**
 * Latest commit on main, always read fresh when the site opens.
 * Live GitHub first, then the build-time snapshot, then the session cache.
 */
export default function useLatestCommit() {
  const [initial] = useState(readCache);
  const [commit, setCommit] = useState(initial);
  const [status, setStatus] = useState(initial ? 'ready' : 'loading');

  useEffect(() => {
    const controller = new AbortController();
    const hasCached = Boolean(initial);
    let active = true;

    const apply = (next) => {
      if (!active || !next?.sha) return;
      writeCache(next);
      setCommit(next);
      setStatus('ready');
    };

    const load = async () => {
      try {
        apply(await fetchFromGithub(controller.signal));
        return;
      } catch {
        if (controller.signal.aborted) return;
      }

      if (hasCached) return;

      try {
        apply(await fetchSnapshot(controller.signal));
      } catch {
        if (active) setStatus((current) => (current === 'ready' ? current : 'error'));
      }
    };

    load();

    const onVisibility = () => {
      if (document.visibilityState === 'visible') load();
    };

    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      active = false;
      controller.abort();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [initial]);

  return {
    status,
    commit,
    line: commit ? buildCommitLine(commit) : '',
    time: commit?.date ? formatRelativeTime(commit.date) : ''
  };
}
