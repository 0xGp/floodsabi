'use client';

import { useEffect, useRef, useState } from 'react';
import { searchPlaces } from '@/lib/data';
import { loadPlaces, places, searchTowns, townPlace } from '@/lib/places';
import { STATES } from '@/lib/reports';
import { distanceKm } from '@/lib/risk';
import { errorKey, useApp } from './ui';

export default function Picker({ onClose }) {
  const { t, choose, locate } = useApp();
  const dialog = useRef(null);
  const asked = useRef('');
  const [q, setQ] = useState('');
  const [found, setFound] = useState([]);
  const [note, setNote] = useState('');

  useEffect(() => { dialog.current.showModal(); loadPlaces().catch(() => {}); }, []);

  async function search(e) {
    e.preventDefault();
    const want = q.trim();
    asked.current = want;
    if (want.length < 2) { setNote(t('typeMore')); return; }
    const own = searchTowns(want, 8);
    setFound(own);
    setNote(own.length ? '' : t('searching'));
    // The online list knows many small villages that ours does not.
    try {
      const more = (await searchPlaces(want)).filter((p) => !own.some((o) => distanceKm(o, p) < 4));
      if (asked.current !== want) return;
      setFound([...own, ...more]);
      setNote(own.length + more.length ? '' : t('noResults'));
    } catch (err) { if (!own.length) setNote(t(errorKey(err.kind))); }
  }

  return (
    <dialog ref={dialog} aria-labelledby="picker-title" onClose={onClose}>
      <div className="stack loose">
        <div className="row between nowrap">
          <h2 id="picker-title">{t('pickTitle')}</h2>
          <button className="btn small" onClick={() => dialog.current.close()}>{t('close')}</button>
        </div>
        <button className="btn" onClick={() => { dialog.current.close(); locate(); }}>{t('useGps')}</button>
        <form className="searchbar" onSubmit={search}>
          <label>{t('search')}
            <input type="search" autoComplete="off" value={q} onChange={(e) => { setQ(e.target.value); asked.current = ''; setNote(''); setFound(searchTowns(e.target.value, 6)); }} />
          </label>
          <button className="btn main">{t('find')}</button>
        </form>
        <label>{t('goState')}
          <select defaultValue="" onChange={(e) => { setNote(''); setFound((places.towns ?? []).filter((x) => x[1] === e.target.value).slice(0, 15).map(townPlace)); }}>
            <option value="">{t('repChoose')}</option>
            {STATES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <div aria-live="polite">
          {note && <p>{note}</p>}
          {found.length > 0 && (
            <div className="picks">
              {found.map((p) => <button key={p.id} onClick={() => choose(p)}>{p.name}<small>{p.state}</small></button>)}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
