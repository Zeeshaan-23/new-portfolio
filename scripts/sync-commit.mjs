/**
 * Write public/data/latest-commit.json from the current git HEAD.
 * Runs before dev and build, so every new commit refreshes the fallback
 * snapshot even when the live GitHub request is rate limited.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildCommitLine } from '../src/lib/commitLine.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = resolve(root, 'public/data/latest-commit.json');

function git(args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
}

function parseShortstat(text) {
  const files = /(\d+) files? changed/.exec(text);
  const additions = /(\d+) insertions?\(\+\)/.exec(text);
  const deletions = /(\d+) deletions?\(-\)/.exec(text);
  return {
    files: files ? Number(files[1]) : 0,
    additions: additions ? Number(additions[1]) : 0,
    deletions: deletions ? Number(deletions[1]) : 0
  };
}

function commitUrl(sha) {
  try {
    let remote = git(['remote', 'get-url', 'origin']);
    remote = remote.replace(/^git@github\.com:/, 'https://github.com/').replace(/\.git$/, '');
    if (remote.startsWith('https://github.com/')) return `${remote}/commit/${sha}`;
  } catch {
    // No remote is fine; the fallback URL below still works for this repo.
  }
  return `https://github.com/Zeeshaan-23/new-portfolio/commit/${sha}`;
}

try {
  const sha = git(['rev-parse', 'HEAD']);
  const [date, subject, body] = git(['log', '-1', '--format=%cI%x00%s%x00%b']).split('\0');

  let shortstat = { files: 0, additions: 0, deletions: 0 };
  try {
    // A shallow clone with only one commit would count the whole tree as new.
    git(['rev-parse', '--verify', 'HEAD~1']);
    shortstat = parseShortstat(git(['show', '-1', '--shortstat', '--format=']));
  } catch {
    // No parent available: skip line stats.
  }
  const commit = {
    sha,
    subject: subject || '',
    body: (body || '').trim(),
    date: date || null,
    url: commitUrl(sha),
    ...shortstat,
    syncedAt: new Date().toISOString()
  };
  commit.line = buildCommitLine(commit);

  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, `${JSON.stringify(commit, null, 2)}\n`);
  console.log(`Latest commit snapshot: ${commit.line}`);
} catch (error) {
  console.warn('Could not write latest-commit.json; the site will use the live GitHub request.', error.message);
}
