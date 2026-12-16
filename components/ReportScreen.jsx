'use client';

import { useEffect, useState } from 'react';
import { searchPlaces } from '@/lib/data';
import { currentPosition, loadPlaces, placeAt, plain, searchTowns } from '@/lib/places';
import { REPORT_LEVELS, STATES, checkReport } from '@/lib/reports';
import ReportList from './ReportList';
import { Foot, smsLink, useApp } from './ui';

const HEIGHT = { dry: 0, ankle: 12, knee: 35, waist: 65, above: 100 };
const PROBLEM = { level: 'chooseLevel', place: 'repNeedPlace', state: 'repNeedState', text: 'repBadText', many: 'repTooMany', nostore: 'repNoStore' };
const newId = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;

export default function ReportScreen() {
  const { t, place, reports } = useApp();
  const [level, setLevel] = useState(null);
  const [name, setName] = useState(place?.name ?? '');
  const [state, setState] = useState(place?.state ?? '');
  // The position is only kept while the name still matches it.
  const [at, setAt] = useState(place ? { lat: place.lat, lon: place.lon } : null);
  const [note, setNote] = useState('');
  const [options, setOptions] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [only, setOnly] = useState('');

  useEffect(() => { loadPlaces().catch(() => {}); }, []);

  const pick = (p) => { setName(p.name); setState(p.state); setAt({ lat: p.lat, lon: p.lon }); setOptions([]); };

  async function here() {
    setBusy(true);
    try {
      const [pos] = await Promise.all([currentPosition(), loadPlaces()]);
      const found = placeAt(pos.lat, pos.lon, t);
      if (found) pick(found); else setMessage({ kind: 'bad', text: t('outside') });
    } catch { setMessage({ kind: 'bad', text: t('gpsFail') }); }
    setBusy(false);
  }

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const draft = { id: newId(), level, place: name, state, note, at: Date.now(), lat: at?.lat, lon: at?.lon };
    const { report, error } = checkReport(draft);
    if (error) { setMessage({ kind: 'bad', text: t(PROBLEM[error] ?? 'repFailed') }); return; }
    setBusy(true);
    setMessage(null);
    // A typed village may still be known online. If not, the report goes anyway.
    if (report.lat === null) {
      const hit = (await searchPlaces(report.place).catch(() => [])).find((p) => plain(p.name) === plain(report.place) && p.state.includes(report.state.replace('FCT ', '')));
      if (hit) Object.assign(report, { lat: +hit.lat.toFixed(2), lon: +hit.lon.toFixed(2) });
    }
    const outcome = await reports.send(report);
    const sms = smsLink(`${t('sReport')} - ${[report.note, report.place, report.state].filter(Boolean).join(', ')}. ${t('sLevel')}: ${t(report.level)}.`);
    if (outcome === 'sent' || outcome === 'network') {
      setMessage({ kind: outcome === 'sent' ? 'good' : 'wait', text: t(outcome === 'sent' ? 'repSent' : 'repQueued'), sms });
      setLevel(null);
      setNote('');
    } else setMessage({ kind: 'bad', text: t(PROBLEM[outcome] ?? 'repFailed'), sms });
    setBusy(false);
  }

  const shown = reports.list.filter((r) => !only || r.state === only);
  return (
    <>
      <form className="sectionform" onSubmit={submit} noValidate>
        <h2>{t('repTitle')}</h2>
        <p className="muted">{t('repText')}</p>
        <fieldset className="levels">
          <legend>{t('reportTitle')}</legend>
          {REPORT_LEVELS.map((k) => (
            <label key={k}>
              <input type="radio" name="level" value={k} checked={level === k} onChange={() => setLevel(k)} />
              {t(k)}
              <span className="bar" aria-hidden="true"><i style={{ width: `${HEIGHT[k]}%` }} /></span>
            </label>
          ))}
        </fieldset>
        <div className="stack">
          <label>{t('repPlace')}
            <input type="text" name="place" maxLength={60} autoComplete="off" value={name} aria-describedby="place-hint"
              onChange={(e) => { setName(e.target.value); setAt(null); setOptions(searchTowns(e.target.value, 4)); }} />
          </label>
          {options.length > 0 && (
            <div className="picks">{options.map((p) => <button key={p.id} type="button" onClick={() => pick(p)}>{p.name}<small>{p.state}</small></button>)}</div>
          )}
          <p className="muted" id="place-hint">{t('repPlaceHint')}</p>
          <button type="button" className="btn small" onClick={here} disabled={busy}>{t('useGps')}</button>
        </div>
        <label>{t('repState')}
          <select name="state" value={state} onChange={(e) => { setState(e.target.value); setAt(null); }}>
            <option value="">{t('repChoose')}</option>
            {STATES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>{t('repWhere')}
          <input type="text" name="note" maxLength={80} autoComplete="off" value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        <button className="btn main" disabled={busy}>{t(busy ? 'repSending' : 'repSend')}</button>
        <div role="status">
          {message && (
            <div className={`answer ${message.kind}`}>
              <p>{message.text}</p>
              {message.sms && <a className="btn small" href={message.sms}>{t('repAlsoSms')}</a>}
            </div>
          )}
        </div>
      </form>

      {reports.waiting.length > 0 && (
        <section>
          <h2>{t('repWaiting')}</h2>
          <ul className="reports">{reports.waiting.map((r) => <li key={r.id}><div><strong>{t(r.level)}</strong> · {r.place}, {r.state}</div></li>)}</ul>
        </section>
      )}

      <section>
        <h2>{t('recentTitle')}</h2>
        <p className="muted">{t('recentNote')}</p>
        <label>{t('repState')}
          <select value={only} onChange={(e) => setOnly(e.target.value)}>
            <option value="">{t('allStates')}</option>
            {STATES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        {reports.error && <p className="notice flat">{t('recentFail')}</p>}
        {shown.length > 0 ? <ReportList reports={shown} /> : !reports.error && <p>{t('recentNone')}</p>}
      </section>
      <Foot />
    </>
  );
}
