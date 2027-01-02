#!/usr/bin/env node
/**
 * Enterprise Static SEO, Identity, JSON-LD & Sitemap Validator
 * Runs in CI (GitHub Actions) and locally with zero external dependencies.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE_URL = 'https://imsuleman-10.github.io';
const CANONICAL_PERSON_ID = 'https://suleman-zaheer.vercel.app/#person';
const CANONICAL_LINKEDIN = 'https://www.linkedin.com/in/suleman-zaheer/';

const INDEXABLE_PAGES = [
  { file: 'index.html', canonical: `${SITE_URL}/` },
  { file: 'about/index.html', canonical: `${SITE_URL}/about/` },
  { file: 'wiki/index.html', canonical: `${SITE_URL}/wiki/` },
  { file: 'photos/index.html', canonical: `${SITE_URL}/photos/` },
  { file: 'cv/index.html', canonical: `${SITE_URL}/cv/` },
];

const BANNED_PATTERNS = [
  { name: 'Mughal reference', regex: /mughal|مغل/i },
  { name: 'Legacy LinkedIn URL', regex: /linkedin\.com\/in\/suleman-zaheer-mughal/i },
  { name: 'Legacy KP/Wikidata ID', regex: /6I6KOuquAZpN6338o|5S99g08BEkqi7e7A4|j0K9K8w1tURhADzbF|D7VnPz150BgPKbR95|7pSJGxt6cDvVcbPWU|Q142242646/ },
  { name: 'Outdated book slug', regex: /revolution-in-religions/i },
];

const errors = [];
const warnings = [];

function fail(msg) {
  errors.push(msg);
}
function warn(msg) {
  warnings.push(msg);
}

// 1. Validate indexable HTML pages: title, description, canonical, OG, Twitter, robots, JSON-LD
const titles = new Map();
const descriptions = new Map();

for (const page of INDEXABLE_PAGES) {
  const fullPath = path.join(ROOT, page.file);
  if (!fs.existsSync(fullPath)) {
    fail(`Missing indexable page: ${page.file}`);
    continue;
  }
  const html = fs.readFileSync(fullPath, 'utf8');

  // Title check
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  if (!titleMatch || !titleMatch[1].trim()) {
    fail(`${page.file}: missing <title>`);
  } else {
    const t = titleMatch[1].trim();
    if (titles.has(t)) fail(`${page.file}: duplicate <title> also in ${titles.get(t)}`);
    titles.set(t, page.file);
  }

  // Meta description check
  const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i);
  if (!descMatch || !descMatch[1].trim()) {
    fail(`${page.file}: missing meta description`);
  } else {
    const d = descMatch[1].trim();
    if (descriptions.has(d)) fail(`${page.file}: duplicate meta description also in ${descriptions.get(d)}`);
    descriptions.set(d, page.file);
  }

  // Canonical check
  const canonMatch = html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i);
  if (!canonMatch) {
    fail(`${page.file}: missing canonical link`);
  } else if (canonMatch[1] !== page.canonical) {
    fail(`${page.file}: canonical mismatch (got ${canonMatch[1]}, expected ${page.canonical})`);
  }

  // Deprecated meta keywords check
  if (/<meta[^>]*name=["']keywords["']/i.test(html)) {
    warn(`${page.file}: contains deprecated <meta name="keywords">`);
  }

  // OG & Twitter check
  if (!/<meta[^>]*property=["']og:title["']/i.test(html)) fail(`${page.file}: missing og:title`);
  if (!/<meta[^>]*property=["']og:url["']/i.test(html)) fail(`${page.file}: missing og:url`);
  if (!/<meta[^>]*name=["']twitter:card["']/i.test(html)) fail(`${page.file}: missing twitter:card`);

  // Must NOT be noindex
  if (/<meta[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html)) {
    fail(`${page.file}: indexable page is mistakenly marked noindex`);
  }

  // JSON-LD parsing & @id consistency
  const ldRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  let blockCount = 0;
  let foundCanonicalPerson = false;

  while ((match = ldRegex.exec(html)) !== null) {
    blockCount++;
    try {
      const parsed = JSON.parse(match[1].trim());
      const walk = (node) => {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) {
          node.forEach(walk);
          return;
        }
        if (node['@type'] === 'Person') {
          if (node['@id'] === CANONICAL_PERSON_ID) {
            foundCanonicalPerson = true;
            if (node.name && node.name !== 'Suleman Zaheer') {
              fail(`${page.file}: canonical Person name is "${node.name}", expected "Suleman Zaheer"`);
            }
          } else if (node['@id'] === `${SITE_URL}/#person`) {
            fail(`${page.file}: contradictory Person @id "${node['@id']}" (use ${CANONICAL_PERSON_ID})`);
          }
        }
        Object.values(node).forEach(walk);
      };
      walk(parsed);
    } catch (e) {
      fail(`${page.file}: invalid JSON-LD block #${blockCount}: ${e.message}`);
    }
  }
  if (blockCount === 0) fail(`${page.file}: missing JSON-LD script block`);
  if (!foundCanonicalPerson) warn(`${page.file}: does not define/reference canonical Person @id`);

  // Canonical LinkedIn presence
  if (!html.includes(CANONICAL_LINKEDIN)) {
    warn(`${page.file}: canonical LinkedIn URL not found in HTML`);
  }
}

// 2. Ensure legacy-backup/index.html is noindex
const legacyPath = path.join(ROOT, 'legacy-backup/index.html');
if (fs.existsSync(legacyPath)) {
  const legacyHtml = fs.readFileSync(legacyPath, 'utf8');
  if (!/<meta[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(legacyHtml)) {
    fail('legacy-backup/index.html: must have noindex, nofollow');
  }
}

// 3. Validate .well-known/entity.json
const entityPath = path.join(ROOT, '.well-known/entity.json');
if (!fs.existsSync(entityPath)) {
  fail('Missing .well-known/entity.json');
} else {
  try {
    JSON.parse(fs.readFileSync(entityPath, 'utf8'));
  } catch (e) {
    fail(`.well-known/entity.json: invalid JSON: ${e.message}`);
  }
}

// 4. Validate robots.txt
const robotsPath = path.join(ROOT, 'robots.txt');
if (!fs.existsSync(robotsPath)) {
  fail('Missing robots.txt');
} else {
  const robots = fs.readFileSync(robotsPath, 'utf8');
  if (!robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) {
    fail(`robots.txt: missing Sitemap: ${SITE_URL}/sitemap.xml`);
  }
  if (/^Disallow:\s*\/assets\//im.test(robots)) {
    fail('robots.txt: must not disallow /assets/');
  }
}

// 5. Validate sitemap.xml
const sitemapPath = path.join(ROOT, 'sitemap.xml');
if (!fs.existsSync(sitemapPath)) {
  fail('Missing sitemap.xml');
} else {
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  if (!xml.startsWith('<?xml') || !xml.includes('<urlset') || !xml.includes('</urlset>')) {
    fail('sitemap.xml: malformed XML wrapper');
  }
  const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  if (locs.length === 0) fail('sitemap.xml: contains no URLs');
  const seenLocs = new Set();
  for (const loc of locs) {
    if (!loc.startsWith('https://')) fail(`sitemap.xml: non-HTTPS loc: ${loc}`);
    if (seenLocs.has(loc)) fail(`sitemap.xml: duplicate loc: ${loc}`);
    if (loc.includes('legacy-backup')) fail(`sitemap.xml: must exclude legacy-backup: ${loc}`);
    if (loc.includes('/faq')) fail(`sitemap.xml: must exclude noindex FAQ: ${loc}`);
    seenLocs.add(loc);
  }
}

// 6. Validate AI discovery files exist
for (const doc of ['llms.txt', 'llms-full.txt', 'agents.md', 'README.md', 'KEYWORDS.md']) {
  if (!fs.existsSync(path.join(ROOT, doc))) {
    fail(`Missing required root documentation file: ${doc}`);
  }
}

// 7. Recursive identity / banned text scan (text files only)
const SKIP_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.pdf', '.woff2', '.ico', '.gif', '.svg']);
function scanDir(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanDir(full);
    } else {
      const ext = path.extname(entry.name).toLowerCase();
      if (SKIP_EXT.has(ext)) continue;
      const rel = path.relative(ROOT, full).replace(/\\/g, '/');
      if (rel === 'scripts/validate-seo.js') continue; // contains regex definitions
      const txt = fs.readFileSync(full, 'utf8');
      for (const pat of BANNED_PATTERNS) {
        if (pat.regex.test(txt)) {
          fail(`${rel}: contains disallowed ${pat.name}`);
        }
      }
    }
  }
}
scanDir(ROOT);

// Output summary
console.log(`Checked ${INDEXABLE_PAGES.length} indexable pages + robots.txt + sitemap.xml + entity.json.`);
if (warnings.length) {
  console.log(`\nWARNINGS (${warnings.length}):`);
  warnings.forEach((w) => console.log('  [WARN]', w));
}
if (errors.length) {
  console.error(`\nERRORS (${errors.length}):`);
  errors.forEach((e) => console.error('  [FAIL]', e));
  process.exit(1);
}
console.log('\nALL SEO, IDENTITY, JSON-LD & SITEMAP CHECKS PASSED.');
