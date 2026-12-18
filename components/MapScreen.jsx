'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { COMMUNITIES } from '@/lib/communities';
import { fetchForecasts } from '@/lib/data';
import { createMap } from '@/lib/map';
import { loadPlaces, placeAt, places, townPlace } from '@/lib/places';
import { readyBaseline } from '@/lib/records';
import { LEVELS, assess, distanceKm, todayInNigeria } from '@/lib/risk';
import { formatDay } from '@/lib/i18n';
import { store } from '@/lib/store';
import { ADVICE, heatColor, heatNear } from '@/lib/heat';
import { Busy, Foot, LevelTag, ago, errorKey, useApp } from './ui';
import useHeatMap from './useHeatMap';

const SOURCES = [
  ['srcRiver', 'Open-Meteo Flood API (GloFAS)', 'https://open-meteo.com/en/docs/flood-api'],
  ['srcRain', 'Open-Meteo Forecast API', 'https://open-meteo.com/en/docs'],
  ['srcPlace', 'Open-Meteo Geocoding API', 'https://open-meteo.com/en/docs/geocoding-api'],
  ['srcMap', 'Natural Earth', 'https://www.naturalearthdata.com'],
  ['srcTowns', 'GeoNames', 'https://www.geonames.org'],
];
const HEAT_SOURCES = [
  ['srcHeat', 'Open-Meteo Forecast API', 'https://open-meteo.com/en/docs'],
  ['srcEnso', 'NOAA Oceanic Niño Index', 'https://www.cpc.ncep.noaa.gov/data/indices/oni.ascii.txt'],
  ['srcPlace', 'Open-Meteo Geocoding API', 'https://open-meteo.com/en/docs/geocoding-api'],
  ['srcMap', 'Natural Earth', 'https://www.naturalearthdata.com'],
  ['srcTowns', 'GeoNames', 'https://www.geonames.org'],
];
const recordYear = (base) => base.replay.dates[base.replay.peak].slice(0, 4);
// Heat levels borrow the flood marker shapes, so they read without colour too.
const HEAT_AS_FLOOD = { heatOk: 'low', heatCaution: 'watch', heatDanger: 'warning', heatExtreme: 'severe' };
const deg = (v) => `${Math.round(v)}°C`;

export default function MapScreen() {
  const { t, place, openPicker, reports, mapFocus, climate } = useApp();
  const [layer, setLayerState] = useState(() => (mapFocus ? 'flood' : store.get('mapLayer') ?? 'flood'));
  const setLayer = (next) => { setLayerState(next); store.set('mapLayer', next); };
  const heatMap = useHeatMap(layer === 'heat');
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

  const today = todayInNigeria();
  const heatFor = useCallback((p) => heatNear(heatMap.data, p, { today }), [heatMap.data, today]);
  // Only the chosen place gets a heat wave on the map, in its own heat colour.
  const wave = useMemo(() => {
    const where = chosen.place ? list.find((p) => p.id === chosen.place) : chosen.spot;
    const h = layer === 'heat' && where ? heatFor(where) : null;
    return h?.peakDay ? { lat: where.lat, lon: where.lon, color: heatColor(h.peakDay.feels) } : null;
  }, [chosen, list, layer, heatFor]);

  const markers = useMemo(() => {
    if (layer === 'heat') {
      return list.map((p) => {
        const h = heatFor(p);
        const level = HEAT_AS_FLOOD[h?.level] ?? 'unknown';
        return { ...p, level, rank: LEVELS.indexOf(level), label: h?.peakDay ? `${p.name} ${Math.round(h.peakDay.feels)}°` : p.name };
      });
    }
    const towns = list.flatMap((p) => {
      const d = levels[p.id];
      if (mode === 'past') return d?.base.reliable ? [{ ...p, level: 'past', label: `${p.name} ${recordYear(d.base)}` }] : [];
      const level = d?.result?.level ?? 'unknown';
      return [{ ...p, level, rank: LEVELS.indexOf(level), label: p.name }];
    });
    const wet = mode === 'past' ? [] : reports.list.filter((r) => r.lat !== null && r.level !== 'dry')
      .map((r) => ({ id: `report:${r.id}`, lat: r.lat, lon: r.lon, level: 'report', rank: 9, label: '' }));
    return [...towns, ...wet];
  }, [levels, list, mode, reports.list, layer, heatFor]);

  useEffect(() => {
    map.current?.update({ markers, heat: wave, state, spot: chosen.spot ?? null, selected: chosen.report ? `report:${chosen.report}` : chosen.place });
  }, [markers, wave, state, chosen, loaded, mapFocus]);

  if (!loaded) {
    return error ? (
      <div className="loading"><h2>{t(error)}</h2><button className="btn main" onClick={load}>{t('tryAgain')}</button></div>
    ) : <Busy title={t('mapLoading')} />;
  }

  const known = list.filter((p) => !state || p.state === state);
  // With a state chosen, add its biggest towns so every state has places to check.
  const extra = state ? places.towns.filter((x) => x[1] === state).map(townPlace).filter((p) => !known.some((k) => distanceKm(k, p) < 4)).slice(0, 12) : [];
  const tag = (p) => {
    if (layer === 'heat') return <HeatTag heat={heatFor(p)} />;
    const d = levels[p.id];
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
      <div className="seg layer" role="group" aria-label={t('mapLayer')}>
        {[['flood', 'layerFlood'], ['heat', 'layerHeat']].map(([id, key]) => <button key={id} aria-pressed={layer === id} onClick={() => setLayer(id)}>{t(key)}</button>)}
      </div>
      {layer === 'flood' && (
        <div className="seg">
          {[['today', 'mapToday'], ['past', 'mapPast']].map(([id, key]) => <button key={id} aria-pressed={mode === id} onClick={() => setMode(id)}>{t(key)}</button>)}
        </div>
      )}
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
        <Card chosen={chosen} list={list} tag={tag} past={mode === 'past'} heatFor={layer === 'heat' ? heatFor : null} />
        {layer === 'heat' && <HeatKey heatMap={heatMap} climate={climate} />}
        {layer === 'flood' && mode === 'today' && <p className="key"><svg viewBox="0 0 20 26" aria-hidden="true"><path d="M10 1c5 7 8 10 8 15a8 8 0 0 1-16 0c0-5 3-8 8-15z" /></svg>{t('resident')}</p>}
        {layer === 'flood' && checking && <p className="muted" role="status">{t('mapLoading')}</p>}
        {layer === 'flood' && error && <p className="notice flat">{t(error)}</p>}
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
        <h2>{state || t(layer === 'heat' ? 'hottestPlaces' : 'allPlaces')}</h2>
        <ul className="week places">
          {(layer === 'heat' ? hottestFirst([...known, ...extra], heatFor) : [...known, ...extra]).map((p) => (
            <li key={p.id}><button onClick={() => show(p, extra.includes(p))}><span>{p.name}<small>{p.state}</small></span>{tag(p)}</button></li>
          ))}
        </ul>
      </section>
      <section>
        <h2>{t('sources')}</h2>
        <dl className="facts">
          {(layer === 'heat' ? HEAT_SOURCES : SOURCES).map(([k, name, url]) => <div key={k}><dt>{t(k)}</dt><dd><a href={url} target="_blank" rel="noopener">{name}</a></dd></div>)}
        </dl>
      </section>
      <Foot />
    </>
  );
}

