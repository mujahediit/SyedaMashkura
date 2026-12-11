/**
 * Shared Header, Footer, Mobile Menu, YouTube Embed Modal, and Reusable Cards.
 * Edit this ONE file to update the Header or Footer across all 8 HTML pages.
 */
(function () {
  const D = window.SITE_DATA;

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
    check: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    alert: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>',
    book: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    grad: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/></svg>',
    feather: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" x2="2" y1="8" y2="22"/><line x1="17.5" x2="9" y1="15" y2="15"/></svg>',
    mail: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
    music: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
  };

  function renderHeader(activeKey) {
    const slot = document.getElementById('site-header-slot');
    if (!slot) return;

    const desktopLinks = D.navigation
      .map(
        (n) =>
          `<a href="${n.href}" class="nav-link${n.key === activeKey ? ' active' : ''}">${esc(n.label)}</a>`
      )
      .join('');

    const mobileLinks = D.navigation
      .map(
        (n) =>
          `<li><a href="${n.href}" class="mobile-nav-link${n.key === activeKey ? ' active' : ''}">${esc(n.label)}</a></li>`
      )
      .join('');

    slot.innerHTML = `
      <header class="site-header">
        <a href="#main-content" class="skip-link">Skip to main content</a>
        <div class="container header-inner">
          <a href="index.html" class="brand-link">
            <img src="favicon.svg" alt="" aria-hidden="true" class="brand-emblem" width="40" height="40" />
            <span class="brand-text">
              <span class="brand-name">${esc(D.profile.name)}</span>
              <span class="brand-subtitle">${esc(D.profile.honorificSubtitle)}</span>
            </span>
          </a>

          <nav class="desktop-nav" aria-label="Primary navigation">${desktopLinks}</nav>

          <div class="header-actions">
            <span class="lang-pill" title="English default. Urdu and Arabic RTL layouts are ready once translations are scholarly verified.">
              ${ICONS.globe} EN
            </span>
            <a href="${D.profile.youtubeChannelUrl}" target="_blank" rel="noopener noreferrer" class="yt-icon-link" aria-label="Official YouTube Channel (opens in new tab)" title="Official YouTube Channel">
              ${ICONS.yt}
            </a>
            <button type="button" id="mobile-menu-toggle" class="mobile-menu-btn" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-nav-drawer">
              ${ICONS.menu}
            </button>
          </div>
        </div>

        <nav id="mobile-nav-drawer" class="mobile-nav-drawer hidden" aria-label="Mobile navigation">
          <ul class="mobile-nav-list">${mobileLinks}</ul>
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
      .map((n) => `<a href="${n.href}">${esc(n.label)}</a>`)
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
                <a href="${D.profile.youtubeChannelUrl}" target="_blank" rel="noopener noreferrer" class="footer-social-btn">${ICONS.yt} YouTube</a>
                <a href="${D.profile.youtubeMusicUrl}" target="_blank" rel="noopener noreferrer" class="footer-social-btn">${ICONS.music} YouTube Music</a>
                <a href="contact.html" class="footer-social-btn">${ICONS.mail} Contact</a>
                <a href="https://t.me/drsyedamashkura" target="_blank" rel="noopener noreferrer" class="footer-social-btn">Telegram ${ICONS.ext}</a>
              </div>
            </div>
          </div>
          <div class="footer-bottom">
            <span>&copy; ${year} ${esc(D.profile.name)}. All rights reserved.</span>
            <span>Built with verified academic &amp; YouTube records · <a href="research.html">View Sources</a></span>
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
      ? 'Opened via local file — if YouTube restricts embedded playback, click "Open on YouTube".'
      : opts.subtitle || 'Official YouTube embed · No autoplay enabled';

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
    const badge = book.demo
      ? `<span class="badge badge-demo">${ICONS.alert} DEMO CONTENT</span>`
      : `<span class="badge badge-verified">${ICONS.check} Verified Record</span>`;

    const detailsHtml = compact
      ? ''
      : `
        <p class="book-desc">${esc(book.description)}</p>
        <div style="font-size:0.78rem;color:var(--color-text-muted);margin-bottom:0.6rem;">
          <div><strong>Author:</strong> ${esc(book.author)}</div>
          ${book.translator ? `<div><strong>Translator:</strong> ${esc(book.translator)}</div>` : ''}
          ${book.publicationDetails ? `<div><strong>Details:</strong> ${esc(book.publicationDetails)}</div>` : ''}
        </div>
      `;

    const linkHtml = book.externalUrl
      ? `<a href="${esc(book.externalUrl)}" target="_blank" rel="noopener noreferrer" class="section-header-link" style="font-size:0.82rem;margin-top:auto;">View Source Record ${ICONS.ext}</a>`
      : '';

    return `
      <article class="book-card">
        <div class="book-cover book-cover-${esc(book.coverTheme)}" aria-hidden="true">
          <div class="book-cover-frame">
            <span class="book-cover-ornament">${book.demo ? 'Demo Entry' : esc(book.bookCategory)}</span>
            <div class="book-cover-title${book.scriptDirection === 'rtl' ? ' rtl-script' : ''}">${esc(book.originalTitle)}</div>
            ${book.englishTitle ? `<div class="book-cover-sub">${esc(book.englishTitle)}</div>` : ''}
          </div>
        </div>
        <div class="book-info">
          <div style="margin-bottom:0.45rem;">${badge}</div>
          <h3 class="book-title">${esc(book.title)}</h3>
          <div class="book-meta">${esc(book.bookCategory)} · ${esc(book.language)}</div>
          ${detailsHtml}
          ${linkHtml}
        </div>
      </article>
    `;
  }

  function buildCourseCard(course) {
    const badge = course.demo
      ? `<span class="badge badge-demo">${ICONS.alert} Sample Course – Details Awaiting Confirmation</span>`
      : `<span class="badge badge-verified">${ICONS.check} Verified Public Series</span>`;

    const outcomes = course.learningOutcomes.map((o) => `<li>${esc(o)}</li>`).join('');
    const topics = course.topicsCovered.map((t) => `<span class="badge badge-neutral">${esc(t)}</span>`).join('');
    const watchBtn = course.externalUrl
      ? `<a href="${esc(course.externalUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Watch Course on YouTube ${ICONS.ext}</a>`
      : '';
    const enquiryClass = course.externalUrl ? 'btn btn-outline btn-sm' : 'btn btn-primary btn-sm';

    return `
      <article class="course-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;">
          <span class="badge badge-neutral">${esc(course.subject)}</span>
          ${badge}
        </div>
        <h3 style="font-size:1.35rem;">${esc(course.title)}</h3>
        <p style="font-size:0.88rem;margin-bottom:0.25rem;">${esc(course.description)}</p>
        <div style="font-size:0.82rem;color:var(--color-text-muted);">
          <div><strong>Language:</strong> ${esc(course.language)} · <strong>Format:</strong> ${esc(course.format)}</div>
          ${course.duration ? `<div><strong>Scope:</strong> ${esc(course.duration)}</div>` : ''}
        </div>
        <div>
          <div style="font-size:0.78rem;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:var(--color-accent);margin-bottom:0.2rem;">Learning Outcomes</div>
          <ul class="course-list">${outcomes}</ul>
        </div>
        <div class="chip-row" style="margin-top:0.25rem;">${topics}</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.6rem;margin-top:auto;padding-top:0.85rem;border-top:1px solid var(--color-border);">
          ${watchBtn}
          <a href="contact.html?topic=course&subject=${encodeURIComponent(course.title)}" class="${enquiryClass}">
            ${ICONS.mail} Course Enquiry
          </a>
        </div>
      </article>
    `;
  }

  /* Delegate play clicks globally */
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
          subtitle: `${sh.category} · Official YouTube Short`,
        });
      }
    }
  });

  window.SITE_UI = {
    esc,
    ICONS,
    renderHeader,
    renderFooter,
    buildPlaylistCard,
    buildShortCard,
    buildBookCard,
    buildCourseCard,
  };
})();
