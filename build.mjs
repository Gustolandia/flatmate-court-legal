/**
 * Makes both pages in every language. Node alone is enough, there is nothing to install.
 *
 *   node build.mjs               index.html and terms.html, and the same two in de/, fr/ and so on
 *   node build.mjs translated    the same, and remembers that every translation says what the English says now
 *
 * The words are in src/texts, one file for each language, and src/index.html and src/terms.html say where
 * each piece of them goes. Nobody edits the pages themselves: the next build would write over it.
 *
 * Whoever changes a piece of the English text changes it in every other file too. Until that is done the
 * build names the pieces and writes nothing, because a privacy page that says two things says nothing.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const PAGES = { 'index.html': '', 'terms.html': 'terms.html' };
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const words = (code) => JSON.parse(read(`src/texts/${code}.json`));
const tagsOf = (text) => (text.match(/<[^>]+>/g) || []).map((tag) => tag.replace(/\s+/g, ' ')).sort().join();
const printOf = (text) => createHash('sha256').update(text).digest('hex').slice(0, 10);

const languages = JSON.parse(read('src/languages.json'));
const english = words('en');
const others = Object.keys(languages).filter((code) => code !== 'en');
const faults = [];

const texts = Object.fromEntries(others.map((code) => {
  const text = words(code);
  for (const key of new Set([...Object.keys(english), ...Object.keys(text)])) {
    if (!text[key] || !(key in english)) {
      faults.push(`${code}: ${key} is ${text[key] ? 'too many' : 'missing'}`);
    } else if (tagsOf(text[key]) !== tagsOf(english[key])) {
      faults.push(`${code}: ${key} has other tags than the English`);
    }
  }
  return [code, text];
}));

const prints = Object.fromEntries(Object.entries(english).map(([key, text]) => [key, printOf(text)]));
if (process.argv[2] === 'translated') {
  writeFileSync(new URL('src/texts/translated-from.json', import.meta.url), `${JSON.stringify(prints, null, 1)}\n`);
}
const before = JSON.parse(read('src/texts/translated-from.json'));
faults.push(...Object.keys(prints).filter((key) => before[key] !== prints[key])
  .map((key) => `en: ${key} has changed since it was translated`));
if (faults.length) {
  console.error(faults.join('\n'));
  process.exit(1);
}

/** The other languages, each by its own name. They fold out at the top, where somebody looks who cannot read the page. */
const choice = (here, root, page) => Object.keys(languages).filter((code) => code !== here).map((code) => {
  const folder = code === 'en' ? root || './' : `${root}${code}/`;
  return `<a href="${folder}${PAGES[page]}" lang="${code}" dir="auto">${languages[code].name}</a>`;
}).join('\n      ');

/** The App opens the English page and says which language it is read in. */
const sendOn = (page) => `<script>
  (function (code) {
    if (${JSON.stringify(others)}.indexOf(code) >= 0) location.replace(code + '/${PAGES[page]}' + location.hash);
  })(new URLSearchParams(location.search).get('lang'));
</script>
`;

for (const [code, text] of [['en', english], ...Object.entries(texts)]) {
  const { name, rtl } = languages[code];
  const root = code === 'en' ? '' : '../';
  for (const page of Object.keys(PAGES)) {
    const parts = {
      ...text,
      lang: code,
      dir: rtl ? 'rtl' : 'ltr',
      root,
      language: name,
      languages: choice(code, root, page),
      sendOn: code === 'en' ? sendOn(page) : '',
      note: code === 'en' ? '' : `\n  <p class="note">${text.note.replace('{{english}}', `${root}${PAGES[page]}`)}</p>\n`,
    };
    const html = read(`src/${page}`).replace(/\{\{([\w-]+)\}\}/g, (whole, key) => {
      if (!(key in parts)) {
        throw new Error(`src/${page} asks for ${key}, which ${code}.json does not have`);
      }
      // A house number would change sides in a line that is read from the right.
      return rtl ? parts[key].replace(/12 Chestnut Grove, Letterkenny, F92 CK73/g, '<bdi>$&</bdi>') : parts[key];
    });
    if (root) {
      mkdirSync(new URL(`${code}/`, import.meta.url), { recursive: true });
    }
    writeFileSync(new URL(`${code === 'en' ? '' : `${code}/`}${page}`, import.meta.url), html);
  }
}
console.log(`${others.length + 1} languages, ${(others.length + 1) * 2} pages`);
