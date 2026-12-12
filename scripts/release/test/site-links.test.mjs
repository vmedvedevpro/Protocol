import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { REPOSITORY, releaseAssets } from '../release-lib.mjs';
import { repoRoot } from './helpers.mjs';

const read = (path) => readFileSync(join(repoRoot, path), 'utf8');

// Both landing pages' Download buttons name release assets; a rename here
// that missed one of them would send its visitors to a missing file.
for (const path of ['site/index.html', 'site/ru/index.html']) {
  test(`${path} downloads the release assets by their current names`, () => {
    const page = read(path);
    const assets = releaseAssets('1.0.0');
    for (const name of [assets.windows[0], assets.macos[0], assets.linux[0]]) {
      assert.ok(page.includes(`https://github.com/${REPOSITORY}/releases/latest/download/${name}`), name);
    }
  });
}

// The deb's name carries the version, so site.js finds it by this suffix.
test('site.js finds the deb by the suffix its name ends with', () => {
  assert.ok(releaseAssets('1.0.0').linux[1].endsWith('_amd64.deb'));
  assert.ok(read('site/site.js').includes(`'_amd64.deb'`));
});
