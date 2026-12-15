/* =============================================================
   PT Guna Raya Teknik — js/admin.js
   Admin dashboard (admin.html):
   - DEMO login (localStorage session, plaintext demo creds)
   - Products & Services CRUD (category, brand, PK, price IDR,
     image preset, description)
   - Microblog CRUD (title, category, date, summary, content)
   - "Reset ke Data Demo" button
   Data lives in browser localStorage only — see the visible
   demo-limitation banner on both login and dashboard.
   ============================================================= */
'use strict';

(function () {
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.prototype.slice.call((ctx || document).querySelectorAll(sel));

  const DEMO_EMAIL = 'admin@gunarayateknik.co.id';
  const DEMO_PASS = 'admin123';
  const SESSION_KEY = GRT.STORAGE_KEYS.session;

  /* =========================================================
     Login (demo only)
  ========================================================= */
  function isLoggedIn() {
    try { return !!localStorage.getItem(SESSION_KEY); } catch (e) { return false; }
  }

  function initLogin() {
    const form = $('#login-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = $('#login-email').value.trim();
      const pass = $('#login-pass').value;
      const err = $('#login-error');

      if (email === DEMO_EMAIL && pass === DEMO_PASS) {
        try { localStorage.setItem(SESSION_KEY, JSON.stringify({ email, at: Date.now() })); } catch (ex) { /* ignore */ }
        location.reload();
      } else {
        err.hidden = false;
        err.textContent = 'Email atau kata sandi salah. Gunakan kredensial demo yang tertera di bawah.';
        $('#login-pass').value = '';
        $('#login-email').focus();
      }
    });
  }

  function logout() {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* ignore */ }
    location.reload();
  }

  /* =========================================================
     Shared UI helpers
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
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 3000);
  }

  const PRESET_LABELS = {
    'ac-split': 'AC Split (dinding)',
    'ac-cassette': 'AC Cassette (plafon)',
    'ac-vrv': 'Sistem VRV/VRF',
    'service-clean': 'Jasa Cuci AC',
    'service-install': 'Jasa Pasang AC',
    'service-repair': 'Jasa Perbaikan/Freon'
  };

  /* =========================================================
     Products CRUD
  ========================================================= */
  function renderProductTable() {
    const tbody = $('#products-tbody');
    const empty = $('#products-empty');
    if (!tbody) return;

    const items = GRT.getProducts();
    tbody.innerHTML = items.map((p) => (
      '<tr data-id="' + GRT.sanitize(p.id) + '">' +
        '<td class="cell-media">' + GRT.svgPreset(p.image) + '<span class="chip ' + (p.category === 'unit' ? 'cat-unit' : 'cat-service') + '">' + (p.category === 'unit' ? 'Unit AC' : 'Jasa Servis') + '</span></td>' +
        '<td class="cell-title"><strong>' + GRT.sanitize(p.title) + '</strong><span class="cell-sub">' + GRT.sanitize(p.brand || '') + '</span></td>' +
        '<td>' + GRT.sanitize(p.capacity || '—') + '</td>' +
        '<td class="cell-price">' + GRT.formatIDRFull(p.price) + '</td>' +
        '<td class="cell-actions">' +
          '<button class="btn btn-ghost btn-sm" data-edit="' + GRT.sanitize(p.id) + '">Ubah</button> ' +
          '<button class="btn btn-danger btn-sm" data-del="' + GRT.sanitize(p.id) + '">Hapus</button>' +
        '</td>' +
      '</tr>'
    )).join('');

    if (empty) empty.hidden = items.length > 0;
    bindProductRowActions();
  }

  function bindProductRowActions() {
    $$('[data-edit]').forEach((b) => b.addEventListener('click', () => {
      const p = GRT.getProducts().find((x) => x.id === b.getAttribute('data-edit'));
      if (p) openProductModal(p);
    }));
    $$('[data-del]').forEach((b) => b.addEventListener('click', () => {
      const p = GRT.getProducts().find((x) => x.id === b.getAttribute('data-del'));
      if (!p) return;
      if (!confirm('Hapus "' + p.title + '" dari katalog? Tindakan ini mengubah data demo di localStorage.')) return;
      GRT.saveProducts(GRT.getProducts().filter((x) => x.id !== p.id));
      renderProductTable();
      flashToast('Item dihapus dari katalog demo.');
    }));
  }

  function openProductModal(existing) {
    const modal = $('#product-modal');
    if (!modal) return;
    $('#product-modal-title').textContent = existing ? 'Ubah Produk / Jasa' : 'Tambah Produk / Jasa';

    $('#f-p-title').value = existing ? existing.title : '';
    $('#f-p-cat').value = existing ? existing.category : 'unit';
    $('#f-p-brand').value = existing ? (existing.brand || '') : '';
    $('#f-p-capacity').value = existing ? (existing.capacity || '') : '';
    $('#f-p-price').value = existing ? existing.price : '';
    $('#f-p-badge').value = existing ? (existing.badge || '') : '';
    $('#f-p-image').value = existing ? existing.image : 'ac-split';
    $('#f-p-desc').value = existing ? (existing.description || '') : '';
    modal.setAttribute('data-editing', existing ? existing.id : '');

    const preview = $('#f-p-preview');
    if (preview) preview.innerHTML = GRT.svgPreset($('#f-p-image').value);

    modal.showModal();
    $('#f-p-title').focus();
  }

  function initProductModal() {
    const modal = $('#product-modal');
    if (!modal) return;

    $('#f-p-image').addEventListener('change', (e) => {
      $('#f-p-preview').innerHTML = GRT.svgPreset(e.target.value);
    });

    $('#product-cancel')?.addEventListener('click', () => modal.close());
    $('#product-cancel2')?.addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });

    $('#product-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = $('#f-p-title').value.trim();
      const price = parseInt($('#f-p-price').value, 10);
      let err = '';

      if (!title) err = 'Judul wajib diisi.';
      else if (!isFinite(price) || price <= 0) err = 'Harga harus berupa angka Rp lebih besar dari 0.';

      const errEl = $('#product-error');
      if (err) { errEl.textContent = err; errEl.hidden = false; return; }
      errEl.hidden = true;

      const editingId = modal.getAttribute('data-editing');
      const items = GRT.getProducts();
      const record = {
        id: editingId || GRT.newId('p'),
        category: $('#f-p-cat').value,
        title,
        brand: $('#f-p-brand').value.trim(),
        capacity: $('#f-p-capacity').value.trim(),
        price,
        badge: $('#f-p-badge').value.trim(),
        image: $('#f-p-image').value,
        description: $('#f-p-desc').value.trim()
      };

      if (editingId) {
        const idx = items.findIndex((x) => x.id === editingId);
        if (idx > -1) items[idx] = record; else items.push(record);
      } else {
        items.push(record);
      }
      GRT.saveProducts(items);
      modal.close();
      renderProductTable();
      flashToast(editingId ? 'Perubahan tersimpan (demo localStorage).' : 'Item baru ditambahkan (demo localStorage).');
    });
  }

  /* =========================================================
     Posts CRUD
  ========================================================= */
  function renderPostTable() {
    const tbody = $('#posts-tbody');
    const empty = $('#posts-empty');
    if (!tbody) return;

    const items = GRT.getPosts();
    tbody.innerHTML = items.map((p) => (
      '<tr data-id="' + GRT.sanitize(p.id) + '">' +
        '<td class="cell-title"><strong>' + GRT.sanitize(p.title) + '</strong><span class="cell-sub">' + GRT.sanitize(p.category) + ' · ' + GRT.formatDate(p.date) + '</span></td>' +
        '<td class="cell-summary">' + GRT.sanitize(p.summary) + '</td>' +
        '<td class="cell-actions">' +
          '<button class="btn btn-ghost btn-sm" data-edit-post="' + GRT.sanitize(p.id) + '">Ubah</button> ' +
          '<button class="btn btn-danger btn-sm" data-del-post="' + GRT.sanitize(p.id) + '">Hapus</button>' +
        '</td>' +
      '</tr>'
    )).join('');

    if (empty) empty.hidden = items.length > 0;
    bindPostRowActions();
  }

  function bindPostRowActions() {
    $$('[data-edit-post]').forEach((b) => b.addEventListener('click', () => {
      const p = GRT.getPosts().find((x) => x.id === b.getAttribute('data-edit-post'));
      if (p) openPostModal(p);
    }));
    $$('[data-del-post]').forEach((b) => b.addEventListener('click', () => {
      const p = GRT.getPosts().find((x) => x.id === b.getAttribute('data-del-post'));
      if (!p) return;
      if (!confirm('Hapus artikel "' + p.title + '"?')) return;
      GRT.savePosts(GRT.getPosts().filter((x) => x.id !== p.id));
      renderPostTable();
      flashToast('Artikel dihapus dari data demo.');
    }));
  }

  function openPostModal(existing) {
    const modal = $('#post-modal');
    if (!modal) return;
    $('#post-modal-title').textContent = existing ? 'Ubah Artikel' : 'Tulis Artikel Baru';

    $('#f-b-title').value = existing ? existing.title : '';
    $('#f-b-cat').value = existing ? existing.category : 'Tips Perawatan';
    $('#f-b-date').value = existing ? existing.date : new Date().toISOString().slice(0, 10);
    $('#f-b-summary').value = existing ? existing.summary : '';
    $('#f-b-content').value = existing ? existing.content : '';
    modal.setAttribute('data-editing', existing ? existing.id : '');

    modal.showModal();
    $('#f-b-title').focus();
  }

  function initPostModal() {
    const modal = $('#post-modal');
    if (!modal) return;

    $('#post-cancel')?.addEventListener('click', () => modal.close());
    $('#post-cancel2')?.addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });

    $('#post-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = $('#f-b-title').value.trim();
      const summary = $('#f-b-summary').value.trim();
      const content = $('#f-b-content').value.trim();
      const date = $('#f-b-date').value || new Date().toISOString().slice(0, 10);

      let err = '';
      if (!title) err = 'Judul artikel wajib diisi.';
      else if (!summary) err = 'Ringkasan wajib diisi (tampil di kartu artikel).';
      else if (!content) err = 'Isi artikel wajib diisi.';
      else if (content.length < 60) err = 'Isi artikel terlalu pendek — minimal 60 karakter.';

      const errEl = $('#post-error');
      if (err) { errEl.textContent = err; errEl.hidden = false; return; }
      errEl.hidden = true;

      const editingId = modal.getAttribute('data-editing');
      const items = GRT.getPosts();
      const record = {
        id: editingId || GRT.newId('b'),
        title,
        category: $('#f-b-cat').value,
        date,
        summary,
        content
      };

      if (editingId) {
        const idx = items.findIndex((x) => x.id === editingId);
        if (idx > -1) items[idx] = record; else items.push(record);
      } else {
        items.unshift(record); // newest first
      }
      GRT.savePosts(items);
      modal.close();
      renderPostTable();
      flashToast('Artikel tersimpan — buka index.html untuk melihat hasilnya.');
    });
  }

  /* =========================================================
     Reset demo data + logout + tabs
  ========================================================= */
  function initControls() {
    $('#btn-reset')?.addEventListener('click', () => {
      if (!confirm('Kembalikan seluruh produk & artikel ke data demo awal? Perubahan Anda akan ditimpa.')) return;
      GRT.resetDemoData();
      renderProductTable();
      renderPostTable();
      flashToast('Data demo dipulihkan ke kondisi awal.');
    });

    $('#btn-logout')?.addEventListener('click', logout);

    const tabs = $$('.admin-tab');
    const panels = $$('.admin-panel');
    tabs.forEach((t) => t.addEventListener('click', () => {
      tabs.forEach((x) => { x.classList.remove('is-active'); x.setAttribute('aria-selected', 'false'); });
      t.classList.add('is-active');
      t.setAttribute('aria-selected', 'true');
      panels.forEach((p) => { p.hidden = p.id !== t.getAttribute('data-tab'); });
    }));
  }

  /* =========================================================
     Boot
  ========================================================= */
  function boot() {
    initLogin();

    if (isLoggedIn()) {
      $('#login-view')?.setAttribute('hidden', '');
      $('#dashboard-view')?.removeAttribute('hidden');
      $('#btn-logout')?.removeAttribute('hidden');
      const s = (() => { try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch (e) { return null; } })();
      const el = $('#admin-email');
      if (el && s && s.email) el.textContent = s.email;

      initProductModal();
      initPostModal();
      initControls();
      renderProductTable();
      renderPostTable();

      $('#btn-add-product')?.addEventListener('click', () => openProductModal(null));
      $('#btn-add-post')?.addEventListener('click', () => openPostModal(null));
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
