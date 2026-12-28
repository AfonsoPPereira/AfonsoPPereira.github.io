# afonsoppereira.github.io

My personal site: projects and career. One HTML page per language, one stylesheet and two small scripts, without a build step, served by GitHub Pages at https://afonsoppereira.github.io.

To see it locally, run `python3 -m http.server 4173` and open http://localhost:4173.

To check the scripts, run `npm install` once and then `npm run lint`. The site itself has no dependencies.

The font is [Archivo](https://github.com/Omnibus-Type/Archivo), under the [SIL Open Font License](assets/archivo-LICENSE.txt).

`cv.pdf` is the public copy of my CV, without my phone number. Replace the file to update it: the link stays the same.

`index.html` is in English and `pt/index.html` in Portuguese. They have the same structure: change them together.

The terminal under the introduction (`ask.js`) matches words and answers with the text of the page, so changes to projects and career need no work there. It takes its language from the `lang` of the page. The skills are a copy of those in the CV: update them together.
