import { useCallback, useEffect, useState } from 'react';
import { collectYears } from '../lib/calendar';

const CACHE_PREFIX = 'zsh.activity.v3.';
const CACHE_TTL = 10 * 60 * 1000;

function readCache(key) {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;

    const cached = JSON.parse(raw);
    if (!cached?.fetchedAt || Date.now() - cached.fetchedAt > CACHE_TTL) return null;
    return cached;
  } catch {
    return null;
  }
}

function writeCache(key, value) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // A full or blocked storage area should not stop the chart from rendering.
  }
}

function normalizeDays(days) {
  return (days || [])
    .filter((day) => day && typeof day.date === 'string')
    .map((day) => ({
      date: day.date,
      count: Number(day.count) || 0,
      level: Number.isInteger(day.level) ? day.level : undefined
    }));
}

function emptyState(status) {
  return {
    status,
    days: [],
    years: [],
    solvedTotal: null,
    problems: null,
    syncedAt: null,
    error: null
  };
}

// Accepts both shapes: { total: { solved, total } } from the snapshot and
// { totalSolved, totalQuestions } from the live API.
function readProblems(source) {
  const pick = (entry, solved, total) => {
    const nestedSolved = Number(entry?.solved);
    const nestedTotal = Number(entry?.total);
    if (Number.isFinite(nestedSolved) && Number.isFinite(nestedTotal)) {
      return { solved: nestedSolved, total: nestedTotal };
    }

    const flatSolved = Number(solved);
    const flatTotal = Number(total);
    if (Number.isFinite(flatSolved) && Number.isFinite(flatTotal)) {
      return { solved: flatSolved, total: flatTotal };
    }

    return null;
  };

  const problems = {
    total: pick(source?.total, source?.totalSolved, source?.totalQuestions),
    easy: pick(source?.easy, source?.easySolved, source?.totalEasy),
    medium: pick(source?.medium, source?.mediumSolved, source?.totalMedium),
    hard: pick(source?.hard, source?.hardSolved, source?.totalHard)
  };

  return Object.values(problems).every(Boolean) ? problems : null;
}

// A slow or sleeping third-party API must never block the first paint.
function withTimeout(signal, ms) {
  if (typeof AbortSignal.timeout !== 'function') return signal;
  if (typeof AbortSignal.any !== 'function') return signal;
  return AbortSignal.any([signal, AbortSignal.timeout(ms)]);
}

