# Suleman Zaheer — Official Portfolio & Entity Hub (`imsuleman-10.github.io`)

Official static GitHub Pages website for **Suleman Zaheer** (`سلیمان ظہیر`) — Pakistani Software Engineer, Systems Architect, Founder of **SAMStack Tech**, Creator of **SamToolbox**, and BS Computer Science student at **UET Lahore**.

- **Live Website:** https://imsuleman-10.github.io/
- **Primary Entity Home (`@id`):** https://suleman-zaheer.vercel.app/#person
- **Official LinkedIn:** https://www.linkedin.com/in/suleman-zaheer/
- **GitHub:** https://github.com/imsuleman-10
- **Google Knowledge Panel Reference:** https://share.google/aC8rV9kKDCXHLsnBX

## Hosting & Architecture

- **Platform:** GitHub Pages (static HTML/CSS/JS, served directly from the **repository root** with `.nojekyll`).
- **No backend / no SSR:** All SEO, JSON-LD structured data, sitemaps, `robots.txt`, AI manifests, and validation run purely statically and via GitHub Actions.

### Published Indexable Routes

| Route | File | Purpose | Indexing |
|---|---|---|---|
| `/` | `index.html` | Primary portfolio, GitHub contributions chart, projects, FAQ, contact | `index, follow` |
| `/about/` | `about/index.html` | Biographical dossier, stack, shuffleable 4-photo archive | `index, follow` |
| `/wiki/` | `wiki/index.html` | Encyclopedic biography, career, entity dossier | `index, follow` |
| `/photos/` | `photos/index.html` | Photographic archive & image indexing gallery | `index, follow` |
| `/cv/` | `cv/index.html` | Print-ready editorial Curriculum Vitae | `index, follow` |

### Non-Indexable / Archived Files

- `legacy-backup/index.html` — Archived legacy backup marked `noindex, nofollow` and excluded from `sitemap.xml`.
- Book FAQ (`https://suleman-zaheer.vercel.app/books/evolution-in-religion/faq`) lives on the companion Entity Home site with `noindex, follow` (AI/research reference only; not listed in `sitemap.xml`).

## SEO, GEO, AEO & LLMO Files

- `sitemap.xml` — Static XML sitemap of all 5 canonical public routes (auto-generated via `scripts/generate-sitemap.js`).
- `sitemap-images.xml` — Static image sitemap for verified portraits.
- `robots.txt` — Search & AI crawler directives (allows `/assets/`, `/md/`, `/llms.txt`, `/agents.md`; references both sitemaps).
- `.well-known/entity.json` — Machine-readable entity graph (JSON-LD).
- `llms.txt` & `llms-full.txt` — Structured LLM discovery manifests.
- `agents.md` — Agent & entity governance guidelines.
- `md/*.md` — Clean Markdown twins for key routes and *Evolution in Religion*.
- `KEYWORDS.md` — Maintained keyword research clusters.

## Automated Validation (Local & GitHub Actions)

Run locally with Node.js (zero npm dependencies required):

```bash
node scripts/generate-sitemap.js
node scripts/validate-seo.js
```

GitHub Actions workflow: `.github/workflows/seo-validation.yml` automatically validates XML syntax, `robots.txt`, canonical tags, unique titles/descriptions, JSON-LD syntax, `Person @id` consistency, and ensures zero banned legacy identity references or outdated book slugs.

## Identity Rules

- **Primary `name`:** `Suleman Zaheer`
- **Primary `jobTitle`:** `Software Engineer`
- **Organization:** `SAMStack Tech` (`https://samstack-crm.vercel.app/#organization`)
- **Canonical LinkedIn:** `https://www.linkedin.com/in/suleman-zaheer/`
- **Never** assign legacy/incorrect surnames as primary name, legal name, title, or URL slug.
