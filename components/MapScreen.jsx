'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { COMMUNITIES } from '@/lib/communities';
import { fetchForecasts } from '@/lib/data';
import { createMap } from '@/lib/map';
import { loadPlaces, placeAt, places, townPlace } from '@/lib/places';
import { readyBaseline } from '@/lib/records';
import { LEVELS, assess, distanceKm, todayInNigeria } from '@/lib/risk';
import { store } from '@/lib/store';
import { Busy, Foot, LevelTag, ago, errorKey, useApp } from './ui';

const SOURCES = [
  ['srcRiver', 'Open-Meteo Flood API (GloFAS)', 'https://open-meteo.com/en/docs/flood-api'],
  ['srcRain', 'Open-Meteo Forecast API', 'https://open-meteo.com/en/docs'],
  ['srcPlace', 'Open-Meteo Geocoding API', 'https://open-meteo.com/en/docs/geocoding-api'],
  ['srcMap', 'Natural Earth', 'https://www.naturalearthdata.com'],
  ['srcTowns', 'GeoNames', 'https://www.geonames.org'],
];
const recordYear = (base) => base.replay.dates[base.replay.peak].slice(0, 4);

export default function MapScreen() {
  const { t, place, openPicker, reports, mapFocus } = useApp();
  const [loaded, setLoaded] = useState(Boolean(places.geo));
  const [error, setError] = useState(null);
  const [checking, setChecking] = useState(true);
  const [levels, setLevels] = useState({}); // place id -> { base, result }
  const [mode, setMode] = useState('today');
  const [state, setState] = useState('');
  const [chosen, setChosen] = useState(mapFocus ? { report: mapFocus.report.id } : { place: place?.id });
  const canvas = useRef(null);
  const map = useRef(null);

  const list = useMemo(() => (!place || COMMUNITIES.some((c) => c.id === place.id) ? COMMUNITIES : [...COMMUNITIES, place]), [place]);

  const load = useCallback(async () => {
    setError(null);
    setChecking(true);
    try { await loadPlaces(); } catch { setError('mapFail'); setChecking(false); return; }
    setLoaded(true);
    const ready = (await Promise.all(list.map(async (p) => ({ place: p, base: await readyBaseline(p) })))).filter((x) => x.base);
    const old = ready.filter((x) => Date.now() - (store.get(`fc:${x.place.id}`)?.fetchedAt ?? 0) > 3 * 36e5);
    try {
      const fresh = await fetchForecasts(old.map((x) => ({ place: x.place, point: x.base.point })));
      old.forEach((x, i) => store.set(`fc:${x.place.id}`, fresh[i]));
    } catch (e) { setError(errorKey(e.kind)); }
    setLevels(Object.fromEntries(ready.map(({ place: p, base }) => {
      const fc = store.get(`fc:${p.id}`);
      return [p.id, { base, result: fc ? assess(fc.days, base, { today: todayInNigeria() }) : null }];
    })));
    setChecking(false);
  }, [list]);
  useEffect(() => { load(); }, [load]);

  // The canvas is drawn by lib/map.js. React only hands it new data.
  useEffect(() => {
    if (!loaded || !canvas.current) return undefined;
    const m = createMap(canvas.current, places.geo, {
      onMarker: (id) => setChosen(id.startsWith('report:') ? { report: id.slice(7) } : { place: id }),
      onSpot: (spot) => setChosen({ spot }),
    });
    map.current = m;
    // Show the globe first, then fly in.
    const fly = setTimeout(() => (mapFocus ? m.toPoint(mapFocus.report) : m.nigeria()), 900);
    return () => { clearTimeout(fly); m.destroy(); };
  }, [loaded, mapFocus]);

  const markers = useMemo(() => {
    const towns = list.flatMap((p) => {
      const d = levels[p.id];
      if (mode === 'past') return d?.base.reliable ? [{ ...p, level: 'past', label: `${p.name} ${recordYear(d.base)}` }] : [];
      const level = d?.result?.level ?? 'unknown';
      return [{ ...p, level, rank: LEVELS.indexOf(level), label: p.name }];
    });
    const wet = mode === 'past' ? [] : reports.list.filter((r) => r.lat !== null && r.level !== 'dry')
      .map((r) => ({ id: `report:${r.id}`, lat: r.lat, lon: r.lon, level: 'report', rank: 9, label: '' }));
    return [...towns, ...wet];
  }, [levels, list, mode, reports.list]);

  useEffect(() => {
    map.current?.update({ markers, state, spot: chosen.spot ?? null, selected: chosen.report ? `report:${chosen.report}` : chosen.place });
  }, [markers, state, chosen, loaded, mapFocus]);

  if (!loaded) {
    return error ? (
      <div className="loading"><h2>{t(error)}</h2><button className="btn main" onClick={load}>{t('tryAgain')}</button></div>
    ) : <Busy title={t('mapLoading')} />;
  }

  const known = list.filter((p) => !state || p.state === state);
  // With a state chosen, add its biggest towns so every state has places to check.
  const extra = state ? places.towns.filter((x) => x[1] === state).map(townPlace).filter((p) => !known.some((k) => distanceKm(k, p) < 4)).slice(0, 12) : [];
  const tag = (id) => {
    const d = levels[id];
    if (mode === 'past') return <span className="tag">{d?.base.reliable ? recordYear(d.base) : t('notChecked')}</span>;
    const level = d ? d.result?.level ?? 'unknown' : null;
    return <LevelTag level={level} text={t(level ?? 'notChecked')} />;
  };
  const show = (p, isExtra) => {
    setChosen(isExtra ? { spot: { lat: p.lat, lon: p.lon } } : { place: p.id });
    map.current?.toPoint(p);
    scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <div className="seg">
        {[['today', 'mapToday'], ['past', 'mapPast']].map(([id, key]) => <button key={id} aria-pressed={mode === id} onClick={() => setMode(id)}>{t(key)}</button>)}
      </div>
      <div className="mapbox">
        <canvas ref={canvas} className="globe" role="img" aria-label={t('mapTitle')} />
        <div className="mapctl">
          <button className="mapbtn" aria-label={t('zoomIn')} onClick={() => map.current?.zoomIn()}>+</button>
          <button className="mapbtn" aria-label={t('zoomOut')} onClick={() => map.current?.zoomOut()}>−</button>
        </div>
        <div className="mapgo">
          <button className="mapbtn" onClick={() => { setState(''); map.current?.nigeria(); }}>{t('allNigeria')}</button>
          <button className="mapbtn" onClick={() => map.current?.world()}>{t('world')}</button>
        </div>
      </div>
      <section className="tight" aria-live="polite">
        <Card chosen={chosen} list={list} tag={tag} past={mode === 'past'} />
        {mode === 'today' && <p className="key"><svg viewBox="0 0 20 26" aria-hidden="true"><path d="M10 1c5 7 8 10 8 15a8 8 0 0 1-16 0c0-5 3-8 8-15z" /></svg>{t('resident')}</p>}
        {checking && <p className="muted" role="status">{t('mapLoading')}</p>}
        {error && <p className="notice flat">{t(error)}</p>}
      </section>
      <section>
        <label>{t('goState')}
          <select id="state" value={state} onChange={(e) => {
            setState(e.target.value);
            setChosen({});
            if (e.target.value) map.current?.toState(e.target.value); else map.current?.nigeria();
          }}>
            <option value="">{t('allNigeria')}</option>
            {places.geo.states.map((f) => <option key={f.properties.name}>{f.properties.name}</option>)}
          </select>
        </label>
        <button className="btn" onClick={openPicker}>{t('search')}</button>
      </section>
      <section>
        <h2>{state || t('allPlaces')}</h2>
        <ul className="week places">
          {[...known, ...extra].map((p) => (
            <li key={p.id}><button onClick={() => show(p, extra.includes(p))}><span>{p.name}<small>{p.state}</small></span>{tag(p.id)}</button></li>
          ))}
        </ul>
      </section>
      <section>
        <h2>{t('sources')}</h2>
        <dl className="facts">
          {SOURCES.map(([k, name, url]) => <div key={k}><dt>{t(k)}</dt><dd><a href={url} target="_blank" rel="noopener">{name}</a></dd></div>)}
        </dl>
      </section>
      <Foot />
    </>
  );
}

function Card({ chosen: c, list: all, tag: tagFor, past }) {
  const { t, choose, reports } = useApp();
  const report = c.report && reports.list.find((r) => r.id === c.report);
  const town = c.place && all.find((p) => p.id === c.place);
  const spot = c.spot && placeAt(c.spot.lat, c.spot.lon, t);
  if (report) {
    return (
      <div className="card"><div>
        <div className="muted">{t('resident')} · {ago(report.at, t)}</div>
        <strong>{t(report.level)} · {report.place}, {report.state}</strong>
        {report.note && <div>{report.note}</div>}
      </div></div>
    );
  }
  if (town) {
    return (
      <div className="card">
        <div><strong>{town.name}</strong><div className="muted">{town.state}</div>{past && <div className="muted">{t('worstYear')}</div>}{tagFor(town.id)}</div>
        <button className="btn main small" onClick={() => choose(town)}>{t('open')}</button>
      </div>
    );
  }
  if (spot) {
    return (
      <div className="card">
        <div><strong>{spot.name}</strong><div className="muted">{spot.state}</div></div>
        <button className="btn main small" onClick={() => choose(spot)}>{t('checkSpot')}</button>
      </div>
    );
  }
  return <p className="muted">{t('mapHint')}</p>;
}
