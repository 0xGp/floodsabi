'use client';

import { ago, useApp } from './ui';

export default function ReportList({ reports }) {
  const { t, showOnMap } = useApp();
  return (
    <ul className="reports">
      {reports.map((r) => (
        <li key={r.id}>
          <div>
            <strong>{t(r.level)}</strong> · {r.place}, {r.state}
            {r.note && <div>{r.note}</div>}
            <div className="muted">{ago(r.at, t)}{r.lat === null && ` · ${t('offMap')}`}</div>
          </div>
          {r.lat !== null && <button className="btn small" onClick={() => showOnMap(r)}>{t('seeMap')}</button>}
        </li>
      ))}
    </ul>
  );
}
