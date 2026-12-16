'use client';

import { createContext, useContext } from 'react';
import { LEVELS } from '@/lib/risk';

export const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export const errorKey = (kind) => ({ network: 'errNetwork', busy: 'errBusy' }[kind] ?? 'errServer');
// "?&body=" is understood by both Android and iPhone message apps.
export const smsLink = (text) => `sms:?&body=${encodeURIComponent(text)}`;

export function ago(ms, t) {
  const min = Math.round((Date.now() - ms) / 60000);
  if (min < 2) return t('justNow');
  if (min < 60) return `${min} ${t('minAgo')}`;
  if (min < 2880) return `${Math.round(min / 60)} ${t('hAgo')}`;
  return `${Math.round(min / 1440)} ${t('dAgo')}`;
}

export function LevelTag({ level, text }) {
  const i = LEVELS.indexOf(level);
  return <span className="tag"><i className={`dot l${i < 0 ? 'x' : i}`} aria-hidden="true" />{text}</span>;
}

export function Busy({ title, text, children }) {
  return (
    <div className="loading" role="status">
      <div className="bob" />
      <h2>{title}</h2>
      {text && <p className="muted">{text}</p>}
      {children}
    </div>
  );
}

export function Foot() {
  const { t, install, doInstall } = useApp();
  return (
    <footer className="foot">
      <p>{t('limits')}</p>
      <p>{t('dataBy')}</p>
      {install && <button className="btn" onClick={doInstall}>{t('install')}</button>}
    </footer>
  );
}

// Shown until we know the place, on every screen that needs one.
export function WhereScreen() {
  const { t, locating, whereError, locate, openPicker } = useApp();
  return (
    <>
      {locating ? (
        <Busy title={t('locating')} text={t('locatingText')}>
          <button className="btn" onClick={openPicker}>{t('search')}</button>
        </Busy>
      ) : (
        <div className="loading">
          <h2>{t('whereTitle')}</h2>
          <p className="muted">{t('whereText')}</p>
          {whereError && <p className="notice flat" role="status">{t(whereError)}</p>}
          <button className="btn main" onClick={locate}>{t('useGps')}</button>
          <button className="btn" onClick={openPicker}>{t('search')}</button>
        </div>
      )}
      <Foot />
    </>
  );
}
