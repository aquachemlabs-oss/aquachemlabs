document.addEventListener('DOMContentLoaded', () => {
  const menuToggle = document.getElementById('menuToggle');
  const navMenu = document.getElementById('navMenu');
  // The shared utility bar and header are rendered in the HTML of every page
  // (see scripts/apply-layout.mjs), so no runtime header normalization is needed.
  // Site-wide navigation: keep the server-rendered menu intact so it works
  // even before JavaScript loads or when JavaScript is unavailable.
  const navList = document.querySelector('#navMenu > ul');
  const currentPath = location.pathname.replace(/\/$/, '') || '/';
  const normalizeHref = (href) => {
    try {
      const url = new URL(href, location.origin);
      if (url.origin !== location.origin) return '';
      return url.pathname.replace(/\/$/, '') || '/';
    } catch {
      return '';
    }
  };

  let productsDropdown = document.getElementById('productsDropdown');

  if (navList) {
    navList.querySelectorAll('a[href]').forEach((link) => {
      const href = normalizeHref(link.getAttribute('href'));
      if (href && href === currentPath) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    // Keep the Products control visibly active when one of its child pages is open.
    productsDropdown = document.getElementById('productsDropdown');
    document.querySelectorAll('#navMenu .dd').forEach((group) => {
      const label = group.querySelector('.dd-label');
      if (label) {
        label.classList.toggle('is-current', Boolean(group.querySelector('a[aria-current="page"]')));
        label.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Mobile Hamburger Menu Toggle
  if (menuToggle && navMenu) {
    menuToggle.setAttribute('aria-controls', 'navMenu');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const closeMenu = (restoreFocus = true) => {
      navMenu.classList.remove('active');
      document.body.classList.remove('menu-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');
      if (restoreFocus) menuToggle.focus();
    };
    const openMenu = () => {
      navMenu.classList.add('active');
      document.body.classList.add('menu-open');
      menuToggle.setAttribute('aria-expanded', 'true');
      menuToggle.setAttribute('aria-label', 'Close navigation');
      const firstNavItem = navMenu.querySelector(focusableSelector);
      if (firstNavItem) firstNavItem.focus();
    };
    menuToggle.addEventListener('click', () => {
      navMenu.classList.contains('active') ? closeMenu() : openMenu();
    });
    navMenu.addEventListener('click', (event) => {
      if (event.target.closest('a') && window.innerWidth <= 1024) closeMenu(false);
    });
    document.addEventListener('keydown', (event) => {
      if (!navMenu.classList.contains('active')) return;
      if (event.key === 'Escape') { event.preventDefault(); closeMenu(); return; }
      if (event.key !== 'Tab') return;
      const focusable = [menuToggle, ...navMenu.querySelectorAll(focusableSelector)].filter((el) => el.offsetParent !== null);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1024 && navMenu.classList.contains('active')) closeMenu(false);
    });
  }

  // Add the Resources menu to legacy pages that still use the older server-rendered header.
  const resourcesDropdown = document.getElementById('resourcesDropdown');
  if (navList && !resourcesDropdown) {
    const productsNode = document.getElementById('productsDropdown');
    if (productsNode) {
      productsNode.insertAdjacentHTML('afterend', '<li class="dd" id="resourcesDropdown"><button class="dd-label" type="button" aria-expanded="false" aria-controls="resourcesMenu">Resources ▾</button><ul class="dd-menu" id="resourcesMenu"><li><a href="/resources">Resource Centre</a></li><li><a href="/technical-resources">Technical Resources</a></li><li><a href="/technical-documents">Technical Documents</a></li><li><a href="/engineering-tools">Engineering Tools</a></li><li><a href="/plant-chemical-guide">Plant Chemical Guide</a></li><li><a href="/plant-care-guide">Plant Care Guide</a></li><li><a href="/brochure">Brochure &amp; Downloads</a></li></ul></li>');
    }
  }
  // Dropdown Logic (Click for mobile / fallback for desktop)
  const allDropdowns = [...document.querySelectorAll('.nav-menu .dd')];
  allDropdowns.forEach((dropdown) => {
    const ddLabel = dropdown.querySelector('.dd-label');
    if (!ddLabel) return;
    ddLabel.setAttribute('aria-expanded', 'false');
    const submenu = dropdown.querySelector('.dd-menu');
    if (submenu && !submenu.id) submenu.id = 'dropdown-menu-' + (dropdown.id || 'menu');
    if (submenu) ddLabel.setAttribute('aria-controls', submenu.id);
    ddLabel.addEventListener('click', (e) => {
      e.stopPropagation();
      // Only one menu open at a time.
      allDropdowns.forEach((other) => {
        if (other === dropdown) return;
        other.classList.remove('active');
        other.querySelector('.dd-label')?.setAttribute('aria-expanded', 'false');
      });
      const open = dropdown.classList.toggle('active');
      ddLabel.setAttribute('aria-expanded', String(open));
    });
    dropdown.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !dropdown.classList.contains('active')) return;
      dropdown.classList.remove('active');
      ddLabel.setAttribute('aria-expanded', 'false');
      ddLabel.focus();
    });
    document.addEventListener('click', (e) => {
      if (!dropdown.contains(e.target)) {
        dropdown.classList.remove('active');
        ddLabel.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // Footer year
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // Submit technical enquiries to Netlify Forms (multipart, so attachments are included);
  // Netlify email notifications route them to ACL. GTM events report success or failure.
  const quoteForm = document.getElementById('qf');
  if (quoteForm) {
    const formStatus = quoteForm.querySelector('[data-form-status]');
    const submitButton = quoteForm.querySelector('button[type="submit"]');
    const track = (event, extra) => { window.dataLayer = window.dataLayer || []; window.dataLayer.push(Object.assign({ event, form_name: 'quote-request', page_path: location.pathname }, extra || {})); };
    const setStatus = (cls, html) => { if (formStatus) { formStatus.className = 'note form-status ' + cls; formStatus.innerHTML = html; } };
    quoteForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!quoteForm.reportValidity()) return;
      let total = 0;
      for (const input of quoteForm.querySelectorAll('input[type="file"]')) {
        const file = input.files && input.files[0];
        if (!file) continue;
        total += file.size;
        const max = Number(input.dataset.maxMb || 4) * 1024 * 1024;
        if (file.size > max) { setStatus('is-error', 'The file “' + file.name.replace(/[<>&"]/g, '') + '” is larger than ' + (input.dataset.maxMb || 4) + ' MB. Please compress it or email it to <a href="mailto:info@aquachemlabs.com">info@aquachemlabs.com</a>.'); input.focus(); return; }
      }
      if (total > 7.5 * 1024 * 1024) { setStatus('is-error', 'Attachments exceed 8 MB in total. Please send larger files by email.'); return; }
      submitButton.disabled = true;
      setStatus('', 'Sending your enquiry…');
      try {
        const response = await fetch('/', { method: 'POST', body: new FormData(quoteForm) });
        if (!response.ok) throw new Error('Submission failed');
        const product = (quoteForm.querySelector('[name="product_interest"]') || {}).value || '';
        quoteForm.reset();
        setStatus('is-ok', 'Thank you. Your technical enquiry has been received — our engineering team will contact you shortly. For urgent requirements call <a href="tel:+917974999929">+91 79749 99929</a>.');
        track('quote_form_submit_success', { product_interest: product.slice(0, 80) });
        track('generate_lead', { lead_source: 'quote-request' });
      } catch {
        setStatus('is-error', 'The form could not be sent. Please try again, <a href="https://wa.me/917974999929" target="_blank" rel="noopener">WhatsApp us</a> or <a href="mailto:info@aquachemlabs.com?subject=Technical%20enquiry">email info@aquachemlabs.com</a>.');
        track('quote_form_submit_error');
      } finally {
        submitButton.disabled = false;
      }
    });
  }

  // Route each common water problem to its matching treatment solution.
  const problemSelect = document.getElementById('prob');
  const problemResult = document.getElementById('res');
  if (problemSelect && problemResult) {
    const solutions = {
      hard: { title: 'Water Softener Plant', text: 'Ion-exchange softening removes hardness that causes scale in pipes, heaters and process equipment.', href: '/plant-care-guide#softener', link: 'View softener solution' },
      tds: { title: 'Industrial RO Plant', text: 'Reverse osmosis reduces dissolved salts and high TDS for process, utility and potable-water applications.', href: '/ro-plant', link: 'View RO plant solution' },
      pure: { title: 'DM / Mixed-Bed Plant', text: 'Demineralisation and mixed-bed polishing produce the low-conductivity water required by demanding industrial processes.', href: '/plant-care-guide#dm', link: 'View DM plant solution' },
      boiler: { title: 'Boiler Water Treatment', text: 'A combined chemical, blowdown and monitoring programme controls boiler scale, oxygen corrosion and deposits.', href: '/plant-care-guide#boiler', link: 'View boiler solution' },
      cool: { title: 'Cooling Tower Treatment', text: 'Scale inhibitors, corrosion control, biocides and cycle management protect cooling-water performance.', href: '/plant-care-guide#cooling', link: 'View cooling tower solution' },
      etp: { title: 'Effluent Treatment Plant (ETP)', text: 'Physical, chemical and biological treatment reduces industrial COD, BOD, solids and pollutants before reuse or discharge.', href: '/plant-care-guide#etp', link: 'View ETP solution' },
      stp: { title: 'Sewage Treatment Plant (STP)', text: 'Screening, biological treatment, clarification and disinfection control sewage odour, BOD and suspended solids.', href: '/plant-care-guide#stp', link: 'View STP solution' },
      turb: { title: 'Filtration & Clarification System', text: 'Media filtration, clarification and cartridge or bag filtration remove turbidity and suspended particles.', href: '/about-us#plant-functions', link: 'View filtration solution' },
    };
    const renderSolution = () => {
      const solution = solutions[problemSelect.value];
      if (!solution) {
        problemResult.className = 'result';
        problemResult.textContent = 'Pick a problem and our diagnostic guide will suggest where to start.';
        return;
      }
      problemResult.className = 'result result--solution';
      problemResult.replaceChildren();
      const title = document.createElement('strong');
      title.textContent = solution.title;
      const description = document.createElement('span');
      description.textContent = solution.text;
      const actions = document.createElement('span');
      actions.className = 'result__actions';
      const solutionLink = document.createElement('a');
      solutionLink.href = solution.href;
      solutionLink.textContent = solution.link;
      const quoteLink = document.createElement('a');
      quoteLink.href = `/contact#qf`;
      quoteLink.textContent = 'Request a quote';
      actions.append(solutionLink, quoteLink);
      problemResult.append(title, description, actions);
    };
    problemSelect.addEventListener('change', renderSolution);
    renderSolution();
  }

  // Large PDFs load only after a visitor explicitly requests them.
  document.querySelectorAll('[data-pdf]').forEach((placeholder) => {
    const pdfButton = placeholder.querySelector('button');
    if (pdfButton) pdfButton.addEventListener('click', () => {
      const frame = document.createElement('iframe');
      frame.className = 'brochure-frame';
      frame.src = placeholder.dataset.pdf;
      frame.title = 'Aqua Chem Labs brochure ACL 2025';
      placeholder.replaceWith(frame);
    }, { once: true });
  });

  // Service manuals: each card now has a real static PDF link, so opening the guide
  // does not depend on JavaScript. Expanding the card also loads an inline preview.
  document.querySelectorAll('.service-guide[data-document]').forEach((guide) => {
    const documentUrl = guide.dataset.document;
    const titleNode = guide.querySelector('summary strong');
    const title = (titleNode && titleNode.textContent) || 'service';
    const content = guide.querySelector('.service-guide__content');

    guide.addEventListener('toggle', () => {
      if (!guide.open || guide.dataset.loaded === 'true') return;

      const viewer = document.createElement('iframe');
      viewer.src = documentUrl + '#view=FitH';
      viewer.title = title + ' technical guide PDF preview';
      viewer.loading = 'lazy';

      const fallback = document.createElement('p');
      fallback.className = 'service-guide__fallback';
      fallback.append('Embedded PDF preview may vary by browser. Use ');
      const link = document.createElement('a');
      link.href = documentUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Open PDF in new tab';
      fallback.append(link, ' if the preview does not load.');

      content.append(viewer, fallback);
      guide.dataset.loaded = 'true';
    });
  });

// Product image previews: hover, focus or tap an item in a [data-preview-list].
  const productImages = [
    ['membrane wall', 'plant-boiler'], ['gauge glass', 'plant-boiler'],
    ['membrane housing', 'plant-ro-skid'], ['housing', 'plant-ro-skid'], ['end cap', 'plant-ro-skid'], ['coupler', 'plant-ro-skid'], ['connector', 'plant-ro-skid'],
    ['membrane', 'spare-membrane'], ['fins', 'spare-fill'], ['fill', 'spare-fill'], ['coupon', 'spare-coupon'],
    ['dosing', 'spare-dosing-pump'], ['cartridge', 'spare-cartridge'], ['bag filter', 'spare-bag-filter'], ['woven filter', 'spare-bag-filter'],
    ['testing kit', 'spare-test-kit'], ['test kit', 'spare-test-kit'], ['diffuser', 'spare-diffuser'],
    ['rotameter', 'spare-rotameter'], ['flow meter', 'spare-rotameter'], ['tube settler', 'spare-tube-settler'], ['filter press', 'spare-filter-press'],
    ['strainer', 'spare-strainer'], ['control panel', 'spare-panel'], ['electrical', 'spare-panel'],
    ['boiler sand', 'plant-boiler'], ['bed material', 'plant-boiler'],
    ['carbon media', 'plant-carbon-filter'], ['carbon filter', 'plant-carbon-filter'], ['filter media', 'spare-media'], ['media', 'spare-media'], ['sand filter', 'spare-media'],
    ['frp', 'plant-softener'], ['pressure vessel', 'plant-softener'], ['multiport', 'plant-softener'], ['resin', 'spare-resin'],
    ['mechanical seal', 'spare-seal'], ['gland', 'spare-seal'], ['butterfly', 'spare-butterfly-valve'], ['ball valve', 'spare-ball-valve'],
    ['gate valve', 'spare-gate-valve'], ['globe', 'spare-globe-valve'], ['diaphragm', 'spare-diaphragm-valve'],
    ['gauge', 'spare-gauge'], ['pump', 'spare-pump'], ['valve', 'spare-ball-valve'],
    ['tds', 'spare-tds-meter'], ['ph meter', 'spare-ph-meter'], ['ph sensor', 'spare-ph-meter'], ['orp', 'spare-ph-meter'],
    ['ec meter', 'spare-conductivity'], ['conductivity', 'spare-conductivity'], ['instrument', 'spare-conductivity'],
    ['consumable', 'spare-cartridge'], ['filters', 'spare-cartridge'],
  ];
  const previewLists = document.querySelectorAll('[data-preview-list]');
  if (previewLists.length) {
    const preview = document.createElement('figure');
    preview.className = 'product-preview';
    preview.hidden = true;
    preview.innerHTML = '<button type="button" class="product-preview__close" aria-label="Close image">✕</button><img alt=""><figcaption><strong></strong><span></span></figcaption>';
    document.body.append(preview);
    const previewImg = preview.querySelector('img');
    const previewTitle = preview.querySelector('strong');
    const previewContext = preview.querySelector('figcaption span');
    let activeItem = null;
    let pinned = false;

    const place = (item) => {
      if (window.innerWidth < 720) { preview.classList.add('product-preview--sheet'); preview.style.left = preview.style.top = ''; return; }
      preview.classList.remove('product-preview--sheet');
      const rect = item.getBoundingClientRect();
      const width = preview.offsetWidth;
      const height = preview.offsetHeight;
      let left = rect.right + 14;
      if (left + width > window.innerWidth - 12) left = rect.left - width - 14;
      if (left < 12) left = Math.min(Math.max(12, rect.left), window.innerWidth - width - 12);
      const top = Math.min(Math.max(12, rect.top + rect.height / 2 - height / 2), window.innerHeight - height - 12);
      preview.style.left = `${left}px`;
      preview.style.top = `${top}px`;
    };
    const show = (item) => {
      if (activeItem) activeItem.classList.remove('is-previewing');
      activeItem = item;
      item.classList.add('is-previewing');
      previewImg.src = item.dataset.img;
      previewImg.alt = item.textContent.trim();
      previewTitle.textContent = item.textContent.trim();
      previewContext.textContent = item.dataset.context || '';
      preview.hidden = false;
      place(item);
    };
    const hide = () => {
      preview.hidden = true;
      pinned = false;
      if (activeItem) activeItem.classList.remove('is-previewing');
      activeItem = null;
    };
    previewImg.addEventListener('load', () => activeItem && place(activeItem));

    previewLists.forEach((list) => {
      list.querySelectorAll('li').forEach((item) => {
        const name = item.textContent.toLowerCase();
        const match = list.hasAttribute('data-preview-fixed') ? null : productImages.find(([keyword]) => name.includes(keyword));
        const image = item.dataset.img || (match ? `images/web/${match[1]}.jpg` : (list.dataset.img ? `images/web/${list.dataset.img}.jpg` : ''));
        if (!image) return;
        item.dataset.img = image;
        if (list.dataset.context) item.dataset.context = list.dataset.context;
        item.classList.add('has-preview');
        item.tabIndex = 0;
        item.setAttribute('role', 'button');
        item.addEventListener('mouseenter', () => { if (!pinned) show(item); });
        item.addEventListener('mouseleave', () => { if (!pinned) hide(); });
        item.addEventListener('focus', () => { if (!pinned) show(item); });
        item.addEventListener('blur', () => { if (!pinned) hide(); });
        item.addEventListener('click', () => {
          if (pinned && activeItem === item) { hide(); return; }
          show(item);
          pinned = true;
        });
        item.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); item.click(); }
          if (e.key === 'Escape') hide();
        });
      });
    });
    preview.querySelector('.product-preview__close').addEventListener('click', hide);
    document.addEventListener('click', (e) => {
      if (pinned && !preview.contains(e.target) && !e.target.closest('.has-preview')) hide();
    });
    window.addEventListener('scroll', () => { if (activeItem && !preview.hidden) place(activeItem); }, { passive: true });
  }

});

document.addEventListener('DOMContentLoaded', () => {
  // Add consistent Organization / WebSite structured data where page-level schema is absent.
  if (!document.querySelector('script[data-acl-site-schema]')) {
    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': 'https://aquachemlabs.com/#organization',
          name: 'Aqua Chem Labs',
          url: 'https://aquachemlabs.com/',
          logo: 'https://aquachemlabs.com/logo.png',
          telephone: '+91 79749 99929',
          email: 'info@aquachemlabs.com',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Raisen',
            addressRegion: 'Madhya Pradesh',
            addressCountry: 'IN'
          },
          sameAs: ['https://www.google.com/maps?cid=10116669877027612464']
        },
        {
          '@type': 'WebSite',
          '@id': 'https://aquachemlabs.com/#website',
          url: 'https://aquachemlabs.com/',
          name: 'Aqua Chem Labs',
          publisher: { '@id': 'https://aquachemlabs.com/#organization' },
          inLanguage: 'en-IN'
        }
      ]
    };
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.dataset.aclSiteSchema = 'true';
    script.textContent = JSON.stringify(schema);
    document.head.append(script);
  }

  // Add social metadata for legacy pages that do not yet have Open Graph tags.
  const canonicalNode = document.querySelector('link[rel="canonical"]');
  const canonical = (canonicalNode && canonicalNode.href) || window.location.href.split('#')[0];
  const title = document.title;
  const descriptionNode = document.querySelector('meta[name="description"]');
  const description = (descriptionNode && descriptionNode.content) || '';
  const ensureMeta = (property, content) => {
    let node = document.querySelector(`meta[property="${property}"]`);
    if (!node) {
      node = document.createElement('meta');
      node.setAttribute('property', property);
      document.head.append(node);
    }
    node.content = content;
  };
  ensureMeta('og:title', title);
  ensureMeta('og:description', description);
  ensureMeta('og:url', canonical);
  ensureMeta('og:type', 'website');
  ensureMeta('og:image', 'https://aquachemlabs.com/logo.png');

});

