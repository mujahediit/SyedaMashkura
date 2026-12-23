/**
 * Zero-dependency CMS content compiler for Dr. Syeda Mashkura Hasaniya's website.
 *
 * Reads CMS-managed JSON & Markdown files from content/, filters out drafts,
 * compiles window.SITE_DATA into js/data.js, generates SEO-friendly static
 * article pages under articles/<slug>.html, and updates sitemap.xml.
 *
 * Usage: node scripts/build-content.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'content');
const ARTICLES_OUT_DIR = path.join(ROOT, 'articles');

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeAssetPath(p) {
  if (!p) return '';
  const trimmed = String(p).trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return trimmed.replace(/^\/+/, '');
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'item';
}

function readJson(relPath, fallback = {}) {
  const full = path.join(CONTENT_DIR, relPath);
  if (!fs.existsSync(full)) return fallback;
  return JSON.parse(fs.readFileSync(full, 'utf8'));
}

function readJsonCollection(dirName) {
  const dir = path.join(CONTENT_DIR, dirName);
  if (!fs.existsSync(dir)) return [];
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort();

  const items = [];
  for (const file of files) {
    const raw = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    if (raw.draft === true) continue;
    const baseSlug = file.replace(/\.json$/i, '');
    items.push({
      _file: file,
      _slug: baseSlug,
      ...raw,
    });
  }

  items.sort((a, b) => {
    const ao = typeof a.order === 'number' ? a.order : 999;
    const bo = typeof b.order === 'number' ? b.order : 999;
    if (ao !== bo) return ao - bo;
    return a._file.localeCompare(b._file);
  });

  return items;
}

/* -------------------------------------------------------------------------- */
/* YouTube URL Parsing                                                        */
/* -------------------------------------------------------------------------- */

function parseYouTubeUrl(urlStr) {
  const result = {
    playlistId: '',
    videoId: '',
    externalUrl: String(urlStr || '').trim(),
    embedUrl: '',
    defaultThumb: '',
  };
  if (!result.externalUrl) return result;

  try {
    const u = new URL(result.externalUrl);
    const list = u.searchParams.get('list');
    const v = u.searchParams.get('v');
    const shortsMatch = u.pathname.match(/\/shorts\/([a-zA-Z0-9_-]{6,})/);
    const embedMatch = u.pathname.match(/\/embed\/([a-zA-Z0-9_-]{6,})/);
    const shortHost = u.hostname.includes('youtu.be')
      ? u.pathname.replace(/^\/+/, '').split('/')[0]
      : '';

    if (list) {
      result.playlistId = list;
      result.embedUrl = `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(list)}`;
    }
    const vid = v || (shortsMatch && shortsMatch[1]) || (embedMatch && embedMatch[1]) || shortHost || '';
    if (vid) {
      result.videoId = vid;
      if (!result.embedUrl) {
        result.embedUrl = `https://www.youtube.com/embed/${encodeURIComponent(vid)}`;
      }
      result.defaultThumb = `https://i.ytimg.com/vi/${encodeURIComponent(vid)}/hqdefault.jpg`;
    }
  } catch {
    // Keep externalUrl as-is if non-standard URL
  }
  return result;
}

/* -------------------------------------------------------------------------- */
/* Minimal YAML Frontmatter + Markdown Parser                                 */
/* -------------------------------------------------------------------------- */

function unquoteYaml(val) {
  const s = val.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1).replace(/\\"/g, '"').replace(/\\n/g, '\n');
  }
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s === 'null' || s === '~') return '';
  return s;
}

function parseFrontmatter(content) {
  const normalized = content.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { data: {}, body: normalized };
  }
  const endIdx = normalized.indexOf('\n---\n', 4);
  const endIdxEof = endIdx === -1 && normalized.endsWith('\n---') ? normalized.length - 4 : endIdx;
  if (endIdxEof === -1) {
    return { data: {}, body: normalized };
  }

  const fmText = normalized.slice(4, endIdxEof);
  const body = normalized.slice(endIdxEof + 5).trim();
  const data = {};
  let currentKey = null;

  for (const line of fmText.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const listMatch = line.match(/^\s*-\s+(.*)$/);
    if (listMatch && currentKey) {
      if (!Array.isArray(data[currentKey])) data[currentKey] = [];
      data[currentKey].push(unquoteYaml(listMatch[1]));
      continue;
    }
    const kvMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kvMatch) {
      const key = kvMatch[1];
      const rawVal = kvMatch[2].trim();
      currentKey = key;
      if (rawVal === '') {
        data[key] = [];
      } else if (rawVal.startsWith('[') && rawVal.endsWith(']')) {
        const inner = rawVal.slice(1, -1).trim();
        data[key] = inner ? inner.split(',').map((item) => unquoteYaml(item)) : [];
      } else {
        data[key] = unquoteYaml(rawVal);
      }
    }
  }

  return { data, body };
}

