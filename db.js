// Tiny IndexedDB wrapper. Pages are keyed by URL (without hash), so revisits update in place.
var TrailDB = (function () {
  const open = () => new Promise((res, rej) => {
    const r = indexedDB.open('trail', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('pages', { keyPath: 'url' });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  const run = async (mode, fn) => {
    const db = await open();
    return new Promise((res, rej) => {
      const t = db.transaction('pages', mode);
      const req = fn(t.objectStore('pages'));
      t.oncomplete = () => { db.close(); res(req.result); };
      t.onerror = t.onabort = () => rej(t.error);
    });
  };
  return {
    put: (p) => run('readwrite', (s) => s.put(p)),
    get: (url) => run('readonly', (s) => s.get(url)),
    all: () => run('readonly', (s) => s.getAll()),
    clear: () => run('readwrite', (s) => s.clear()),
  };
})();
