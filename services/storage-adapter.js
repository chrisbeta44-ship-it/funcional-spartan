(function (root) {
  'use strict';

  function createStorageAdapter(storageName, host = root) {
    const storage = () => {
      try { return host[storageName] || null; } catch { return null; }
    };

    return Object.freeze({
      getItem(key) {
        try { return storage()?.getItem(key) ?? null; } catch { return null; }
      },
      setItem(key, value) {
        try {
          const target = storage();
          if (!target) return false;
          target.setItem(key, String(value));
          return true;
        } catch { return false; }
      },
      removeItem(key) {
        try {
          const target = storage();
          if (!target) return false;
          target.removeItem(key);
          return true;
        } catch { return false; }
      },
      readJSON(key, fallback = null) {
        const raw = this.getItem(key);
        if (raw === null) return fallback;
        try { return JSON.parse(raw); } catch { return fallback; }
      },
      writeJSON(key, value) {
        try { return this.setItem(key, JSON.stringify(value)); } catch { return false; }
      }
    });
  }

  const api = Object.freeze({
    createStorageAdapter,
    local: createStorageAdapter('localStorage'),
    session: createStorageAdapter('sessionStorage')
  });
  root.SpartanStorage = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