function isRtlText(text) {
  const arabicChars = (text.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g) || []).length;
  const latinChars = (text.match(/[A-Za-z]/g) || []).length;
  return arabicChars > latinChars && arabicChars >= 4;
}

function renderInlineMarkdown(text) {
  let out = escHtml(text);
  // Images: ![alt](src)
  out = out.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) => {
    const cleanSrc = normalizeAssetPath(src);
    const resolved = /^https?:\/\//i.test(cleanSrc) ? cleanSrc : `../${cleanSrc}`;
    return `<img src="${escHtml(resolved)}" alt="${alt}" loading="lazy" decoding="async" />`;
  });
  // Links: [label](url)
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
    const isExt = /^https?:\/\//i.test(url);
    const attrs = isExt ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${escHtml(url)}"${attrs}>${label}</a>`;
  });
  // Inline code
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Bold + Italic
  out = out.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
  // Bold
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Italic
  out = out.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');
  return out;
}

function markdownToHtml(md) {
  const lines = String(md || '').replace(/\r\n/g, '\n').split('\n');
  const html = [];
  let inUl = false;
  let inOl = false;
  let inQuote = false;
  let paraBuf = [];

  function flushPara() {
    if (paraBuf.length === 0) return;
    const text = paraBuf.join(' ').trim();
    if (text) {
      const dirAttr = isRtlText(text) ? ' dir="rtl" class="rtl-prose"' : '';
      html.push(`<p${dirAttr}>${renderInlineMarkdown(text)}</p>`);
    }
    paraBuf = [];
  }

  function closeLists() {
    if (inUl) {
      html.push('</ul>');
      inUl = false;
    }
    if (inOl) {
      html.push('</ol>');
      inOl = false;
    }
  }

  function closeQuote() {
    if (inQuote) {
      html.push('</blockquote>');
      inQuote = false;
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushPara();
      closeLists();
      closeQuote();
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      flushPara();
      closeLists();
      closeQuote();
      html.push('<hr />');
      continue;
    }

    const headingMatch = line.match(/^(#{1,4})\s+(.*)$/);
    if (headingMatch) {
      flushPara();
      closeLists();
      closeQuote();
      const level = Math.min(Math.max(headingMatch[1].length + 1, 2), 4);
      const text = headingMatch[2].trim();
      const dirAttr = isRtlText(text) ? ' dir="rtl" class="rtl-prose"' : '';
      html.push(`<h${level}${dirAttr}>${renderInlineMarkdown(text)}</h${level}>`);
      continue;
    }

    const quoteMatch = line.match(/^>\s?(.*)$/);
    if (quoteMatch) {
      flushPara();
      closeLists();
      if (!inQuote) {
        html.push('<blockquote>');
        inQuote = true;
      }
      const text = quoteMatch[1].trim();
      const dirAttr = isRtlText(text) ? ' dir="rtl" class="rtl-prose"' : '';
      html.push(`<p${dirAttr}>${renderInlineMarkdown(text)}</p>`);
      continue;
    } else {
      closeQuote();
    }

    const ulMatch = line.match(/^[-*+]\s+(.*)$/);
    if (ulMatch) {
      flushPara();
      if (inOl) {
        html.push('</ol>');
        inOl = false;
      }
      if (!inUl) {
        html.push('<ul>');
        inUl = true;
      }
      html.push(`<li>${renderInlineMarkdown(ulMatch[1].trim())}</li>`);
      continue;
    }

    const olMatch = line.match(/^\d+\.\s+(.*)$/);
    if (olMatch) {
      flushPara();
      if (inUl) {
        html.push('</ul>');
        inUl = false;
      }
      if (!inOl) {
        html.push('<ol>');
        inOl = true;
      }
      html.push(`<li>${renderInlineMarkdown(olMatch[1].trim())}</li>`);
      continue;
    }

    closeLists();
    paraBuf.push(line);
  }

  flushPara();
  closeLists();
  closeQuote();
  return html.join('\n');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr);
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/* -------------------------------------------------------------------------- */
/* Static Article HTML Generator                                              */
/* -------------------------------------------------------------------------- */

function buildArticleHtmlPage(article) {
  const categories = (article.categories || [])
    .map((c) => `<span class="badge badge-neutral">${escHtml(c)}</span>`)
    .join(' ');
  const dateLabel = formatDate(article.date);
  const featuredImgHtml = article.featuredImage
    ? `<figure class="article-featured-figure">
         <img src="../${escHtml(article.featuredImage)}" alt="${escHtml(article.title)}" loading="eager" decoding="async" />
       </figure>`
    : '';
  const ogImage = article.featuredImage
    ? `../${article.featuredImage}`
    : '../images/hero-academic-desk.jpg';

  return `<!doctype html>
<html lang="en" dir="ltr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escHtml(article.title)} | Dr. Syeda Mashkura Hasaniya</title>
    <meta name="description" content="${escHtml(article.excerpt || article.title)}" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${escHtml(article.title)}" />
    <meta property="og:description" content="${escHtml(article.excerpt || article.title)}" />
    <meta property="og:image" content="${escHtml(ogImage)}" />
    <link rel="icon" type="image/svg+xml" href="../favicon.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,400;1,500&family=Inter:wght@400;500;600&family=Noto+Naskh+Arabic:wght@400;600;700&family=Noto+Nastaliq+Urdu:wght@400;600&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="../css/styles.css" />
  </head>
  <body data-page="articles" data-root="../">
    <div id="site-header-slot"></div>

    <main id="main-content">
      <section class="page-banner">
        <div class="container-narrow">
          <a href="../articles.html" class="section-header-link" style="margin-bottom:0.85rem;display:inline-flex;">&larr; Back to Articles</a>
          <div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.75rem;">${categories}</div>
          <h1>${escHtml(article.title)}</h1>
          <div class="article-byline">
            <span>By <strong>${escHtml(article.author)}</strong></span>
            ${dateLabel ? `<span>&middot;</span><time datetime="${escHtml(article.date)}">${escHtml(dateLabel)}</time>` : ''}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container-narrow">
          <article class="editorial-card article-detail-card">
            ${featuredImgHtml}
            <div class="article-prose">
              ${article.bodyHtml}
            </div>
            <div class="article-detail-footer">
              <a href="../articles.html" class="btn btn-outline btn-sm">&larr; All Articles</a>
              <a href="../contact.html" class="btn btn-primary btn-sm">Academic Correspondence</a>
            </div>
          </article>
        </div>
      </section>
    </main>

    <div id="site-footer-slot"></div>

    <script>window.SITE_ROOT = '../';</script>
    <script src="../js/data.js"></script>
    <script src="../js/layout.js"></script>
    <script src="../js/pages.js"></script>
  </body>
</html>
`;
}

/* -------------------------------------------------------------------------- */
/* Main Build                                                                 */
/* -------------------------------------------------------------------------- */

function build() {
  const settings = readJson('settings.json', {});
  const about = readJson('about.json', {});

  // Normalize about image paths
  const profile = {
    ...about,
    heroImage: normalizeAssetPath(about.heroImage || 'images/hero-academic-desk.jpg'),
    profilePhoto: normalizeAssetPath(about.profilePhoto || ''),
  };

  // Playlists / Lectures
  const rawPlaylists = readJsonCollection('playlists');
  const playlists = rawPlaylists.map((item) => {
    const yt = parseYouTubeUrl(item.youtubeUrl || item.externalUrl);
    const videoCount = Number(item.videoCount) || 0;
    const countLabel =
      item.countLabel || (videoCount > 0 ? `${videoCount} videos` : yt.playlistId ? 'Playlist' : 'Video');
    return {
      id: item.id || `pl-${item._slug}`,
      playlistId: yt.playlistId || item.playlistId || '',
      videoId: yt.videoId || item.videoId || '',
      title: item.title || '',
      description: item.description || '',
      category: item.category || 'Special Lectures',
      videoCount,
      countLabel,
      featured: Boolean(item.featured),
      image: normalizeAssetPath(item.image || yt.defaultThumb),
      externalUrl: yt.externalUrl,
      embedUrl: yt.embedUrl || item.embedUrl || '',
    };
  });

  const defaultPlaylistCategories = [
    'Tafsir and Understanding the Quran',
    'Quranic Studies',
    'Hadith and Sunnah',
    'Islamic Studies',
    'Islamic Spirituality',
    'Special Lectures',
  ];
  const playlistCategories = [...defaultPlaylistCategories];
  for (const pl of playlists) {
    if (pl.category && !playlistCategories.includes(pl.category)) {
      playlistCategories.push(pl.category);
    }
  }

  // Shorts
  const rawShorts = readJsonCollection('shorts');
  const shorts = rawShorts.map((item) => {
    const yt = parseYouTubeUrl(item.youtubeUrl || item.externalUrl);
    return {
      id: item.id || `short-${item._slug}`,
      videoId: yt.videoId || item.videoId || '',
      title: item.title || '',
      category: item.category || 'Islamic Spirituality',
      image: normalizeAssetPath(item.image || yt.defaultThumb),
      externalUrl: yt.externalUrl,
      embedUrl: yt.embedUrl || item.embedUrl || '',
    };
  });

  // Books
  const rawBooks = readJsonCollection('books');
  const books = rawBooks.map((item) => ({
    id: item.id || `book-${item._slug}`,
    title: item.title || '',
    originalTitle: item.originalTitle || '',
    englishTitle: item.englishTitle || '',
    author: item.author || '',
    translator: item.translator || '',
    language: item.language || '',
    bookCategory: item.bookCategory || 'Books Translated',
    publicationDetails: item.publicationDetails || '',
    description: item.description || '',
    image: normalizeAssetPath(item.image || ''),
    coverTheme: item.coverTheme || 'forest',
    scriptDirection: item.scriptDirection || 'ltr',
    purchaseUrl: (item.purchaseUrl || '').trim(),
  }));

  const defaultBookSections = ['Books Translated', 'Academic Publications', 'Research Papers'];
  const bookSections = [...defaultBookSections];
  for (const bk of books) {
    if (bk.bookCategory && !bookSections.includes(bk.bookCategory)) {
      bookSections.push(bk.bookCategory);
    }
  }

  // Courses
  const rawCourses = readJsonCollection('courses');
  const courses = rawCourses.map((item) => {
    const yt = parseYouTubeUrl(item.youtubeUrl || item.externalUrl);
    return {
      id: item.id || `course-${item._slug}`,
      title: item.title || '',
      subject: item.subject || '',
      description: item.description || '',
      thumbnail: normalizeAssetPath(item.thumbnail || yt.defaultThumb),
      learningOutcomes: Array.isArray(item.learningOutcomes) ? item.learningOutcomes : [],
      topicsCovered: Array.isArray(item.topicsCovered) ? item.topicsCovered : [],
      lessons: Array.isArray(item.lessons) ? item.lessons : [],
      language: item.language || '',
      format: item.format || '',
      duration: item.duration || '',
      externalUrl: yt.externalUrl || '',
    };
  });

  // Research & Publications
  const rawResearch = readJsonCollection('research');
  const publications = rawResearch.map((item) => ({
    id: item.id || `pub-${item._slug}`,
    title: item.title || '',
    arabicTitle: item.arabicTitle || '',
    year: String(item.year || ''),
    type: item.type || 'Academic Work',
    category: item.category || '',
    venue: item.venue || '',
    supervisor: item.supervisor || '',
    recordReference: item.recordReference || '',
    description: item.description || '',
    externalUrl: (item.externalUrl || '').trim(),
  }));

  // Gallery
  const rawGallery = readJsonCollection('gallery');
  const gallery = rawGallery
    .filter((item) => item.image)
    .map((item) => ({
      id: item.id || `gal-${item._slug}`,
      title: item.title || '',
      image: normalizeAssetPath(item.image),
      caption: item.caption || '',
      category: item.category || 'Academic Events',
      date: item.date || '',
    }));

  // Articles (Markdown)
  const articlesDir = path.join(CONTENT_DIR, 'articles');
  const articles = [];
  if (fs.existsSync(articlesDir)) {
    const mdFiles = fs
      .readdirSync(articlesDir)
      .filter((f) => f.endsWith('.md'))
      .sort();

    for (const file of mdFiles) {
      const raw = fs.readFileSync(path.join(articlesDir, file), 'utf8');
      const { data, body } = parseFrontmatter(raw);
      if (data.draft === true) continue;

      const slug = slugify(file.replace(/\.md$/i, ''));
      const categories = Array.isArray(data.categories)
        ? data.categories.filter(Boolean)
        : data.categories
          ? [String(data.categories)]
          : ['Academic Essays'];
      const bodyHtml = markdownToHtml(body);
      const excerpt =
        data.excerpt ||
        body
          .replace(/[#>*_`[\]()]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 220);

      articles.push({
        slug,
        url: `articles/${slug}.html`,
        title: data.title || slug,
        author: data.author || profile.name || 'Dr. Syeda Mashkura Hasaniya',
        date: data.date ? String(data.date).slice(0, 10) : '',
        dateFormatted: formatDate(data.date),
        featuredImage: normalizeAssetPath(data.featuredImage || ''),
        categories,
        excerpt,
        externalUrl: (data.externalUrl || '').trim(),
        bodyHtml,
      });
    }
  }

  articles.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const articleCategories = [];
  for (const art of articles) {
    for (const cat of art.categories) {
      if (cat && !articleCategories.includes(cat)) articleCategories.push(cat);
    }
  }

  // Generate static SEO pages in articles/<slug>.html and prune removed/drafted ones
  fs.mkdirSync(ARTICLES_OUT_DIR, { recursive: true });
  const activeArticleFiles = new Set();
  for (const art of articles) {
    const outFile = `${art.slug}.html`;
    activeArticleFiles.add(outFile);
    fs.writeFileSync(path.join(ARTICLES_OUT_DIR, outFile), buildArticleHtmlPage(art), 'utf8');
  }
  for (const existing of fs.readdirSync(ARTICLES_OUT_DIR)) {
    if (existing.endsWith('.html') && !activeArticleFiles.has(existing)) {
      fs.unlinkSync(path.join(ARTICLES_OUT_DIR, existing));
    }
  }

  // Assemble window.SITE_DATA (strip full bodyHtml from data.js to keep it lightweight)
  const siteData = {
    contactFormEndpoint: (settings.contactFormEndpoint || '').trim(),
    contactSettings: {
      provider: settings.contactFormProvider || 'web3forms',
      web3formsAccessKey: (settings.web3formsAccessKey || '').trim(),
      endpoint: (settings.contactFormEndpoint || '').trim(),
    },
    navigation: [
      { label: 'Home', href: 'index.html', key: 'home' },
      { label: 'About', href: 'about.html', key: 'about' },
      { label: 'Lectures', href: 'lectures.html', key: 'lectures' },
      { label: 'Shorts', href: 'shorts.html', key: 'shorts' },
      { label: 'Books', href: 'books.html', key: 'books' },
      { label: 'Courses', href: 'courses.html', key: 'courses' },
      { label: 'Articles', href: 'articles.html', key: 'articles' },
      { label: 'Research', href: 'research.html', key: 'research' },
      { label: 'Contact', href: 'contact.html', key: 'contact' },
    ],
    profile,
    playlistCategories,
    playlists,
    shorts,
    bookSections,
    books,
    courses,
    publications,
    articleCategories,
    articles: articles.map(({ bodyHtml, ...meta }) => meta),
    gallery,
  };

  const banner = `/**
 * AUTO-GENERATED by scripts/build-content.mjs from content/ CMS files.
 * Do not edit directly if managing content via /admin/ CMS; run "npm run build" to regenerate.
 */
`;
  fs.writeFileSync(
    path.join(ROOT, 'js/data.js'),
    `${banner}window.SITE_DATA = ${JSON.stringify(siteData, null, 2)};\n`,
    'utf8'
  );

  // Update sitemap.xml
  const baseUrl = (settings.siteUrl || '').trim().replace(/\/+$/, '');
  const coreUrls = [
    { path: '/index.html', priority: '1.0' },
    { path: '/about.html', priority: '0.9' },
    { path: '/lectures.html', priority: '0.95' },
    { path: '/shorts.html', priority: '0.8' },
    { path: '/books.html', priority: '0.85' },
    { path: '/courses.html', priority: '0.85' },
    { path: '/articles.html', priority: '0.9' },
    { path: '/research.html', priority: '0.9' },
    { path: '/contact.html', priority: '0.75' },
  ];
  for (const art of articles) {
    coreUrls.push({ path: `/${art.url}`, priority: '0.8' });
  }
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${coreUrls.map((u) => `  <url><loc>${escHtml(baseUrl + u.path)}</loc><priority>${u.priority}</priority></url>`).join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemapXml, 'utf8');

  // Assemble clean public static bundle in dist/ for Cloudflare Workers Assets
  const distDir = path.join(ROOT, 'dist');
  fs.rmSync(distDir, { recursive: true, force: true });
  fs.mkdirSync(distDir, { recursive: true });

  const publicFiles = fs
    .readdirSync(ROOT)
    .filter((f) => f.endsWith('.html') || f === 'favicon.svg' || f === 'robots.txt' || f === 'sitemap.xml');
  for (const f of publicFiles) {
    fs.copyFileSync(path.join(ROOT, f), path.join(distDir, f));
  }

  for (const dir of ['admin', 'articles', 'css', 'images', 'js']) {
    const src = path.join(ROOT, dir);
    if (fs.existsSync(src)) {
      fs.cpSync(src, path.join(distDir, dir), { recursive: true });
    }
  }

  console.log(
    `Built js/data.js, ${articles.length} article page(s), sitemap.xml, and dist/ ` +
      `(${playlists.length} playlists, ${shorts.length} shorts, ${books.length} books, ${courses.length} courses, ${publications.length} research, ${gallery.length} gallery).`
  );
}

build();
