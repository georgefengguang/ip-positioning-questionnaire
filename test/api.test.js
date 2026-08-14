import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const page = await readFile(new URL('../ip定位诊断问卷.html', import.meta.url), 'utf8');
const migration = await readFile(new URL('../cloudbase/migrations/20260814113438_allow_public_questionnaire_insert.sql', import.meta.url), 'utf8');
const buildScript = await readFile(new URL('../scripts/build-static.mjs', import.meta.url), 'utf8');

test('questionnaire posts directly to the documented CloudBase PG endpoint', () => {
  assert.match(page, /api\.tcloudbasegateway\.com\/v1\/rdb\/rest\/ip_questionnaire_submissions/);
  assert.match(page, /Authorization:'Bearer '\+publishableKey/);
  assert.match(page, /Prefer:'return=minimal'/);
});

test('public database policy is insert-only and validates payload size', () => {
  assert.match(migration, /GRANT INSERT .* TO anon/i);
  assert.doesNotMatch(migration, /GRANT SELECT .* TO anon/i);
  assert.match(migration, /octet_length\(answers::text\) <= 50000/);
});

test('public build excludes the local admin information page', () => {
  assert.doesNotMatch(buildScript, /'admin\.html'/);
});
