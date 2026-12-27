# imranmz.github.io

Personal portfolio and CV site for **Imran Mazhar** — Public Service Assistant (Front Desk & IT Support) at Punjab Police and B.S. Computer Science student at Multan University of Science and Technology.

Live at **https://imranmz.github.io/**.

## Tech stack

- [Astro 7](https://astro.build) with content collections
- [Tailwind CSS 4](https://tailwindcss.com) via `@tailwindcss/vite`
- Self-hosted fonts (`@fontsource-variable/inter`, `@fontsource/instrument-serif`)
- Dark-first theme with a light mode toggle (persisted in `localStorage`, respects `prefers-color-scheme`)
- No UI framework; small progressive-enhancement script for theme, mobile menu, scroll-spy, reading progress, spotlight glow, reveal, form, and copy-to-clipboard
- Motion is CSS-only (aurora hero blobs, mask-reveal headline, timeline draw-in, skills marquee, scroll cue, film grain) and fully disabled under `prefers-reduced-motion`; content stays visible without JavaScript

## Getting started

Requires Node.js 22.18+ (see `.nvmrc`, currently 24; the CV generator imports `src/data/site.ts` directly using Node's built-in TypeScript stripping).

```bash
npm install
npm run dev      # start dev server at http://localhost:4321
npm run build    # production build into dist/
npm run preview  # preview the production build
npm run check    # astro check (TypeScript + Astro diagnostics)
npm run check:seo
npm run resume        # regenerate public/imran-mazhar-resume.pdf from site content
npm run check:resume  # verify the CV PDF is one page and in sync with site content
```

## Project structure

```text
.github/workflows/deploy.yml   Build, check, and deploy to GitHub Pages on push to main
public/                        Static assets (resume PDF, og-image, favicon, robots, manifest)
public/projects/               Screenshots shown on the project showcase cards
src/
  components/                  Header, Hero, About, ExperienceEducation, Skills,
                               Projects, Certifications, Contact, Footer, Icon
  content/
    about.md                   Bio, imported directly into the About section
    certs/*.md                 Certifications (name, org, date, order)
    projects/*.md              Project cards (see below)
  data/site.ts                 Contact details, nav, experience, education, skills
  layouts/BaseLayout.astro     <head>, SEO/OG tags, JSON-LD, theme init, global script
  pages/index.astro            Single-page portfolio + Person JSON-LD
  pages/404.astro              Custom not-found page
  styles/global.css            Tailwind import, theme tokens, components, motion
scripts/
  check-resume.py              Verifies the CV PDF is one page and matches site content
  check-seo.py                 Post-build checks for metadata, JSON-LD, and project visibility
  push-via-api.mjs             Fallback: upload a branch via GitHub REST API if git is blocked
  make-resume.mjs              Generates public/imran-mazhar-resume.pdf
  resume-data.mjs              Shared CV data loader (site.ts + Markdown collections)
  render_pdf.py                Renders a PDF page to PNG for visual review
  cdp.mjs / probe.mjs / ...    Local headless-Chrome helpers for screenshots and layout checks
```

## Editing content

- **Bio** — `src/content/about.md`
- **Experience, education, skills, contact links** — `src/data/site.ts`
- **Certifications** — add or edit a Markdown file in `src/content/certs/`. New entries are automatically picked up by the page and by the JSON-LD `hasCredential` list.
- **Projects** — add or edit a Markdown file in `src/content/projects/`:

```yaml
---
title: Project name
summary: One or two sentences shown on the card.
tags: [Next.js, TypeScript, Vercel]
demo: https://project.vercel.app   # optional; live deployment
repo: https://github.com/ImranMZ/project
image: /projects/project.jpg       # optional; screenshot under public/projects/
order: 4
draft: false                        # true = kept in the repo but hidden from the site
---
```

Project cards render in two columns with a browser-style frame. When `image` is set the screenshot fills a 16:10 preview and zooms slightly on hover; without it, a gradient monogram is shown. Use a 1280×800 JPEG for best results.

### CV / resume PDF

`public/imran-mazhar-resume.pdf` is not edited by hand. `scripts/make-resume.mjs` builds it from the same sources as the site:

- contact details, experience, education, and skills from `src/data/site.ts`
- live projects from `src/content/projects/` (`draft` entries are skipped, sorted by `order`)
- certifications from `src/content/certs/` (newest `order` first)

After changing any of those files, run `npm run resume` to regenerate the one-page PDF and commit it with the change. `npm run check:resume` (also run against the built `dist/` copy in CI) checks that the PDF is still one page and matches the current source data, clickable links, live-only project visibility, and certification dates — so a forgotten regeneration fails the deploy.

### Project visibility policy

Only projects that are live (working deployment, e.g. Vercel, and a GitHub repository) are shown. Projects still in development stay in `src/content/projects/` with `draft: true`; once a project is deployed, add `demo`/`repo` and set `draft: false` (or remove the field).

Currently visible: **Virtual Museum**, **SafeSafar**, **Kinetic Lyrics**. Hidden drafts: MUST Portal Redesign, Web Counter Monitor, JobHive AI, Student Record System. The CV lists only live projects too. SafePath Pakistan was removed from the site, and both `scripts/check-seo.py` (HTML) and `scripts/check-resume.py` (CV PDF) fail the build if it reappears.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which runs `npm ci`, `npm run check`, `npm run build`, `python scripts/check-seo.py`, `python scripts/check-resume.py dist/imran-mazhar-resume.pdf`, and deploys `dist/` to GitHub Pages using the official Pages actions. The repository's Pages source must be set to **GitHub Actions**.

If `git push` itself is blocked on your network, `scripts/push-via-api.mjs` can upload files through the GitHub REST API instead (`GITHUB_TOKEN` with `repo` scope required).

## License

Personal site — content and images belong to Imran Mazhar.
