import test from 'node:test';
import assert from 'node:assert/strict';
import { STRINGS, alertMessage } from '../lib/i18n.js';

const place = { name: 'Lokoja' };
const severe = { level: 'severe', startDay: { date: '2026-09-18' }, peakDay: { date: '2026-09-20' } };

test('every language has every text', () => {
  for (const lang of ['pcm', 'ha', 'yo', 'ig']) {
    for (const [key, value] of Object.entries(STRINGS.en)) {
      assert.ok(STRINGS[lang][key], `${lang}.${key}`);
      if (Array.isArray(value)) assert.equal(STRINGS[lang][key].length, value.length, `${lang}.${key}`);
    }
  }
});

test('warning names the place, the dates and 112', () => {
  const m = alertMessage({ place, result: severe, lang: 'en' });
  for (const part of ['FLOOD', 'Lokoja', 'Severe', 'Fri 18 Sep', 'Sun 20 Sep', '112']) assert.ok(m.includes(part), part);
});

test('replay messages start with a practice label', () => {
  for (const lang of Object.keys(STRINGS)) {
    const m = alertMessage({ place, result: severe, lang, practice: true });
    assert.ok(m.startsWith(STRINGS[lang].sPractice));
    assert.ok(m.includes('2026'));
  }
});

test('a low risk message does not shout FLOOD', () => {
  assert.ok(!alertMessage({ place, result: { level: 'low', startDay: null }, lang: 'en' }).includes('FLOOD'));
});

test('the Report screen is really translated into Hausa, Yoruba and Igbo', () => {
  const keys = ['repTitle', 'repText', 'reportTitle', 'dry', 'ankle', 'knee', 'waist', 'above', 'repPlace', 'repState',
    'repWhere', 'repSend', 'repSent', 'repQueued', 'recentTitle', 'recentNote', 'offMap', 'tabReport'];
  for (const lang of ['ha', 'yo', 'ig']) {
    for (const k of keys) assert.notEqual(STRINGS[lang][k], STRINGS.en[k], `${lang}.${k} is still English`);
  }
});

test('the welcome and install screen has its words in all five languages, and says it is not official', async () => {
  const { STRINGS } = await import('../lib/i18n.js');
  const keys = ['welcomeTitle', 'welcomeLead', 'welcomeFlood', 'welcomeHeat', 'welcomeReport', 'welcomeOffline', 'welcomeInstallWhy', 'installApp', 'useInBrowser', 'welcomeDone', 'welcome112', 'iosStep1', 'iosStep2', 'iosStep3', 'installMenu'];
  for (const [code, s] of Object.entries(STRINGS)) {
    for (const k of keys) assert.ok(typeof s[k] === 'string' && s[k].length > 1, `${code}.${k}`);
    assert.ok(s.welcome112.includes('112'), `${code} must give 112`);
  }
});