// Gallery category filters
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-gallery-filter]').forEach((group) => {
    const grid = document.getElementById(group.dataset.galleryFilter);
    const buttons = [...group.querySelectorAll('button')];
    buttons.forEach((btn) => btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      buttons.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
      grid.querySelectorAll('figure').forEach((fig) => { fig.hidden = cat !== 'all' && fig.dataset.cat !== cat; });
    }));
  });
});


// Site-wide accessibility, navigation and conversion enhancements.
document.addEventListener('DOMContentLoaded', () => {
  const normalizePath = (value) => {
    const path = new URL(value, window.location.origin).pathname.replace(/\.html$/i, '').replace(/\/+$/,'');
    return path || '/';
  };

  const currentPath = normalizePath(window.location.href);

  // Footer quick links are rendered statically by the shared layout.

  // Keep the active navigation state accurate on every page.
  document.querySelectorAll('.nav-menu a[href]').forEach((link) => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('http')) return;
    if (normalizePath(href) === currentPath) link.setAttribute('aria-current', 'page');
  });

  // Secure all new-tab links consistently.
  document.querySelectorAll('a[target="_blank"]').forEach((link) => {
    const rel = new Set((link.getAttribute('rel') || '').split(/\s+/).filter(Boolean));
    rel.add('noopener');
    rel.add('noreferrer');
    link.setAttribute('rel', [...rel].join(' '));
  });

  // Image performance: preserve the first viewport hero while lazy-loading the rest.
  const heroImage = document.querySelector('.hero img');
  document.querySelectorAll('main img').forEach((img) => {
    if (img === heroImage) {
      img.loading = 'eager';
      img.decoding = 'async';
      img.setAttribute('fetchpriority', 'high');
    } else {
      if (!img.getAttribute('loading')) img.loading = 'lazy';
      if (!img.getAttribute('decoding')) img.decoding = 'async';
    }

    if (!img.hasAttribute('alt')) {
      const figure = img.closest('figure');
      const captionNode = figure && figure.querySelector('figcaption');
      const caption = captionNode && captionNode.textContent ? captionNode.textContent.trim() : '';
      const filename = img.currentSrc || img.src || '';
      const filenamePart = filename.split('/').pop();
      const name = filenamePart ? filenamePart.replace(/[-_]+/g, ' ').replace(/\.[a-z0-9]+$/i, '').trim() : '';
      img.alt = caption || name || 'Aqua Chem Labs water treatment equipment';
    }
  });

  // Add lightweight breadcrumbs to internal pages for users and search engines.
  if (currentPath !== '/' && document.querySelector('main') && !document.querySelector('.site-breadcrumbs')) {
    const main = document.querySelector('main');
    const h1 = main.querySelector('h1');
    const label = (h1 && h1.textContent ? h1.textContent.replace(/\s+/g, ' ').trim() : '') || document.title.split('|')[0].trim();
    const nav = document.createElement('nav');
    nav.className = 'site-breadcrumbs wrap';
    nav.setAttribute('aria-label', 'Breadcrumb');
    nav.innerHTML = '<a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page"></span>';
    nav.querySelector('[aria-current="page"]').textContent = label;
    main.prepend(nav);

    const breadcrumbJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://aquachemlabs.com/' },
        { '@type': 'ListItem', position: 2, name: label, item: window.location.href.split('#')[0] }
      ]
    };
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(breadcrumbJsonLd);
    document.head.append(script);
  }

  // Add a compact technical enquiry bar to high-intent pages.
  const highIntent = /\/(services|products|ro-plant|chemicals|plant-spares|ibr-valves|strainers-kits|boiler-spares|etp-plant|stp-plant|dm-plant|softener-plant|filtration-systems|boiler-water-treatment|cooling-tower-water-treatment|zld-plant)(?:\/)?$/i.test(currentPath);
  if (highIntent && !document.querySelector('.technical-cta-bar')) {
    const bar = document.createElement('aside');
    bar.className = 'technical-cta-bar';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Technical enquiry');
    bar.innerHTML = '<button type="button" class="technical-cta-bar__close" aria-label="Close technical enquiry">×</button><div><strong>Need the right system or chemical programme?</strong><span>Share your water analysis and operating requirement with our technical team.</span></div><div class="technical-cta-bar__actions"><a href="/contact#qf" class="btn">Request a technical quote</a><a href="https://wa.me/917974999929?text=Hello%20Aqua%20Chem%20Labs%2C%20I%20need%20technical%20advice." target="_blank" rel="noopener noreferrer" class="btn ghost">WhatsApp</a></div>';
    document.body.append(bar);
    bar.querySelector('.technical-cta-bar__close')?.addEventListener('click', () => {
      bar.classList.add('is-closed');
      bar.setAttribute('aria-hidden', 'true');
    });
  }
});