function useCachedActivity({ cacheKey, enabled, fetcher, refresher, errorMessage }) {
  const [cached] = useState(() => (enabled && cacheKey ? readCache(cacheKey) : null));

  const [activity, setActivity] = useState(() => {
    if (!enabled) return emptyState('unconfigured');

    if (cached) {
      return {
        ...cached,
        status: cached.days?.length ? 'ready' : 'empty',
        error: null
      };
    }

    return emptyState('loading');
  });
  const [requestVersion, setRequestVersion] = useState(0);

  useEffect(() => {
    if (!enabled || !cacheKey) return undefined;
    if (requestVersion === 0 && cached) return undefined;

    const controller = new AbortController();
    let active = true;

    fetcher(controller.signal)
      .then((payload) => {
        if (!active) return;
        writeCache(cacheKey, payload);
        setActivity({
          ...emptyState('ready'),
          ...payload,
          status: payload.days?.length ? 'ready' : 'empty',
          error: null
        });

        if (!refresher) return;

        // Refresh in the background; a failure keeps the fresh-enough payload.
        refresher(controller.signal)
          .then((fresh) => {
            if (!active || !fresh) return;
            writeCache(cacheKey, fresh);
            setActivity({
              ...emptyState('ready'),
              ...fresh,
              status: fresh.days?.length ? 'ready' : 'empty',
              error: null
            });
          })
          .catch(() => {});
      })
      .catch((error) => {
        if (!active || error.name === 'AbortError') return;
        setActivity({ ...emptyState('error'), error: errorMessage });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [cacheKey, cached, enabled, errorMessage, fetcher, refresher, requestVersion]);

  const reload = useCallback(() => {
    setActivity((current) => ({ ...current, status: 'loading', error: null }));
    setRequestVersion((current) => current + 1);
  }, []);

  const years = Array.isArray(activity.years) && activity.years.length > 0
    ? activity.years
    : collectYears(activity.days);

  return { ...activity, years, reload };
}

const LIVE_TIMEOUT = 6000;

// The committed snapshot is same-origin and small, so it paints at once.
async function fetchGithubSnapshot(username, signal) {
  const response = await fetch(`${import.meta.env.BASE_URL}data/github-activity.json`, {
    signal
  });

  if (!response.ok) throw new Error('No GitHub activity data is available.');

  const data = await response.json();
  if (data.username && data.username.toLowerCase() !== username.toLowerCase()) {
    throw new Error('The GitHub snapshot belongs to a different profile.');
  }

  const days = normalizeDays(data.days);
  if (days.length === 0) throw new Error('No GitHub activity data is available.');

  return {
    days,
    years: collectYears(days),
    solvedTotal: null,
    problems: null,
    syncedAt: data.syncedAt || null,
    fetchedAt: Date.now()
  };
}

// `y=all` returns every year the account has, so year switching needs no extra request.
async function fetchGithubLive(username, signal) {
  const response = await fetch(
    `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=all`,
    { signal: withTimeout(signal, LIVE_TIMEOUT) }
  );

  if (!response.ok) throw new Error(`GitHub activity request failed with ${response.status}.`);

  const data = await response.json();
  const days = normalizeDays(data.contributions);
  if (days.length === 0) throw new Error('Live GitHub activity is unavailable.');

  return {
    days,
    years: collectYears(days),
    solvedTotal: null,
    problems: null,
    syncedAt: null,
    fetchedAt: Date.now()
  };
}

export function useGithubActivity(username) {
  const cacheKey = username ? `${CACHE_PREFIX}github.${username.toLowerCase()}` : null;

  const fetcher = useCallback((signal) => fetchGithubSnapshot(username, signal), [username]);
  const refresher = useCallback((signal) => fetchGithubLive(username, signal), [username]);

  return useCachedActivity({
    cacheKey,
    enabled: Boolean(username),
    fetcher,
    refresher,
    errorMessage: 'GitHub contribution activity could not be loaded. Check the connection and try again.'
  });
}

// LeetCode only reports active days, so expand the range from the first year
// with activity up to today. Missing days become zeros, which keeps every
// month column in place and makes the range end on today, not Dec 31.
function expandToYears(calendarMap) {
  const dates = Object.keys(calendarMap).sort();
  if (dates.length === 0) return [];

  const firstYear = Number(dates[0].slice(0, 4));
  const start = new Date(Date.UTC(firstYear, 0, 1));

  const end = new Date();
  end.setUTCHours(0, 0, 0, 0);

  const days = [];
  for (const cursor = new Date(start); cursor <= end; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    const date = cursor.toISOString().slice(0, 10);
    days.push({ date, count: calendarMap[date] || 0 });
  }

  const maxCount = Math.max(...days.map((day) => day.count), 1);

  return days.map((day) => ({
    ...day,
    level: day.count === 0 ? 0 : Math.max(1, Math.ceil((day.count / maxCount) * 4))
  }));
}

// The committed snapshot is same-origin and tiny, so it paints at once.
async function fetchLeetcodeSnapshot(username, signal) {
  const response = await fetch(`${import.meta.env.BASE_URL}data/leetcode-activity.json`, {
    signal
  });

  if (!response.ok) throw new Error('No LeetCode activity data is available.');

  const data = await response.json();
  if (data.username && data.username.toLowerCase() !== username.toLowerCase()) {
    throw new Error('The LeetCode snapshot belongs to a different profile.');
  }

  const days = normalizeDays(data.days);
  if (days.length === 0) throw new Error('No LeetCode activity data is available.');

  return {
    days,
    years: collectYears(days),
    solvedTotal: Number.isFinite(data.solvedTotal) ? data.solvedTotal : null,
    problems: readProblems(data.problems),
    syncedAt: data.syncedAt || null,
    fetchedAt: Date.now()
  };
}

// The public API sleeps when idle, so give it a hard deadline.
async function fetchLeetcodeLive(username, signal) {
  const liveResponse = await fetch(
    `https://alfa-leetcode-api.onrender.com/userProfile/${encodeURIComponent(username)}`,
    { signal: withTimeout(signal, LIVE_TIMEOUT) }
  );

  if (!liveResponse.ok) throw new Error('Live LeetCode activity is unavailable.');

  const data = await liveResponse.json();
  if (!data || data.errors || !data.submissionCalendar) {
    throw new Error('Live LeetCode activity is unavailable.');
  }

  const rawCalendar = data.submissionCalendar;
  const parsedCalendar = typeof rawCalendar === 'string' ? JSON.parse(rawCalendar) : rawCalendar;

  const calendarMap = {};
  for (const [timestamp, count] of Object.entries(parsedCalendar)) {
    const date = new Date(Number(timestamp) * 1000).toISOString().slice(0, 10);
    calendarMap[date] = (calendarMap[date] || 0) + (Number(count) || 0);
  }

  const days = expandToYears(calendarMap);
  if (days.length === 0) throw new Error('Live LeetCode activity is unavailable.');

  const solvedTotal = Number.isFinite(data.totalSolved)
    ? data.totalSolved
    : data.matchedUserStats?.acSubmissionNum?.find((s) => s.difficulty === 'All')?.count ?? null;

  return {
    days,
    years: collectYears(days),
    solvedTotal,
    problems: readProblems(data),
    syncedAt: null,
    fetchedAt: Date.now()
  };
}

export function useLeetcodeActivity(username) {
  const cacheKey = username ? `${CACHE_PREFIX}leetcode.${username.toLowerCase()}` : null;

  const fetcher = useCallback((signal) => fetchLeetcodeSnapshot(username, signal), [username]);
  const refresher = useCallback((signal) => fetchLeetcodeLive(username, signal), [username]);

  return useCachedActivity({
    cacheKey,
    enabled: Boolean(username),
    fetcher,
    refresher,
    errorMessage: 'LeetCode activity is temporarily unavailable. Check the connection and try again.'
  });
}
