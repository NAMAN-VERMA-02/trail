const test = require('node:test'), assert = require('node:assert');
const T = require('../search.js');
const now = Date.now();
const P = (url, title, text, ago = 0) => ({ url, title, text, visited: now - ago * 864e5 });
const pages = [
  P('https://so.com/q/1', 'Rust lifetime error E0106', 'missing lifetime specifier expected named lifetime parameter', 12),
  P('https://blog.com/rust', 'Intro to Rust', 'Rust is fast. Lifetimes are explained in chapter 10.', 1),
  P('https://x.com/cook', 'Pasta', 'boil water add salt', 1),
];
test('AND match only', () => {
  const r = T.search(pages, 'rust lifetime', now);
  assert.deepStrictEqual(r.map((x) => x.page.url), ['https://so.com/q/1', 'https://blog.com/rust']);
  assert.equal(T.search(pages, 'rust pasta', now).length, 0);
});
test('title hit outranks body hit', () => {
  assert.equal(T.search(pages, 'lifetime', now)[0].page.url, 'https://so.com/q/1');
});
test('empty/symbol query returns nothing', () => {
  assert.equal(T.search(pages, '  !! ', now).length, 0);
});
test('blocklist', () => {
  const l = T.DEFAULT_BLOCKLIST;
  assert.ok(T.isBlocked('https://mail.google.com/x', l));
  assert.ok(T.isBlocked('https://www.mybank.com/', l));
  assert.ok(T.isBlocked('chrome://settings', l));
  assert.ok(T.isBlocked('not a url', l));
  assert.ok(!T.isBlocked('https://stackoverflow.com/q', l));
});
test('snippet, parts, jumpUrl', () => {
  const s = T.snippet(pages[0].text, ['lifetime']);
  assert.ok(s.includes('lifetime'));
  assert.ok(T.parts(s, ['lifetime']).some(([, m]) => m));
  assert.equal(T.parts('a.b', ['a.b']).length, 1);
  assert.equal(T.jumpUrl('https://a.com/', 'foo bar baz', ['bar', 'baz']), 'https://a.com/#:~:text=bar%20baz');
  assert.equal(T.jumpUrl('https://a.com/', 'foo bar baz', ['foo', 'baz']), 'https://a.com/#:~:text=foo');
});
