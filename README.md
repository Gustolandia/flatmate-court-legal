# Flatmate Court — Legal

Public legal documents for the **Flatmate Court** app, in all 52 languages of the app.

- **Privacy Policy:** [`index.html`](index.html) — served via GitHub Pages at
  <https://gustolandia.github.io/flatmate-court-legal/>
- **Terms of Use:** [`terms.html`](terms.html) — beside it, at
  <https://gustolandia.github.io/flatmate-court-legal/terms.html>. Its version number
  is the app's `TERMS_VERSION`: when the terms change, both go up by one, and the app
  asks everybody again.

The English pages stand at the top, and each translation in a folder with the code of its
language (`de/`, `zh-Hant/`). The app, its emails and its website open the English address with
their language behind it (`?lang=de`), and the page sends its reader on. The English page is the
one that counts, and every translation says so.

This repository is intentionally public so the pages can be linked from the app, the
Google Play listing and the AdMob/Google consent flow. It contains no app source code.

## How to change something

Nobody edits the pages by hand: [`build.mjs`](build.mjs) makes them, with Node and nothing else.

1. The words are in `src/texts`, one file for each language, and `en.json` is the source. What
   stands around them is in `src/index.html`, `src/terms.html` and `style.css`.
2. Change a piece in `en.json`, and then the same piece in every other file. Its links and numbers
   stay the same, and a button (`<em>`) is called what the app calls it in that language.
3. `node build.mjs translated` writes all 104 pages. Without that word it stops, and names every
   piece whose English has changed since it was translated.
4. The day at the top of the page ("Last updated") is a piece of the text too (`p003`, `t003`).
