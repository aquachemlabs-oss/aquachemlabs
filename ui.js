/* Aqua Chem Labs — interaction layer (ui.js)
   One small, dependency-free script loaded with `defer` on every page.
   Every feature is progressive: content stays fully usable without JavaScript.
   Features: sticky header · scroll reveal · animated counters · tabs · review slider ·
   image lightbox · searchable/filterable catalogue · inline form validation + success panel. */
(() => {
  'use strict';
  const doc = document;
  const root = doc.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, ctx = doc) => ctx.querySelector(sel);
  const $$ = (sel, ctx = doc) => Array.from(ctx.querySelectorAll(sel));
  const onReady = (fn) => (doc.readyState === 'loading' ? doc.addEventListener('DOMContentLoaded', fn) : fn());
  const svg = {
    prev: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    next: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
    close: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    check: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'
  };

  if ('IntersectionObserver' in window && !reduceMotion) root.classList.add('js-reveal');

  /* ---------- Sticky header state + mobile menu offset ---------- */
  function initHeader() {
    const header = $('#siteHeader');
    if (!header) return;
    let ticking = false;
    const update = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
      root.style.setProperty('--acl-nav-top', Math.max(0, header.getBoundingClientRect().bottom) + 'px');
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    $('#menuToggle')?.addEventListener('click', update);
    update();
  }

  /* ---------- Scroll reveal ---------- */
  const REVEAL = [
    'main section > .wrap > .section-kicker', 'main section > .wrap > .title', 'main section > .wrap > .intro',
    '.tile', '.explore-card', '.solution-visual-card', '.homepage-highlight', '.part-card', '.chem-card', '.capability',
    '.certification-card', '.resource-card', '.document-card', '.location-card', '.guide-card', '.industry-card',
    '.project-proof-card', '.chemical-guide-card', '.calculator-card', '.engineering-workflow__grid > li',
    '.lifecycle-grid > article', '.function-card', '.download-card', '.counter', '.cert-panel', '.service-guide',
    '.site-audit-trust-strip .wrap > div', '.chem-seg', '.grid-gallery figure'
  ].join(',');
  function initReveal() {
    if (!root.classList.contains('js-reveal')) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    const vh = window.innerHeight;
    $$(REVEAL).forEach((el) => {
      if (el.closest('.site-header, .site-footer, .hero')) return;
      // Anything already on screen at load stays put (no flash of hidden content).
      if (el.getBoundingClientRect().top < vh * 0.9) return;
      const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
      const index = Math.max(0, siblings.indexOf(el)) % 6;
      el.style.setProperty('--reveal-delay', index * 70 + 'ms');
      el.classList.add('reveal');
      io.observe(el);
    });
  }

  /* ---------- Animated counters: <span data-count-to="107" data-decimals="0"> ---------- */
  function initCounters() {
    const items = $$('[data-count-to]');
    if (!items.length) return;
    const fmt = (n, d) => n.toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
    const run = (el) => {
      const target = parseFloat(el.dataset.countTo);
      const d = parseInt(el.dataset.decimals || '0', 10);
      if (reduceMotion) { el.textContent = fmt(target, d); return; }
      const start = performance.now();
      const dur = 1600;
      const tick = (t) => {
        const p = Math.min(1, (t - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(target * eased, d);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if (!('IntersectionObserver' in window)) { items.forEach(run); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.4 });
    items.forEach((el) => { el.textContent = fmt(0, parseInt(el.dataset.decimals || '0', 10)); io.observe(el); });
  }

  /* ---------- Tabs: [data-tabs] > [role=tablist] > [role=tab][aria-controls] ---------- */
  function initTabs() {
    $$('[data-tabs]').forEach((wrap) => {
      const tabs = $$('[role="tab"]', wrap);
      const select = (tab, focus) => {
        tabs.forEach((t) => {
          const on = t === tab;
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
          const panel = doc.getElementById(t.getAttribute('aria-controls'));
          if (panel) panel.hidden = !on;
        });
        if (focus) tab.focus();
      };
      tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => select(tab));
        tab.addEventListener('keydown', (e) => {
          let n = null;
          if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
          else if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
          else if (e.key === 'Home') n = tabs[0];
          else if (e.key === 'End') n = tabs[tabs.length - 1];
          if (n) { e.preventDefault(); select(n, true); }
        });
      });
      select(tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0]);
    });
  }

  /* ---------- Review slider: enhances review lists once they are rendered ---------- */
  function makeSlider(track, label) {
    if (!track || track.dataset.slider === 'on' || track.children.length < 2) return;
    track.dataset.slider = 'on';
    track.classList.add('slider__track');
    track.setAttribute('tabindex', '0');
    track.setAttribute('role', 'region');
    track.setAttribute('aria-label', label);
    const wrap = doc.createElement('div');
    wrap.className = 'slider';
    track.parentNode.insertBefore(wrap, track);
    wrap.appendChild(track);
    const controls = doc.createElement('div');
    controls.className = 'slider__controls';
    controls.innerHTML = '<button type="button" class="slider__btn" data-dir="-1" aria-label="Previous reviews">' + svg.prev + '</button><button type="button" class="slider__btn" data-dir="1" aria-label="Next reviews">' + svg.next + '</button>';
    wrap.appendChild(controls);
    const [prev, next] = $$('button', controls);
    const step = () => (track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width + 20 : track.clientWidth);
    const sync = () => {
      prev.disabled = track.scrollLeft <= 4;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      controls.hidden = track.scrollWidth <= track.clientWidth + 4;
    };
    controls.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) track.scrollBy({ left: step() * Number(b.dataset.dir), behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
    window.addEventListener('resize', sync, { passive: true });
    sync();
  }
  function initSliders() {
    const targets = [
      ['[data-company-reviews]', '.company-reviews', 'Client company reviews'],
      ['[data-gbp="reviews"]', '.gbp-reviews', 'Google reviews']
    ];
    targets.forEach(([host, list, label]) => {
      $$(host).forEach((el) => {
        const tryEnhance = () => makeSlider($(list, el), label);
        tryEnhance();
        new MutationObserver(tryEnhance).observe(el, { childList: true, subtree: true });
      });
    });
  }

  /* ---------- Lightbox ---------- */
  function initLightbox() {
    const SELECTOR = '.grid-gallery figure img, .certification-grid img, [data-lightbox] img, .showcase-grid figure img';
    if (!$(SELECTOR)) return;
    const dlg = doc.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.setAttribute('aria-label', 'Image viewer');
    dlg.innerHTML = '<figure class="lightbox__figure"><img class="lightbox__img" alt=""><figcaption class="lightbox__caption"><span class="lightbox__count"></span><span class="lightbox__text"></span></figcaption></figure>' +
      '<button type="button" class="lightbox__btn lightbox__close" aria-label="Close image viewer">' + svg.close + '</button>' +
      '<button type="button" class="lightbox__btn lightbox__prev" aria-label="Previous image">' + svg.prev + '</button>' +
      '<button type="button" class="lightbox__btn lightbox__next" aria-label="Next image">' + svg.next + '</button>';
    doc.body.appendChild(dlg);
    const img = $('.lightbox__img', dlg);
    const count = $('.lightbox__count', dlg);
    const text = $('.lightbox__text', dlg);
    let group = [];
    let index = 0;
    let opener = null;
    const visible = (el) => !el.closest('[hidden]') && el.offsetParent !== null;
    const fullSrc = (el) => {
      const a = el.closest('a[href]');
      const href = a && a.getAttribute('href');
      return href && /\.(jpe?g|png|webp|avif|gif)(\?|$)/i.test(href) ? href : (el.currentSrc || el.src);
    };
    const caption = (el) => {
      const fc = el.closest('figure')?.querySelector('figcaption');
      return (fc ? fc.textContent : el.alt || '').replace(/\s+/g, ' ').trim();
    };
    const show = (i) => {
      index = (i + group.length) % group.length;
      const el = group[index];
      img.src = fullSrc(el);
      img.alt = el.alt || '';
      count.textContent = group.length > 1 ? (index + 1) + ' / ' + group.length : '';
      text.textContent = caption(el);
      $('.lightbox__prev', dlg).hidden = $('.lightbox__next', dlg).hidden = group.length < 2;
    };
    const open = (el) => {
      const container = el.closest('.grid-gallery, .certification-grid, [data-lightbox], .showcase-grid') || doc.body;
      group = $$(SELECTOR, container).filter(visible);
      opener = el;
      show(Math.max(0, group.indexOf(el)));
      if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
      doc.body.style.overflow = 'hidden';
      $('.lightbox__close', dlg).focus();
    };
    const close = () => { if (dlg.open) dlg.close(); };
    dlg.addEventListener('close', () => { doc.body.style.overflow = ''; img.removeAttribute('src'); opener?.closest('a, figure')?.focus?.(); });
    dlg.addEventListener('click', (e) => {
      if (e.target.closest('.lightbox__close') || e.target === dlg) close();
      else if (e.target.closest('.lightbox__prev')) show(index - 1);
      else if (e.target.closest('.lightbox__next')) show(index + 1);
    });
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') show(index + 1);
      else if (e.key === 'ArrowLeft') show(index - 1);
    });
    let touchX = null;
    dlg.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    dlg.addEventListener('touchend', (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      touchX = null;
    });
    doc.addEventListener('click', (e) => {
      const target = e.target.closest(SELECTOR.split(',').map((s) => s.trim()).join(','));
      if (!target || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      open(target);
    });
    // Keyboard: figures with a link already receive focus; Enter on the link opens the viewer.
    doc.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      const a = e.target.closest && e.target.closest('a');
      const im = a && a.querySelector('img');
      if (im && im.matches(SELECTOR)) { e.preventDefault(); open(im); }
    });
  }

  /* ---------- Searchable & filterable catalogue: [data-catalog] ---------- */
  function initCatalog() {
    $$('[data-catalog]').forEach((scope) => {
      const groupSel = scope.dataset.catalogGroups || '.part-catalog-section, .chem-seg';
      const itemSel = scope.dataset.catalogItems || '.part-card, .chem-card';
      const groups = $$(groupSel, scope).map((g) => {
        const heading = $('h3', g);
        const name = heading ? heading.textContent.replace(/\s+/g, ' ').trim() : 'Products';
        const items = $$(itemSel, g).map((el) => ({ el, text: el.textContent.toLowerCase().replace(/\s+/g, ' ') }));
        return { g, name, items, id: g.id || name.toLowerCase().replace(/[^a-z0-9]+/g, '-') };
      }).filter((g) => g.items.length);
      if (!groups.length) return;
      const total = groups.reduce((n, g) => n + g.items.length, 0);
      const statics = $$('[data-catalog-static]', scope);
      const bar = doc.createElement('div');
      bar.className = 'catalog-toolbar';
      bar.setAttribute('role', 'search');
      bar.innerHTML =
        '<label class="catalog-search"><span class="sr-only">Search products, chemicals and spares</span>' + svg.search +
        '<input type="search" placeholder="Search ' + total + ' products, chemicals and spares…" autocomplete="off" enterkeyhint="search"></label>' +
        '<div class="catalog-chips" role="group" aria-label="Filter by category"><button type="button" class="catalog-chip" aria-pressed="true" data-cat="all">All (' + total + ')</button>' +
        groups.map((g) => '<button type="button" class="catalog-chip" aria-pressed="false" data-cat="' + g.id + '">' + g.name.replace(/</g, '&lt;') + ' (' + g.items.length + ')</button>').join('') + '</div>' +
        '<div class="catalog-meta"><span aria-live="polite" data-catalog-count></span><button type="button" data-catalog-reset hidden>Clear filters</button></div>';
      const mount = $('[data-catalog-mount]', scope);
      (mount || scope).insertBefore(bar, mount ? null : scope.firstChild);
      const empty = doc.createElement('p');
      empty.className = 'catalog-empty';
      empty.hidden = true;
      empty.innerHTML = 'No matching items. Try another term or <a href="/contact#qf">ask our technical team</a> — we supply more than is listed here.';
      (mount || bar).after(empty);
      const input = $('input', bar);
      const countEl = $('[data-catalog-count]', bar);
      const reset = $('[data-catalog-reset]', bar);
      let cat = 'all';
      const apply = () => {
        const q = input.value.trim().toLowerCase();
        const terms = q.split(/\s+/).filter(Boolean);
        let shown = 0;
        groups.forEach((g) => {
          let n = 0;
          const inCat = cat === 'all' || cat === g.id;
          g.items.forEach((it) => {
            const ok = inCat && terms.every((t) => it.text.includes(t) || g.name.toLowerCase().includes(t));
            it.el.hidden = !ok;
            if (ok) n++;
          });
          g.g.hidden = n === 0;
          shown += n;
        });
        const filtering = Boolean(terms.length) || cat !== 'all';
        statics.forEach((s) => { s.hidden = filtering; });
        empty.hidden = shown > 0;
        reset.hidden = !filtering;
        countEl.textContent = filtering ? 'Showing ' + shown + ' of ' + total + ' items' : total + ' items across ' + groups.length + ' categories';
      };
      let t;
      input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(apply, 120); });
      $('.catalog-chips', bar).addEventListener('click', (e) => {
        const b = e.target.closest('.catalog-chip');
        if (!b) return;
        cat = b.dataset.cat;
        $$('.catalog-chip', bar).forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
        apply();
      });
      reset.addEventListener('click', () => {
        input.value = '';
        cat = 'all';
        $$('.catalog-chip', bar).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.cat === 'all')));
        apply();
        input.focus();
      });
      const params = new URLSearchParams(location.search);
      if (params.get('q')) input.value = params.get('q');
      apply();
    });
  }

  /* ---------- Quote form: inline validation + success panel ---------- */
  const MESSAGES = {
    valueMissing: 'This field is required.',
    typeMismatch: 'Please enter a valid email address.',
    patternMismatch: 'Please enter a valid phone number (digits, spaces, + and - only).',
    tooShort: 'Please add a little more detail.'
  };
  function initForms() {
    const form = doc.getElementById('qf');
    if (!form) return;
    form.noValidate = true;
    const phone = form.querySelector('input[type="tel"]');
    if (phone && !phone.pattern) phone.pattern = '[0-9+()\\-\\s]{7,20}';
    const fields = $$('input:not([type="hidden"]):not([name="bot-field"]), select, textarea', form);
    fields.forEach((f) => {
      if (f.required) {
        const label = form.querySelector('label[for="' + f.id + '"]');
        if (label && !label.querySelector('.req')) label.insertAdjacentHTML('beforeend', '<span class="req" aria-hidden="true">*</span>');
      }
    });
    const errorFor = (f) => {
      let el = doc.getElementById(f.id + '-error');
      if (!el) {
        el = doc.createElement('span');
        el.className = 'field-error';
        el.id = f.id + '-error';
        el.hidden = true;
        (f.nextElementSibling && f.nextElementSibling.classList.contains('form-file-help') ? f.nextElementSibling : f).after(el);
        f.setAttribute('aria-describedby', ((f.getAttribute('aria-describedby') || '') + ' ' + el.id).trim());
      }
      return el;
    };
    const check = (f) => {
      if (!f.id || f.type === 'file') return true;
      const v = f.validity;
      const key = Object.keys(MESSAGES).find((k) => v[k]);
      const err = errorFor(f);
      if (key) {
        err.textContent = MESSAGES[key];
        err.hidden = false;
        f.setAttribute('aria-invalid', 'true');
        f.classList.remove('is-valid');
        return false;
      }
      err.hidden = true;
      f.removeAttribute('aria-invalid');
      if (f.value) f.classList.add('is-valid');
      return true;
    };
    fields.forEach((f) => {
      f.addEventListener('blur', () => { if (f.value || f.dataset.touched) check(f); f.dataset.touched = '1'; });
      f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') check(f); });
    });
    // Capture phase runs before the existing submit handler in site.js, so invalid
    // submissions are stopped here with inline messages instead of browser bubbles.
    doc.addEventListener('submit', (e) => {
      if (e.target !== form) return;
      const bad = fields.filter((f) => !check(f));
      if (bad.length) {
        e.preventDefault();
        e.stopImmediatePropagation();
        bad[0].focus();
      }
    }, true);
    // Show a success panel when site.js reports a successful submission.
    const status = form.querySelector('[data-form-status]');
    if (!status) return;
    new MutationObserver(() => {
      if (!status.classList.contains('is-ok') || form.querySelector('.form-success')) return;
      const panel = doc.createElement('div');
      panel.className = 'form-success';
      panel.setAttribute('role', 'status');
      panel.setAttribute('tabindex', '-1');
      panel.innerHTML = '<span class="form-success__icon">' + svg.check + '</span><h3>Thank you — request received</h3><p>' + status.textContent.replace(/</g, '&lt;') + ' We will contact you using your preferred method.</p><button type="button" class="btn ghost">Send another request</button>';
      const kids = Array.from(form.children).filter((c) => c !== status && !(c.type === 'hidden'));
      kids.forEach((c) => { c.dataset.wasHidden = c.hidden ? '1' : ''; c.hidden = true; });
      status.hidden = true;
      form.appendChild(panel);
      panel.focus();
      $$('.is-valid', form).forEach((f) => f.classList.remove('is-valid'));
      panel.querySelector('button').addEventListener('click', () => {
        panel.remove();
        kids.forEach((c) => { c.hidden = c.dataset.wasHidden === '1'; });
        status.hidden = false;
        status.className = 'note';
        status.textContent = '';
        form.querySelector('input:not([type="hidden"])')?.focus();
      });
    }).observe(status, { attributes: true, attributeFilter: ['class'] });
  }

  onReady(() => {
    initHeader();
    initCounters();
    initTabs();
    initSliders();
    initLightbox();
    initCatalog();
    initForms();
    initReveal();
  });
})();
