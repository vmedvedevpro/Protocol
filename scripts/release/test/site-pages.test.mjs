import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { test } from 'node:test';
import { repoRoot } from './helpers.mjs';

// The site is plain files in two languages that mirror each other by hand;
// these checks catch the drift a hand edit can leave behind.
const SITE = join(repoRoot, 'site');
const BASE = 'https://vmedvedevpro.github.io/Protocol/';
const PAGES = ['index.html', 'about.html', 'ru/index.html', 'ru/about.html'];
const read = (page) => readFileSync(join(SITE, page), 'utf8');
const attrs = (html, name) => [...html.matchAll(new RegExp(`\\s${name}="([^"]*)"`, 'g'))].map((m) => m[1]);

// A published address of a page, as hreflang and canonical name it, to its file.
const fileOf = (url) => {
  const path = url.slice(BASE.length);
  return path === '' || path.endsWith('/') ? `${path}index.html` : path;
};

test('every relative link, image and stylesheet on the site exists', () => {
  for (const page of PAGES) {
    const html = read(page);
    for (const ref of [...attrs(html, 'href'), ...attrs(html, 'src'), ...attrs(html, 'srcset')]) {
      if (/^(https?:|data:|#|mailto:)/.test(ref)) continue;
      let target = join(SITE, dirname(page), ref);
      if (ref.endsWith('/') || existsSync(target) && statSync(target).isDirectory()) target = join(target, 'index.html');
      assert.ok(existsSync(target), `${page} links ${ref}, missing ${relative(SITE, target)}`);
    }
  }
});

test('each page names itself and its translation as alternates', () => {
  const alternates = (page) => [...read(page).matchAll(/<link rel="alternate" hreflang="([a-z-]+)" href="([^"]+)">/g)]
    .filter(([, lang]) => lang !== 'x-default').map(([, , url]) => fileOf(url));
  for (const page of PAGES) {
    const own = alternates(page);
    assert.ok(own.includes(page), `${page} does not list itself`);
    for (const other of own) assert.ok(alternates(other).includes(page), `${other} does not list ${page}`);
  }
});

test('both landing pages offer the same downloads', () => {
  const downloads = (page) => {
    const main = read(page).split('<footer>')[0];
    return {
      blocks: attrs(main, 'data-os'),
      links: attrs(main, 'href').filter((href) => href.startsWith('https://github.com/')),
    };
  };
  assert.deepEqual(downloads('ru/index.html'), downloads('index.html'));
});
