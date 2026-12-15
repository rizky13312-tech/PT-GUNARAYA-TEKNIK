/* =============================================================
   PT Guna Raya Teknik — js/app.js
   Public site controller (index.html):
   - sticky header + mobile hamburger
   - scroll-reveal animations (respects reduced motion)
   - filterable product/service showcase + search
   - "Tambah ke Permintaan" cart with localStorage + WhatsApp checkout
   - blog grid + modal reader
   - loading / empty / error states
   ============================================================= */
'use strict';

(function () {
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.prototype.slice.call((ctx || document).querySelectorAll(sel));

  /* =========================================================
     1) Header: sticky shadow + mobile nav
  ========================================================= */
  function initHeader() {
    const header = $('#site-header');
    if (!header) return;

    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const toggle = $('#nav-toggle');
    const nav = $('#primary-nav');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    });

    // Close menu when a link is chosen (mobile UX)
    $$('a', nav).forEach((a) => a.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  /* =========================================================
     2) Scroll reveal
  ========================================================= */
  function initReveal() {
    const els = $$('[data-reveal]');
    if (!els.length) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach((el) => io.observe(el));
  }

  /* =========================================================
     3) BTU estimator (hero utility)
  ========================================================= */
  function initEstimator() {
    const form = $('#btu-form');
    if (!form) return;
    const out = $('#btu-result');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const area = parseFloat($('#btu-area').value);
      const ceiling = parseFloat($('#btu-ceiling').value || 3);
      const sun = form.querySelector('input[name=sun]:checked')?.value === '1';
      const people = parseInt(form.querySelector('input[name=people]')?.value || '2', 10);

      if (!isFinite(area) || area <= 0 || area > 500) {
        out.textContent = 'Masukkan luas ruangan yang valid (1–500 m²).';
        out.classList.add('is-error');
        return;
      }
      out.classList.remove('is-error');

      // Rule of thumb: 500-600 BTU/h per m2, adjusted for ceiling & heat load
      let btu = area * (ceiling / 3) * 600;
      if (sun) btu *= 1.10;
      btu += Math.max(0, people - 2) * 600;
      const pk = btu / 9000; // 1 PK ≈ 9000 BTU/h
      const pkRounded = Math.max(0.5, Math.ceil(pk * 2) / 2); // round to nearest 0.5

      out.innerHTML = '<strong>Estimasi kebutuhan Anda ≈ ' +
        Math.round(btu).toLocaleString('id-ID') + ' BTU/h (± ' + (pkRounded % 1 ? pkRounded.toFixed(1) : pkRounded) + ' PK)</strong>. ' +
        'Survei gratis teknisi kami akan memastikan angka final sebelum Anda memesan unit.';
    });
  }

  /* =========================================================
     4) Showcase: filter + search + render cards
  ========================================================= */
  const showcase = {
    filter: 'semua',
    search: ''
  };

  function productCard(p) {
    const catLabel = p.category === 'unit' ? 'Unit AC' : 'Jasa Servis';
    const catClass = p.category === 'unit' ? 'cat-unit' : 'cat-service';
    const img = GRT.svgPreset(p.image);
    const badge = p.badge ? '<span class="badge badge-accent">' + GRT.sanitize(p.badge) + '</span>' : '';
    return (
      '<article class="card" data-reveal>' +
        '<div class="card-media">' + img + badge + '</div>' +
        '<div class="card-body">' +
          '<div class="card-meta"><span class="chip ' + catClass + '">' + catLabel + '</span>' +
          (p.capacity ? '<span class="chip chip-plain">' + GRT.sanitize(p.capacity) + '</span>' : '') + '</div>' +
          '<h3 class="card-title">' + GRT.sanitize(p.title) + '</h3>' +
          '<p class="card-brand">' + GRT.sanitize(p.brand || '') + '</p>' +
          '<p class="card-desc">' + GRT.sanitize(p.description || '') + '</p>' +
          '<div class="card-foot">' +
            '<span class="card-price">' + GRT.formatIDRFull(p.price) + '</span>' +
            '<div class="card-actions">' +
              '<button class="btn btn-ghost btn-sm" data-add="' + GRT.sanitize(p.id) + '">+ Permintaan</button>' +
              '<a class="btn btn-solid btn-sm" href="' + GRT.waLink(GRT.waProductMessage(p)) + '" target="_blank" rel="noopener">Pesan via WhatsApp</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function renderShowcase() {
    const grid = $('#showcase-grid');
    const empty = $('#showcase-empty');
    if (!grid) return;

    grid.setAttribute('aria-busy', 'true');
    let items = GRT.getProducts();

    if (showcase.filter === 'unit') items = items.filter((p) => p.category === 'unit');
    else if (showcase.filter === 'service') items = items.filter((p) => p.category === 'service');

    if (showcase.search) {
      const q = showcase.search.toLowerCase();
      items = items.filter((p) =>
        (p.title + ' ' + (p.brand || '') + ' ' + (p.description || '')).toLowerCase().includes(q));
    }

    // Small timeout so the aria-busy/skeleton state is actually perceivable
    setTimeout(() => {
      grid.innerHTML = items.map(productCard).join('');
      grid.removeAttribute('aria-busy');
      if (empty) empty.hidden = items.length > 0;
      initReveal();
      bindCardActions();
    }, 120);
  }

  function bindCardActions() {
    $$('#showcase-grid [data-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = GRT.getProducts().find((x) => x.id === btn.getAttribute('data-add'));
        if (p) cartAdd(p);
      });
    });
  }

  function initShowcase() {
    const tabs = $$('.filter-tab');
    tabs.forEach((t) => t.addEventListener('click', () => {
      tabs.forEach((x) => {
        x.classList.remove('is-active');
        x.setAttribute('aria-selected', 'false');
      });
      t.classList.add('is-active');
      t.setAttribute('aria-selected', 'true');
      showcase.filter = t.getAttribute('data-filter') || 'semua';
      renderShowcase();
    }));

    const search = $('#showcase-search');
    if (search) {
      let deb;
      search.addEventListener('input', () => {
        clearTimeout(deb);
        deb = setTimeout(() => {
          showcase.search = search.value.trim();
          renderShowcase();
        }, 220);
      });
    }
    renderShowcase();
  }

  /* =========================================================
     5) Cart / "Daftar Permintaan" + WhatsApp checkout
  ========================================================= */
  const CART_KEY = 'grt_cart_v1';

  function cartItems() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch (e) { return []; }
  }
  function cartSave(items) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch (e) { /* private mode */ }
    renderCart();
  }
  function cartAdd(p) {
    const items = cartItems();
    if (items.find((i) => i.id === p.id)) {
      flashToast('"' + p.title.slice(0, 40) + '…" sudah ada di daftar permintaan Anda.');
      openCart(true);
      return;
    }
    items.push({ id: p.id, title: p.title, price: p.price, category: p.category });
    cartSave(items);
    flashToast('Ditambahkan ke daftar permintaan ( ' + items.length + ' item ).');
    openCart(true);
  }
  function cartRemove(id) {
    cartSave(cartItems().filter((i) => i.id !== id));
  }
  function cartClear() { cartSave([]); }

  function renderCart() {
    const items = cartItems();
    const badge = $('#cart-count');
    const panel = $('#cart-panel');
    const list = $('#cart-list');
    const totalEl = $('#cart-total');
    const checkout = $('#cart-checkout');
    const emptyEl = $('#cart-empty');
    if (!badge || !panel) return;

    badge.textContent = items.length;
    badge.hidden = items.length === 0;

    if (list) {
      list.innerHTML = items.map((i) =>
        '<li>' +
          '<div><span class="chip ' + (i.category === 'unit' ? 'cat-unit' : 'cat-service') + '">' +
          (i.category === 'unit' ? 'Unit' : 'Jasa') + '</span> ' + GRT.sanitize(i.title) + '</div>' +
          '<div class="cart-line-foot"><span>' + GRT.formatIDRFull(i.price) + '</span>' +
          '<button class="link-btn" data-remove="' + GRT.sanitize(i.id) + '" aria-label="Hapus dari daftar">Hapus</button></div>' +
        '</li>').join('');
      $$('[data-remove]', list).forEach((b) => b.addEventListener('click', () => cartRemove(b.getAttribute('data-remove'))));
    }
    const total = items.reduce((s, i) => s + Number(i.price || 0), 0);
    if (totalEl) totalEl.textContent = GRT.formatIDRFull(total);
    if (checkout) {
      checkout.hidden = items.length === 0;
      checkout.href = GRT.waLink(GRT.waCartMessage(items));
    }
    if (emptyEl) emptyEl.hidden = items.length > 0;
  }

  function openCart(open) {
    const panel = $('#cart-panel');
    if (!panel) return;
    panel.classList.toggle('is-open', open);
    $('#cart-toggle')?.setAttribute('aria-expanded', String(!!open));
  }

  function initCart() {
    $('#cart-toggle')?.addEventListener('click', () => openCart(!$('#cart-panel').classList.contains('is-open')));
    $('#cart-close')?.addEventListener('click', () => openCart(false));
    $('#cart-clear')?.addEventListener('click', cartClear);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') openCart(false);
    });
    renderCart();
  }

  /* =========================================================
     6) Toast notifications
  ========================================================= */
  let toastTimer;
  function flashToast(msg) {
    let el = $('#toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.setAttribute('role', 'status');
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 3200);
  }

  /* =========================================================
     7) Testimonials
  ========================================================= */
  function initTestimonials() {
    const grid = $('#testimonial-grid');
    if (!grid) return;
    grid.innerHTML = GRT.TESTIMONIALS.map((t) =>
      '<article class="card testimonial" data-reveal>' +
        '<div class="stars" aria-label="' + t.rating + ' dari 5 bintang">' + '★'.repeat(t.rating) + '</div>' +
        '<blockquote><p>“' + GRT.sanitize(t.text) + '”</p></blockquote>' +
        '<footer><strong>' + GRT.sanitize(t.name) + '</strong><span>' + GRT.sanitize(t.role) + '</span></footer>' +
      '</article>'
    ).join('');
  }

  /* =========================================================
     8) Blog grid + modal reader
  ========================================================= */
  function postCard(p, i) {
    return (
      '<article class="card post" data-reveal tabindex="0" role="button" aria-label="Baca artikel: ' + GRT.sanitize(p.title) + '" data-post="' + GRT.sanitize(p.id) + '">' +
        '<div class="post-meta"><span class="chip chip-plain">' + GRT.sanitize(p.category) + '</span>' +
        '<time datetime="' + GRT.sanitize(p.date) + '">' + GRT.formatDate(p.date) + '</time></div>' +
        '<h3 class="post-title">' + GRT.sanitize(p.title) + '</h3>' +
        '<p class="post-summary">' + GRT.sanitize(p.summary) + '</p>' +
        '<span class="post-readmore">Baca selengkapnya →</span>' +
      '</article>'
    );
  }

  function openPostModal(p) {
    const modal = $('#post-modal');
    if (!modal) return;
    $('#post-modal-title').textContent = p.title;
    $('#post-modal-meta').innerHTML =
      '<span class="chip chip-plain">' + GRT.sanitize(p.category) + '</span>' +
      '<time datetime="' + GRT.sanitize(p.date) + '">' + GRT.formatDate(p.date) + '</time>';
    $('#post-modal-body').innerHTML = String(p.content || '')
      .split(/\n{2,}/).map((par) => '<p>' + GRT.sanitize(par).replace(/\n/g, '<br>') + '</p>').join('');
    modal.showModal();
    modal.querySelector('.modal-close')?.focus();
  }

  function initBlog() {
    const grid = $('#blog-grid');
    if (!grid) return;

    const posts = GRT.getPosts().slice(0, 3);
    grid.innerHTML = posts.length
      ? posts.map(postCard).join('')
      : '<p class="empty-note">Belum ada artikel. Kelola konten dari Admin Portal.</p>';

    const openById = (id) => {
      const p = GRT.getPosts().find((x) => x.id === id);
      if (p) openPostModal(p);
    };

    $$('[data-post]', grid).forEach((el) => {
      el.addEventListener('click', () => openById(el.getAttribute('data-post')));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openById(el.getAttribute('data-post')); }
      });
    });

    const modal = $('#post-modal');
    if (modal) {
      modal.querySelector('.modal-close')?.addEventListener('click', () => modal.close());
      modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
    }
  }

  /* =========================================================
     9) Footer year + boot
  ========================================================= */
  function boot() {
    initHeader();
    initReveal();
    initEstimator();
    initShowcase();
    initCart();
    initTestimonials();
    initBlog();

    // Re-render showcase when admin (other tab) changes data
    window.addEventListener('storage', (e) => {
      if (e.key === GRT.STORAGE_KEYS.products) renderShowcase();
      if (e.key === GRT.STORAGE_KEYS.posts) initBlog();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
