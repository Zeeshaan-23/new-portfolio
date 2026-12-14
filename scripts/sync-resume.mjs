/**
 * Pull the newest resume.pdf from a shared Google Drive folder into
 * public/resume.pdf.
 *
 * The folder is public ("anyone with the link"), so no Drive credentials are
 * needed and nothing secret is stored. The site only ever serves the copied
 * PDF from its own domain, so no Drive access happens in the browser.
 *
 * Env:
 *   RESUME_FOLDER_ID  Drive folder id (defaults to the portfolio resume folder)
 *   RESUME_FILE_NAME  file name to look for (defaults to resume.pdf)
 */

import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const FOLDER_ID =
  process.env.RESUME_FOLDER_ID || '1kTMso0DggWSpOLt8KWn9dVrS9F3q69DU';
const FILE_NAME = (process.env.RESUME_FILE_NAME || 'resume.pdf').toLowerCase();
const OUT = new URL('../public/resume.pdf', import.meta.url);

const LIST_URL = `https://drive.google.com/embeddedfolderview?id=${FOLDER_ID}#list`;
const downloadUrl = (id) => `https://drive.google.com/uc?export=download&id=${id}`;

async function findFileId() {
  const res = await fetch(LIST_URL, {
    headers: { 'user-agent': 'Mozilla/5.0 (portfolio resume sync)' }
  });
  if (!res.ok) {
    throw new Error(`Folder listing failed: HTTP ${res.status}`);
  }
  const html = await res.text();

  // Each entry: <div class="flip-entry" id="entry-ID"> ... <div class="flip-entry-title">NAME</div>
  const entries = [
    ...html.matchAll(
      /class="flip-entry" id="entry-([A-Za-z0-9_-]+)"[\s\S]*?class="flip-entry-title">([^<]+)</g
    )
  ].map(([, id, name]) => ({ id, name: name.trim() }));

  if (entries.length === 0) {
    throw new Error('No files found in the shared folder. Is link sharing still on?');
  }

  const match = entries.find((entry) => entry.name.toLowerCase() === FILE_NAME);
  if (!match) {
    throw new Error(
      `"${FILE_NAME}" is not in the folder. Found: ${entries.map((e) => e.name).join(', ')}`
    );
  }
  return match.id;
}

async function download(id) {
  const res = await fetch(downloadUrl(id), {
    headers: { 'user-agent': 'Mozilla/5.0 (portfolio resume sync)' }
  });
  if (!res.ok) {
    throw new Error(`Download failed: HTTP ${res.status}`);
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  if (buffer.subarray(0, 5).toString() !== '%PDF-') {
    throw new Error(
      'Download was not a PDF. Check that the folder is shared with viewers and the file is a PDF.'
    );
  }
  return buffer;
}

const id = await findFileId();
const fresh = await download(id);

if (existsSync(OUT)) {
  const current = await readFile(OUT);
  if (current.equals(fresh)) {
    console.log(`resume.pdf is unchanged (${fresh.length} bytes).`);
    process.exit(0);
  }
}

await writeFile(OUT, fresh);
console.log(`Wrote public/resume.pdf from Drive file ${id} (${fresh.length} bytes).`);
