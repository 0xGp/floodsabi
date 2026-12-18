'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LANGS, STRINGS } from '@/lib/i18n';
import { assess, distanceKm, todayInNigeria } from '@/lib/risk';
import { assessHeat } from '@/lib/heat';
import { fetchForecast } from '@/lib/data';
import { loadBaseline } from '@/lib/records';
import { currentPosition, loadPlaces, placeAt } from '@/lib/places';
import { store } from '@/lib/store';
import { AppContext, Busy } from './ui';
import useReports from './useReports';
import Picker from './Picker';
import RiskScreen from './RiskScreen';
import MapScreen from './MapScreen';
import ReportScreen from './ReportScreen';
import SafetyScreen from './SafetyScreen';
import Welcome, { shouldWelcome } from './Welcome';

const TABS = [
  ['now', 'tabNow', RiskScreen, 'M3 17c3-3 6 3 9 0s6 3 9 0M3 21c3-3 6 3 9 0s6 3 9 0M12 3v9M8 6h4M8 9h4'],
  ['map', 'tabMap', MapScreen, 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'],
  ['report', 'tabReport', ReportScreen, 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM12 11v6M9 14h6'],
  ['safe', 'tabSafe', SafetyScreen, 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4'],
];

export default function App() {
  // The saved place and language live on the phone, so nothing is drawn until we can read them.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready ? <Main /> : (
    <div className="splash" role="status" aria-label="Opening FloodSabi">
      <img src="/icons/icon-192.png" alt="" width="96" height="96" />
      <strong>FloodSabi</strong>
      <span>Flood and heat risk for your community</span>
      <i className="splash-bar" aria-hidden="true" />
      <small>In an emergency, call 112.</small>
    </div>
  );
}

function Main() {
  const [lang, setLang] = useState(() => (STRINGS[store.get('lang')] ? store.get('lang') : 'en'));
  const [tab, setTab] = useState('now');
  const [place, setPlace] = useState(() => store.get('place')); // nothing is assumed: the app finds the person first
  const [locating, setLocating] = useState(false);
  const [whereError, setWhereError] = useState(null);
  const [data, setData] = useState({ base: null, forecast: null, error: null, loading: false });
  const [replay, setReplay] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [picking, setPicking] = useState(false);
  const [mapFocus, setMapFocus] = useState(null);
  const [toast, setToast] = useState('');
  const [install, setInstall] = useState(null);
  const [climate, setClimate] = useState(() => store.get('climate'));
  const [welcome, setWelcome] = useState(shouldWelcome);
  const view = useRef(null);
  const job = useRef(0);
  const placeRef = useRef(place);

  const t = useCallback((key) => STRINGS[lang][key], [lang]);
  const reports = useReports();

  const load = useCallback(async (target) => {
    if (!target) return;
    job.current += 1;
    const mine = job.current;
    setReplay(null);
    setPlaying(false);
    const saved = { base: store.get(`base:${target.id}`), forecast: store.get(`fc:${target.id}`) };
    setData({ ...saved, error: null, loading: true });
    let base = null;
    let baseError = null;
    let forecast = null;
    let error = null;
    try { base = await loadBaseline(target); } catch (e) { baseError = e.kind ?? 'server'; }
    if (mine !== job.current) return;
    try {
      forecast = { ...await fetchForecast(target, base?.point), baseError };
      store.set(`fc:${target.id}`, forecast);
    } catch (e) { error = e.kind ?? 'server'; }
    if (mine !== job.current) return; // the person picked another place meanwhile
    setData({ base: base ?? saved.base, forecast: forecast ?? saved.forecast, error, loading: false });
  }, []);

  const choose = useCallback((next) => {
    placeRef.current = next;
    setPlace(next);
    store.set('place', next);
    setPicking(false);
    setTab('now');
    scrollTo({ top: 0 });
    load(next);
  }, [load]);

  const locate = useCallback(async () => {
    setLocating(true);
    setWhereError(null);
    try {
      const [at] = await Promise.all([currentPosition(), loadPlaces()]);
      const found = placeAt(at.lat, at.lon, t, { gps: true });
      if (!found) setWhereError('outside');
      // Small moves keep the saved place, so river records are not downloaded again.
      else if (!placeRef.current?.gps || distanceKm(placeRef.current, found) >= 3) choose(found);
    } catch { setWhereError('gpsFail'); }
    setLocating(false);
  }, [choose, t]);

  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    load(placeRef.current);
    // First visit, or the last place came from location: check where the person is now.
    if (!placeRef.current || placeRef.current.gps) locate();
    // El Niño status changes once a month. The last copy is kept for offline use.
    fetch('/api/climate').then((r) => (r.ok ? r.json() : null)).then((c) => {
      if (c?.phase) { setClimate(c); store.set('climate', c); }
    }).catch(() => {});
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') navigator.serviceWorker.register('/sw.js').catch(() => {});
  }, [load, locate]);

  useEffect(() => {
    const onInstall = (e) => { e.preventDefault(); setInstall(e); };
    const onOnline = () => { if (data.error) load(placeRef.current); };
    // Phones keep apps open for days, so refresh when the person comes back.
    const onShow = () => {
      if (!document.hidden && replay === null && !data.loading && Date.now() - (data.forecast?.fetchedAt ?? 0) > 3 * 36e5) load(placeRef.current);
    };
    addEventListener('beforeinstallprompt', onInstall);
    addEventListener('online', onOnline);
    document.addEventListener('visibilitychange', onShow);
    return () => {
      removeEventListener('beforeinstallprompt', onInstall);
      removeEventListener('online', onOnline);
      document.removeEventListener('visibilitychange', onShow);
    };
  }, [data, load, replay]);

  useEffect(() => { document.documentElement.lang = lang === 'pcm' ? 'pcm' : lang; }, [lang]);
  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(id);
  }, [toast]);

  // Replay of the record flood
  const lastReplay = data.base?.replay ? data.base.replay.dates.length - 7 : 0;
  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(() => setReplay((n) => Math.min(n + 1, lastReplay)), 650);
    return () => clearInterval(id);
  }, [playing, lastReplay]);
  useEffect(() => { if (playing && replay >= lastReplay) setPlaying(false); }, [playing, replay, lastReplay]);

  const result = useMemo(() => {
    const { base, forecast } = data;
    if (replay !== null) {
      const { dates, flows } = base.replay;
      const days = dates.slice(replay, replay + 7).map((date, i) => ({ date, flow: flows[replay + i], rain: null }));
      return assess(days, base, { riverOnly: true });
    }
    return forecast ? assess(forecast.days, base, { today: todayInNigeria() }) : null;
  }, [data, replay]);

  // Heat comes from the live forecast only, never from the flood replay.
  const heat = useMemo(() => (data.forecast ? assessHeat(data.forecast.days, { today: todayInNigeria() }) : null), [data.forecast]);

  const openTab = (id) => {
    setTab(id);
    setPlaying(false);
    scrollTo({ top: 0 });
    view.current?.focus({ preventScroll: true });
  };

  const chooseLang = (next) => { setLang(next); store.set('lang', next); };
  const app = {
    setLang: chooseLang,
    t, lang, place, choose, locate, locating, whereError, ...data, result, heat, climate, openTab, reports, setToast,
    reload: () => load(placeRef.current),
    openPicker: () => setPicking(true),
    showOnMap: (report) => { setMapFocus({ report, n: Date.now() }); openTab('map'); },
    mapFocus,
    replay, setReplay, playing, setPlaying, lastReplay,
    stopReplay: () => { setPlaying(false); setReplay(null); },
    install, doInstall: async () => { const p = install; setInstall(null); await p.prompt(); },
  };
  const Screen = TABS.find(([id]) => id === tab)[2];

  return (
    <AppContext.Provider value={app}>
      <header className="top">
        <span className="brand">FloodSabi</span>
        <select aria-label="Language" value={lang} onChange={(e) => chooseLang(e.target.value)}>
          {Object.entries(LANGS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </header>
      <main ref={view} tabIndex={-1}><Screen /></main>
      <nav className="tabs" aria-label="Main">
        {TABS.map(([id, key, , icon]) => (
          <button key={id} aria-current={tab === id ? 'page' : undefined} onClick={() => openTab(id)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg>
            {t(key)}
          </button>
        ))}
      </nav>
      {picking && <Picker onClose={() => setPicking(false)} />}
      {welcome && <Welcome onDone={() => setWelcome(false)} />}
      <div className={`toast ${toast ? 'on' : ''}`} role="status" aria-live="polite">{toast}</div>
    </AppContext.Provider>
  );
}
