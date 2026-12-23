/**
 * Shared Header, Footer, Mobile Menu, YouTube Embed Modal, and Reusable Cards.
 * Edit this file to update the Header or Footer across all pages.
 */
(function () {
  const D = window.SITE_DATA;
  const ROOT = window.SITE_ROOT || (document.body && document.body.getAttribute('data-root')) || '';

  function resolvePath(p) {
    if (!p) return '';
    if (/^(https?:|mailto:|tel:|#|\/)/i.test(p)) return p;
    return ROOT + p;
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const ICONS = {
    yt: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/></svg>',
    globe: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
    menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
    close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    play: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
    ext: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
    arrow: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    list: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 12H3"/><path d="M16 6H3"/><path d="M12 18H3"/><path d="m16 12 5 3-5 3v-6Z"/></svg>',
    book: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    grad: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/></svg>',
    feather: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" x2="2" y1="8" y2="22"/><line x1="17.5" x2="9" y1="15" y2="15"/></svg>',
    mail: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
    music: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    instagram: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>',
    whatsapp: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    telegram: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>',
    facebook: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>',
  };

  function renderHeader(activeKey) {
    const slot = document.getElementById('site-header-slot');
    if (!slot) return;

    const desktopLinks = D.navigation
      .map(
        (n) =>
          `<a href="${resolvePath(n.href)}" class="nav-link${n.key === activeKey ? ' active' : ''}">${esc(n.label)}</a>`
      )
      .join('');

    const mobileLinks = D.navigation
      .map(
        (n) =>
          `<li><a href="${resolvePath(n.href)}" class="mobile-nav-link${n.key === activeKey ? ' active' : ''}">${esc(n.label)}</a></li>`
      )
      .join('');

    slot.innerHTML = `
      <header class="site-header">
        <a href="#main-content" class="skip-link">Skip to main content</a>
        <div class="container header-inner">
          <a href="${resolvePath('index.html')}" class="brand-link">
            <img src="${resolvePath('favicon.svg')}" alt="" aria-hidden="true" class="brand-emblem" width="40" height="40" />
            <span class="brand-text">
              <span class="brand-name">Dr. Syeda Mashkura</span>
              <span class="brand-subtitle">${esc(D.profile.honorificSubtitle)}</span>
            </span>
          </a>

          <nav class="desktop-nav" aria-label="Primary navigation">${desktopLinks}</nav>

          <div class="header-actions">
            <a href="${D.profile.youtubeChannelUrl}" target="_blank" rel="noopener noreferrer" class="yt-primary-link" aria-label="Official YouTube Channel (opens in new tab)" title="Official YouTube Channel">
              ${ICONS.yt}
            </a>
            <div class="header-socials" aria-label="Social channels">
              <a href="https://www.instagram.com/drmashkurasyeda" target="_blank" rel="noopener noreferrer" class="social-icon-link" aria-label="Instagram (opens in new tab)" title="Instagram">${ICONS.instagram}</a>
              <a href="https://whatsapp.com/channel/0029VaQYNr7IiRomtcEIi33b" target="_blank" rel="noopener noreferrer" class="social-icon-link" aria-label="WhatsApp Channel (opens in new tab)" title="WhatsApp Channel">${ICONS.whatsapp}</a>
              <a href="https://t.me/drsyedamashkura" target="_blank" rel="noopener noreferrer" class="social-icon-link" aria-label="Telegram (opens in new tab)" title="Telegram">${ICONS.telegram}</a>
              <a href="https://www.facebook.com/drsyedamashkura1992" target="_blank" rel="noopener noreferrer" class="social-icon-link" aria-label="Facebook (opens in new tab)" title="Facebook">${ICONS.facebook}</a>
            </div>
            <button type="button" id="mobile-menu-toggle" class="mobile-menu-btn" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-nav-drawer">
              ${ICONS.menu}
            </button>
          </div>
        </div>

        <nav id="mobile-nav-drawer" class="mobile-nav-drawer hidden" aria-label="Mobile navigation">
          <ul class="mobile-nav-list">${mobileLinks}</ul>
          <div class="mobile-drawer-socials" aria-label="Social channels">
            <a href="${D.profile.youtubeChannelUrl}" target="_blank" rel="noopener noreferrer" class="yt-primary-link" aria-label="Official YouTube Channel" title="Official YouTube Channel">${ICONS.yt}</a>
            <a href="https://www.instagram.com/drmashkurasyeda" target="_blank" rel="noopener noreferrer" class="social-icon-link" aria-label="Instagram" title="Instagram">${ICONS.instagram}</a>
            <a href="https://whatsapp.com/channel/0029VaQYNr7IiRomtcEIi33b" target="_blank" rel="noopener noreferrer" class="social-icon-link" aria-label="WhatsApp Channel" title="WhatsApp Channel">${ICONS.whatsapp}</a>
            <a href="https://t.me/drsyedamashkura" target="_blank" rel="noopener noreferrer" class="social-icon-link" aria-label="Telegram" title="Telegram">${ICONS.telegram}</a>
            <a href="https://www.facebook.com/drsyedamashkura1992" target="_blank" rel="noopener noreferrer" class="social-icon-link" aria-label="Facebook" title="Facebook">${ICONS.facebook}</a>
          </div>
        </nav>
      </header>
    `;

    const btn = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-nav-drawer');
    if (btn && drawer) {
      btn.addEventListener('click', function () {
        const open = drawer.classList.toggle('hidden') === false;
        btn.setAttribute('aria-expanded', String(open));
        btn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
        btn.innerHTML = open ? ICONS.close : ICONS.menu;
      });
    }
  }

  function renderFooter() {
    const slot = document.getElementById('site-footer-slot');
    if (!slot) return;
    const year = new Date().getFullYear();
    const navLinks = D.navigation
      .map((n) => `<a href="${resolvePath(n.href)}">${esc(n.label)}</a>`)
      .join('');

    slot.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-top">
            <div>
              <div class="footer-brand">${esc(D.profile.name)}</div>
              <div class="footer-tagline">${esc(D.profile.heroHeading)}</div>
              <p class="footer-desc">
                Hyderabad-based PhD scholar in Arabic (MANUU), Islamic educator, translator, and speaker. Dedicated to accessible scholarship in Arabic studies and Islamic learning.
              </p>
            </div>
            <nav aria-label="Footer navigation">
              <div class="footer-nav">${navLinks}</div>
            </nav>
            <div>
              <div class="footer-socials">
                <a href="${D.profile.youtubeChannelUrl}" target="_blank" rel="noopener noreferrer" class="footer-social-btn footer-social-btn-primary">${ICONS.yt} YouTube</a>
                <a href="${D.profile.youtubeMusicUrl}" target="_blank" rel="noopener noreferrer" class="footer-social-btn">${ICONS.music} YouTube Music</a>
                <a href="https://www.instagram.com/drmashkurasyeda" target="_blank" rel="noopener noreferrer" class="footer-social-btn">${ICONS.instagram} Instagram</a>
                <a href="https://whatsapp.com/channel/0029VaQYNr7IiRomtcEIi33b" target="_blank" rel="noopener noreferrer" class="footer-social-btn">${ICONS.whatsapp} WhatsApp</a>
                <a href="https://t.me/drsyedamashkura" target="_blank" rel="noopener noreferrer" class="footer-social-btn">${ICONS.telegram} Telegram</a>
                <a href="https://www.facebook.com/drsyedamashkura1992" target="_blank" rel="noopener noreferrer" class="footer-social-btn">${ICONS.facebook} Facebook</a>
                <a href="${resolvePath('contact.html')}" class="footer-social-btn">${ICONS.mail} Contact</a>
              </div>
            </div>
          </div>
          <div class="footer-bottom">
            <span>&copy; ${year} ${esc(D.profile.name)}. All rights reserved.</span>
            <span>${esc(D.profile.location)}</span>
          </div>
        </div>
      </footer>
    `;
  }

  /* Lazy-loaded YouTube Modal */
  function openMediaModal(opts) {
    closeMediaModal();
    const isFileProtocol = window.location.protocol === 'file:';
    const note = isFileProtocol
      ? 'If YouTube restricts embedded playback from a local file, click "Open on YouTube".'
      : opts.subtitle || 'Official YouTube Channel';

    const backdrop = document.createElement('div');
    backdrop.id = 'yt-modal-backdrop';
    backdrop.className = 'modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'yt-modal-title');

    backdrop.innerHTML = `
      <div class="modal-panel${opts.isShort ? ' modal-short' : ''}">
        <div class="modal-header">
          <h2 id="yt-modal-title" class="modal-title">${esc(opts.title)}</h2>
          <button type="button" id="yt-modal-close" class="modal-close" aria-label="Close video player">${ICONS.close}</button>
        </div>
        <div class="modal-embed-wrap">
          <iframe src="${esc(opts.embedUrl)}" title="${esc(opts.title)}" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe>
        </div>
        <div class="modal-footer">
          <span style="color: var(--color-text-muted);">${esc(note)}</span>
          <a href="${esc(opts.externalUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
            Open on YouTube ${ICONS.ext}
          </a>
        </div>
      </div>
    `;

    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeMediaModal();
    });
    document.body.appendChild(backdrop);
    document.getElementById('yt-modal-close').addEventListener('click', closeMediaModal);
  }

  function closeMediaModal() {
    const existing = document.getElementById('yt-modal-backdrop');
    if (existing) existing.remove();
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMediaModal();
  });

  /* Reusable Card Builders */
  function buildPlaylistCard(pl) {
    return `
      <article class="playlist-card">
        <button type="button" class="playlist-thumb-btn" data-play-playlist="${esc(pl.id)}" aria-label="Play playlist ${esc(pl.title)}">
          <img src="${esc(pl.image)}" alt="Thumbnail for ${esc(pl.title)}" loading="lazy" decoding="async" width="480" height="270" />
          <span class="playlist-play-overlay" aria-hidden="true"><span class="play-circle">${ICONS.play}</span></span>
          <span class="playlist-count-pill">${ICONS.list} ${esc(pl.countLabel)}</span>
        </button>
        <div class="playlist-body">
          <div class="playlist-cat">${esc(pl.category)}</div>
          <h3 class="playlist-title">${esc(pl.title)}</h3>
          <p class="playlist-desc">${esc(pl.description)}</p>
          <div class="playlist-footer">
            <button type="button" class="btn btn-primary btn-sm" data-play-playlist="${esc(pl.id)}">
              ${ICONS.play} Watch Playlist
            </button>
            <a href="${esc(pl.externalUrl)}" target="_blank" rel="noopener noreferrer" class="section-header-link" style="font-size:0.8rem;">
              YouTube ${ICONS.ext}
            </a>
          </div>
        </div>
      </article>
    `;
  }

  function buildShortCard(sh) {
    return `
      <article class="short-card">
        <img src="${esc(sh.image)}" alt="YouTube Short: ${esc(sh.title)}" loading="lazy" decoding="async" width="270" height="480" />
        <div class="short-scrim" aria-hidden="true"></div>
        <button type="button" class="short-play-center" data-play-short="${esc(sh.id)}" aria-label="Play YouTube Short: ${esc(sh.title)}">
          ${ICONS.play}
        </button>
        <div class="short-content">
          <h3 class="short-title" data-play-short="${esc(sh.id)}">${esc(sh.title)}</h3>
          <div class="short-meta-row">
            <span style="display:inline-flex;align-items:center;gap:0.3rem;">${ICONS.yt} Shorts</span>
            <a href="${esc(sh.externalUrl)}" target="_blank" rel="noopener noreferrer" class="short-yt-link">Watch</a>
          </div>
        </div>
      </article>
    `;
  }

  function buildBookCard(book, compact) {
    const coverHtml = book.image
      ? `<div class="book-cover-photo">
           <img src="${esc(book.image)}" alt="Book cover: ${esc(book.title)}" loading="lazy" decoding="async" />
         </div>`
      : `<div class="book-cover book-cover-${esc(book.coverTheme || 'forest')}" aria-hidden="true">
           <div class="book-cover-frame">
             <span class="book-cover-ornament">${esc(book.bookCategory)}</span>
             <div class="book-cover-title${book.scriptDirection === 'rtl' ? ' rtl-script' : ''}">${esc(book.originalTitle)}</div>
             ${book.englishTitle ? `<div class="book-cover-sub">${esc(book.englishTitle)}</div>` : ''}
           </div>
         </div>`;

    const detailsHtml = compact
      ? ''
      : `
        <p class="book-desc">${esc(book.description)}</p>
        <div style="font-size:0.78rem;color:var(--color-text-muted);margin-top:auto;">
          <div><strong>Author:</strong> ${esc(book.author)}</div>
          ${book.translator ? `<div><strong>Translator:</strong> ${esc(book.translator)}</div>` : ''}
          ${book.publicationDetails ? `<div><strong>Publisher / Details:</strong> ${esc(book.publicationDetails)}</div>` : ''}
        </div>
        ${
          book.purchaseUrl
            ? `<div style="margin-top:0.85rem;"><a href="${esc(book.purchaseUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Order / View Book ${ICONS.ext}</a></div>`
            : ''
        }
      `;

    return `
      <article class="book-card">
        ${coverHtml}
        <div class="book-info">
          <h3 class="book-title">${esc(book.title)}</h3>
          <div class="book-meta">${esc(book.bookCategory)} · ${esc(book.language)}</div>
          ${detailsHtml}
        </div>
      </article>
    `;
  }

  function buildCourseCard(course) {
    const outcomes = (course.learningOutcomes || []).map((o) => `<li>${esc(o)}</li>`).join('');
    const topics = (course.topicsCovered || []).map((t) => `<span class="badge badge-neutral">${esc(t)}</span>`).join('');
    const lessons = Array.isArray(course.lessons) && course.lessons.length > 0
      ? `<div>
           <div style="font-size:0.78rem;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:var(--color-accent);margin-bottom:0.2rem;">Lessons (${course.lessons.length})</div>
           <ul class="course-list">${course.lessons
             .map((l) =>
               l.url
                 ? `<li><a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.title)} ${ICONS.ext}</a></li>`
                 : `<li>${esc(l.title)}</li>`
             )
             .join('')}</ul>
         </div>`
      : '';
    const thumbHtml = course.thumbnail
      ? `<div class="course-thumb-wrap"><img src="${esc(resolvePath(course.thumbnail))}" alt="${esc(course.title)}" loading="lazy" decoding="async" /></div>`
      : '';
    const watchBtn = course.externalUrl
      ? `<a href="${esc(course.externalUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Watch Course on YouTube ${ICONS.ext}</a>`
      : '';
    const enquiryClass = course.externalUrl ? 'btn btn-outline btn-sm' : 'btn btn-primary btn-sm';

    return `
      <article class="course-card">
        ${thumbHtml}
        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;">
          <span class="badge badge-neutral">${esc(course.subject)}</span>
          ${course.duration ? `<span class="badge badge-verified">${esc(course.duration)}</span>` : ''}
        </div>
        <h3 style="font-size:1.35rem;">${esc(course.title)}</h3>
        <p style="font-size:0.88rem;margin-bottom:0.25rem;">${esc(course.description)}</p>
        <div style="font-size:0.82rem;color:var(--color-text-muted);">
          <div><strong>Language:</strong> ${esc(course.language)} · <strong>Format:</strong> ${esc(course.format)}</div>
        </div>
        ${
          outcomes
            ? `<div>
                 <div style="font-size:0.78rem;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:var(--color-accent);margin-bottom:0.2rem;">Learning Outcomes</div>
                 <ul class="course-list">${outcomes}</ul>
               </div>`
            : ''
        }
        ${lessons}
        ${topics ? `<div class="chip-row" style="margin-top:0.25rem;">${topics}</div>` : ''}
        <div style="display:flex;flex-wrap:wrap;gap:0.6rem;margin-top:auto;padding-top:0.85rem;border-top:1px solid var(--color-border);">
          ${watchBtn}
          <a href="${resolvePath('contact.html')}?topic=course&subject=${encodeURIComponent(course.title)}" class="${enquiryClass}">
            ${ICONS.mail} Course Enquiry
          </a>
        </div>
      </article>
    `;
  }

  function buildArticleCard(art) {
    const cats = (art.categories || [])
      .map((c) => `<span class="badge badge-neutral">${esc(c)}</span>`)
      .join('');
    const imgHtml = art.featuredImage
      ? `<a href="${esc(resolvePath(art.url))}" class="article-thumb-link">
           <img src="${esc(resolvePath(art.featuredImage))}" alt="${esc(art.title)}" loading="lazy" decoding="async" />
         </a>`
      : '';
    return `
      <article class="editorial-card article-card">
        ${imgHtml}
        <div class="article-card-body">
          <div style="display:flex;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.55rem;">${cats}</div>
          <h3 class="article-card-title">
            <a href="${esc(resolvePath(art.url))}">${esc(art.title)}</a>
          </h3>
          <div class="article-card-meta">
            <span>${esc(art.author)}</span>
            ${art.dateFormatted ? `<span>&middot;</span><time datetime="${esc(art.date)}">${esc(art.dateFormatted)}</time>` : ''}
          </div>
          <p class="article-card-excerpt">${esc(art.excerpt)}</p>
          <div style="margin-top:auto;padding-top:0.75rem;display:flex;flex-wrap:wrap;align-items:center;gap:0.75rem;">
            <a href="${esc(resolvePath(art.url))}" class="btn btn-outline btn-sm">Read Article ${ICONS.arrow}</a>
            ${
              art.externalUrl
                ? `<a href="${esc(art.externalUrl)}" target="_blank" rel="noopener noreferrer" class="section-header-link" style="font-size:0.8rem;">Official Record ${ICONS.ext}</a>`
                : ''
            }
          </div>
        </div>
      </article>
    `;
  }

  function openImageLightbox(opts) {
    closeMediaModal();
    const backdrop = document.createElement('div');
    backdrop.id = 'yt-modal-backdrop';
    backdrop.className = 'modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'yt-modal-title');

    backdrop.innerHTML = `
      <div class="modal-panel">
        <div class="modal-header">
          <h2 id="yt-modal-title" class="modal-title">${esc(opts.title || opts.category || 'Photograph')}</h2>
          <button type="button" id="yt-modal-close" class="modal-close" aria-label="Close photograph">${ICONS.close}</button>
        </div>
        <div style="background:#141a17;display:flex;align-items:center;justify-content:center;max-height:72vh;overflow:hidden;">
          <img src="${esc(resolvePath(opts.image))}" alt="${esc(opts.caption || opts.title)}" style="max-width:100%;max-height:72vh;object-fit:contain;" />
        </div>
        <div class="modal-footer">
          <span style="color: var(--color-text);">${esc(opts.caption || '')}</span>
          ${opts.category ? `<span class="badge badge-neutral">${esc(opts.category)}</span>` : ''}
        </div>
      </div>
    `;

    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeMediaModal();
    });
    document.body.appendChild(backdrop);
    document.getElementById('yt-modal-close').addEventListener('click', closeMediaModal);
  }

  document.addEventListener('click', function (e) {
    const plTrigger = e.target.closest('[data-play-playlist]');
    if (plTrigger) {
      const id = plTrigger.getAttribute('data-play-playlist');
      const pl = D.playlists.find((p) => p.id === id);
      if (pl) {
        openMediaModal({
          title: pl.title,
          embedUrl: pl.embedUrl,
          externalUrl: pl.externalUrl,
          subtitle: `${pl.category} · ${pl.countLabel}`,
        });
      }
      return;
    }

    const shTrigger = e.target.closest('[data-play-short]');
    if (shTrigger) {
      const id = shTrigger.getAttribute('data-play-short');
      const sh = D.shorts.find((s) => s.id === id);
      if (sh) {
        openMediaModal({
          title: sh.title,
          embedUrl: sh.embedUrl,
          externalUrl: sh.externalUrl,
          isShort: true,
          subtitle: `${sh.category} · YouTube Short`,
        });
      }
    }
  });

  window.SITE_UI = {
    esc,
    resolvePath,
    ICONS,
    renderHeader,
    renderFooter,
    buildPlaylistCard,
    buildShortCard,
    buildBookCard,
    buildCourseCard,
    buildArticleCard,
    openImageLightbox,
  };
})();
