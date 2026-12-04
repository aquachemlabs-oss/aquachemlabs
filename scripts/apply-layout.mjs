// Applies the shared site chrome (utility bar, header/navigation, breadcrumbs, footer,
// floating WhatsApp button and design-system assets) to every public HTML page.
// Page content between the header and footer is never modified, apart from adding
// id="main" to <main> and inserting the breadcrumb trail.
//
// Usage: node scripts/apply-layout.mjs   (safe to re-run; it is idempotent)
import fs from 'node:fs/promises';
import path from 'node:path';
import { ENQUIRY_FORM } from './enquiry-form.mjs';

const root = process.cwd();
const SKIP = new Set(['offline.html', 'review-admin.html']);
const ASSET_VERSION = '20261204';

const PHONE = '+917974999929';
const WA = 'https://wa.me/917974999929?text=' + encodeURIComponent('Hello Aqua Chem Labs, I need help with an industrial water-treatment requirement.');

const icon = {
  shield: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>',
  phone: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
  mail: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
  pin: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  chevron: '<svg class="dd-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  whatsapp: '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm0-21.6A11.8 11.8 0 0 0 1.9 18l-1.7 6 6.2-1.6A11.8 11.8 0 1 0 12 .2z"/></svg>',
  map: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  linkedin: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9V21H9z"/></svg>',
  facebook: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8h3V4h-3c-2.8 0-4 1.7-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.6c0-.4.3-.6.6-.6z"/></svg>',
  instagram: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  youtube: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1z"/></svg>'
};

// Navigation: HOME | ABOUT US | PRODUCTS | SERVICES | PROJECTS | TECHNICAL RESOURCES | REVIEWS | CONTACT.
// Dropdown items: [href, label, description?]. An item with href null renders as a group heading.
// Products = catalogue (chemicals, equipment, spares). Services = engineered plant manufacturing
// plus water-treatment services. Keep the two separate.
const NAV = [
  { label: 'About Us', href: '/about-us' },
  { label: 'Products', id: 'productsDropdown', items: [
    [null, 'Water-Treatment Chemicals'],
    ['/products', 'Product Catalogue', 'Searchable list of chemicals, equipment and spares'],
    ['/chemicals', 'ACL Chemicals Overview'],
    ['/ro-chemicals', 'ACL Industrial RO Chemicals'],
    ['/boiler-chemicals', 'ACL Boiler Chemicals'],
    ['/cooling-tower-chemicals', 'ACL Cooling Tower Chemicals'],
    ['/products#chem-boiler', 'ACL pH Booster'],
    ['/etp-stp-chemicals', 'ETP & STP Chemicals'],
    [null, 'Equipment & Spares'],
    ['/plant-spares', 'RO Membranes & Plant Spares'],
    ['/ibr-valves', 'IBR Valves'],
    ['/strainers-kits', 'Strainers & Testing Kits'],
    ['/products#sensors-meters', 'Sensors & Meters'],
    ['/boiler-spares', 'Pumps & Boiler Spares']
  ]},
  { label: 'Services', id: 'servicesDropdown', items: [
    [null, 'Plant Manufacturing'],
    ['/ro-plant', 'Industrial RO Plants'],
    ['/etp-plant', 'ETP Plants'],
    ['/stp-plant', 'STP Plants'],
    ['/wtp-plant', 'WTP Plants'],
    ['/dm-plant', 'DM Plants'],
    ['/softener-plant', 'Industrial Water Softeners'],
    ['/filtration-systems', 'MGF, ACF & UF Systems'],
    ['/zld-plant', 'ZLD, Recycling & Reuse'],
    [null, 'Water-Treatment Services'],
    ['/services', 'All Services', 'Engineering, commissioning and AMC'],
    ['/boiler-water-treatment', 'Boiler Water Treatment'],
    ['/cooling-tower-water-treatment', 'Cooling Tower Water Treatment'],
    ['/services#ro-om', 'RO Operation & Maintenance'],
    ['/services#chemical-dosing', 'Chemical Dosing & Optimisation'],
    ['/services#commissioning', 'Plant Commissioning'],
    ['/services#amc', 'Annual Maintenance Contracts'],
    ['/services#water-analysis', 'Water Analysis & Troubleshooting'],
    ['/industries', 'Industries We Serve', 'Rice mills, power, pharma, dairy and more']
  ]},
  { label: 'Projects', href: '/projects' },
  { label: 'Technical Resources', id: 'resourcesDropdown', items: [
    ['/resources', 'Resource Centre', 'Guides, articles and downloads'],
    ['/technical-resources', 'Technical Resources'],
    ['/technical-documents', 'Technical Documents'],
    ['/engineering-tools', 'Engineering Tools'],
    ['/plant-chemical-guide', 'Plant Chemical Guide'],
    ['/plant-care-guide', 'Plant Care Guide'],
    ['/brochure', 'Brochure & Downloads']
  ]},
  { label: 'Reviews', href: '/reviews' }
];

