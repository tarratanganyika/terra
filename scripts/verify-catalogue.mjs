// Checks the built site (dist/) against the catalogue rebuild: every internal link and redirect lands on a page,
// no old-story or Italy-specific copy survives, and the catalogue's page counts hold. Run after `npm run build`.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const html = [];
const walk = dir => readdirSync(dir).forEach(name => {
  const path = join(dir, name);
  if (statSync(path).isDirectory()) walk(path);
  else if (name.endsWith('.html')) html.push(path);
});
walk(dist);

const resolves = href => {
  const path = decodeURI(href.split(/[?#]/)[0]);
  return existsSync(join(dist, path)) && (statSync(join(dist, path)).isFile() || existsSync(join(dist, path, 'index.html')));
};
const failures = [];

// (a) Internal links resolve.
for (const file of html) {
  for (const [, href] of readFileSync(file, 'utf8').matchAll(/href="(\/[^"]*)"/g)) {
    if (!resolves(href)) failures.push(`broken link ${href} in ${file.slice(dist.length)}`);
  }
}

// (b) Redirects land on pages, and never shadow a page that exists.
const redirects = readFileSync(join(dist, '_redirects'), 'utf8').split('\n').filter(line => line && !line.startsWith('#'));
for (const line of redirects) {
  const [from, to, status] = line.split(/\s+/);
  if (status !== '301') failures.push(`redirect without 301: ${line}`);
  if (!resolves(to)) failures.push(`redirect target missing: ${line}`);
  if (resolves(from)) failures.push(`redirect source is a live page: ${from}`);
}

// (c) Visible copy speaks the catalogue's language. The Italy phone line is a real contact and allowed.
const banned = /\b(Ital(y|ian)|iCREATOURS|Emirates|Milan|Rome|viaggiaresicuri|Mahale|Lemosho|Machame|(Northern|Southern|Western) Tanzania)\b/;
for (const file of html) {
  const text = readFileSync(file, 'utf8')
    .replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/Italy line/g, '');
  const hit = text.match(banned);
  if (hit) failures.push(`banned copy "${hit[0]}" in ${file.slice(dist.length)}: …${text.slice(Math.max(0, hit.index - 60), hit.index + 40).replace(/\s+/g, ' ')}…`);
}

// (d) The catalogue's shape.
const pages = dir => readdirSync(join(dist, dir)).filter(name => existsSync(join(dist, dir, name, 'index.html'))).length;
if (pages('itineraries') !== 8) failures.push(`expected 8 journey pages, found ${pages('itineraries')}`);
if (pages('parks') !== 17) failures.push(`expected 17 park pages, found ${pages('parks')}`);

assert.deepEqual(failures, [], `\n${failures.join('\n')}`);
console.log(`verify-catalogue: OK — ${html.length} pages, ${redirects.length} redirects, 8 journeys, 17 parks`);
