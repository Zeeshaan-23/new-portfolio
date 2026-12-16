const FUN_PREFIXES = [
  'Hot off the keyboard',
  'Fresh from main',
  'Just pushed',
  'Straight from the terminal',
  'New commit smell',
  'Fresh out of git'
];

const VERB_START =
  /^(add|build|bump|change|clean|connect|create|delete|drop|fix|give|hide|improve|make|match|move|pull|refresh|remove|replace|restore|rewrite|shorten|show|sync|tidy|tweak|update|use|write)\b/i;

function pickBySha(list, sha) {
  const source = String(sha || 'sha');
  let total = 0;
  for (let index = 0; index < source.length; index += 1) {
    total = (total * 31 + source.charCodeAt(index)) >>> 0;
  }
  return list[total % list.length];
}

/** Strip the conventional-commit prefix, emoji, and trailing period. */
export function cleanCommitSubject(subject) {
  let text = String(subject || '').split('\n')[0].trim();
  text = text.replace(
    /^(feat|fix|docs|style|refactor|perf|test|chore|build|ci|revert)(\([^)]*\))?!?:\s*/i,
    ''
  );
  text = text.replace(/\p{Extended_Pictographic}/gu, '').replace(/\uFE0F/g, '').trim();
  text = text.replace(/\.+$/, '');

  if (!text) return '';
  if (VERB_START.test(text)) {
    text = text.charAt(0).toLowerCase() + text.slice(1);
  }
  return text;
}

/**
 * Turn a commit into one short, playful line.
 * { subject, sha, files, additions, deletions } -> string
 */
export function buildCommitLine(commit = {}) {
  const sha = commit.sha || '';
  const subject = cleanCommitSubject(commit.subject);
  if (!subject) return '';

  const files = Number(commit.files) || 0;
  const additions = Number(commit.additions) || 0;
  const deletions = Number(commit.deletions) || 0;

  let lead;
  let body;

  if (/^(refresh|sync)\b.*snapshots?\b/i.test(subject)) {
    lead = 'Auto-sync';
    body = 'fresh activity snapshots just landed';
  } else if (/^update resume\.pdf/i.test(subject)) {
    lead = 'Resume refresh';
    body = 'a fresh PDF dropped in from Drive';
  } else {
    lead = pickBySha(FUN_PREFIXES, sha);
    body = subject;
  }

  const bits = [];
  if (files > 0) bits.push(`${files} file${files === 1 ? '' : 's'} touched`);
  if (additions || deletions) bits.push(`+${additions} −${deletions}`);
  const detail = bits.length ? ` (${bits.join(', ')})` : '';

  return `${lead}: ${body}${detail}.`;
}

/** "just now", "4 hr ago", "2 days ago", then a short date. */
export function formatRelativeTime(iso, now = Date.now()) {
  if (!iso) return '';
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return '';

  const diff = Math.max(0, now - then);
  if (diff < 60 * 1000) return 'just now';

  const minutes = Math.round(diff / (60 * 1000));
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;

  const days = Math.round(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;

  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}
