#!/usr/bin/env node
/**
 * build-index.js
 *
 * Scans msu-content/content/events/ and msu-content/content/notices/ for
 * individual .md files, extracts their frontmatter, and writes index.json
 * into each directory. Run this script whenever new entries are added.
 *
 * Usage:
 *   node scripts/build-index.js
 *
 * This script is also run automatically by GitHub Actions on every push to main
 * that touches msu-content/content/events/, msu-content/content/notices/,
 * msu-web/, scripts/, or the deploy workflow itself.
 */

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'fs';
import { join, basename, dirname } from 'path';
import { fileURLToPath } from 'url';
import matter from 'gray-matter';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot   = join(__dirname, '..');
const contentRoot = join(repoRoot, 'msu-content', 'content');

// ─── Helpers ────────────────────────────────────────────────────────────────

/**
 * Read all .md files in a directory (non-recursive) and return parsed entries.
 * Files named "header.md" or starting with "_" are skipped.
 */
function readEntries(dir) {
  if (!existsSync(dir)) {
    console.warn(`[build-index] Directory not found, skipping: ${dir}`);
    return [];
  }

  return readdirSync(dir)
    .filter(f => f.endsWith('.md') && !f.startsWith('_') && f !== 'header.md')
    .map(filename => {
      const slug = basename(filename, '.md');
      const raw  = readFileSync(join(dir, filename), 'utf-8');
      const { data, content } = matter(raw);
      const hasBody = Boolean(content && content.trim().length > 0);
      return { slug, hasBody, ...data };
    })
    .sort((a, b) => {
      // Sort by date descending (handles both Date objects and ISO strings).
      const ta = a.date ? new Date(a.date).getTime() : NaN;
      const tb = b.date ? new Date(b.date).getTime() : NaN;
      if (!Number.isNaN(tb) && !Number.isNaN(ta) && tb !== ta) {
        return tb - ta;
      }
      const da = String(a.date || '');
      const db = String(b.date || '');
      return db.localeCompare(da);
    });
}

/**
 * Write a JSON index file and log the result.
 */
