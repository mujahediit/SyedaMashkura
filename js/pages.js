/**
 * Page-specific renderers and interactivity for all 8 standalone HTML pages.
 */
(function () {
  const D = window.SITE_DATA;
  const UI = window.SITE_UI;

  function initHome() {
    const P = D.profile || {};
    const heroEyebrow = document.getElementById('home-hero-eyebrow');
    if (heroEyebrow && P.heroEyebrow) heroEyebrow.textContent = P.heroEyebrow;
    const heroHeading = document.getElementById('home-hero-heading');
    if (heroHeading && P.heroHeading) heroHeading.textContent = P.heroHeading;
    const heroSubtitle = document.getElementById('home-hero-subtitle');
    if (heroSubtitle && P.heroSubtitle) heroSubtitle.textContent = P.heroSubtitle;
    const heroImg = document.getElementById('home-hero-image');
    if (heroImg && P.heroImage) {
      heroImg.src = UI.resolvePath(P.heroImage);
      if (P.heroImageAlt) heroImg.alt = P.heroImageAlt;
    }
    const heroCaption = document.getElementById('home-hero-caption');
    if (heroCaption && P.heroImageCaption) heroCaption.textContent = P.heroImageCaption;
    const shortBio = document.getElementById('home-short-bio');
    if (shortBio && P.shortBio) shortBio.textContent = P.shortBio;
    const plLink = document.getElementById('home-playlists-link');
    if (plLink && D.playlists.length) {
      plLink.innerHTML = `Browse All ${D.playlists.length} Playlists &rarr;`;
    }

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
        .slice(0, 6)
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
              <div style="font-size:0.8rem;color:var(--color-text-muted);">${UI.esc(c.duration || c.subject)} · ${UI.esc(c.subject)}</div>
            </div>
            ${UI.ICONS.arrow}
          </a>`
        )
        .join('');
    }
  }

  function initAbout() {
    const P = D.profile || {};
    const photoWrap = document.getElementById('about-profile-photo-wrap');
    if (photoWrap && P.profilePhoto) {
      photoWrap.innerHTML = `<img src="${UI.esc(UI.resolvePath(P.profilePhoto))}" alt="${UI.esc(P.profilePhotoAlt || P.name)}" class="about-profile-photo" loading="lazy" decoding="async" />`;
      photoWrap.classList.remove('hidden');
    }

    const bioEl = document.getElementById('about-bio');
    if (bioEl) {
      bioEl.innerHTML = P.fullBiography
        .map((p) => `<p style="font-size:0.98rem;color:var(--color-text);">${UI.esc(p)}</p>`)
        .join('');
    }

    const qualEl = document.getElementById('about-qualifications');
    if (qualEl) {
      qualEl.innerHTML = P.qualifications
        .map(
          (q) => `
          <article class="editorial-card">
            <div style="margin-bottom:0.5rem;">
              <span class="badge badge-neutral">${UI.esc(q.year)}</span>
            </div>
            <h3 style="font-size:1.35rem;margin-bottom:0.25rem;">${UI.esc(q.degree)}</h3>
            <div style="font-size:0.9rem;font-weight:500;color:var(--color-accent);margin-bottom:0.6rem;">${UI.esc(q.institution)}</div>
            <p style="font-size:0.92rem;margin-bottom:0;">${UI.esc(q.details)}</p>
          </article>`
        )
        .join('');
    }

    const intEl = document.getElementById('about-interests');
    if (intEl) {
      intEl.innerHTML = P.researchInterests.map((i) => `<li>${UI.esc(i)}</li>`).join('');
    }

    const pubHead = document.getElementById('about-public-heading');
    if (pubHead && P.publicLecturesHeading) pubHead.textContent = P.publicLecturesHeading;
    const pubBody = document.getElementById('about-public-body');
    if (pubBody && P.publicLecturesBody) pubBody.textContent = P.publicLecturesBody;

    // Render Gallery section on About page automatically when CMS gallery items exist
    const galleryItems = Array.isArray(D.gallery) ? D.gallery : [];
    const galSection = document.getElementById('about-gallery-section');
    const galChips = document.getElementById('about-gallery-chips');
    const galGrid = document.getElementById('about-gallery-grid');
    if (galSection && galChips && galGrid && galleryItems.length > 0) {
      galSection.classList.remove('hidden');
      const cats = Array.from(new Set(galleryItems.map((g) => g.category).filter(Boolean)));
      let selectedCat = 'All';

      function renderGallery() {
        const allBtn = `<button type="button" class="filter-chip${selectedCat === 'All' ? ' active' : ''}" data-gcat="All">All (${galleryItems.length})</button>`;
        const catBtns = cats
          .map((c) => {
            const cnt = galleryItems.filter((g) => g.category === c).length;
            return `<button type="button" class="filter-chip${selectedCat === c ? ' active' : ''}" data-gcat="${UI.esc(c)}">${UI.esc(c)} (${cnt})</button>`;
          })
          .join('');
        galChips.innerHTML = cats.length > 1 ? allBtn + catBtns : '';

        const filtered = galleryItems.filter((g) => selectedCat === 'All' || g.category === selectedCat);
        galGrid.innerHTML = filtered
          .map(
            (g) => `
            <figure class="gallery-card" data-gallery-id="${UI.esc(g.id)}" tabindex="0" role="button" aria-label="View photograph: ${UI.esc(g.caption || g.title)}">
              <div class="gallery-thumb-wrap">
                <img src="${UI.esc(UI.resolvePath(g.image))}" alt="${UI.esc(g.caption || g.title)}" loading="lazy" decoding="async" />
              </div>
              <figcaption class="gallery-caption">
                ${g.category ? `<span class="badge badge-neutral" style="margin-bottom:0.35rem;">${UI.esc(g.category)}</span>` : ''}
                <div>${UI.esc(g.caption || g.title)}</div>
              </figcaption>
            </figure>`
          )
          .join('');
      }

      galChips.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-gcat]');
        if (!btn) return;
        selectedCat = btn.getAttribute('data-gcat');
        renderGallery();
      });

      function openGalleryItem(target) {
        const card = target.closest('[data-gallery-id]');
        if (!card) return;
        const item = galleryItems.find((g) => g.id === card.getAttribute('data-gallery-id'));
        if (item) UI.openImageLightbox(item);
      }

      galGrid.addEventListener('click', function (e) {
        openGalleryItem(e.target);
      });
      galGrid.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openGalleryItem(e.target);
        }
      });

      renderGallery();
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

      countLabel.textContent = `Showing ${list.length} of ${D.playlists.length} lecture playlists`;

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
    const booksWrap = document.getElementById('books-grid');
    if (!chipsWrap || !booksWrap) return;

    let selected = 'All';

    function render() {
      const allChip = `<button type="button" class="filter-chip${selected === 'All' ? ' active' : ''}" data-bsec="All">All Works (${D.books.length})</button>`;
      const secChips = D.bookSections
        .map((s) => {
          const cnt = D.books.filter((b) => b.bookCategory === s).length;
          return `<button type="button" class="filter-chip${selected === s ? ' active' : ''}" data-bsec="${UI.esc(s)}">${UI.esc(s)} (${cnt})</button>`;
        })
        .join('');
      chipsWrap.innerHTML = allChip + secChips;

      const items = D.books.filter((b) => selected === 'All' || b.bookCategory === selected);
      booksWrap.innerHTML = items.map((b) => UI.buildBookCard(b, false)).join('');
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
    const wrap = document.getElementById('courses-grid');
    if (wrap) wrap.innerHTML = D.courses.map(UI.buildCourseCard).join('');
  }

  function initResearch() {
    const pubWrap = document.getElementById('research-publications');
    if (pubWrap) {
      pubWrap.innerHTML = D.publications
        .map(
          (pub) => `
          <article class="editorial-card">
            <div style="margin-bottom:0.6rem;">
              <span class="badge badge-neutral">${UI.esc(pub.type)} · ${UI.esc(pub.year)}</span>
            </div>
            <h2 style="font-size:1.55rem;margin-bottom:0.35rem;">${UI.esc(pub.title)}</h2>
            ${pub.arabicTitle ? `<div class="arabic-text" style="font-size:1.25rem;color:var(--color-accent);margin-bottom:0.6rem;">${UI.esc(pub.arabicTitle)}</div>` : ''}
            <p style="font-size:0.94rem;">${UI.esc(pub.description)}</p>
            <dl class="editorial-meta-list">
              <div class="meta-pair"><dt>Institution / Publisher</dt><dd>${UI.esc(pub.venue)}</dd></div>
              ${pub.supervisor ? `<div class="meta-pair"><dt>Doctoral Supervisor</dt><dd>${UI.esc(pub.supervisor)}</dd></div>` : ''}
              ${pub.recordReference ? `<div class="meta-pair"><dt>Academic Details</dt><dd>${UI.esc(pub.recordReference)}</dd></div>` : ''}
              <div class="meta-pair"><dt>Field</dt><dd>${UI.esc(pub.category)}</dd></div>
            </dl>
            ${
              pub.externalUrl
                ? `<div style="margin-top:1.1rem;"><a href="${UI.esc(pub.externalUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">View University Record ${UI.ICONS.ext}</a></div>`
                : ''
            }
          </article>`
        )
        .join('');
    }

    const intWrap = document.getElementById('research-interests-list');
    if (intWrap) {
      intWrap.innerHTML = D.profile.researchInterests.map((i) => `<li>${UI.esc(i)}</li>`).join('');
    }
  }

  function initArticles() {
    const searchInput = document.getElementById('article-search');
    const clearBtn = document.getElementById('article-clear-btn');
    const chipsWrap = document.getElementById('article-category-chips');
    const countLabel = document.getElementById('article-results-count');
    const gridWrap = document.getElementById('articles-grid');
    if (!gridWrap) return;

    const allArticles = Array.isArray(D.articles) ? D.articles : [];
    const categories = Array.isArray(D.articleCategories) ? D.articleCategories : [];
    let selectedCat = 'All';

    function renderChips() {
      const allChip = `<button type="button" class="filter-chip${selectedCat === 'All' ? ' active' : ''}" data-acat="All">All Articles (${allArticles.length})</button>`;
      const catChips = categories
        .map((cat) => {
          const cnt = allArticles.filter((a) => (a.categories || []).includes(cat)).length;
          return `<button type="button" class="filter-chip${selectedCat === cat ? ' active' : ''}" data-acat="${UI.esc(cat)}">${UI.esc(cat)} (${cnt})</button>`;
        })
        .join('');
      chipsWrap.innerHTML = allChip + catChips;
    }

    function renderList() {
      const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      const list = allArticles.filter((art) => {
        const matchCat = selectedCat === 'All' || (art.categories || []).includes(selectedCat);
        const matchQ =
          !q ||
          art.title.toLowerCase().includes(q) ||
          (art.excerpt || '').toLowerCase().includes(q) ||
          (art.categories || []).some((c) => c.toLowerCase().includes(q));
        return matchCat && matchQ;
      });

      const hasFilters = q !== '' || selectedCat !== 'All';
      if (clearBtn) clearBtn.classList.toggle('hidden', !hasFilters);
      if (countLabel) {
        countLabel.textContent =
          allArticles.length === 0
            ? 'No published articles yet.'
            : `Showing ${list.length} of ${allArticles.length} article${allArticles.length === 1 ? '' : 's'}`;
      }

      if (list.length === 0) {
        gridWrap.className = '';
        gridWrap.innerHTML = `
          <div class="editorial-card" style="text-align:center;padding:2.5rem;">
            <h2 style="font-size:1.45rem;margin-bottom:0.5rem;">${allArticles.length === 0 ? 'Articles Coming Soon' : 'No matching articles found'}</h2>
            <p>${allArticles.length === 0 ? 'New scholarly essays and articles published via the CMS will appear here automatically.' : 'Try clearing your search term or selecting a different category.'}</p>
            ${hasFilters ? '<button type="button" id="article-empty-clear" class="btn btn-outline btn-sm">Show All Articles</button>' : ''}
          </div>`;
        const emptyBtn = document.getElementById('article-empty-clear');
        if (emptyBtn) emptyBtn.addEventListener('click', resetAll);
      } else {
        gridWrap.className = 'grid-articles';
        gridWrap.innerHTML = list.map(UI.buildArticleCard).join('');
      }
    }

    function resetAll() {
      if (searchInput) searchInput.value = '';
      selectedCat = 'All';
      renderChips();
      renderList();
    }

    if (chipsWrap) {
      chipsWrap.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-acat]');
        if (!btn) return;
        selectedCat = btn.getAttribute('data-acat');
        renderChips();
        renderList();
      });
    }
    if (searchInput) searchInput.addEventListener('input', renderList);
    if (clearBtn) clearBtn.addEventListener('click', resetAll);

    renderChips();
    renderList();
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
    const errorBox = document.getElementById('contact-error');
    const errorText = document.getElementById('contact-error-text');
    const submitBtn = document.getElementById('contact-submit-btn');

    function showError(msg) {
      if (errorText) errorText.textContent = msg;
      if (errorBox) errorBox.classList.remove('hidden');
    }

    function hideError() {
      if (errorBox) errorBox.classList.add('hidden');
    }

    if (form && feedback) {
      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        hideError();

        // Honeypot spam trap: silently succeed for bots without sending
        const botField = document.getElementById('contact-botcheck');
        if (botField && botField.value.trim() !== '') {
          form.classList.add('hidden');
          feedback.classList.remove('hidden');
          return;
        }

        const enquiryType = topicSelect ? topicSelect.value : 'general';
        const name = (document.getElementById('contact-name').value || '').trim();
        const email = (document.getElementById('contact-email').value || '').trim();
        const subject = (subjectInput.value || '').trim();
        const message = (document.getElementById('contact-message').value || '').trim();

        if (!name || name.length < 2) {
          showError('Please enter your full name.');
          return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          showError('Please enter a valid email address.');
          return;
        }
        if (!subject || subject.length < 3) {
          showError('Please provide a brief subject line.');
          return;
        }
        if (!message || message.length < 10) {
          showError('Please enter your message (at least 10 characters).');
          return;
        }

        const cfg = D.contactSettings || {};
        const provider = cfg.provider || 'web3forms';
        const accessKey = (cfg.web3formsAccessKey || '').trim();
        const customEndpoint = (cfg.endpoint || D.contactFormEndpoint || '').trim();

        let targetUrl = '';
        let requestBody = {};

        if (provider === 'web3forms' && accessKey) {
          targetUrl = 'https://api.web3forms.com/submit';
          requestBody = {
            access_key: accessKey,
            subject: `[${enquiryType.toUpperCase()}] ${subject}`,
            from_name: name,
            name,
            email,
            enquiry_category: enquiryType,
            message,
            botcheck: '',
          };
        } else if (customEndpoint) {
          targetUrl = customEndpoint;
          requestBody = {
            enquiryType,
            name,
            email,
            subject,
            message,
          };
        } else {
          showError(
            'The contact form is not yet connected to an email delivery key. Please configure your Web3Forms access key (or Formspree endpoint) in /admin/ → Site & Contact Settings, or reach out via the official channels listed on this page.'
          );
          return;
        }

        const origLabel = submitBtn ? submitBtn.textContent : 'Submit Enquiry';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Sending Enquiry…';
        }

        try {
          const res = await fetch(targetUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(requestBody),
          });
          const data = await res.json().catch(() => ({}));

          if (!res.ok || data.success === false) {
            throw new Error(data.message || 'The form service returned an error. Please try again.');
          }

          form.classList.add('hidden');
          feedback.classList.remove('hidden');
        } catch (err) {
          showError(
            err && err.message
              ? err.message
              : 'Could not send your enquiry right now. Please check your connection and try again.'
          );
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = origLabel;
          }
        }
      });

      const resetBtn = document.getElementById('contact-reset-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          form.reset();
          hideError();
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
    if (pageKey === 'articles') initArticles();
    if (pageKey === 'research') initResearch();
    if (pageKey === 'contact') initContact();
  });
})();
