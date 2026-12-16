'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { freshReports } from '@/lib/reports';
import { store } from '@/lib/store';

async function post(report) {
  let res;
  try {
    res = await fetch('/api/reports', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(report), signal: AbortSignal.timeout(20000),
    });
  } catch { return 'network'; }
  if (res.ok) return 'sent';
  return (await res.json().catch(() => ({}))).error ?? 'server';
}

// Shared reports, plus the ones waiting on this phone for a connection.
export default function useReports() {
  const [list, setList] = useState(() => store.get('shared', []));
  const [waiting, setWaiting] = useState(() => store.get('waiting', []));
  const [error, setError] = useState(false);
  const mine = useRef([]); // just sent, so they show before the shared list refreshes
  const sending = useRef(false);

  const save = (next) => { setWaiting(next); store.set('waiting', next); };

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/reports', { signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error('reports');
      const { reports } = await res.json();
      const all = [...mine.current.filter((m) => !reports.some((r) => r.id === m.id)), ...reports];
      setList(all);
      store.set('shared', all.slice(0, 100));
      setError(false);
    } catch { setError(true); }
  }, []);

  const send = useCallback(async (report) => {
    const outcome = await post(report);
    if (outcome === 'sent') {
      mine.current = [report, ...mine.current];
      setList((old) => [report, ...old.filter((r) => r.id !== report.id)]);
    } else if (outcome === 'network') {
      save([report, ...store.get('waiting', []).filter((r) => r.id !== report.id)].slice(0, 20));
    }
    return outcome;
  }, []);

  const flush = useCallback(async () => {
    if (sending.current) return;
    sending.current = true;
    for (const report of store.get('waiting', [])) {
      const outcome = await post(report);
      if (outcome === 'network' || outcome === 'server' || outcome === 'many' || outcome === 'nostore') break;
      if (outcome === 'sent') mine.current = [report, ...mine.current];
      save(store.get('waiting', []).filter((r) => r.id !== report.id));
    }
    sending.current = false;
  }, []);

  useEffect(() => {
    const go = () => flush().then(refresh);
    go();
    const id = setInterval(() => { if (!document.hidden) go(); }, 120000);
    addEventListener('online', go);
    return () => { clearInterval(id); removeEventListener('online', go); };
  }, [flush, refresh]);

  return { list: freshReports(list), waiting, error, send };
}
