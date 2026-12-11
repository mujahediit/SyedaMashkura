/**
 * Page-specific renderers and interactivity for all 8 standalone HTML pages.
 */
(function () {
  const D = window.SITE_DATA;
  const UI = window.SITE_UI;

  function initHome() {
    const hlWrap = document.getElementById('home-highlights');
    if (hlWrap) {
      hlWrap.innerHTML = D.profile.academicHighlights
        .map(
          (h) => `
          <div class="highlight-item">
            <span class="highlight-icon" aria-hidden="true">${UI.ICONS[h.icon] || UI.ICONS.book}</span>
            <div>
              <div class="highlight-label">${UI.esc(h.label)}</div>
              <div class="highlight-detail">${UI.esc(h.detail)}</div>
            </div>
          </div>`
        )
        .join('');
    }

    const plWrap = document.getElementById('home-featured-playlists');
    if (plWrap) {
      plWrap.innerHTML = D.playlists
        .filter((p) => p.featured)
        .slice(0, 6)
        .map(UI.buildPlaylistCard)
        .join('');
    }

    const shWrap = document.getElementById('home-shorts');
    if (shWrap) {
      shWrap.innerHTML = D.shorts.map(UI.buildShortCard).join('');
    }

    const bkWrap = document.getElementById('home-books');
    if (bkWrap) {
      bkWrap.innerHTML = D.books
        .slice(0, 5)
        .map((b) => UI.buildBookCard(b, true))
        .join('');
    }

    const csWrap = document.getElementById('home-courses');
    if (csWrap) {
      csWrap.innerHTML = D.courses
        .slice(0, 3)
        .map(
          (c) => `
          <a href="courses.html" class="course-card-compact">
            <span class="course-icon-box" aria-hidden="true">${UI.ICONS.book}</span>
            <div style="flex:1;min-width:0;">
              <div style="font-family:var(--font-serif);font-size:1.18rem;font-weight:600;line-height:1.2;margin-bottom:0.2rem;">${UI.esc(c.title)}</div>
              <div style="font-size:0.8rem;color:var(--color-text-muted);">${c.demo ? 'Sample Course – Awaiting Confirmation' : `${UI.esc(c.duration || c.subject)} · Verified YouTube Series`}</div>
            </div>
            ${UI.ICONS.arrow}
          </a>`
        )
        .join('');
    }
  }

  function initAbout() {
    const bioEl = document.getElementById('about-bio');
    if (bioEl) {
      bioEl.innerHTML =
        D.profile.fullBiography
          .map((p) => `<p style="font-size:0.98rem;color:var(--color-text);">${UI.esc(p)}</p>`)
          .join('') +
        `<div class="notice-box notice-box-info" style="margin-top:1.25rem;margin-bottom:0;"><strong>Academic Name Record Note:</strong> ${UI.esc(D.profile.identityVerificationNote)}</div>`;
    }

    const qualEl = document.getElementById('about-qualifications');
    if (qualEl) {
      qualEl.innerHTML = D.profile.qualifications
        .map(
          (q) => `
          <article class="editorial-card">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:0.5rem;margin-bottom:0.5rem;">
              <span class="badge badge-neutral">${UI.esc(q.year)}</span>
              ${
                q.verified
                  ? `<span class="badge badge-verified">${UI.ICONS.check} Verified Institutional Record</span>`
                  : `<span class="badge badge-demo">${UI.ICONS.alert} Awaiting Primary Confirmation</span>`
              }
            </div>
            <h3 style="font-size:1.35rem;margin-bottom:0.25rem;">${UI.esc(q.degree)}</h3>
            <div style="font-size:0.9rem;font-weight:500;color:var(--color-accent);margin-bottom:0.6rem;">${UI.esc(q.institution)}</div>
            <p style="font-size:0.92rem;margin-bottom:0.75rem;">${UI.esc(q.details)}</p>
            ${q.note ? `<p style="font-size:0.82rem;color:var(--color-demo-text);margin-bottom:0.75rem;">${UI.esc(q.note)}</p>` : ''}
            <a href="${UI.esc(q.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="section-header-link" style="font-size:0.84rem;">
              View Reference Source ${UI.ICONS.ext}
            </a>
          </article>`
        )
        .join('');
    }

    const intEl = document.getElementById('about-interests');
    if (intEl) {
      intEl.innerHTML = D.profile.researchInterests.map((i) => `<li>${UI.esc(i)}</li>`).join('');
    }
  }

  function initLectures() {
    const searchInput = document.getElementById('playlist-search');
    const sortSelect = document.getElementById('playlist-sort');
    const clearBtn = document.getElementById('clear-filters-btn');
    const chipsWrap = document.getElementById('category-chips');
    const countLabel = document.getElementById('playlist-results-count');
    const gridWrap = document.getElementById('lectures-grid');
    if (!gridWrap) return;

    let selectedCategory = 'All';

    function renderChips() {
      const allChip = `<button type="button" class="filter-chip${selectedCategory === 'All' ? ' active' : ''}" data-cat="All">All Topics (${D.playlists.length})</button>`;
      const catChips = D.playlistCategories
        .map((cat) => {
          const cnt = D.playlists.filter((p) => p.category === cat).length;
          return `<button type="button" class="filter-chip${selectedCategory === cat ? ' active' : ''}" data-cat="${UI.esc(cat)}">${UI.esc(cat)} (${cnt})</button>`;
        })
        .join('');
      chipsWrap.innerHTML = allChip + catChips;
    }

    function renderList() {
      const q = (searchInput.value || '').trim().toLowerCase();
      const sort = sortSelect.value;

      let list = D.playlists.filter((pl) => {
        const matchCat = selectedCategory === 'All' || pl.category === selectedCategory;
        const matchQ =
          !q ||
          pl.title.toLowerCase().includes(q) ||
          pl.description.toLowerCase().includes(q) ||
          pl.category.toLowerCase().includes(q);
        return matchCat && matchQ;
      });

      if (sort === 'alpha-asc') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
      if (sort === 'alpha-desc') list = [...list].sort((a, b) => b.title.localeCompare(a.title));
      if (sort === 'videos-desc') list = [...list].sort((a, b) => b.videoCount - a.videoCount);

      const hasFilters = q !== '' || selectedCategory !== 'All' || sort !== 'default';
      clearBtn.classList.toggle('hidden', !hasFilters);

      countLabel.textContent = `Showing ${list.length} of ${D.playlists.length} verified public playlists`;

      if (list.length === 0) {
        gridWrap.className = '';
        gridWrap.innerHTML = `
          <div class="editorial-card" style="text-align:center;padding:2.5rem;">
            <h2 style="font-size:1.45rem;margin-bottom:0.5rem;">No matching playlists found</h2>
            <p>Try clearing your search term or selecting a different topic category.</p>
            <button type="button" id="empty-clear-btn" class="btn btn-outline btn-sm">Show All ${D.playlists.length} Playlists</button>
          </div>`;
        document.getElementById('empty-clear-btn').addEventListener('click', resetAll);
      } else {
        gridWrap.className = 'grid-playlists';
        gridWrap.innerHTML = list.map(UI.buildPlaylistCard).join('');
      }
    }

    function resetAll() {
      searchInput.value = '';
      selectedCategory = 'All';
      sortSelect.value = 'default';
      renderChips();
      renderList();
    }

    chipsWrap.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      selectedCategory = btn.getAttribute('data-cat');
      renderChips();
      renderList();
    });

    searchInput.addEventListener('input', renderList);
    sortSelect.addEventListener('change', renderList);
    clearBtn.addEventListener('click', resetAll);

    renderChips();
    renderList();
  }

  function initShorts() {
    const wrap = document.getElementById('shorts-grid');
    if (wrap) wrap.innerHTML = D.shorts.map(UI.buildShortCard).join('');
  }

  function initBooks() {
    const chipsWrap = document.getElementById('book-section-chips');
    const verifiedWrap = document.getElementById('verified-books-grid');
    const demoWrap = document.getElementById('demo-books-grid');
    if (!chipsWrap || !verifiedWrap || !demoWrap) return;

    let selected = 'All';

    function render() {
      const allChip = `<button type="button" class="filter-chip${selected === 'All' ? ' active' : ''}" data-bsec="All">All Categories (${D.books.length})</button>`;
      const secChips = D.bookSections
        .map((s) => {
          const cnt = D.books.filter((b) => b.bookCategory === s).length;
          return `<button type="button" class="filter-chip${selected === s ? ' active' : ''}" data-bsec="${UI.esc(s)}">${UI.esc(s)} (${cnt})</button>`;
        })
        .join('');
      chipsWrap.innerHTML = allChip + secChips;

      const vItems = D.books.filter((b) => !b.demo && (selected === 'All' || b.bookCategory === selected));
      const dItems = D.books.filter((b) => b.demo && (selected === 'All' || b.bookCategory === selected));

      verifiedWrap.innerHTML =
        vItems.length > 0
          ? vItems.map((b) => UI.buildBookCard(b, false)).join('')
          : `<div class="editorial-card" style="grid-column:1/-1;"><p style="margin:0;">No independently verified print entries are currently recorded in <strong>${UI.esc(selected)}</strong>. Edit <code>js/data.js</code> to add verified publications.</p></div>`;

      demoWrap.innerHTML =
        dItems.length > 0
          ? dItems.map((b) => UI.buildBookCard(b, false)).join('')
          : `<div class="editorial-card" style="grid-column:1/-1;"><p style="margin:0;">No demo entries in <strong>${UI.esc(selected)}</strong>.</p></div>`;
    }

    chipsWrap.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-bsec]');
      if (!btn) return;
      selected = btn.getAttribute('data-bsec');
      render();
    });

    render();
  }

  function initCourses() {
    const vWrap = document.getElementById('verified-courses-grid');
    const dWrap = document.getElementById('demo-courses-grid');
    if (vWrap) vWrap.innerHTML = D.courses.filter((c) => !c.demo).map(UI.buildCourseCard).join('');
    if (dWrap) dWrap.innerHTML = D.courses.filter((c) => c.demo).map(UI.buildCourseCard).join('');
  }

  function initResearch() {
    const pubWrap = document.getElementById('research-publications');
    if (pubWrap) {
      pubWrap.innerHTML = D.publications
        .map(
          (pub) => `
          <article class="editorial-card">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:0.5rem;margin-bottom:0.6rem;">
              <span class="badge badge-neutral">${UI.esc(pub.type)} · ${UI.esc(pub.year)}</span>
              <span class="badge badge-verified">${UI.ICONS.check} Verified Source</span>
            </div>
            <h2 style="font-size:1.55rem;margin-bottom:0.35rem;">${UI.esc(pub.title)}</h2>
            ${pub.arabicTitle ? `<div class="arabic-text" style="font-size:1.25rem;color:var(--color-accent);margin-bottom:0.6rem;">${UI.esc(pub.arabicTitle)}</div>` : ''}
            <p style="font-size:0.94rem;">${UI.esc(pub.description)}</p>
            <dl class="editorial-meta-list">
              <div class="meta-pair"><dt>Venue / Institution</dt><dd>${UI.esc(pub.venue)}</dd></div>
              ${pub.supervisor ? `<div class="meta-pair"><dt>Doctoral Supervisor</dt><dd>${UI.esc(pub.supervisor)}</dd></div>` : ''}
              ${pub.recordReference ? `<div class="meta-pair"><dt>Official Record Reference</dt><dd>${UI.esc(pub.recordReference)}</dd></div>` : ''}
              <div class="meta-pair"><dt>Category</dt><dd>${UI.esc(pub.category)}</dd></div>
            </dl>
            <div style="margin-top:1.1rem;">
              <a href="${UI.esc(pub.externalUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
                Verify Official Record ${UI.ICONS.ext}
              </a>
            </div>
          </article>`
        )
        .join('');
    }

    const intWrap = document.getElementById('research-interests-list');
    if (intWrap) {
      intWrap.innerHTML = D.profile.researchInterests.map((i) => `<li>${UI.esc(i)}</li>`).join('');
    }
  }

  function initContact() {
    const socialWrap = document.getElementById('contact-social-links');
    if (socialWrap) {
      socialWrap.innerHTML = D.profile.socialLinks
        .map(
          (l) => `
          <a href="${UI.esc(l.url)}" target="_blank" rel="noopener noreferrer" class="course-card-compact" style="padding:0.85rem 1rem;">
            <div style="flex:1;">
              <div style="font-weight:600;font-size:0.92rem;">${UI.esc(l.label)}</div>
              <div style="font-size:0.78rem;color:var(--color-text-muted);">${UI.esc(l.handle)}</div>
            </div>
            ${UI.ICONS.ext}
          </a>`
        )
        .join('');
    }

    const params = new URLSearchParams(window.location.search);
    const topicSelect = document.getElementById('enquiry-type');
    const subjectInput = document.getElementById('contact-subject');
    if (topicSelect && params.get('topic')) {
      topicSelect.value = params.get('topic');
    }
    if (subjectInput && params.get('subject')) {
      subjectInput.value = 'Enquiry regarding: ' + params.get('subject');
    }

    const form = document.getElementById('contact-form');
    const feedback = document.getElementById('contact-feedback');
    const configNote = document.getElementById('contact-config-note');
    if (D.contactFormEndpoint && configNote) configNote.classList.add('hidden');

    if (form && feedback) {
      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        const payload = {
          enquiryType: topicSelect ? topicSelect.value : 'general',
          name: document.getElementById('contact-name').value,
          email: document.getElementById('contact-email').value,
          subject: subjectInput.value,
          message: document.getElementById('contact-message').value,
        };
        if (D.contactFormEndpoint) {
          try {
            await fetch(D.contactFormEndpoint, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
              body: JSON.stringify(payload),
            });
          } catch (_) {}
        }
        form.classList.add('hidden');
        feedback.classList.remove('hidden');
      });

      const resetBtn = document.getElementById('contact-reset-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          form.reset();
          form.classList.remove('hidden');
          feedback.classList.add('hidden');
        });
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    const pageKey = document.body.getAttribute('data-page') || 'home';
    UI.renderHeader(pageKey);
    UI.renderFooter();

    if (pageKey === 'home') initHome();
    if (pageKey === 'about') initAbout();
    if (pageKey === 'lectures') initLectures();
    if (pageKey === 'shorts') initShorts();
    if (pageKey === 'books') initBooks();
    if (pageKey === 'courses') initCourses();
    if (pageKey === 'research') initResearch();
    if (pageKey === 'contact') initContact();
  });
})();
