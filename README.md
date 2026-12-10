# Trail

Full-text search over every page you've read. You remember "that Rust error about lifetimes" from last week; Trail finds the page and jumps to the passage.

Browser history only searches titles and URLs. Trail searches the page text.

**Everything stays on your device.** No server, no account, no analytics. Pages live in the extension's own IndexedDB.

## Install (unpacked)

1. `git clone` this repo
2. Open `chrome://extensions`, enable **Developer mode**
3. **Load unpacked**, pick the repo folder
4. Browse normally. Press **Ctrl+Shift+K** (Cmd+Shift+K on Mac) to search.

## How it works

![trail pipeline drawn as a cable car line: content.js → background.js → IndexedDB → search.js → Open + highlight](docs/pipeline.svg)


- `content.js` counts 10 seconds of *visible* time on a page, then sends its text (first 30k chars) to the background worker.
- `background.js` drops it if you've paused Trail or the host is on the blocklist, otherwise stores it in IndexedDB keyed by URL.
- `popup.js` loads pages and ranks them with `search.js`: every query word must match; title hits count 5x; recent pages get a small boost.
- Clicking a result opens the URL with a `#:~:text=` fragment, so Chrome scrolls to and highlights the passage.

## Privacy

- Default blocklist (editable in the popup): `bank`, `mail.`, `paypal`, `accounts.`, `login`, `signin`, `checkout`, `wallet`, `whatsapp`, `health`, `pay.`, localhost.
- Pages with a password field are never saved. Incognito is never saved.
- **Pause** stops recording; **Delete everything** wipes the database.
- Page text is stored unencrypted in your browser profile, like your history. Anyone with access to your profile can read it.

## Limits (v0.1)

- Search scans every page linearly. Fine up to roughly 10k pages; an inverted index is the next step.
- Single-page apps that change content without reloading are captured once.
- Chrome/Chromium only. No sync, no summaries.

## Develop

```bash
node --test test/search.test.js
```

MIT
