// Shared technical enquiry form (Netlify Forms: "quote-request").
// apply-layout.mjs injects this markup between <!-- acl:enquiry-form:start --> and
// <!-- acl:enquiry-form:end --> markers on any page, so every copy stays identical and
// Netlify registers one consistent set of field names.
// Option labels must match the ?product= / ?industry= values used in links across the site.

const esc = (s) => s.replace(/&/g, '&amp;');
const group = (label, items) => `<optgroup label="${esc(label)}">${items.map((o) => `<option>${esc(o)}</option>`).join('')}</optgroup>`;

const PRODUCT_OPTIONS = [
  group('Plant manufacturing', ['Industrial RO Plant', 'ETP Plant', 'STP Plant', 'WTP Plant', 'DM Plant', 'Water Softener Plant', 'Filtration Systems', 'UF System', 'ZLD Plant', 'Water Recycling & Reuse System']),
  group('Water-treatment services', ['Boiler Water Treatment Service', 'Cooling Tower Water Treatment Service', 'RO Plant Operation & Maintenance', 'Chemical Dosing & Optimisation', 'Plant Commissioning', 'Annual Maintenance / O&M', 'Water Analysis & Troubleshooting']),
  group('Products', ['RO / Membrane Chemicals', 'Boiler Water-Treatment Chemicals', 'Cooling-Tower Chemicals', 'ACL pH Booster', 'ETP / STP Chemicals', 'Industrial Plant Spares', 'IBR Valves', 'Strainers and Testing Kits', 'Sensors & Meters', 'Boiler Spares']),
  group('Other', ['Other industrial water-treatment requirement'])
].join('');

const APPLICATIONS = ['Rice Milling Industries', 'Power Plants and Utilities', 'Pharmaceutical Industries', 'Dairies and Food Processing', 'Textile Industries', 'Chemical Industries', 'Hotels and Commercial Establishments', 'Petrochemical Industries', 'General Manufacturing Industries', 'Municipal / Institutional', 'Other'];

export const ENQUIRY_FORM = `<!-- acl:enquiry-form:start -->
<form class="f enquiry-form" id="qf" name="quote-request" method="POST" action="/thank-you" enctype="multipart/form-data" data-netlify="true" netlify-honeypot="bot-field">
 <input type="hidden" name="form-name" value="quote-request">
 <input type="hidden" name="subject" value="New Aqua Chem Labs technical enquiry">
 <input type="hidden" name="source_page" value="">
 <p class="form-hp" aria-hidden="true"><label>Leave this field empty<input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
 <fieldset class="enquiry-form__group"><legend>Contact details</legend>
  <div class="enquiry-form__grid">
   <div><label for="n">Customer name</label><input id="n" name="name" autocomplete="name" required minlength="2"></div>
   <div><label for="c">Company name</label><input id="c" name="company" autocomplete="organization" required></div>
   <div><label for="p">Mobile number</label><input id="p" name="phone" type="tel" autocomplete="tel" inputmode="tel" required pattern="[0-9+()\\-\\s]{7,20}" placeholder="+91"></div>
   <div><label for="e">Email</label><input id="e" name="email" type="email" autocomplete="email" required></div>
   <div><label for="loc">Project location (city, state)</label><input id="loc" name="project_location" autocomplete="address-level2" required placeholder="e.g. Pithampur, Madhya Pradesh"></div>
   <div><label for="preferred-contact">Preferred contact method</label><select id="preferred-contact" name="preferred_contact"><option value="">No preference</option><option>Phone call</option><option>WhatsApp</option><option>Email</option></select></div>
  </div>
 </fieldset>
 <fieldset class="enquiry-form__group"><legend>Technical requirement</legend>
  <div class="enquiry-form__grid">
   <div class="enquiry-form__wide"><label for="product-interest">Plant, service or product required</label><select id="product-interest" name="product_interest" required><option value="">Select a plant, service or product</option>${PRODUCT_OPTIONS}</select></div>
   <div><label for="cap">Required capacity</label><input id="cap" name="plant_capacity" placeholder="e.g. 5,000 LPH / 100 KLD / 20 drums per month"></div>
   <div><label for="app">Application / industry</label><select id="app" name="application"><option value="">Select application</option>${APPLICATIONS.map((a) => `<option>${esc(a)}</option>`).join('')}</select></div>
   <div><label for="tds">Raw-water TDS (mg/L, if known)</label><input id="tds" name="raw_water_tds" inputmode="decimal" placeholder="e.g. 1,200"></div>
   <div><label for="hard">Raw-water hardness (mg/L as CaCO₃, if known)</label><input id="hard" name="raw_water_hardness" inputmode="decimal" placeholder="e.g. 450"></div>
   <div class="enquiry-form__wide"><label for="m">Additional technical requirements</label><textarea id="m" name="requirement" rows="4" placeholder="Water source, current problem, required treated-water quality, boiler pressure, discharge norms, deadline…"></textarea></div>
  </div>
 </fieldset>
 <fieldset class="enquiry-form__group"><legend>Documents (optional)</legend>
  <div class="enquiry-form__grid">
   <div><label for="analysis">Water-analysis report</label><input id="analysis" name="water_analysis" type="file" accept=".pdf,.csv,.xlsx,.xls,.doc,.docx,.jpg,.jpeg,.png" data-max-mb="4" aria-describedby="analysis-help"></div>
   <div><label for="supporting">Supporting document (drawing, P&amp;ID, photo)</label><input id="supporting" name="supporting_document" type="file" accept=".pdf,.xlsx,.xls,.doc,.docx,.jpg,.jpeg,.png,.dwg" data-max-mb="4" aria-describedby="analysis-help"></div>
  </div>
  <span id="analysis-help" class="form-file-help">PDF, Excel, Word or image. Up to 4 MB per file (8 MB total).</span>
 </fieldset>
 <div class="enquiry-form__actions">
  <button class="btn btn-quote" type="submit">Submit technical enquiry</button>
  <a class="btn ghost" href="https://wa.me/917974999929?text=Hello%20Aqua%20Chem%20Labs%2C%20I%20need%20a%20quote%20for%20an%20industrial%20water-treatment%20requirement." target="_blank" rel="noopener" data-cta-type="whatsapp" data-cta-location="enquiry-form">WhatsApp enquiry</a>
  <a class="btn ghost" href="tel:+917974999929" data-cta-type="phone" data-cta-location="enquiry-form">Call +91 79749 99929</a>
 </div>
 <p class="note form-status" data-form-status role="status" aria-live="polite"></p>
 <p class="note">Your details are used only to respond to this enquiry. See our <a href="/privacy-policy">privacy policy</a>. You can also email <a href="mailto:info@aquachemlabs.com?subject=Technical%20enquiry">info@aquachemlabs.com</a>.</p>
</form>
<!-- acl:enquiry-form:end -->`;
