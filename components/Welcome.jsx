'use client';

import { useEffect, useRef, useState } from 'react';
import { LANGS } from '@/lib/i18n';
import { store } from '@/lib/store';
import { useApp } from './ui';

// Shown once on a phone browser: what FloodSabi does, and how to install it.
// Never shown inside the installed app, on a computer, or after "Use in browser".
export function shouldWelcome() {
  if (typeof window === 'undefined' || store.get('welcomed')) return false;
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const phone = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820;
  return !installed && phone;
}

const isIos = () => !/android/i.test(navigator.userAgent)
  && (/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

const POINTS = [
  ['welcomeFlood', 'M3 17c2 0 2-1.5 4.5-1.5S10 17 12 17s2-1.5 4.5-1.5S19 17 21 17M3 21c2 0 2-1.5 4.5-1.5S10 21 12 21s2-1.5 4.5-1.5S19 21 21 21M12 3v9m-3-3 3 3 3-3'],
  ['welcomeHeat', 'M12 3v2m0 14v2M5.6 5.6 7 7m10 10 1.4 1.4M3 12h2m14 0h2M5.6 18.4 7 17M17 7l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'],
  ['welcomeReport', 'M12 2.5c3 4 6 7.2 6 11a6 6 0 0 1-12 0c0-3.8 3-7 6-11zM12 11v5m-2.5-2.5h5'],
  ['welcomeOffline', 'M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01M3 3l18 18'],
];

export default function Welcome({ onDone }) {
  const { t, lang, setLang, install, doInstall } = useApp();
  const [step, setStep] = useState('intro'); // intro | ios | done
  const first = useRef(null);
  useEffect(() => { first.current?.focus(); }, []);

  const finish = () => { store.set('welcomed', true); onDone(); };
  const onInstall = async () => {
    if (install) { await doInstall(); finish(); } else setStep(isIos() ? 'ios' : 'other');
  };

  return (
    <div className="welcome" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <div className="welcome-in">
        <div className="welcome-top">
          <img src="/icons/icon-192.png" alt="" width="72" height="72" className="welcome-logo" />
          <select aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value)}>
            {Object.entries(LANGS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <h1 id="welcome-title" ref={first} tabIndex={-1}>{t('welcomeTitle')}</h1>
        <p className="welcome-lead">{t('welcomeLead')}</p>

        {step === 'intro' && (
          <>
            <ul className="welcome-points">
              {POINTS.map(([key, d], i) => (
                <li key={key} style={{ animationDelay: `${120 + i * 110}ms` }}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
                  <span>{t(key)}</span>
                </li>
              ))}
            </ul>
            <div className="welcome-why"><strong>{t('welcomeInstallWhy')}</strong></div>
          </>
        )}

        {step === 'ios' && (
          <ol className="welcome-steps">
            <li>{t('iosStep1')} <svg viewBox="0 0 24 24" aria-label={t('iosShare')} className="share"><path d="M12 3v12M8 7l4-4 4 4M6 11H5v10h14V11h-1" /></svg></li>
            <li>{t('iosStep2')}</li>
            <li>{t('iosStep3')}</li>
          </ol>
        )}
        {step === 'other' && <p className="notice flat">{t('installMenu')}</p>}

        <div className="welcome-actions">
          {step === 'intro' && <button className="btn main" onClick={onInstall}>{t('installApp')}</button>}
          {step !== 'intro' && <button className="btn main" onClick={finish}>{t('welcomeDone')}</button>}
          <button className="btn plain" onClick={finish}>{t('useInBrowser')}</button>
        </div>
        <p className="muted welcome-112">{t('welcome112')}</p>
      </div>
    </div>
  );
}
