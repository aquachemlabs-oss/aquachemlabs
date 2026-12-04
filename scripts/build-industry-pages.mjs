// Generates the industry landing pages and the /industries hub from scripts/industries-data.mjs.
// Usage: node scripts/build-industry-pages.mjs && node scripts/apply-layout.mjs
// The shared header/footer/breadcrumbs are injected afterwards by apply-layout.mjs.
import fs from 'node:fs/promises';
import path from 'node:path';
import { INDUSTRIES } from './industries-data.mjs';

const root = process.cwd();
const SITE = 'https://aquachemlabs.com';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ld = (o) => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>';

const GTM = `<script>
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{'ad_storage':'granted','analytics_storage':'granted','ad_user_data':'granted','ad_personalization':'granted'});
</script>
<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-5NLZTGF6');</script>
<!-- End Google Tag Manager -->`;

const ORG = { '@type': 'Organization', name: 'Aqua Chem Labs', url: SITE, logo: SITE + '/logo.png' };

function head({ route, title, description, image, schemas }) {
  const url = SITE + route;
  const img = SITE + image;
  return `<!DOCTYPE html><html lang="en"><head>
${GTM}<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="canonical" href="${url}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<meta property="og:site_name" content="Aqua Chem Labs">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_IN">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${img}"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="stylesheet" href="/styles.css">
<link rel="preload" as="image" href="${image}" fetchpriority="high">
${schemas.map(ld).join('\n')}
</head><body>
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-5NLZTGF6" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>
<header></header>`;
}

const tail = `<script src="/site.js" defer></script>
</body></html>
`;

const AI_NOTE = 'Illustrative image (AI-generated) of a typical application — not a photograph of a specific Aqua Chem Labs project.';

