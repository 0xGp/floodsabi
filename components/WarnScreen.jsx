'use client';

import { useEffect, useRef, useState } from 'react';
import { LANGS, alertMessage } from '@/lib/i18n';
import { Foot, WhereScreen, smsLink, useApp } from './ui';

export default function WarnScreen() {
  const { t, lang, place, result, replay, setToast } = useApp();
  const [msgLang, setMsgLang] = useState(null);
  const [speaking, setSpeaking] = useState(false);
  const box = useRef(null);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  if (!place) return <WhereScreen />;

  const use = msgLang ?? lang;
  const practice = replay !== null;
  const can = result && result.level !== 'unknown';
  const text = can ? alertMessage({ place, result, lang: use, practice }) : '';

  function speak() {
    const synth = window.speechSynthesis;
    if (speaking) { synth.cancel(); setSpeaking(false); return; }
    // English voices can read Pidgin well enough. Hausa needs a real Hausa voice.
    const want = use === 'ha' ? 'ha' : 'en';
    const voices = synth?.getVoices() ?? [];
    const voice = voices.find((v) => want === 'en' && v.lang === 'en-NG') ?? voices.find((v) => v.lang.toLowerCase().startsWith(want));
    if (!voice) { setToast(t('noVoice')); return; }
    const u = new SpeechSynthesisUtterance(text);
    Object.assign(u, { voice, lang: voice.lang, rate: 0.9, onend: () => setSpeaking(false), onerror: () => setSpeaking(false) });
    setSpeaking(true);
    synth.speak(u);
  }
  async function copy() {
    try { await navigator.clipboard.writeText(text); } catch { box.current.select(); document.execCommand('copy'); }
    setToast(t('copied'));
  }

  return (
    <>
      <section><h2>{t('warnTitle')}</h2><p className="muted">{t('warnText')}</p></section>
      {!can ? <p className="notice">{t('cantSend')}</p> : (
        <>
          {practice && <p className="practice gap">{t('replayOn')}</p>}
          <section>
            <label>{t('msgLang')}
              <select value={use} onChange={(e) => setMsgLang(e.target.value)}>{Object.entries(LANGS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            </label>
            <label>{t('message')}<textarea ref={box} value={text} readOnly /></label>
            <div className="stack">
              <a className="btn main" href={smsLink(text)}>{t('sms')}</a>
              <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener">{t('whatsapp')}</a>
              <button className="btn" onClick={speak}>{t(speaking ? 'stop' : 'listen')}</button>
              <button className="btn" onClick={copy}>{t('copy')}</button>
            </div>
          </section>
        </>
      )}
      <Foot />
    </>
  );
}