const esc = (s) => s.replace(/&(?![a-zA-Z]+;|#\d+;|#x[0-9a-fA-F]+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function navMarkup() {
  const groups = NAV.map((g) => {
    if (g.href) return `<li><a href="${g.href}">${esc(g.label)}</a></li>`;
    const menuId = g.id.replace('Dropdown', 'Menu');
    const link = ([href, label, desc]) => `<li><a href="${href}">${esc(label)}${desc ? `<small>${esc(desc)}</small>` : ''}</a></li>`;
    const grouped = g.items.some(([href]) => href === null);
    const wide = grouped || g.items.length > 9 ? ' dd-menu--wide' : '';
    let items;
    if (grouped) {
      // Each heading starts a column: <li class="dd-col"><span class="dd-head">…</span><ul>…</ul></li>
      const cols = [];
      for (const item of g.items) { if (item[0] === null) cols.push({ title: item[1], links: [] }); else cols[cols.length - 1].links.push(item); }
      items = cols.map((c) => `<li class="dd-col"><span class="dd-head">${esc(c.title)}</span><ul>${c.links.map(link).join('')}</ul></li>`).join('');
    } else items = g.items.map(link).join('');
    return `<li class="dd" id="${g.id}"><button class="dd-label" type="button" aria-expanded="false" aria-controls="${menuId}">${g.label}${icon.chevron}</button><ul class="dd-menu${wide}" id="${menuId}">${items}</ul></li>`;
  }).join('');
  return `<nav class="nav-menu" id="navMenu" aria-label="Primary navigation"><ul><li><a href="/">Home</a></li>${groups}<li><a href="/contact">Contact</a></li><li class="nav-menu__quote"><a class="btn btn-quote" href="/contact#qf" data-cta-type="quote" data-cta-location="mobile-menu">Request a Quote</a></li></ul></nav>`;
}

const HEADER = `<!-- acl:header:start -->
<a class="skip-link" href="#main">Skip to main content</a>
<div class="top-bar utility-bar">
 <div class="wrap utility-bar__inner">
  <p class="badge-iso">${icon.shield} ISO 9001:2015 Certified Company <span>Cert No: 305025122364Q (QRO QMS)</span></p>
  <p class="utility-bar__tagline">Quality is our priority &bull; Pure Water | Sustainable Tomorrow</p>
  <ul class="utility-bar__contact">
   <li><a href="tel:${PHONE}" data-cta-type="phone" data-cta-location="utility-bar">${icon.phone}<span>+91 79749 99929</span></a></li>
   <li><a href="mailto:info@aquachemlabs.com">${icon.mail}<span>info@aquachemlabs.com</span></a></li>
  </ul>
 </div>
</div>
<header class="site-header" id="siteHeader">
 <div class="wrap header-container">
  <a href="/" class="brand" aria-label="Aqua Chem Labs (ACL) home">
   <img src="/logo.png" alt="Aqua Chem Labs Logo" class="brand-logo-img" width="314" height="430">
   <span class="brand-text">
    <span class="brand-name">AQUA CHEM LABS <span class="brand-abbr">(ACL)</span></span>
    <span class="brand-tag">Water Treatment Chemicals &amp; Plants</span>
   </span>
  </a>
  ${navMarkup()}
  <div class="header-actions">
   <a class="header-call" href="tel:${PHONE}" aria-label="Call Aqua Chem Labs on +91 79749 99929" data-cta-type="phone" data-cta-location="header">${icon.phone}</a>
   <a class="btn btn-quote" href="/contact#qf" data-cta-type="quote" data-cta-location="header">Request a Quote</a>
   <button class="mobile-menu-toggle" id="menuToggle" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="navMenu"><span class="mobile-menu-toggle__bars" aria-hidden="true"></span></button>
  </div>
 </div>
</header>
<!-- acl:header:end -->`;

const social = [
  // Real, existing channels.
  `<li><a href="${WA}" target="_blank" rel="noopener" aria-label="WhatsApp Aqua Chem Labs" data-cta-type="whatsapp" data-cta-location="footer">${icon.whatsapp.replace(/26/g, '18')}</a></li>`,
  `<li><a href="https://www.google.com/maps?cid=10116669877027612464" target="_blank" rel="noopener" aria-label="Aqua Chem Labs on Google Maps">${icon.map}</a></li>`,
  `<li><a href="mailto:info@aquachemlabs.com" aria-label="Email Aqua Chem Labs">${icon.mail.replace(/15/g, '18')}</a></li>`,
  // PLACEHOLDER: no social profile URLs exist yet. Replace each <span> with
  // <a href="PROFILE_URL" target="_blank" rel="noopener" aria-label="..."> when supplied.
  ...['linkedin', 'facebook', 'instagram', 'youtube'].map((n) =>
    `<li><span class="social-placeholder" data-placeholder="social-${n}" title="Placeholder: ${n[0].toUpperCase() + n.slice(1)} profile link to be added">${icon[n]}<span class="sr-only">${n[0].toUpperCase() + n.slice(1)} profile (link to be added)</span></span></li>`)
].join('');

const flink = (items) => '<ul>' + items.map(([h, l, ext]) => `<li><a href="${h}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(l)}</a></li>`).join('') + '</ul>';

const FOOTER = `<!-- acl:footer:start -->
<footer class="site-footer">
 <svg class="site-footer__wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30c120 20 240 30 360 20S600 10 720 10s240 30 360 30 240-20 360-30V60H0z" fill="currentColor"/></svg>
 <div class="wrap">
  <div class="f-grid">
   <div class="f-brand">
    <a href="/" class="f-logo"><img src="/logo.png" alt="Aqua Chem Labs Logo" width="314" height="430" loading="lazy" decoding="async"><span>Aqua Chem Labs</span></a>
    <p>Professional water treatment services, plant manufacturing, specialty chemicals, and genuine spares. Serving clients All Across India.</p>
    <p class="f-tagline"><strong>Pure Water | Sustainable Tomorrow</strong></p>
    <p class="f-iso">${icon.shield} ISO 9001:2015 · Cert No: 305025122364Q (QRO QMS)</p>
    <ul class="f-social" aria-label="Aqua Chem Labs channels">${social}</ul>
   </div>
   <div>
    <h2 class="f-title">Company</h2>
    ${flink([['/', 'Home'], ['/about-us', 'About Us'], ['/projects', 'Projects & Case Studies'], ['/gallery', 'Gallery'], ['/reviews', 'Reviews'], ['/locations', 'Service Areas'], ['/contact', 'Contact Us']])}
   </div>
   <div>
    <h2 class="f-title">Products &amp; Services</h2>
    ${flink([['/products', 'Products'], ['/ro-plant', 'Industrial RO Plant'], ['/chemicals', 'Chemicals'], ['/plant-spares', 'Plant Spares'], ['/services', 'Services'], ['/etp-plant', 'ETP Plant'], ['/stp-plant', 'STP Plant'], ['/zld-plant', 'ZLD Plant']])}
   </div>
   <div>
    <h2 class="f-title">Resources</h2>
    ${flink([['/technical-resources', 'Technical Resources'], ['/technical-documents', 'Technical Documents'], ['/engineering-tools', 'Engineering Tools'], ['/plant-chemical-guide', 'Plant Chemical Guide'], ['/plant-care-guide', 'Plant Care Guide'], ['/brochure', 'Brochure (ACL 2025)'], ['/ACL_2025.pdf', 'View Brochure PDF', true]])}
   </div>
   <div class="f-contact">
    <h2 class="f-title">Direct Contact</h2>
    <address>${icon.pin}<span>Plot No. 368, Ward No. 9, Old Subhash Nagar, Sanchi Road, Raisen, Madhya Pradesh - 464551, India</span></address>
    <p>${icon.phone}<span>Kartik Verma: <a href="tel:+917974999929">+91 79749 99929</a></span></p>
    <p>${icon.phone}<span>Pramod Aladiya: <a href="tel:+918871959481">+91 88719 59481</a></span></p>
    <p>${icon.phone}<span>Office: <a href="tel:+917482264500">07482-264500</a></span></p>
    <p>${icon.mail}<span><a href="mailto:info@aquachemlabs.com">info@aquachemlabs.com</a><br><a href="mailto:aquachemlabs@gmail.com">aquachemlabs@gmail.com</a></span></p>
   </div>
  </div>
  <div class="f-bottom">
   <p>&copy; <span id="yr">2026</span> Aqua Chem Labs, Raisen, Madhya Pradesh. GSTIN/UIN: 23BMKPV4979E1ZI. All rights reserved.</p>
   <p class="legal-links"><a href="/privacy-policy">Privacy Policy</a> · <a href="/terms">Terms &amp; Conditions</a> · <a href="/image-credits">Image Credits</a></p>
  </div>
 </div>
</footer>
<a class="wa-float" href="${WA}" target="_blank" rel="noopener" aria-label="Chat with Aqua Chem Labs on WhatsApp" data-cta-type="whatsapp" data-cta-location="floating-button">${icon.whatsapp}</a>
<!-- acl:footer:end -->`;

// Breadcrumb section for each page (level 2). Pages not listed sit directly under Home.
const SECTION = {};
for (const g of NAV) if (g.items) for (const [href] of g.items) if (href && !href.includes('#')) SECTION[href] = g;
const SECTION_HOME = { Products: ['/products', 'Products'], Services: ['/services', 'Services'], 'Technical Resources': ['/resources', 'Technical Resources'], Resources: ['/resources', 'Technical Resources'], Company: ['/about-us', 'Company'], Industries: ['/industries', 'Industries'] };
const EXTRA = {
  '/ro-technical-guide': 'Resources', '/etp-technical-guide': 'Resources', '/stp-technical-guide': 'Resources', '/boiler-technical-guide': 'Resources',
  '/cooling-tower-technical-guide': 'Resources', '/dm-technical-guide': 'Resources', '/deionization-technical-guide': 'Resources',
  '/filtration-technical-guide': 'Resources', '/softener-technical-guide': 'Resources', '/zld-technical-guide': 'Resources',
  '/engineering-article-boiler-blowdown': 'Resources', '/engineering-article-cooling-cycles': 'Resources',
  '/engineering-article-ro-troubleshooting': 'Resources', '/engineering-article-temperature-conductivity': 'Resources',
  '/rice-mill-water-treatment': 'Industries', '/power-plant-water-treatment': 'Industries', '/pharmaceutical-water-treatment': 'Industries', '/dairy-food-water-treatment': 'Industries', '/textile-water-treatment': 'Industries', '/chemical-industry-water-treatment': 'Industries', '/hotel-commercial-water-treatment': 'Industries', '/petrochemical-water-treatment': 'Industries', '/manufacturing-industry-water-treatment': 'Industries',
  '/gallery': 'Company', '/locations': 'Company', '/industries': 'Services',
  '/bhopal-water-treatment': 'Company', '/indore-water-treatment': 'Company', '/jabalpur-water-treatment': 'Company', '/raisen-water-treatment': 'Company'
};

function breadcrumb(route, label) {
  const crumbs = [['/', 'Home']];
  const groupName = (SECTION[route] && SECTION[route].label) || EXTRA[route];
  if (groupName) {
    const [h, l] = SECTION_HOME[groupName];
    // Location pages belong to Service Areas rather than About Us.
    if (/-water-treatment$/.test(route) && groupName === 'Company') crumbs.push(['/locations', 'Service Areas']);
    else if (h !== route) crumbs.push([h, l]);
  }
  crumbs.push([route, label]);
  const html = '<nav class="site-breadcrumbs" aria-label="Breadcrumb"><ol>' + crumbs.map(([h, l], i) =>
    i === crumbs.length - 1 ? `<li><span aria-current="page">${esc(l)}</span></li>` : `<li><a href="${h}">${esc(l)}</a></li>`).join('') + '</ol></nav>';
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map(([h, l], i) => ({ '@type': 'ListItem', position: i + 1, name: l, item: 'https://aquachemlabs.com' + (h === '/' ? '/' : h) })) };
  return { html, ld: '<script type="application/ld+json" data-acl-breadcrumb>' + JSON.stringify(ld) + '</script>' };
}