function industryPage(d) {
  const route = '/' + d.slug;
  const image = `/images/industries/${d.image}.jpg`;
  const quote = `/contact?product=${encodeURIComponent('Other industrial water-treatment requirement')}&industry=${encodeURIComponent(d.name)}#qf`;
  const schemas = [
    { '@context': 'https://schema.org', '@type': 'Service', name: `Water treatment for ${d.name}`, serviceType: 'Industrial water and wastewater treatment', description: d.description, url: SITE + route, image: SITE + image, provider: ORG, areaServed: { '@type': 'Country', name: 'India' }, audience: { '@type': 'BusinessAudience', name: d.name } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: d.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
  ];
  const others = INDUSTRIES.filter((o) => o.slug !== d.slug);
  return head({ route, title: d.title, description: d.description, image, schemas }) + `
<main>
<section class="page-hero industry-hero"><div class="hero-etp-image"><img src="${image}" width="1200" height="900" alt="" fetchpriority="high"></div><div class="wrap">
<p class="section-kicker">Industry solutions</p>
<h1>Water Treatment for ${esc(d.name)}</h1>
<p class="industry-hero__lead">${esc(d.lead)}</p>
<div class="cta"><a class="btn btn-quote" href="${quote}" data-cta-type="quote" data-cta-location="industry-hero">Request a Technical Quotation</a><a class="btn ghost-light" href="#technologies">Recommended technologies</a></div>
</div></section>

<section class="industry-intro"><div class="wrap industry-intro__grid">
<div>${d.intro.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
<figure class="industry-figure"><img src="${image}" width="1200" height="900" alt="${esc(d.imageAlt)}" loading="lazy"><figcaption>${AI_NOTE}</figcaption></figure>
</div></section>

<section class="industry-section industry-section--grey" aria-labelledby="challenges-title"><div class="wrap">
<p class="section-kicker">Water challenges</p><h2 class="title" id="challenges-title">Typical water challenges in ${esc(d.short.toLowerCase())}</h2>
<div class="challenge-cards">${d.challenges.map(([t, p], i) => `<article class="challenge-card"><span class="challenge-card__no">${String(i + 1).padStart(2, '0')}</span><h3>${esc(t)}</h3><p>${esc(p)}</p></article>`).join('')}</div>
</div></section>

<section class="industry-section" id="technologies" aria-labelledby="tech-title"><div class="wrap">
<p class="section-kicker">Recommended treatment technologies</p><h2 class="title" id="tech-title">How we engineer the treatment train</h2>
<ol class="industry-steps">${d.technologies.map(([t, h, p]) => `<li><div><h3><a href="${h}">${esc(t)}</a></h3><p>${esc(p)}</p></div></li>`).join('')}</ol>
<p class="industry-note">Final selection always depends on a raw-water or effluent analysis, required capacity and the outlet quality specified by the customer or regulator.</p>
</div></section>

<section class="industry-section industry-section--grey" aria-labelledby="supply-title"><div class="wrap industry-supply">
<div><p class="section-kicker">Relevant equipment</p><h2 class="title" id="supply-title">Equipment &amp; spares</h2><ul class="industry-links">${d.equipment.map(([l, h]) => `<li><a href="${h}">${esc(l)}</a></li>`).join('')}</ul></div>
<div><p class="section-kicker">Relevant chemicals</p><h2 class="title">ACL chemical programmes</h2><ul class="industry-links">${d.chemicals.map(([l, h]) => `<li><a href="${h}">${esc(l)}</a></li>`).join('')}</ul></div>
</div></section>

<section class="industry-section" aria-labelledby="adv-title"><div class="wrap">
<p class="section-kicker">Engineering advantages</p><h2 class="title" id="adv-title">What a correctly engineered system delivers</h2>
<div class="industry-adv">${d.advantages.map(([t, p]) => `<div><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`).join('')}</div>
</div></section>

<section class="industry-section industry-section--grey" aria-labelledby="faq-title"><div class="wrap industry-faq">
<p class="section-kicker">Technical FAQs</p><h2 class="title" id="faq-title">Frequently asked questions</h2>
${d.faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
</div></section>

<section class="industry-section" aria-labelledby="related-title"><div class="wrap">
<p class="section-kicker">Further reading</p><h2 class="title" id="related-title">Related guides and pages</h2>
<ul class="industry-links industry-links--inline">${d.related.map(([h, l]) => `<li><a href="${h}">${esc(l)}</a></li>`).join('')}<li><a href="/projects">Projects &amp; case studies</a></li></ul>
<h3 class="industry-other-title">Other industries we serve</h3>
<ul class="industry-links industry-links--inline">${others.map((o) => `<li><a href="/${o.slug}">${esc(o.name)}</a></li>`).join('')}</ul>
</div></section>

<section class="industry-cta"><div class="wrap">
<div><h2>Get a treatment proposal for your ${esc(d.short.toLowerCase())} plant</h2><p>Share your capacity, raw-water TDS and hardness, and a recent water or effluent analysis. Our engineers will recommend a suitable configuration.</p></div>
<div class="cta"><a class="btn btn-quote" href="${quote}" data-cta-type="quote" data-cta-location="industry-cta">Request a Technical Quotation</a><a class="btn ghost-light" href="https://wa.me/917974999929?text=${encodeURIComponent(`Hello Aqua Chem Labs, I need water treatment for ${d.name}.`)}" target="_blank" rel="noopener" data-cta-type="whatsapp" data-cta-location="industry-cta">WhatsApp an engineer</a></div>
</div></section>
</main>
` + tail;
}

function hubPage() {
  const route = '/industries';
  const title = 'Industries We Serve | Industrial Water Treatment | ACL';
  const description = 'Industry-specific water and wastewater treatment from Aqua Chem Labs for rice mills, power plants, pharma, dairy, textiles, chemicals, hotels and manufacturing.';
  const image = '/images/industries/general-manufacturing-wtp.jpg';
  const schemas = [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'Industries served by Aqua Chem Labs', itemListElement: INDUSTRIES.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: d.name, url: SITE + '/' + d.slug })) }];
  return head({ route, title, description, image, schemas }) + `
<main>
<section class="page-hero industry-hero"><div class="hero-etp-image"><img src="${image}" width="1200" height="900" alt="" fetchpriority="high"></div><div class="wrap">
<p class="section-kicker">Industry solutions</p>
<h1>Industries We Serve</h1>
<p class="industry-hero__lead">Every industry uses water differently. These pages explain the specific water challenges, treatment technologies, equipment and chemical programmes we recommend for each sector.</p>
<div class="cta"><a class="btn btn-quote" href="/contact#qf" data-cta-type="quote" data-cta-location="industries-hero">Request a Technical Quotation</a></div>
</div></section>
<section class="industry-section"><div class="wrap">
<div class="industry-grid">${INDUSTRIES.map((d) => `<a class="industry-tile" href="/${d.slug}"><img src="/images/industries/${d.image}.jpg" width="1200" height="900" alt="${esc(d.imageAlt)}" loading="lazy"><span class="industry-tile__body"><strong>${esc(d.name)}</strong><span>${esc(d.lead.split('. ')[0])}.</span></span></a>`).join('')}</div>
<p class="industry-note">Images on industry pages are AI-generated illustrations of typical applications and are not photographs of specific Aqua Chem Labs projects. See <a href="/projects">Projects &amp; Case Studies</a> for project documentation.</p>
</div></section>
</main>
` + tail;
}

for (const d of INDUSTRIES) {
  await fs.writeFile(path.join(root, d.slug + '.html'), industryPage(d));
  console.log('industry page:', d.slug);
}
await fs.writeFile(path.join(root, 'industries.html'), hubPage());
console.log('industry hub: industries');
