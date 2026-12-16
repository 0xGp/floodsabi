'use client';

import { Foot, useApp } from './ui';

export default function SafetyScreen() {
  const { t } = useApp();
  return (
    <>
      <section>
        <h2>{t('callTitle')}</h2>
        <div className="call">
          <a href="tel:112">{t('call112')}<small>{t('call112b')}</small></a>
          <a href="tel:080022556362">{t('callNema')}<small>{t('callNemab')}</small></a>
        </div>
      </section>
      <section><h2>{t('safeTitle')}</h2></section>
      {[['during', 'duringList'], ['before', 'beforeList'], ['after', 'afterList'], ['heatSafe', 'heatList']].map(([title, items]) => (
        <section key={title}>
          <h3>{t(title)}</h3>
          <ul className="todo">{t(items).map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
      ))}
      <Foot />
    </>
  );
}
