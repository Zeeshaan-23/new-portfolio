import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { portfolioData } from '../src/data/portfolioData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outputPath = path.join(root, 'public', 'data', 'github-activity.json');

const username =
  process.argv[2] || process.env.GITHUB_USERNAME || portfolioData.personal.github.username;

if (!username) {
  console.error(
    'No GitHub username configured. Pass one as an argument or set personal.github.username in src/data/portfolioData.js.'
  );
  process.exit(1);
}

const endpoint = `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(
  username
)}?y=all`;

const response = await fetch(endpoint, {
  headers: { Accept: 'application/json' }
});

if (!response.ok) {
  throw new Error(`GitHub request failed with HTTP ${response.status}.`);
}

const payload = await response.json();
const contributions = Array.isArray(payload.contributions) ? payload.contributions : [];

const days = contributions
  .filter((day) => day && typeof day.date === 'string')
  .map((day) => {
    const count = Number(day.count) || 0;
    const level = Number(day.level);
    return {
      date: day.date,
      count,
      level: Number.isInteger(level) ? Math.min(4, Math.max(0, level)) : count === 0 ? 0 : undefined
    };
  })
  .sort((a, b) => a.date.localeCompare(b.date));

if (days.length === 0) {
  throw new Error(`GitHub profile "${username}" returned no contribution days.`);
}

const total = days.reduce((sum, day) => sum + day.count, 0);
const activeDays = days.filter((day) => day.count > 0).length;

const snapshot = {
  username,
  syncedAt: new Date().toISOString(),
  range: {
    start: days[0].date,
    end: days[days.length - 1].date
  },
  total,
  activeDays,
  days
};

await mkdir(path.dirname(outputPath), { recursive: true });
await writeFile(outputPath, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');

console.log(
  `Wrote ${path.relative(root, outputPath)}: ${total} contributions across ${activeDays} active days for @${username}.`
);
