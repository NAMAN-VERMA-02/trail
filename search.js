// Pure search logic, shared by background, popup and tests.
var Trail = (function () {
  // Substrings of the URL host that are never recorded. Errs on the side of not saving.
  const DEFAULT_BLOCKLIST = ['bank', 'mail.', 'paypal', 'accounts.', 'login', 'signin', 'checkout',
    'wallet', 'whatsapp', 'localhost', '127.0.0.1', 'health', 'pay.'];

  const tokenize = (s) => (s.toLowerCase().match(/[\p{L}\p{N}_]+/gu) || []);

  function isBlocked(url, list) {
    let u; try { u = new URL(url); } catch { return true; }
    if (!/^https?:$/.test(u.protocol)) return true;
    const h = u.hostname.toLowerCase();
    return list.some((b) => b.trim() && h.includes(b.trim().toLowerCase()));
  }

  const count = (hay, t) => { let n = 0, i = -1; while ((i = hay.indexOf(t, i + 1)) !== -1) n++; return n; };

  // AND over all terms; title hits weigh 5x; recency adds up to ~1 point.
  // shortcut: linear scan over all pages, fine to ~10k pages; build an inverted index beyond that.
  function search(pages, query, now = Date.now()) {
    const terms = [...new Set(tokenize(query))];
    if (!terms.length) return [];
    const out = [];
    for (const p of pages) {
      const title = p.title.toLowerCase(), text = p.text.toLowerCase(), url = p.url.toLowerCase();
      let score = 0, ok = true;
      for (const t of terms) {
        const th = count(title, t), xh = count(text, t), uh = count(url, t);
        if (!th && !xh && !uh) { ok = false; break; }
        score += th * 5 + uh + Math.log2(1 + xh);
      }
      if (!ok) continue;
      const ageDays = (now - p.visited) / 864e5;
      score += 1 / (1 + ageDays / 7);
      out.push({ page: p, score });
    }
    return out.sort((a, b) => b.score - a.score);
  }

  // ~160 chars around the first occurrence of any term.
  function snippet(text, terms, len = 160) {
    const low = text.toLowerCase();
    let at = -1;
    for (const t of terms) { const i = low.indexOf(t); if (i !== -1 && (at === -1 || i < at)) at = i; }
    if (at === -1) return text.slice(0, len);
    const s = Math.max(0, at - 50);
    return (s ? '…' : '') + text.slice(s, s + len) + (s + len < text.length ? '…' : '');
  }

  // Split a snippet into [text, isMatch] so the UI can <mark> without innerHTML.
  function parts(str, terms) {
    const re = new RegExp('(' + terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
    return str.split(re).map((s, i) => [s, i % 2 === 1]).filter(([s]) => s);
  }

  // Chrome scrolls to and highlights text-fragment matches natively.
  function jumpUrl(url, text, terms) {
    const low = text.toLowerCase();
    const phrase = terms.join(' ');
    const w = low.includes(phrase) ? phrase : terms.find((t) => low.includes(t));
    return w ? url + '#:~:text=' + encodeURIComponent(w) : url;
  }

  return { DEFAULT_BLOCKLIST, tokenize, isBlocked, search, snippet, parts, jumpUrl };
})();
if (typeof module !== 'undefined') module.exports = Trail;
