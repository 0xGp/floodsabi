// Runs once a day (see .github/workflows/daily-alert.yml). Checks every community
// and posts to a Telegram channel when the level is Watch or higher.
// Without TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID it only prints.
import { readFile } from 'node:fs/promises';
import { COMMUNITIES } from '../lib/communities.js';
import { fetchForecast } from '../lib/data.js';
import { assess, todayInNigeria } from '../lib/risk.js';
import { alertMessage } from '../lib/i18n.js';

const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat } = process.env;
const baselines = JSON.parse(await readFile(new URL('../public/data/baselines.json', import.meta.url), 'utf8'));

async function send(text) {
  if (!token || !chat) { console.log(`[not sent, no Telegram settings]\n${text}\n`); return; }
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: chat, text }),
  });
  if (!res.ok) throw new Error(`Telegram answered ${res.status}`);
}

for (const place of COMMUNITIES) {
  const base = baselines[place.id];
  if (!base) { console.error(`${place.name}: no river record. Run "npm run baselines" first.`); process.exitCode = 1; continue; }
  try {
    const { days } = await fetchForecast(place, base.point);
    const result = assess(days, base, { today: todayInNigeria() });
    console.log(`${place.name}: ${result.level}`);
    if (result.level === 'unknown') process.exitCode = 1; // a failed run emails the owner
    else if (result.level !== 'low') await send(['en', 'pcm', 'ha', 'yo', 'ig'].map((lang) => alertMessage({ place, result, lang })).join('\n\n'));
  } catch (e) { console.error(`${place.name}: ${e.message}`); process.exitCode = 1; }
}
