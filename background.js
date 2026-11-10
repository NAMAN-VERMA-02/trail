importScripts('search.js', 'db.js');

chrome.runtime.onMessage.addListener((m, sender) => {
  if (sender.tab?.incognito || !m?.url) return;
  (async () => {
    const { paused = false, blocklist = Trail.DEFAULT_BLOCKLIST } = await chrome.storage.local.get(['paused', 'blocklist']);
    if (paused || Trail.isBlocked(m.url, blocklist)) return;
    const old = await TrailDB.get(m.url);
    await TrailDB.put({ url: m.url, title: String(m.title).slice(0, 300), text: m.text, visited: Date.now(), visits: (old?.visits || 0) + 1 });
  })();
});
