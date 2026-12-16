// Rules for resident flood reports, shared by the form, the server and the tests.
export const REPORT_LEVELS = ['dry', 'ankle', 'knee', 'waist', 'above'];
export const REPORT_HOURS = 48;
export const MAX_PER_HOUR = 5;
export const STATES = ['Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT Abuja', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara'];

const HOUR = 36e5;
const clean = (v, max) => (typeof v === 'string' ? v.replace(/[\p{C}\s]+/gu, ' ').trim().slice(0, max) : '');
// Links are spam. Long numbers are usually someone's phone number.
const unsafe = (v) => /https?:|www\.|\.(com|ng|net|org|ly|me)\b/i.test(v) || v.replace(/[\s().+-]/g, '').match(/\d{7,}/) !== null;

// Returns { report } or { error }. A place with no map position is still accepted.
export function checkReport(input, now = Date.now()) {
  const place = clean(input?.place, 60);
  const note = clean(input?.note, 80);
  if (!REPORT_LEVELS.includes(input?.level)) return { error: 'level' };
  if (place.length < 2) return { error: 'place' };
  if (!STATES.includes(input.state)) return { error: 'state' };
  if (unsafe(place) || unsafe(note)) return { error: 'text' };
  if (typeof input.id !== 'string' || !/^[\w-]{8,40}$/.test(input.id)) return { error: 'id' };
  const { lat, lon } = input;
  const inNigeria = Number.isFinite(lat) && Number.isFinite(lon) && lat > 3.8 && lat < 14.2 && lon > 2.4 && lon < 15;
  // Reports saved without network keep their real time, up to a day old.
  const at = Number.isFinite(input.at) && input.at <= now && now - input.at < 24 * HOUR ? Math.round(input.at) : now;
  return {
    report: {
      id: input.id, level: input.level, place, state: input.state, note, at,
      lat: inNigeria ? +lat.toFixed(2) : null, lon: inNigeria ? +lon.toFixed(2) : null,
    },
  };
}

export const freshReports = (list, now = Date.now()) => list.filter((r) => now - r.at < REPORT_HOURS * HOUR);

// Adds a report to the saved list. "sender" is a one-way code used only to stop
// floods of fake reports, and it is dropped after one hour.
export function addReport(list, report, sender, now = Date.now()) {
  const kept = freshReports(list, now).map((r) => {
    if (!r.sender || now - r.got < HOUR) return r;
    const { sender: _s, got: _g, ...rest } = r;
    return rest;
  });
  if (kept.some((r) => r.id === report.id)) return { list: kept, same: true };
  if (kept.filter((r) => r.sender === sender).length >= MAX_PER_HOUR) return { error: 'many' };
  return { list: [{ ...report, sender, got: now }, ...kept].slice(0, 500) };
}

export const publicReports = (list, now = Date.now()) => freshReports(list, now)
  .map(({ sender, got, ...r }) => r)
  .sort((a, b) => b.at - a.at);
