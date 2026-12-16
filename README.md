# BioChem Data

Course material for the Biochemistry department at Al-Azhar University, Cairo: lectures, books,
question banks, summaries and past exams, sorted by year, semester and subject.

Live site: https://azhar-biochem-empire.github.io/biochem-data/

## How the repo is laid out

```
index.html                 home page
second-year.html           year page: first and second semester
third-year.html            year page: first semester
fourth-year.html           year page (empty for now)
exams-2026-s1.html         second year, first semester final exams
exams-2026-s2.html         second year, second semester final exams
exams.html                 third year exams, all subjects in one page
<subject>.html             one page per subject (microbiology.html, protein-metabolism.html, ...)
materials/<year>/<semester>/<subject>/{lectures,sections,exams,other}/
assets/site.css            one stylesheet for every page
assets/img/                page backgrounds and subject cover images
favicon.png                site icon
```

Static site, no build step: what is in the repo is what GitHub Pages serves.

## Adding a file

1. Upload the file into the right folder under `materials/` (for example
   `materials/second-year/first-semester/microbiology/lectures/`).
2. On the subject page, find the section for it and copy an existing row:

```html
<li class="file-row">
  <span class="file-type" data-type="PDF">PDF</span>
  <span class="file-body">
    <span class="file-name" title="exact-file-name.pdf">Readable title</span>
    <span class="file-meta">Lecture &middot; 2.4 MB</span>
  </span>
  <span class="file-actions">
    <a class="btn btn-ghost" href="materials/.../file.pdf" target="_blank" rel="noopener">View</a>
    <a class="btn btn-solid" href="materials/.../file.pdf" download>Download</a>
  </span>
</li>
```

3. Rows that are listed but not uploaded yet use `class="file-row is-pending"` and a
   `<span class="pill">Pending</span>` instead of the two buttons.
4. Update the count in the page header (`N of M files`) and in the `<span class="section-meta">`.

File names are written URL-encoded in `href` (spaces as `%20`, Arabic letters percent-encoded);
GitHub Pages is case-sensitive, so the path must match the file exactly.