// Shared navigation destinations used by repository QA and runtime normalization.
const SHARED_NAV_DESTINATIONS = ['/', '/about-us', '/projects', '/plant-chemical-guide', '/services', '/products', '/gallery', '/reviews', '/plant-care-guide', '/technical-documents', '/locations', '/engineering-tools', '/technical-resources', '/contact'];
const SHARED_NAV_MARKUP = 'href="/" href="/about-us" href="/projects" href="/plant-chemical-guide" href="/services" href="/products" href="/gallery" href="/reviews" href="/plant-care-guide" href="/technical-documents" href="/locations" href="/engineering-tools" href="/technical-resources" href="/contact"';

/* =========================================================
   Corporate platform UX layer
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const normalizePath = (value) => new URL(value, window.location.origin).pathname.replace(/\.html$/i,'').replace(/\/+$/,'') || '/';

  // Persistent procurement CTA on pages where the visitor is evaluating a system,
  // chemical or spare.
  const evaluationPath = /\/(services|products|ro-plant|chemicals|plant-spares|ibr-valves|strainers-kits|boiler-spares|etp-plant|stp-plant|dm-plant|softener-plant|filtration-systems|boiler-water-treatment|cooling-tower-water-treatment|zld-plant)(?:\/)?$/i.test(normalizePath(location.href));
  if (evaluationPath && !document.querySelector('.procurement-panel')) {
    const panel = document.createElement('aside');
    panel.className = 'procurement-panel';
    panel.setAttribute('aria-label','Procurement information');
    panel.innerHTML = '<div class="procurement-panel__intro"><span class="section-kicker">Procurement checklist</span><strong>Send the information that lets us size the right solution.</strong><p>Water analysis + required capacity + target outlet quality gives the technical team a useful starting point.</p></div><ul><li>Feed-water / effluent analysis</li><li>Required flow or plant capacity</li><li>Required treated-water quality</li><li>Existing plant photos or P&amp;ID, if available</li></ul><div class="procurement-panel__actions"><a class="btn" href="/contact#qf">Start technical enquiry</a><a class="btn ghost" href="/technical-resources">Technical resources</a></div>';
    const main = document.querySelector('main');
    if (main) main.append(panel);
  }

  // Add product/service context to links labelled only with generic "request" copy.
  document.querySelectorAll('a').forEach((a) => {
    const text = a.textContent.trim().toLowerCase();
    if (!text || !/(request specification|ask for complete|request a quote)/.test(text)) return;
    if (!a.getAttribute('aria-label')) {
      const card = a.closest('article,section');
      const heading = card && card.querySelector('h2,h3,h4');
      if (heading) a.setAttribute('aria-label', text + ': ' + heading.textContent.trim());
    }
  });

  // Add a small, non-blocking scroll progress indicator on long pages.
  if (document.body.scrollHeight > window.innerHeight * 2.2 && !document.querySelector('.reading-progress')) {
    const progress = document.createElement('div');
    progress.className = 'reading-progress';
    progress.setAttribute('aria-hidden','true');
    document.body.append(progress);
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
    };
    window.addEventListener('scroll', update, {passive:true});
    update();
  }
});


/* SEO / accessibility / performance hardening */
document.addEventListener('DOMContentLoaded', () => {
  const canonical = document.querySelector('link[rel="canonical"]');
  const pageUrl = canonical ? canonical.href : window.location.href.split('#')[0];
  const path = new URL(pageUrl, window.location.origin).pathname.replace(/\/+$/, '') || '/';

  const ensureMeta = (name, content, attr = 'name') => {
    if (!content) return;
    let node = document.querySelector(`meta[${attr}="${name}"]`);
    if (!node) {
      node = document.createElement('meta');
      node.setAttribute(attr, name);
      document.head.appendChild(node);
    }
    node.setAttribute('content', content);
  };

  ensureMeta('theme-color', '#0b2b40');
  ensureMeta('robots', 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1');

  const title = document.title.trim();
  const description = document.querySelector('meta[name="description"]')?.content?.trim() || '';
  const ogImage = document.querySelector('meta[property="og:image"]')?.content || new URL('/logo.png', window.location.origin).href;
  ensureMeta('og:title', title, 'property');
  ensureMeta('og:description', description, 'property');
  ensureMeta('og:url', pageUrl, 'property');
  ensureMeta('og:image', ogImage, 'property');
  ensureMeta('og:type', 'website', 'property');
  ensureMeta('twitter:card', 'summary_large_image');
  ensureMeta('twitter:title', title);
  ensureMeta('twitter:description', description);
  ensureMeta('twitter:image', ogImage);

  // Mark the active navigation destination for assistive technology.
  const currentPath = path === '/' ? '/' : path.replace(/\/$/, '');
  document.querySelectorAll('.nav-menu a[href]').forEach((link) => {
    const href = link.getAttribute('href');
    if (!href || /^(https?:|mailto:|tel:|#)/i.test(href)) return;
    const linkPath = new URL(href, window.location.origin).pathname.replace(/\/$/, '') || '/';
    if (linkPath === currentPath) link.setAttribute('aria-current', 'page');
  });

  // Avoid loading non-visible embeds and images eagerly where the markup omitted a hint.
  document.querySelectorAll('iframe:not([loading])').forEach((frame) => frame.loading = 'lazy');
  document.querySelectorAll('img:not([loading])').forEach((img) => {
    if (!img.closest('.hero')) img.loading = 'lazy';
  });
  document.querySelectorAll('img:not([decoding])').forEach((img) => img.decoding = 'async');

  // Generate a lightweight, page-specific semantic graph. It complements, rather than replaces,
  // any existing page schema and does not invent ratings, reviews, products or credentials.
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://aquachemlabs.com/#organization',
        name: 'Aqua Chem Labs',
        url: 'https://aquachemlabs.com/',
        logo: 'https://aquachemlabs.com/logo.png',
        email: 'mailto:info@aquachemlabs.com',
        telephone: '+91-79749-99929'
      },
      {
        '@type': 'WebSite',
        '@id': 'https://aquachemlabs.com/#website',
        url: 'https://aquachemlabs.com/',
        name: 'Aqua Chem Labs',
        publisher: { '@id': 'https://aquachemlabs.com/#organization' }
      },
      {
        '@type': 'WebPage',
        '@id': pageUrl + '#webpage',
        url: pageUrl,
        name: title,
        description: description || undefined,
        isPartOf: { '@id': 'https://aquachemlabs.com/#website' }
      }
    ]
  };
  if (path !== '/') {
    const parts = path.split('/').filter(Boolean);
    const items = [{ '@type': 'ListItem', position: 1, name: 'Home', item: 'https://aquachemlabs.com/' }];
    let cumulative = '';
    parts.forEach((part, index) => {
      cumulative += '/' + part;
      items.push({ '@type': 'ListItem', position: index + 2, name: part.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()), item: 'https://aquachemlabs.com' + cumulative });
    });
    graph['@graph'].push({ '@type': 'BreadcrumbList', itemListElement: items });
  }
  const schemaScript = document.createElement('script');
  schemaScript.type = 'application/ld+json';
  schemaScript.textContent = JSON.stringify(graph);
  document.head.appendChild(schemaScript);

  // Build FAQ structured data only when the page visibly contains FAQ-style question/answer content.
  const faqItems = [...document.querySelectorAll('.faq-item')];
  const faqEntities = faqItems.map(item => {
    const q = item.querySelector('h3,h4,summary');
    const a = item.querySelector('p,div');
    if (!q || !a) return null;
    return { '@type': 'Question', name: q.textContent.trim(), acceptedAnswer: { '@type': 'Answer', text: a.textContent.trim() } };
  }).filter(Boolean);
  if (faqEntities.length && !document.querySelector('script[type="application/ld+json"]')?.textContent.includes('FAQPage')) {
    const faqScript = document.createElement('script');
    faqScript.type = 'application/ld+json';
    faqScript.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqEntities });
    document.head.appendChild(faqScript);
  }
});
