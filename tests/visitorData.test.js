/**
 * Created by 11Hopem
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { DebtEngine } from '../src/engines/debtEngine.js';

const published = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\n')
  .filter((file) => /\.(html|js|json|sql)$/.test(file) && !file.startsWith('tests/') && existsSync(file));

test('the page is part of the published files', () => {
  assert.ok(published.includes('index.html') && published.includes('public/index.html'));
});

for (const file of published) {
  test(`${file} reaches no shared database and holds no personal record`, () => {
    const source = readFileSync(file, 'utf8');
    assert.doesNotMatch(source, /supabase|sb_publishable_|user_id|['"]umut['"]/i);
  });
}

for (const page of ['index.html', 'public/index.html']) {
  test(`${page} starts from sample data and stores nothing in the browser`, () => {
    const html = readFileSync(page, 'utf8');
    assert.match(html, /Örnek veri/);
    assert.doesNotMatch(html, /localStorage|sessionStorage|indexedDB|\bfetch\(/);
  });
}

for (const page of ['index.html', 'public/index.html']) {
  test(`${page} loads only local files that exist at the published root`, () => {
    const html = readFileSync(page, 'utf8');
    const paths = [...html.matchAll(/(?:src|href|content)="\/([^"]+)"/g)].map((match) => match[1]);
    assert.ok(paths.length > 0);
    for (const path of paths) assert.ok(existsSync(path) && existsSync(`public/${path}`), path);
  });
}

test('the payoff strategies stay usable after the last debt is removed', () => {
  assert.deepEqual(DebtEngine.calculateAvalanche([]).priorityOrder, []);
  assert.deepEqual(DebtEngine.calculateSnowball([]).priorityOrder, []);
});

test('removed database files redirect home even while an old copy is cached', () => {
  const rules = readFileSync(new URL('../_redirects', import.meta.url), 'utf8').split('\n');
  assert.ok(rules.includes('/supabase/* / 301'));
  assert.ok(rules.includes('/src/services/supabaseService.js / 301'));
});
