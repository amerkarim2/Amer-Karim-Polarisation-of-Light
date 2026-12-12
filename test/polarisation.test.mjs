import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import P from '../lib.js';

const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const libSource = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');

function close(actual, expected, tolerance, what) {
  assert.ok(Math.abs(actual - expected) <= Math.abs(expected) * tolerance,
    `${what}: expected about ${expected}, got ${actual}`);
}

test('Malus law between two polaroids', () => {
  close(P.malus({ incident: 100, angleDeg: 60 }).transmitted, 25, 1e-9, 'sixty degrees');
  close(P.malus({ incident: 100, angleDeg: 45 }).transmitted, 50, 1e-9, 'forty five degrees leaves half');
  const parallel = P.malus({ incident: 80, angleDeg: 0 });
  assert.equal(parallel.transmitted, 80);
  assert.equal(parallel.parallel, true);
  const crossed = P.malus({ incident: 100, angleDeg: 90 });
  assert.ok(crossed.transmitted < 1e-20, 'crossed sheets stop the light');
  assert.equal(crossed.crossed, true);
});

test('the angle is taken modulo half a turn', () => {
  close(P.malus({ incident: 100, angleDeg: 240 }).transmitted, 25, 1e-9, '240 is the same as 60');
  close(P.malus({ incident: 100, angleDeg: -60 }).transmitted, 25, 1e-9, 'and so is minus 60');
  close(P.malus({ incident: 100, angleDeg: 180 }).transmitted, 100, 1e-9, 'a half turn is parallel again');
});

test('a stack of sheets, including the case that surprises students', () => {
  const s = P.stack({ incident: 100, anglesDeg: [0, 45, 90] });
  assert.equal(s.sheets, 3);
  close(s.transmitted, 12.5, 1e-9, 'an eighth survives three sheets');
  close(s.rows[0].after, 50, 1e-9, 'unpolarised light loses half at the first sheet');
  close(s.rows[1].after, 25, 1e-9, 'then Malus at forty five');
  close(s.rows[2].after, 12.5, 1e-9, 'and again at ninety from the second, not from the first');
  const two = P.stack({ incident: 100, anglesDeg: [0, 90] });
  assert.ok(two.transmitted < 1e-20, 'two crossed sheets alone stop it');
});

test('the Brewster angle', () => {
  const b = P.brewster({ n2: 1.5 });
  close(b.angleDeg, 56.3099, 1e-4, 'air to glass');
  close(b.refractedDeg, 33.6901, 1e-4, 'and the refracted ray is at right angles to it');
  close(b.ratioCheck, 1.5, 1e-6, 'Snell law recovers the index');
  const water = P.brewster({ n2: 1.333 });
  close(water.angleDeg, 53.1231, 1e-3, 'air to water');
});

test('the angle that leaves a given fraction', () => {
  close(P.angleForFraction({ fraction: 0.5 }).angleDeg, 45, 1e-9, 'half the light needs forty five degrees');
  close(P.angleForFraction({ fraction: 1 }).angleDeg, 0, 1e-9, 'all of it needs none');
  close(P.angleForFraction({ fraction: 0.25 }).angleDeg, 60, 1e-9, 'a quarter needs sixty');
});

test('the stack keeps its own bookkeeping', () => {
  const s = P.stack({ incident: 200, anglesDeg: [0, 30, 60] });
  assert.equal(s.rows.length, 3);
  close(s.rows[0].before, 200, 1e-12, 'the first row records the incident light');
  for (let i = 1; i < s.rows.length; i++) {
    close(s.rows[i].between, 30, 1e-12, 'the angle between neighbours is recorded');
    assert.ok(s.rows[i].after < s.rows[i].before, 'each sheet can only remove light');
  }
  close(s.fraction, s.transmitted / 200, 1e-12, 'the fraction matches the transmitted intensity');
});

test('what the tool refuses instead of guessing', () => {
  assert.throws(() => P.malus({ incident: -1, angleDeg: 30 }), /ما ينفعش يكون سالب/);
  assert.throws(() => P.malus({ incident: 100, angleDeg: 'abc' }), /لازم يكون رقم/);
  assert.throws(() => P.stack({ incident: 100, anglesDeg: [] }), /زاوية واحدة على الأقل/);
  assert.throws(() => P.stack({ incident: 100, anglesDeg: [0, 'x'] }), /لازم يكون رقم/);
  assert.throws(() => P.brewster({ n2: 0 }), /أكبر من صفر/);
  assert.throws(() => P.brewster({ n1: -1, n2: 1.5 }), /أكبر من صفر/);
  assert.throws(() => P.angleForFraction({ fraction: 1.5 }), /بين صفر و1/);
  assert.throws(() => P.angleForFraction({ fraction: -0.1 }), /بين صفر و1/);
});

test('the library on its own with no module around it, and the page wired to it', () => {
  const sandbox = {};
  vm.runInNewContext(libSource, sandbox);
  assert.ok(sandbox.Polarisation, 'the global was not defined in a bare context');
  close(sandbox.Polarisation.malus({ incident: 100, angleDeg: 60 }).transmitted, 25, 1e-9, 'the same answer either way');
  close(sandbox.Polarisation.brewster({ n2: 1.5 }).angleDeg, 56.3099, 1e-4, 'and the same Brewster angle');

  assert.match(page, /src="lib\.js"/);
  assert.match(page, /Amer Karim/);
  assert.match(page, /window\.Polarisation/);
  assert.match(page, /class="ltr"/);
  assert.match(page, /unicode-bidi/);
  assert.match(page, /dir="rtl"/);
  const used = new Set();
  for (const m of page.matchAll(/\bP\.([A-Za-z]+)\(/g)) used.add(m[1]);
  assert.ok(used.size >= 4, 'the page barely calls the library');
  for (const name of used) {
    assert.equal(typeof P[name], 'function', `the page calls P.${name} and the library has no such function`);
  }
  for (const id of ['malusout', 'stackout', 'breout', 'fracout']) {
    assert.match(page, new RegExp('id="' + id + '"'), `the page has no ${id} box`);
  }
  assert.match(page, /runMalus\(\);\s*\n\s*runStack\(\);\s*\n\s*runBrewster\(\);\s*\n\s*runFrac\(\);/);
});