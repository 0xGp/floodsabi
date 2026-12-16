'use client';

import { STRINGS, formatDay, textFor } from '@/lib/i18n';
import { LEVELS, distanceKm, todayInNigeria } from '@/lib/risk';
import { seasonMonths } from '@/lib/climate';
import Gauge from './Gauge';
import { Busy, Foot, LevelTag, WhereScreen, ago, errorKey, useApp } from './ui';

export default function RiskScreen() {
  const app = useApp();
  const { t, lang, place, result: r, base, forecast, error, loading, replay } = app;
  if (!place) return <WhereScreen />;

  const top = (
    <div className="place">
      <div>
        <h1>{place.name}</h1>
        <p>{[place.state, place.gps && t('yourPlace')].filter(Boolean).join(' · ')}</p>
      </div>
      <button className="btn small" onClick={app.openPicker}>{t('change')}</button>
    </div>
  );

  if (!r) {
    return (
      <>
        {top}
        <NearReports />
        {loading ? <Busy title={t('loading')} text={!base && t('loadingLong')} /> : (
          <div className="loading">
            <h2>{t(errorKey(error))}</h2>
            <button className="btn main" onClick={app.reload}>{t('tryAgain')}</button>
          </div>
        )}
        <Foot />
      </>
    );
  }

  const replaying = replay !== null;
  const small = base && !base.reliable;
  const showGauge = Boolean(base && !small);
  const notes = replaying ? [] : [
    error && t(error === 'network' ? 'offline' : errorKey(error)),
    small ? t('smallRiver') : !forecast.riverOk && t(forecast.baseError === 'busy' ? 'errBusy' : 'riverMissing'),
    !forecast.rainOk && t('rainMissing'),
  ].filter(Boolean);

  return (
    <>
      {top}
      {replaying && <p className="practice">{t('replayOn')}</p>}
      <div className={`result ${r.level} ${showGauge ? '' : 'wide'}`}>
        <div className="say" aria-live={replaying ? 'off' : 'polite'}>
          <p className="word">{t(r.level)}</p>
          <p className="text">{textFor(r, STRINGS[lang])}</p>
          {r.startDay && (
            <p>
              {t('from')} {formatDay(r.startDay.date, lang)}
              {r.peakDay.date !== r.startDay.date && `, ${t('highest')} ${formatDay(r.peakDay.date, lang)}`}
            </p>
          )}
          {r.cause && <p>{t(r.cause === 'rain' ? 'byRain' : 'byRiver')}</p>}
          {!replaying && <p className="meta">{t('updated')} {ago(forecast.fetchedAt, t)}</p>}
        </div>
        {showGauge && <Gauge result={r} base={base} />}
      </div>
      {replaying ? <ReplayBar /> : <NearReports />}
      {notes.map((n) => <p key={n} className="notice" role="status">{n}</p>)}

      <section>
        <div className="row between">
          <h2>{t('next7')}</h2>
          {!replaying && <button className="btn small" onClick={app.reload} disabled={loading}>{t(loading ? 'loading' : 'refresh')}</button>}
        </div>
        <ul className="week">
          {r.days.map((d) => {
            const unsure = d.level === null || (d.level === 0 && !d.complete);
            return (
              <li key={d.date}>
                <span>{formatDay(d.date, lang)}</span>
                <LevelTag level={unsure ? null : LEVELS[d.level]} text={t(unsure ? 'noData' : LEVELS[d.level])} />
                <span className="mm muted">{!replaying && (d.rain === null ? '–' : `${Math.round(d.rain)} mm ${t('rain')}`)}</span>
              </li>
            );
          })}
        </ul>
      </section>

      {!replaying && <HeatCard />}
      {showGauge && <Facts />}
      {showGauge && !replaying && (
        <section>
          <h2>{t('replayText')} {base.replay.dates[base.replay.peak].slice(0, 4)}</h2>
          <p className="muted">{t('replayHint')}</p>
          <button className="btn main" onClick={() => { app.setReplay(0); app.setPlaying(true); scrollTo({ top: 0 }); }}>{t('replayStart')}</button>
        </section>
      )}
      <Foot />
    </>
  );
}

