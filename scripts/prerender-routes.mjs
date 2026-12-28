import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROUTE_META, seoHead } from '../src/lib/seo.js';

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const dist = path.join(root, 'dist');
const seoBlock = /<!-- seo:start -->[\s\S]*?<!-- seo:end -->/;

const template = await readFile(path.join(dist, 'index.html'), 'utf8');

if (!seoBlock.test(template)) {
  console.error('prerender: the seo markers are missing from dist/index.html');
  process.exit(1);
}

for (const route of Object.keys(ROUTE_META)) {
  const head = seoHead(route);
  const html = template.replace(
    seoBlock,
    `<!-- seo:start -->\n    ${head}\n    <!-- seo:end -->`
  );

  if (route === 'home') {
    await writeFile(path.join(dist, 'index.html'), html);
    continue;
  }

  const dir = path.join(dist, route);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, 'index.html'), html);
}

console.log(`prerender: wrote one HTML page for each of the ${Object.keys(ROUTE_META).length} routes`);
