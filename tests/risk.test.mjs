import test from 'node:test';
import assert from 'node:assert/strict';
import { quantile, buildBaseline, assess, gaugeHeight, rainLevel, todayInNigeria } from '../lib/risk.js';

const base = { watch: 1000, warning: 1500, severe: 2000, reliable: true };
const days = (flows, rain = 0) => flows.map((flow, i) => ({ date: `2026-09-${String(i + 1).padStart(2, '0')}`, flow, rain }));

test('quantile interpolates and ignores gaps', () => {
  assert.equal(quantile([1, null, 3, 2], 0.5), 2);
  assert.equal(quantile([], 0.5), null);
});

test('levels follow the river thresholds, including exact values', () => {
  assert.equal(assess(days(Array(7).fill(999)), base).level, 'low');
  assert.equal(assess(days([900, 1000, 900, 900, 900, 900, 900]), base).level, 'watch');
  assert.equal(assess(days([900, 1500, 900, 900, 900, 900, 900]), base).level, 'warning');
  assert.equal(assess(days([900, 2000, 900, 900, 900, 900, 900]), base).level, 'severe');
});

test('very heavy rain raises the level when the river is calm', () => {
  const d = days(Array(7).fill(100));
  d[2].rain = 60;
  const r = assess(d, base);
  assert.equal(r.level, 'watch');
  assert.equal(r.cause, 'rain');
  assert.equal(r.startDay.date, '2026-09-03');
  assert.equal(rainLevel(100), 2);
});

test('missing data is never reported as low risk', () => {
  assert.equal(assess([], base).level, 'unknown');
  assert.equal(assess(days(Array(7).fill(null)), base).level, 'unknown');
  assert.equal(assess(days(Array(7).fill(100), null), base).level, 'unknown');
  assert.equal(assess(days(Array(7).fill(100)), null).level, 'unknown');
});

test('away from big rivers, rain alone decides', () => {
  const dry = { reliable: false };
  const r = assess(days(Array(7).fill(null), 5), dry);
  assert.equal(r.level, 'low');
  assert.equal(r.rainOnly, true);
  assert.equal(assess(days(Array(7).fill(null), 120), dry).level, 'warning');
  assert.equal(assess(days(Array(7).fill(null), null), dry).level, 'unknown');
});

test('a danger sign still shows when other data is missing', () => {
  assert.equal(assess(days(Array(7).fill(2500), null), base).level, 'severe');
});

test('old saved forecasts run out instead of staying low', () => {
  const d = days(Array(14).fill(100));
  assert.equal(assess(d, base, { today: '2026-09-05' }).level, 'low');
  assert.equal(assess(d, base, { today: '2026-09-13' }).level, 'unknown');
});

test('only the next 7 days count', () => {
  assert.equal(assess(days([...Array(7).fill(100), 5000]), base).level, 'low');
});

test('start day and peak day are reported', () => {
  const r = assess(days([900, 2100, 2600, 2300, 900, 900, 900]), base);
  assert.equal(r.startDay.date, '2026-09-02');
  assert.equal(r.peakDay.date, '2026-09-03');
});

test('baseline finds yearly peaks and the record flood', () => {
  const dates = [];
  const flows = [];
  for (let t = Date.UTC(2002, 0, 1); t <= Date.UTC(2021, 11, 31); t += 864e5) {
    const iso = new Date(t).toISOString().slice(0, 10);
    const y = Number(iso.slice(0, 4));
    dates.push(iso);
    flows.push(iso.slice(5) === '09-29' ? (y === 2012 ? 30000 : 10000 + (y - 2002) * 100) : 500);
  }
  const b = buildBaseline(dates, flows);
  assert.equal(b.years, 20);
  assert.ok(b.watch < b.warning && b.warning <= b.severe);
  assert.equal(b.replay.dates[b.replay.peak], '2012-09-29');
  assert.equal(b.monthly[0], 500);
  assert.throws(() => buildBaseline(dates.slice(0, 700), flows.slice(0, 700)));
});

test('gauge rises with flow and stays on the board', () => {
  const h = [0, 500, 1000, 1500, 2000, 9999].map((f) => gaugeHeight(f, base));
  assert.deepEqual([...h].sort((a, b) => a - b), h);
  assert.ok(h.at(-1) <= 0.97);
  assert.equal(h[2], 0.5);
});

test('today uses Nigerian time', () => {
  assert.equal(todayInNigeria(new Date('2026-12-16T23:30:00Z')), '2026-12-17');
});
