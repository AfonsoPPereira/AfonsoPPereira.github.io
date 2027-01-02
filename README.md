# afonsoppereira.github.io

My personal site: projects and career, in English at https://afonsoppereira.github.io and in Portuguese at https://afonsoppereira.github.io/pt/.

To see it locally, run `npm install` once and then `npm start`, and open http://localhost:4173. Run `npm run build` after a change to see it. `npm run lint` checks the scripts.

| To change | Edit |
|---|---|
| A text | `texts.yml`, with both languages side by side |
| The structure, links and names that are the same in both languages | `page.html` |
| The look, the scripts, images and the CV | `public` |

`build.js` writes one page per language to `dist`. It fails if a text is missing in one language, is not used, or does not exist. When a change reaches `main`, GitHub Actions builds the site and publishes it on GitHub Pages.

The font is [Archivo](https://github.com/Omnibus-Type/Archivo), under the [SIL Open Font License](public/assets/archivo-LICENSE.txt).

`public/cv.pdf` is the public copy of my CV, without my phone number. Replace the file to update it: the link stays the same.

The terminal under the introduction (`public/ask.js`) matches words and answers with the text of the page, so changes to projects and career need no work there. Its own sentences are in that file, in both languages.

The skills in `page.html` are a copy of those in the CV: update them together. The terminal reads them from the page.

For search engines, `page.html` describes me in structured data and `public/sitemap.xml` lists the two pages. Update them when the job, the links or the pages change. Keep `public/googlea962a3707fab34be.html`: it proves to Google Search Console that the site is mine.

The demonstration in the introduction is `public/demo.js`. The animations that follow the scroll are only CSS, at the end of `public/style.css`. Everything stays still for people who ask their system for less motion, and the demonstration only runs when they press its button.

[GoatCounter](https://www.goatcounter.com) counts visits and clicks on the links that have `data-goatcounter-click` in `page.html`, without cookies. Visits on localhost are not counted. To see which place a visit came from, share the address with a name for it, such as `https://afonsoppereira.github.io/?ref=linkedin`. To leave your own visits out, open the site once with `#toggle-goatcounter` at the end of the address, in each browser.