const decode = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&ndash;/g, '–').replace(/&mdash;/g, '—').replace(/&bull;/g, '•').replace(/&rsquo;/g, '’').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();

const files = (await fs.readdir(root)).filter((f) => f.endsWith('.html') && !SKIP.has(f));
for (const file of files) {
  const p = path.join(root, file);
  let html = await fs.readFile(p, 'utf8');
  const route = file === 'index.html' ? '/' : '/' + file.replace(/\.html$/, '');

  // 1. Head assets: self-hosted fonts + design system layer; drop third-party font CSS.
  html = html.replace(/<link\b[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\s*/gi, '');
  if (!/href="\/theme\.css/.test(html)) {
    html = html.replace(/<link rel="stylesheet" href="\/?styles\.css(?:\?v=[^"]*)?">/, (m) =>
      m + '\n<link rel="preload" href="/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="preload" href="/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="stylesheet" href="/theme.css">');
  }
  if (!/src="\/ui\.js/.test(html)) html = html.replace('</body>', '<script src="/ui.js" defer></script>\n</body>');

  // Cache-busting version for shared assets (bump ASSET_VERSION when they change).
  html = html.replace(/(href|src)="\/?(styles\.css|theme\.css|site\.js|ui\.js)(?:\?v=[^"]*)?"/g, (m, attr, f) => `${attr}="/${f}?v=${ASSET_VERSION}"`);

  // 2. Header: replace a previously applied header, or the legacy top-bar + header.
  if (html.includes('<!-- acl:header:start -->')) {
    html = html.replace(/<!-- acl:header:start -->[\s\S]*?<!-- acl:header:end -->/, HEADER);
  } else {
    html = html.replace(/<!-- Top ISO & Quality Header -->\s*/, '');
    html = html.replace(/<div class="top-bar">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*/, '');
    html = html.replace(/<header\b[^>]*>[\s\S]*?<\/header>/, HEADER);
  }

  // 3. Footer.
  if (html.includes('<!-- acl:footer:start -->')) html = html.replace(/<!-- acl:footer:start -->[\s\S]*?<!-- acl:footer:end -->/, FOOTER);
  else if (/<footer\b/.test(html)) html = html.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/, FOOTER);
  else html = html.replace('</main>', '</main>\n' + FOOTER);

  // 3b. Shared technical enquiry form.
  html = html.replace(/<!-- acl:enquiry-form:start -->[\s\S]*?<!-- acl:enquiry-form:end -->/g, ENQUIRY_FORM);

  // 4. Main landmark target for the skip link.
  html = html.replace(/<main\b(?![^>]*\bid=)([^>]*)>/, '<main id="main"$1>');

  // 5. Breadcrumbs (internal pages only), placed inside the page hero when it leads the page.
  html = html.replace(/<div class="wrap hero-crumbs">\s*<nav class="site-breadcrumbs"[\s\S]*?<\/nav>\s*<\/div>/, '');
  html = html.replace(/<nav class="site-breadcrumbs"[\s\S]*?<\/nav>/, '');
  // Legacy single-level breadcrumb rows are superseded by the shared trail.
  html = html.replace(/<div class="wrap site-breadcrumbs"[^>]*>(?:(?!<div)[\s\S])*?<\/div>\s*/g, '');
  html = html.replace(/<script type="application\/ld\+json" data-acl-breadcrumb>[\s\S]*?<\/script>/, '');
  if (route !== '/') {
    const h1 = html.match(/<main[\s\S]*?<h1[^>]*>([\s\S]*?)<\/h1>/);
    let label = h1 ? decode(h1[1]) : file;
    label = label.split(' | ')[0];
    if (label.length > 60) label = label.slice(0, 57).replace(/\s+\S*$/, '') + '…';
    const bc = breadcrumb(route, label);
    // Keep hand-written BreadcrumbList schema where a page already has one.
    if (!/BreadcrumbList/.test(html) && file !== '404.html') html = html.replace('</head>', bc.ld + '\n</head>');
    const heroRe = /(<main[^>]*>\s*(?:<div id="page-brochure"[^>]*>\s*)?<(?:div|section)\s+class="(?:guide-header|location-hero|page-hero|about-hero|ro-hero|guide-hero|brochure-header)[^"]*"[^>]*>(?:\s*<div class="hero-etp-image"[\s\S]*?<\/div>)?\s*<div class="wrap[^"]*"[^>]*>)/;
    if (heroRe.test(html)) {
      html = html.replace(heroRe, (m) => {
        // Grid wraps (e.g. the About hero) get the trail in its own row above the grid.
        const wrapTag = m.match(/<div class="wrap[^"]*"[^>]*>$/)[0];
        if (/__grid/.test(wrapTag)) return m.slice(0, -wrapTag.length) + '<div class="wrap hero-crumbs">' + bc.html + '</div>' + wrapTag;
        return m + bc.html;
      });
    }
    else html = html.replace(/(<main[^>]*>)/, '$1' + bc.html);
  }

  await fs.writeFile(p, html);
  console.log('layout applied:', file);
}
