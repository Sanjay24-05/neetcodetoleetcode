# NeetCode → LeetCode

A personal Chromium extension that sends your accepted NeetCode solution to the matching LeetCode problem with one click, so your LeetCode profile (solved count and heatmap) reflects the days you actually practiced.

Nothing is ever sent automatically. One click = one submission.

## Install (load unpacked)

1. `npm install`
2. `npm run build` (creates `dist/`)
3. Open `chrome://extensions` (or `edge://extensions` / `brave://extensions`), turn on **Developer mode**, click **Load unpacked**, and select the `dist/` folder.

**Updating:** after pulling changes, run `npm run build`, click the reload icon on the extension card, then refresh any open NeetCode tabs.

## Use

Stay logged into **leetcode.com** in the same browser. The extension uses that session and never copies your cookies anywhere.

### On a NeetCode problem page

A **→ LeetCode** button appears right after NeetCode's Submit button.

- It stays grey until NeetCode says **Accepted**, then turns orange with a short pulse. If you edit the code afterwards, it goes grey again until NeetCode accepts the new version.
- After a page reload, the button remembers your latest Accepted for that problem and sends that saved code (the same thing the popup sends). Editing the code greys it out until NeetCode accepts again.
- Clicking it sends exactly the code NeetCode accepted. The button shows *Sending…* / *Judging…*, then **✓ On LeetCode** in green (still clickable to resend), or **✗ Resend** if LeetCode rejected it.
- Hover the button or click **ⓘ** to see the full status (e.g. `LeetCode: Accepted · 52 ms · sent 9:41 PM`), which LeetCode problem it will submit to ("Sends to: Two Sum ↗"), and an option to fix the match.
- If you already sent this problem today, it asks before sending again.

### Popup

Click the extension icon to see every problem NeetCode accepted, grouped by day, sent or not.

- **Send / Resend** submits that entry. Sending something solved on an earlier day asks first, since it will count toward *today* on your heatmap.

### Edge cases

- **Premium or NeetCode-only problems** are flagged and can't be sent.
- **Logged out of LeetCode?** The error includes a **Log in to LeetCode ↗** link (in the ⓘ card and the popup). Log in, come back, and press the button again.

### Fixing a match

If a problem shows **No LeetCode match** or matches the wrong problem, click **ⓘ** → **Wrong/missing match? Paste LeetCode URL** (or **Fix match** in the popup), paste the LeetCode problem URL, and save. Your choice overrides the automatic match from then on. **Clear** removes it.

### Heatmap note

LeetCode's heatmap uses **UTC** days. In India (IST, UTC+5:30), anything sent between 12:00 AM and 5:30 AM IST counts toward the *previous* day on LeetCode.

## Development

- `npm test` runs the unit tests (Vitest).
- `npm run build` bundles into `dist/` (esbuild).
- `node scripts/make-icons.mjs` redraws the icons in `icons/`.
- **Regenerating the NeetCode → LeetCode mapping table:** open `https://neetcode.io/practice`, find `main.<hash>.js` in the page source, save it, then run:
  `node scripts/build-mapping-table.mjs <saved-main.js>`
- **If NeetCode changes its page:** update `src/neetcode/page-adapter.js` (DOM selectors) and `src/neetcode/main-world.js` (how the Submit verdict is read).