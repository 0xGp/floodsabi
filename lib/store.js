// Saved on the phone. Storage can be full or blocked, so the app must work without it.
export const store = {
  get(key, fallback = null) {
    try { return JSON.parse(localStorage.getItem(`fs:${key}`)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(`fs:${key}`, JSON.stringify(value)); } catch { /* carry on without saving */ }
  },
};