function NearReports() {
  const { t, place, reports, openTab } = useApp();
  const near = reports.list.filter((r) => r.level !== 'dry' && (r.lat !== null
    ? distanceKm(place, r) <= 20
    : r.state === place.state && place.name.toLowerCase().includes(r.place.toLowerCase())));
  if (!near.length) return null;
  return (
    <div className="nearby" role="status">
      <p>{t('nearReports')}: <strong>{near.length}</strong></p>
      <button className="btn small" onClick={() => openTab('report')}>{t('seeReports')}</button>
    </div>
  );
}

function ReplayBar() {
  const { t, lang, base, replay, setReplay, playing, setPlaying, lastReplay, stopReplay } = useApp();
  const day = formatDay(base.replay.dates[replay], lang, true);
  return (
    <div className="scrub">
      <button className="btn main small" onClick={() => { if (!playing && replay >= lastReplay) setReplay(0); setPlaying(!playing); }}>{t(playing ? 'pause' : 'play')}</button>
      <div>
        <output htmlFor="slider">{day}</output>
        <input id="slider" type="range" min="0" max={lastReplay} value={replay} aria-label={t('replayDay')} aria-valuetext={day}
          onChange={(e) => { setPlaying(false); setReplay(Number(e.target.value)); }} />
      </div>
      <button className="btn small full" onClick={stopReplay}>{t('replayStop')}</button>
    </div>
  );
}

function Facts() {
  const { t, place, base, result: r } = useApp();
  const flow = (v) => (v === null ? t('noData') : `${Math.round(v).toLocaleString('en')} m³/s`);
  const month = Number((r.days[0]?.date ?? todayInNigeria()).slice(5, 7)) - 1;
  return (
    <section>
      <h2>{t('gauge')}</h2>
      <dl className="facts">
        <div><dt>{t('flowNow')}</dt><dd>{flow(r.maxFlow)}</dd></div>
        <div><dt>{t('usual')}</dt><dd>{flow(base.monthly[month])}</dd></div>
        <div><dt>{t('riverPoint')}</dt><dd>{distanceKm(place, base.point).toFixed(0)} {t('away')}</dd></div>
      </dl>
      <p className="muted">{t('gaugeNote')}</p>
    </section>
  );
}

// Heat and El Niño. Kept apart from the flood level, which heat never changes.
function HeatCard() {
  const { t, lang, heat, climate } = useApp();
  if (!heat) return null;
  const { level, peakDay } = heat;
  const deg = (v) => `${Math.round(v)}°C`;
  const months = climate && seasonMonths(climate.season);
  const sign = climate && climate.anomaly > 0 ? '+' : '';
  return (
    <section aria-labelledby="heat-title">
      <h2 id="heat-title">{t('heatTitle')}</h2>
      <div className="heatbox">
        <p className="tag"><i className={`dot l${level === 'heatUnknown' ? 'x' : heat.index}`} aria-hidden="true" />{t(level)}</p>
        {peakDay && (
          <p>
            {t('heatPeak')} <strong>{deg(peakDay.feels)}</strong> {t('heatOn')} {formatDay(peakDay.date, lang)}
            {typeof peakDay.tmax === 'number' && <span className="muted"> ({t('heatAir')} {deg(peakDay.tmax)})</span>}
          </p>
        )}
        <p>{t(`${level}Text`)}</p>
      </div>
      {heat.index > 0 && (
        <>
          <h3>{t('heatTips')}</h3>
          <ul className="todo">{t('heatList').map((x) => <li key={x}>{x}</li>)}</ul>
        </>
      )}
      {climate?.phase && (
        <dl className="facts">
          <div><dt>{t('ensoTitle')}</dt><dd>{t(climate.phase)}</dd></div>
          <div>
            <dt>{t('ensoIndex')}{months && `, ${STRINGS[lang].months[months[0]]}–${STRINGS[lang].months[months[1]]} ${climate.year}`}</dt>
            <dd>{sign}{climate.anomaly.toFixed(1)}°C</dd>
          </div>
        </dl>
      )}
      {climate?.phase && <p>{t(`${climate.phase.replace('Strong', '')}Text`)} {t('ensoNote')}</p>}
      <p className="muted">{t('heatNote')}{climate?.phase && ` ${t('heatData')}`}</p>
    </section>
  );
}
