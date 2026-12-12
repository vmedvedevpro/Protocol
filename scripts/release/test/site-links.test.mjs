import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { REPOSITORY, releaseAssets } from '../release-lib.mjs';
import { repoRoot } from './helpers.mjs';

// The landing page's Download buttons name release assets; a rename here
// that missed site/index.html would send every visitor to a missing file.
test('the landing page downloads the release assets by their current names', () => {
  const page = readFileSync(join(repoRoot, 'site/index.html'), 'utf8');
  const assets = releaseAssets('1.0.0');
  for (const name of [assets.windows[0], assets.macos[0], assets.linux[0]]) {
    assert.ok(page.includes(`https://github.com/${REPOSITORY}/releases/latest/download/${name}`), name);
  }
  // The deb's name carries the version, so site.js finds it by this suffix.
  assert.ok(assets.linux[1].endsWith('_amd64.deb'));
  assert.ok(readFileSync(join(repoRoot, 'site/site.js'), 'utf8').includes(`'_amd64.deb'`));
});