function Card({ chosen: c, list: all, tag: tagFor, past, heatFor }) {
  const { t, lang, choose, reports } = useApp();
  const report = c.report && reports.list.find((r) => r.id === c.report);
  const town = c.place && all.find((p) => p.id === c.place);
  const spot = c.spot && placeAt(c.spot.lat, c.spot.lon, t);
  if (heatFor && (town || spot)) {
    const where = town ?? spot;
    const h = heatFor(where);
    return (
      <div className="heatcard">
        <div className="card">
          <div>
            <strong>{where.name}</strong><div className="muted">{where.state}</div>
            <HeatTag heat={h} />
            {h?.peakDay && <div className="muted">{t('heatPeak')} {deg(h.peakDay.feels)} {t('heatOn')} {formatDay(h.peakDay.date, lang)}</div>}
          </div>
          <button className="btn small" onClick={() => choose(where)}>{t(town ? 'open' : 'checkSpot')}</button>
        </div>
        <h3>{t('heatTips')}</h3>
        <ul className="todo">{t(ADVICE[h?.level ?? 'heatUnknown']).map((x) => <li key={x}>{x}</li>)}</ul>
      </div>
    );
  }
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
        <div><strong>{town.name}</strong><div className="muted">{town.state}</div>{past && <div className="muted">{t('worstYear')}</div>}{tagFor(town)}</div>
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

function HeatTag({ heat }) {
  const { t } = useApp();
  if (!heat) return <span className="tag"><i className="dot lx" aria-hidden="true" />{t('heatUnknown')}</span>;
  return (
    <span className="tag">
      <i className={`dot l${heat.level === 'heatUnknown' ? 'x' : heat.index}`} aria-hidden="true" />
      {t(heat.level)}{heat.peakDay && ` · ${deg(heat.peakDay.feels)}`}
    </span>
  );
}

// Colour key, El Niño and how fresh the heat map is.
function HeatKey({ heatMap, climate }) {
  const { t } = useApp();
  const { data, error, loading, reload } = heatMap;
  return (
    <div className="heatkey">
      <div className="heatbar" aria-hidden="true" />
      <div className="heatticks" aria-hidden="true"><span>24°</span><span>32°</span><span>41°</span><span>54°C</span></div>
      <p className="heatlabels"><span>{t('heatOk')}</span><span>{t('heatCaution')}</span><span>{t('heatDanger')}</span><span>{t('heatExtreme')}</span></p>
      <p className="muted">{t('heatMapNote')}</p>
      {data && <p className="muted">{t('updated')} {ago(data.fetchedAt, t)}</p>}
      {loading && <p className="muted" role="status">{t('mapLoading')}</p>}
      {error && (
        <p className="notice flat">{t(error)} {!data && <button className="btn small" onClick={reload}>{t('tryAgain')}</button>}</p>
      )}
      {climate?.phase && (
        <p><strong>{t('ensoTitle')}: {t(climate.phase)}</strong> ({climate.anomaly > 0 ? '+' : ''}{climate.anomaly.toFixed(1)}°C). {t(`${climate.phase.replace('Strong', '')}Text`)} {t('ensoNote')}</p>
      )}
    </div>
  );
}

// Hottest first; places without heat data go last.
function hottestFirst(places, heatFor) {
  const feels = (p) => heatFor(p)?.peakDay?.feels ?? -99;
  return [...places].sort((a, b) => feels(b) - feels(a));
}
