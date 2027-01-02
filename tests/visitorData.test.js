/**
 * Created by 11Hopem
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const published = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\n')
  .filter((file) => /\.(html|js|json|sql)$/.test(file) && !file.startsWith('tests/') && existsSync(file));

test('the page is part of the published files', () => assert.ok(published.includes('index.html')));

for (const file of published) {
  test(`${file} reaches no database, stores nothing in the browser and holds no personal record`, () => {
    const source = readFileSync(file, 'utf8');
    assert.doesNotMatch(source, /supabase|firestore|sb_publishable_|AIza|user_id|['"]umut['"]/i);
    assert.doesNotMatch(source, /localStorage|sessionStorage|indexedDB|\bfetch\(|sendBeacon/);
  });
}

test('the page says that its first numbers are a sample', () => {
  assert.match(readFileSync('index.html', 'utf8'), /Bu sayılar örnek/);
});

test('the page gives no investment or credit advice', () => {
  const html = readFileSync('index.html', 'utf8');
  assert.match(html, /Yatırım ya da kredi tavsiyesi değildir/);
  assert.doesNotMatch(html, /yapay zek|risk profili|garantili|sağlık skoru/i);
});

test('only scripts from this site may run', () => {
  const policy = readFileSync('_headers', 'utf8').match(/Content-Security-Policy: (.*)/)[1];
  assert.match(policy, /default-src 'self'/);
  assert.doesNotMatch(policy, /script-src|unsafe-eval|https?:/);
  assert.doesNotMatch(readFileSync('index.html', 'utf8'), /<script(?![^>]*(?:src="\/|ld\+json))|\son\w+=/);
});

test('removed files redirect home even while an old copy is cached', () => {
  const rules = readFileSync('_redirects', 'utf8').split('\n');
  assert.ok(rules.includes('/supabase/* / 301'));
  assert.ok(rules.includes('/src/services/supabaseService.js / 301'));
  assert.ok(rules.includes('/src/engines/* / 301'));
});
