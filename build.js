// Writes the site to dist: the files in public, and page.html once per language with the texts from texts.yml.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';

const LANGUAGES = ['en', 'pt'];

// { hero: { title: { en, pt } } } becomes [['hero.title', { en, pt }]]
const flatten = (node, path = []) =>
  LANGUAGES.some((language) => language in node)
    ? [[path.join('.'), node]]
    : Object.entries(node).flatMap(([key, child]) => flatten(child ?? {}, [...path, key]));

const template = readFileSync('page.html', 'utf8');
const texts = new Map(flatten(parse(readFileSync('texts.yml', 'utf8'))));

// Sites such as LinkedIn keep the image they saw first at an address, so a new image needs a new address.
const shareVersion = createHash('sha256').update(readFileSync('public/assets/share.png')).digest('hex').slice(0, 8);
texts.set('share.version', Object.fromEntries(LANGUAGES.map((language) => [language, shareVersion])));

const used = new Set([...template.matchAll(/{{(.*?)}}/g)].map(([, key]) => key));

const problems = [
  ...[...texts].flatMap(([key, text]) =>
    LANGUAGES.filter((language) => typeof text[language] !== 'string' || !text[language].trim())
      .map((language) => `${key} has no text in "${language}"`)),
  ...[...texts.keys()].filter((key) => !used.has(key)).map((key) => `${key} is not used in page.html`),
  ...[...used].filter((key) => !texts.has(key) && !key.startsWith('current.')).map((key) => `${key} is not in texts.yml`),
];
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

rmSync('dist', { recursive: true, force: true });
cpSync('public', 'dist', { recursive: true });
for (const language of LANGUAGES) {
  // current.en and current.pt mark the selected language in the header.
  const html = template.replace(/{{(.*?)}}/g, (_, key) =>
    key.startsWith('current.') ? String(key === `current.${language}`) : escape(texts.get(key)[language]));
  const folder = `dist${texts.get('page.path')[language]}`;
  mkdirSync(folder, { recursive: true });
  writeFileSync(`${folder}index.html`, html);
}
