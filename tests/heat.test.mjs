import test from 'node:test';
import assert from 'node:assert/strict';
import { assessHeat, heatLevel } from '../lib/heat.js';
import { ensoPhase, parseOni, seasonMonths } from '../lib/climate.js';
import { STRINGS } from '../lib/i18n.js';

const days = (feels) => feels.map((f, i) => ({ date: `2026-03-${String(i + 1).padStart(2, '0')}`, feels: f, tmax: f === null ? null : f - 3 }));

test('heat levels follow the feels-like limits, including exact values', () => {
  assert.equal(heatLevel(31.9), 0);
  assert.equal(heatLevel(32), 1);
  assert.equal(heatLevel(41), 2);
  assert.equal(heatLevel(54), 3);
  assert.equal(heatLevel(null), null);
});

test('the hottest day decides the heat level', () => {
  const r = assessHeat(days([30, 31, 42, 35, 30, 30, 30]));
  assert.equal(r.level, 'heatDanger');
  assert.equal(r.peakDay.date, '2026-03-03');
});

test('missing heat data is never shown as normal', () => {
  assert.equal(assessHeat(days([25, null, null, null, null, null, null])).level, 'heatUnknown');
  assert.equal(assessHeat([]).level, 'heatUnknown');
  assert.equal(assessHeat(days([25, 25, 25, null, null, null, null])).level, 'heatOk');
});

test('only the next 7 days from today count', () => {
  const r = assessHeat(days([60, 30, 30, 30, 30, 30, 30, 30, 60]), { today: '2026-03-02' });
  assert.equal(r.days.length, 7);
  assert.equal(r.level, 'heatOk');
});

test('NOAA index file is read and the newest row is used', () => {
  const text = ' SEAS  YR   TOTAL   ANOM\n  JAS 2026  29.12   2.16\n  ASO 2026  29.28   2.51\n  SON 2026  29.44   2.73\n';
  assert.deepEqual(parseOni(text), { season: 'SON', year: 2026, anomaly: 2.73 });
  assert.throws(() => parseOni('<html>error</html>'));
});

test('El Niño and La Niña follow NOAA limits', () => {
  assert.equal(ensoPhase(0.49), 'neutral');
  assert.equal(ensoPhase(0.5), 'elnino');
  assert.equal(ensoPhase(1.5), 'elninoStrong');
  assert.equal(ensoPhase(-0.5), 'lanina');
  assert.equal(ensoPhase(-2), 'laninaStrong');
  assert.equal(ensoPhase(undefined), null);
  assert.deepEqual(seasonMonths('SON'), [8, 10]);
  assert.deepEqual(seasonMonths('DJF'), [11, 1]);
});

test('every heat and El Niño word exists in all five languages', () => {
  const keys = ['heatTitle', 'heatOk', 'heatCaution', 'heatDanger', 'heatExtreme', 'heatUnknown',
    'heatOkText', 'heatCautionText', 'heatDangerText', 'heatExtremeText', 'heatUnknownText',
    'heatList', 'heatNote', 'heatSafe', 'elnino', 'elninoStrong', 'lanina', 'laninaStrong', 'neutral',
    'elninoText', 'laninaText', 'neutralText', 'ensoNote'];
  for (const lang of ['en', 'pcm', 'ha', 'yo', 'ig']) {
    for (const k of keys) assert.ok(STRINGS[lang][k], `${lang} is missing ${k}`);
  }
  assert.notEqual(STRINGS.ha.heatTitle, STRINGS.en.heatTitle);
});

test('heat map colours get redder as heat rises, and missing data has no colour', async () => {
  const { heatColor } = await import('../lib/heat.js');
  const red = (c) => Number(c.match(/\d+/g)[0]) - Number(c.match(/\d+/g)[1]);
  assert.ok(red(heatColor(45)) > red(heatColor(35)));
  assert.ok(red(heatColor(35)) > red(heatColor(26)));
  assert.equal(heatColor(54), 'rgb(127,0,0)');
  assert.equal(heatColor(null), null);
});

test('a place takes the heat of the nearest point, but only if it is close', async () => {
  const { heatNear } = await import('../lib/heat.js');
  const dates = ['2026-03-01', '2026-03-02', '2026-03-03'];
  const map = { dates, points: [[9.25, 7.75, [30, 42, 33], [28, 38, 31]], [12.25, 13.75, [25, 25, 25], [24, 24, 24]]] };
  const h = heatNear(map, { lat: 9.1, lon: 7.5 });
  assert.equal(h.level, 'heatDanger');
  assert.equal(h.peakDay.date, '2026-03-02');
  assert.equal(heatNear(map, { lat: 4.5, lon: 3.0 }), null);
  assert.equal(heatNear(null, { lat: 9, lon: 7 }), null);
});

test('every heat map point is inside or at the edge of Nigeria', async () => {
  const { HEAT_GRID } = await import('../lib/heat-grid.js');
  assert.ok(HEAT_GRID.length > 60);
  for (const [lat, lon] of HEAT_GRID) assert.ok(lat > 4 && lat < 14.2 && lon > 2.5 && lon < 15, `${lat},${lon}`);
});

test('every heat level has its own advice list in all five languages, stronger as heat rises', async () => {
  const { ADVICE, HEAT_LEVELS } = await import('../lib/heat.js');
  const { STRINGS } = await import('../lib/i18n.js');
  for (const [code, s] of Object.entries(STRINGS)) {
    const sizes = HEAT_LEVELS.map((l) => s[ADVICE[l]]?.length ?? 0);
    assert.ok(sizes.every((n) => n > 0), `${code} missing advice`);
    assert.deepEqual([...sizes].sort((a, b) => a - b), sizes, `${code} advice should grow with heat`);
    assert.ok(s[ADVICE.heatDanger].some((x) => x.includes('112')), `${code} danger advice must give 112`);
  }
});
