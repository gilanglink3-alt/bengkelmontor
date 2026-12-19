(function () {
  'use strict';

  var docEl = document.documentElement;

  /* ---------- Header state ---------- */
  var header = document.querySelector('.site-header');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 12);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile nav ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Buka menu');
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeNav);
    });
    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('open')) return;
      if (nav.contains(e.target) || toggle.contains(e.target)) return;
      closeNav();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- Gallery filter ---------- */
  var grid = document.getElementById('galleryGrid');
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter'));
  var catLabels = {
    'before-after': 'Sebelum–Sesudah',
    'cat': 'Pengecatan',
    'body': 'Perbaikan Body',
    'poles': 'Poles & Headlamp',
    'bengkel': 'Bengkel',
    'poster': 'Poster'
  };

  function applyFilter(filter) {
    if (!grid) return;
    grid.querySelectorAll('.g-item').forEach(function (item) {
      var show = filter === 'all' || item.dataset.cat === filter;
      if (show) item.removeAttribute('hidden');
      else item.setAttribute('hidden', '');
    });
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      applyFilter(btn.dataset.filter || 'all');
    });
  });

  /* ---------- Lightbox ---------- */
  var dialog = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCat = document.getElementById('lbCat');
  var lbCaption = document.getElementById('lbCaption');
  var lbCount = document.getElementById('lbCount');
  var lbItems = [];
  var lbIndex = 0;

  function renderLightbox() {
    var item = lbItems[lbIndex];
    if (!item) return;
    lbImg.src = item.full;
    lbImg.alt = item.alt;
    lbCat.textContent = catLabels[item.cat] || '';
    lbCaption.textContent = item.caption;
    lbCount.textContent = (lbIndex + 1) + ' / ' + lbItems.length;
  }

  function stepLightbox(dir) {
    if (!lbItems.length) return;
    lbIndex = (lbIndex + dir + lbItems.length) % lbItems.length;
    renderLightbox();
  }

  function openLightbox(item) {
    if (!dialog) return;
    lbItems = Array.prototype.slice.call(grid.querySelectorAll('.g-item')).filter(function (el) {
      return !el.hasAttribute('hidden');
    }).map(function (el) {
      var img = el.querySelector('img');
      return {
        full: el.dataset.full || (img ? img.src : ''),
        caption: el.dataset.caption || '',
        cat: el.dataset.cat || '',
        alt: img ? img.alt : ''
      };
    });
    lbIndex = lbItems.findIndex(function (it) { return it.full === item.dataset.full; });
    if (lbIndex < 0) lbIndex = 0;
    renderLightbox();
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    docEl.classList.add('lb-open');
  }

  function closeLightbox() {
    if (!dialog) return;
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    docEl.classList.remove('lb-open');
  }

  if (grid && dialog) {
    grid.addEventListener('click', function (e) {
      var item = e.target.closest('.g-item');
      if (item) openLightbox(item);
    });
    dialog.querySelector('[data-lb-close]').addEventListener('click', closeLightbox);
    dialog.querySelector('[data-lb-prev]').addEventListener('click', function () { stepLightbox(-1); });
    dialog.querySelector('[data-lb-next]').addEventListener('click', function () { stepLightbox(1); });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) closeLightbox();
    });
    dialog.addEventListener('close', function () {
      docEl.classList.remove('lb-open');
    });
    dialog.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepLightbox(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); stepLightbox(1); }
    });
  }

  /* ---------- Video facade ---------- */
  document.querySelectorAll('.video-facade').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.dataset.video;
      var media = btn.closest('.video-media');
      if (!id || !media) return;
      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
      iframe.title = btn.dataset.title || 'Video Auto Body Repair';
      iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
      iframe.setAttribute('allowfullscreen', '');
      iframe.setAttribute('loading', 'lazy');
      media.replaceChildren(iframe);
      iframe.focus();
    });
  });

  /* ---------- Floating contact (HP) ---------- */
  var fab = document.getElementById('fab');
  var fabToggle = document.getElementById('fabToggle');
  var fabMenu = document.getElementById('fabMenu');
  var fabBackdrop = document.getElementById('fabBackdrop');
  var fabOpen = false;

  if (fab && fabToggle && fabMenu) {
    var setFab = function (open, moveFocus) {
      fabOpen = open;
      fab.classList.toggle('open', open);
      if (fabBackdrop) fabBackdrop.classList.toggle('open', open);
      fabToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      fabToggle.setAttribute('aria-label', open ? 'Tutup pilihan kontak' : 'Hubungi kami lewat Telepon atau WhatsApp');
      docEl.classList.toggle('fab-open', open);
      if (open) {
        closeNav();
        if (moveFocus) {
          var firstOption = fabMenu.querySelector('a');
          if (firstOption) firstOption.focus({ preventScroll: true });
        }
      } else if (moveFocus) {
        fabToggle.focus({ preventScroll: true });
      }
    };

    fabToggle.addEventListener('click', function (e) {
      if (!fabOpen && !window.matchMedia('(max-width: 720px)').matches) return;
      setFab(!fabOpen, e.detail === 0);
    });
    if (fabBackdrop) {
      fabBackdrop.addEventListener('click', function () { setFab(false, true); });
    }
    fabMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setFab(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && fabOpen) setFab(false, true);
    });
  }
})();
