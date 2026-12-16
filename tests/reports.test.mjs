import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { STATES, addReport, checkReport, publicReports } from '../lib/reports.js';

const now = Date.UTC(2026, 8, 20, 12);
const good = { id: 'abcdefgh-1', level: 'knee', place: 'Umu Oji village', state: 'Anambra', note: 'by the market', lat: 6.1234, lon: 6.789 };

test('a village that is not on the map is accepted', () => {
  const { report } = checkReport({ ...good, lat: undefined, lon: undefined }, now);
  assert.equal(report.place, 'Umu Oji village');
  assert.equal(report.lat, null);
});
test('positions are rounded to about 1 km, and dropped outside Nigeria', () => {
  assert.equal(checkReport(good, now).report.lat, 6.12);
  assert.equal(checkReport({ ...good, lat: 51, lon: 0 }, now).report.lat, null);
});
test('bad reports are refused with a reason', () => {
  for (const [change, error] of [[{ level: 'deep' }, 'level'], [{ place: ' ' }, 'place'], [{ state: 'Texas' }, 'state'], [{ note: 'call 0803 123 4567' }, 'text'], [{ place: 'www.spam.com' }, 'text'], [{ id: '<x>' }, 'id']]) {
    assert.equal(checkReport({ ...good, ...change }, now).error, error);
  }
  assert.equal(checkReport(null, now).error, 'level');
});
test('late reports keep their time, but not a false one', () => {
  assert.equal(checkReport({ ...good, at: now - 36e5 }, now).report.at, now - 36e5);
  assert.equal(checkReport({ ...good, at: now + 36e5 }, now).report.at, now);
  assert.equal(checkReport({ ...good, at: now - 9e8 }, now).report.at, now);
});
test('sending twice counts once, and one sender is limited', () => {
  let list = [];
  for (let i = 0; i < 5; i += 1) list = addReport(list, { ...good, id: `report-${i}`, at: now }, 'a', now).list;
  assert.equal(addReport(list, { ...good, id: 'report-0', at: now }, 'a', now).same, true);
  assert.equal(addReport(list, { ...good, id: 'report-9', at: now }, 'a', now).error, 'many');
  assert.equal(addReport(list, { ...good, id: 'report-9', at: now }, 'b', now).list.length, 6);
  assert.ok(addReport(list, { ...good, id: 'report-9', at: now }, 'a', now + 37e5).list);
});
test('old reports go and sender codes are never public', () => {
  const list = addReport([{ ...good, id: 'old-report', at: now - 49 * 36e5 }], { ...good, at: now }, 'a', now).list;
  assert.equal(list.length, 1);
  assert.ok(!JSON.stringify(publicReports(list, now)).includes('sender'));
});
test('state names match the map', async () => {
  const geo = JSON.parse(await readFile(new URL('../public/data/map.json', import.meta.url), 'utf8'));
  assert.deepEqual([...STATES].sort(), geo.states.map((s) => s.properties.name).sort());
});
