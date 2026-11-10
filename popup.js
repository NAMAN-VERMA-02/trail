const $ = (id) => document.getElementById(id);
let pages = [];

const note = (text) => $('list').append(Object.assign(document.createElement('div'), { id: 'empty', textContent: text }));

function render() {
  const q = $('q').value, terms = [...new Set(Trail.tokenize(q))];
  const list = $('list');
  list.replaceChildren();
  if (!terms.length) return note(pages.length ? 'Type a few words you remember from the page.' : 'Nothing saved yet. Browse normally; pages you read for 10+ seconds show up here.');
  const hits = Trail.search(pages, q).slice(0, 30);
  if (!hits.length) note('No matches.');
  for (const { page } of hits) {
    const r = Object.assign(document.createElement('div'), { className: 'r', tabIndex: 0 });
    r.setAttribute('role', 'listitem');
    const t = Object.assign(document.createElement('div'), { className: 't', textContent: page.title || page.url });
    const u = Object.assign(document.createElement('div'), { className: 'u', textContent: page.url + ' · ' + new Date(page.visited).toLocaleDateString() });
    const s = Object.assign(document.createElement('div'), { className: 's' });
    for (const [txt, hit] of Trail.parts(Trail.snippet(page.text, terms), terms)) {
      if (hit) s.append(Object.assign(document.createElement('mark'), { textContent: txt })); else s.append(txt);
    }
    r.append(t, u, s);
    const go = () => chrome.tabs.create({ url: Trail.jumpUrl(page.url, page.text, terms) });
    r.onclick = go; r.onkeydown = (e) => e.key === 'Enter' && go();
    list.append(r);
  }
}

(async () => {
  pages = await TrailDB.all();
  $('n').textContent = pages.length + ' pages';
  const { paused = false, blocklist = Trail.DEFAULT_BLOCKLIST } = await chrome.storage.local.get(['paused', 'blocklist']);
  $('pause').checked = paused;
  $('bl').value = blocklist.join('\n');
  render();
})();

$('q').oninput = render;
$('pause').onchange = (e) => chrome.storage.local.set({ paused: e.target.checked });
$('blbtn').onclick = () => { $('bl').hidden = !$('bl').hidden; };
$('bl').onchange = (e) => chrome.storage.local.set({ blocklist: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) });
$('wipe').onclick = async () => {
  if (!confirm('Delete all ' + pages.length + ' saved pages? This cannot be undone.')) return;
  await TrailDB.clear(); pages = []; $('n').textContent = '0 pages'; render();
};
