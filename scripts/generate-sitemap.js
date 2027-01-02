#!/usr/bin/env node
/**
 * Static Sitemap Generator for https://imsuleman-10.github.io/
 * Reads the real, deployed HTML route inventory and writes sitemap.xml
 * to the repository root (GitHub Pages published root).
 *
 * Excludes:
 *  - legacy-backup/ (archived, noindex)
 *  - any page containing <meta name="robots" content="...noindex...">
 *  - duplicate URLs
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE_URL = 'https://imsuleman-10.github.io';

const ROUTES = [
  {
    file: 'index.html',
    url: `${SITE_URL}/`,
    changefreq: 'weekly',
    priority: '1.0',
    hreflang: ['x-default', 'en', 'en-PK', 'en-US', 'en-GB', 'ur', 'ur-PK'],
  },
  {
    file: 'about/index.html',
    url: `${SITE_URL}/about/`,
    changefreq: 'monthly',
    priority: '0.9',
    hreflang: ['x-default', 'en', 'en-PK', 'ur'],
  },
  {
    file: 'wiki/index.html',
    url: `${SITE_URL}/wiki/`,
    changefreq: 'weekly',
    priority: '0.95',
    hreflang: ['x-default', 'en', 'en-PK', 'ur'],
  },
  {
    file: 'photos/index.html',
    url: `${SITE_URL}/photos/`,
    changefreq: 'monthly',
    priority: '0.9',
    hreflang: ['x-default', 'en', 'en-PK', 'ur'],
  },
  {
    file: 'cv/index.html',
    url: `${SITE_URL}/cv/`,
    changefreq: 'monthly',
    priority: '0.9',
    hreflang: ['x-default', 'en', 'en-PK'],
  },
];

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getLastMod(filePath) {
  const stat = fs.statSync(filePath);
  return stat.mtime.toISOString().split('T')[0] + 'T00:00:00+00:00';
}

const seen = new Set();
const entries = [];

for (const route of ROUTES) {
  const fullPath = path.join(ROOT, route.file);
  if (!fs.existsSync(fullPath)) {
    console.error(`ERROR: Route file missing: ${route.file}`);
    process.exit(1);
  }
  if (!route.url.startsWith('https://')) {
    console.error(`ERROR: Non-HTTPS URL: ${route.url}`);
    process.exit(1);
  }
  if (seen.has(route.url)) {
    console.error(`ERROR: Duplicate URL in route inventory: ${route.url}`);
    process.exit(1);
  }
  const html = fs.readFileSync(fullPath, 'utf8');
  if (/<meta[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html)) {
    console.log(`SKIP (noindex): ${route.url}`);
    continue;
  }
  seen.add(route.url);

  const lastmod = getLastMod(fullPath);
  const altLinks = (route.hreflang || [])
    .map(
      (lang) =>
        `    <xhtml:link rel="alternate" hreflang="${escapeXml(lang)}" href="${escapeXml(route.url)}"/>`
    )
    .join('\n');

  entries.push(
    [
      '  <url>',
      `    <loc>${escapeXml(route.url)}</loc>`,
      `    <lastmod>${escapeXml(lastmod)}</lastmod>`,
      `    <changefreq>${escapeXml(route.changefreq)}</changefreq>`,
      `    <priority>${escapeXml(route.priority)}</priority>`,
      altLinks,
      '  </url>',
    ]
      .filter(Boolean)
      .join('\n')
  );
}

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
  '        xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  entries.join('\n\n'),
  '</urlset>',
  '',
].join('\n');

const outPath = path.join(ROOT, 'sitemap.xml');
fs.writeFileSync(outPath, xml, 'utf8');
console.log(`Generated ${outPath} with ${entries.length} canonical URLs.`);
