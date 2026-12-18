'use client';

import { useCallback, useEffect, useState } from 'react';
import { store } from '@/lib/store';

// The heat map for all of Nigeria. The last copy is kept on the phone,
// so the Heat map still opens offline, marked with when it was updated.
export default function useHeatMap(active) {
  const [data, setData] = useState(() => store.get('heatmap'));
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/heatmap');
      const next = res.ok ? await res.json() : null;
      if (!next?.points?.length) throw new Error('bad');
      setData(next);
      store.set('heatmap', next);
    } catch {
      setError(navigator.onLine === false ? 'offline' : 'heatMapFail');
    }
    setLoading(false);
  }, []);

  const stale = !data || Date.now() - (data.fetchedAt ?? 0) > 3 * 36e5;
  useEffect(() => { if (active && stale) load(); }, [active, stale, load]);
  return { data, error, loading, reload: load };
}
