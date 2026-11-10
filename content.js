// Counts 10 seconds of *visible* time, then sends the page text to the background worker.
(() => {
  if (!/^https?:$/.test(location.protocol)) return;
  let seen = 0;
  const timer = setInterval(() => {
    if (document.visibilityState !== 'visible' || ++seen < 10) return;
    clearInterval(timer);
    if (document.querySelector('input[type=password]')) return; // never record login-ish pages
    const text = (document.body?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 30000);
    if (text.length < 200) return;
    chrome.runtime.sendMessage({ url: location.origin + location.pathname + location.search, title: document.title, text });
  }, 1000);
})();
