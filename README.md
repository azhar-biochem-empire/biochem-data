# BioChem Data

Every year of the Biochemistry curriculum at Al-Azhar University, Cairo, in one place: lectures,
books, question banks, summaries and past exams, sorted by year, semester and subject.

Live site: https://azhar-biochem-empire.github.io/biochem-data/

## Layout

```
index.html                  home page (must stay at the repo root for GitHub Pages)
pages/                      every other page
  second-year.html          year page: first and second semester
  third-year.html           year page: first semester
  fourth-year.html          year page (empty for now)
  exams.html                third year exams, all subjects in one page
  exams-2026-s1.html        second year, first semester final exams
  exams-2026-s2.html        second year, second semester final exams
  <subject>.html            one page per subject
<moved page>.html           a redirect stub at the old path, points into pages/
materials/<year>/<semester>/<subject>/{lectures,sections,exams,other}/
assets/site.css             one stylesheet for every page
assets/search.js            client side search (no build step)
assets/search-index.json    the file list the search reads
assets/icons/               app icons
assets/img/                 page backgrounds and subject covers
manifest.json        makes the site installable on a phone
sw.js                       service worker: offline shell, network first for pages
favicon.png                 site icon
```

## Adding a file

1. Upload the file into the right folder under `materials/`.
2. On the subject page in `pages/`, copy an existing row and change the name, size and link:

```html
<li class="file-row">
  <span class="file-type" data-type="PDF">PDF</span>
  <span class="file-body">
    <span class="file-name" title="exact-file-name.pdf">Readable title</span>
    <span class="file-meta">Lecture &middot; 2.4 MB</span>
  </span>
  <span class="file-actions">
    <a class="btn btn-ghost" href="../materials/.../file.pdf" target="_blank" rel="noopener">View</a>
    <a class="btn btn-solid" href="../materials/.../file.pdf" download>Download</a>
  </span>
</li>
```

3. Add the same file to `assets/search-index.json` so the search finds it:

```json
{"t":"Readable title","p":"materials/.../file.pdf","k":"Lecture","c":"lecture","s":"Subject name","u":"pages/subject.html"}
```

`c` is the filter bucket: `lecture`, `book`, `exam`, `qb` (question bank), `summary`, or empty.

Paths inside `pages/` are written with `../` in front, because the pages live one folder down.
File names are URL-encoded in `href` (spaces as `%20`, Arabic letters percent-encoded), and GitHub
Pages is case-sensitive, so the path must match the file exactly.

## Moving a page

Keep a redirect stub at the old path, like the ones in the repo root: a tiny page with
`<meta http-equiv="refresh" content="0; url=pages/<name>.html">` and a link, so shared links still land.