function writeIndex(filepath, data) {
  writeFileSync(filepath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
  console.log(`[build-index] ✓ Wrote ${filepath.replace(repoRoot, '').replace(/\\/g, '/')}`);
}

// ─── Events ─────────────────────────────────────────────────────────────────

const eventsDir = join(contentRoot, 'events');

// Read header metadata from events.md, or an optional header.md, or use defaults.
let eventsHeader = {
  title: 'Events & Programs',
  subtitle: 'Join us in our upcoming activities, cultural programs, and academic meets. Explore our past events.',
};
const eventsHeaderPaths = [
  join(contentRoot, 'events.md'),
  join(eventsDir, 'header.md'),
];
for (const p of eventsHeaderPaths) {
  if (existsSync(p)) {
    const { data } = matter(readFileSync(p, 'utf-8'));
    if (data.header) {
      eventsHeader = data.header;
      break;
    }
  }
}

const allEvents = readEntries(eventsDir);

// Automatically compute event status (upcoming, ongoing, past) based on fromDate & toDate
const todayStr = new Date().toISOString().slice(0, 10); // 'YYYY-MM-DD'
allEvents.forEach(event => {
  const rawFrom = event.fromDate || event.date;
  const rawTo = event.toDate || rawFrom;

  // Sync date property for backwards compatibility
  if (!event.date && event.fromDate) {
    event.date = event.fromDate;
  }
  if (!event.fromDate && event.date) {
    event.fromDate = event.date;
  }

  const fromStr = String(rawFrom || '').trim();
  const toStr = String(rawTo || '').trim();

  if (/ongoing/i.test(fromStr) || /ongoing/i.test(toStr) || /academic year/i.test(fromStr)) {
    event.status = 'ongoing';
  } else if (/^\d{4}-\d{2}-\d{2}/.test(fromStr) || /^\d{4}-\d{2}-\d{2}/.test(toStr)) {
    const fromIso = fromStr.slice(0, 10);
    const toIso = toStr ? toStr.slice(0, 10) : fromIso;

    if (toIso < todayStr) {
      event.status = 'past';
    } else if (fromIso > todayStr) {
      event.status = 'upcoming';
    } else {
      event.status = 'ongoing';
    }
  }
});

writeIndex(join(eventsDir, 'index.json'), {
  header: eventsHeader,
  events: allEvents,
});

// ─── Notices ─────────────────────────────────────────────────────────────────

const noticesDir = join(contentRoot, 'notices');

let noticesHeader = {
  tag: 'OFFICIAL PRESS & ANNOUNCEMENT HUB',
  title: 'Notice and Press Releases',
  subtitle:
    'Verify official circulars, download press kits, access event schedules, and stay informed on scholarship notifications.',
};
const noticesHeaderPaths = [
  join(contentRoot, 'notices.md'),
  join(noticesDir, 'header.md'),
];
for (const p of noticesHeaderPaths) {
  if (existsSync(p)) {
    const { data } = matter(readFileSync(p, 'utf-8'));
    if (data.header) {
      noticesHeader = data.header;
      break;
    }
  }
}

const allNotices = readEntries(noticesDir);

writeIndex(join(noticesDir, 'index.json'), {
  header: noticesHeader,
  notices: allNotices,
});

// ─── Leadership Tenures ──────────────────────────────────────────────────────

const leadershipDir = join(contentRoot, 'leadership');

let leadershipHeader = {
  title: 'Executive Council',
  subtitle: 'Central Executive Council leadership and office bearers.',
};
const leadershipHeaderPaths = [
  join(contentRoot, 'leadership.md'),
  join(leadershipDir, 'header.md'),
];
for (const p of leadershipHeaderPaths) {
  if (existsSync(p)) {
    const { data } = matter(readFileSync(p, 'utf-8'));
    if (data.header) {
      leadershipHeader = data.header;
      break;
    }
  }
}

const allTenures = readEntries(leadershipDir).sort((a, b) => {
  if (Boolean(a.isActive) !== Boolean(b.isActive)) {
    return a.isActive ? -1 : 1;
  }
  const ta = String(a.tenure || a.slug || '');
  const tb = String(b.tenure || b.slug || '');
  return tb.localeCompare(ta);
});

writeIndex(join(leadershipDir, 'index.json'), {
  header: leadershipHeader,
  tenures: allTenures,
});

// ─── Scholarships (Year-wise) ────────────────────────────────────────────────

const scholarshipsDir = join(contentRoot, 'scholarships');

let scholarshipsHeader = {
  title: 'Scholarships',
  subtitle: 'Directory of scholarship recipients and sponsors across schools.',
};
const scholarshipsHeaderPaths = [
  join(contentRoot, 'scholarships.md'),
  join(scholarshipsDir, 'header.md'),
];
for (const p of scholarshipsHeaderPaths) {
  if (existsSync(p)) {
    const { data } = matter(readFileSync(p, 'utf-8'));
    if (data.header) {
      scholarshipsHeader = data.header;
      break;
    }
  }
}

const allScholarshipYears = readEntries(scholarshipsDir).sort((a, b) => {
  const ya = String(a.year || a.slug || '');
  const yb = String(b.year || b.slug || '');
  return yb.localeCompare(ya, undefined, { numeric: true });
});

writeIndex(join(scholarshipsDir, 'index.json'), {
  header: scholarshipsHeader,
  years: allScholarshipYears,
});

// ─── Unified Search Index ─────────────────────────────────────────────────────

const readFrontmatter = (filename) => {
  const fullPath = join(contentRoot, filename);
  if (!existsSync(fullPath)) return {};
  return matter(readFileSync(fullPath, 'utf-8')).data || {};
};

const searchItems = [];

// 1. Events
allEvents.forEach((ev) => {
  searchItems.push({
    id: `event-${ev.slug}`,
    category: 'Events',
    title: ev.title || ev.slug,
    snippet: ev.snippet || ev.description || '',
    keywords: [ev.location, ev.status, ev.fromDate, ev.date].filter(Boolean).join(' '),
    url: ev.hasBody ? `/events/${ev.slug}` : '/events',
  });
});

// 2. Notices
allNotices.forEach((n) => {
  searchItems.push({
    id: `notice-${n.slug}`,
    category: 'Notices',
    title: n.title || n.slug,
    snippet: n.snippet || '',
    keywords: [n.ref, n.category, n.date].filter(Boolean).join(' '),
    url: n.hasBody ? `/notices/${n.slug}` : '/notices',
  });
});

// 3. Job Vacancies
const jobsData = readFrontmatter('jobs.md');
(jobsData.jobs || []).forEach((job, idx) => {
  searchItems.push({
    id: `job-${idx}`,
    category: 'Job Vacancies',
    title: job.title || '',
    snippet: job.description || job.department || '',
    keywords: [job.department, job.deadline].filter(Boolean).join(' '),
    url: '/students?tab=jobs',
  });
});

// 4. Competitive Exams
const examsData = readFrontmatter('exams.md');
(examsData.exams || []).forEach((exam, idx) => {
  searchItems.push({
    id: `exam-${idx}`,
    category: 'Competitive Exams',
    title: exam.title || '',
    snippet: exam.description || '',
    keywords: [exam.category, exam.openingDate, exam.closingDate].filter(Boolean).join(' '),
    url: '/students?tab=exams',
  });
});

writeIndex(join(contentRoot, 'search-index.json'), {
  generatedAt: new Date().toISOString(),
  items: searchItems.filter((item) => item.title),
});

// ─── Sitemap & Robots (sitemap.xml, robots.txt) ─────────────────────────────

const SITE_ORIGIN = (process.env.VITE_SITE_URL || 'https://maostudentsunion.in').replace(/\/+$/, '');
const staticRoutes = [
  '/',
  '/about',
  '/leadership',
  '/notices',
  '/events',
  '/students',
  '/contact',
];
const dynamicRoutes = [
  ...allEvents.filter((e) => e.hasBody).map((e) => `/events/${e.slug}`),
  ...allNotices.filter((n) => n.hasBody).map((n) => `/notices/${n.slug}`),
];
const allSitemapUrls = [...staticRoutes, ...dynamicRoutes];
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allSitemapUrls
  .map((route) => `  <url><loc>${SITE_ORIGIN}${route}</loc></url>`)
  .join('\n')}\n</urlset>\n`;
const sitemapPath = join(repoRoot, 'msu-web', 'public', 'sitemap.xml');
writeFileSync(sitemapPath, sitemapXml, 'utf-8');
console.log(`[build-index] ✓ Wrote ${sitemapPath.replace(repoRoot, '').replace(/\\/g, '/')}`);

const robotsTxt = `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`;
const robotsPath = join(repoRoot, 'msu-web', 'public', 'robots.txt');
writeFileSync(robotsPath, robotsTxt, 'utf-8');
console.log(`[build-index] ✓ Wrote ${robotsPath.replace(repoRoot, '').replace(/\\/g, '/')}`);

console.log('[build-index] Done.');

