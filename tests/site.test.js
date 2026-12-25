const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");
const assert = require("node:assert/strict");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
const script = fs.readFileSync(path.join(root, "script.js"), "utf8");
const privacy = fs.readFileSync(path.join(root, "privacy.html"), "utf8");
const privacyScript = fs.readFileSync(path.join(root, "privacy.js"), "utf8");
const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");

function loadTranslations() {
  const boundary = script.indexOf("const languageSelect=");
  assert.notEqual(boundary, -1, "language controller should follow translation data");
  const sandbox = { module: { exports: {} } };
  vm.runInNewContext(
    script.slice(0, boundary) + "\nmodule.exports = translations;",
    sandbox
  );
  return sandbox.module.exports;
}

test("document has essential language and SEO metadata", () => {
  assert.match(html, /<html lang="ar" dir="rtl">/);
  assert.match(html, /<link rel="canonical" href="https:\/\/khm-agency\.vercel\.app\/">/);
  assert.match(html, /property="og:image"/);
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
});

test("all internal anchors resolve and IDs are unique", () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, "duplicate HTML IDs found");
  const idSet = new Set(ids);
  const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
  const broken = [...new Set(anchors.filter((anchor) => !idSet.has(anchor)))];
  assert.deepEqual(broken, []);
});

test("all visible translation keys exist in all four languages", () => {
  const keys = [...new Set(
    [...html.matchAll(/data-i18n(?:-aria)?="([^"]+)"/g)].map((match) => match[1])
  )];
  const translations = loadTranslations();
  for (const language of ["ar", "en", "fr", "sw"]) {
    const missing = keys.filter((key) => !Object.hasOwn(translations[language], key));
    assert.deepEqual(missing, [], `missing ${language} translations`);
  }
});

test("contact form keeps required fields and user-controlled WhatsApp sending", () => {
  assert.match(html, /<form[^>]*id="contactForm"/);
  for (const field of ["name", "email", "project", "message"]) {
    assert.match(html, new RegExp(`name="${field}"[^>]*required|<[^>]*name="${field}"[^>]*required`));
  }
  assert.match(script, /https:\/\/wa\.me\/256758698544\?text=/);
  assert.match(html, /formHint/);
});

test("FAQ is present and service options cover all advertised categories", () => {
  assert.equal((html.match(/class="faq-item"/g) || []).length, 4);
  for (const value of ["Website", "E-commerce", "Maintenance", "SEO", "Security", "ContentAutomation", "Other"]) {
    assert.match(html, new RegExp(`value="${value}"`));
  }
});

test("commercial and branding constraints are preserved", () => {
  assert.doesNotMatch(html, /(?:USD|UGX|SDG)\s?\d+|\$\s?\d+/i);
  assert.doesNotMatch(html, /watermark|made with/i);
  assert.doesNotMatch(html, /EST\. 2026/);
  assert.doesNotMatch(html, /\\n/);
});

test("stylesheet has balanced rule blocks and reduced-motion support", () => {
  let balance = 0;
  for (const character of css) {
    if (character === "{") balance += 1;
    if (character === "}") balance -= 1;
    assert.ok(balance >= 0, "unexpected closing brace in stylesheet");
  }
  assert.equal(balance, 0);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /summary:focus-visible/);
});


test("privacy policy is reachable, multilingual and accurately documents data handling", () => {
  assert.match(html, /href="\/privacy\.html"/);
  assert.match(privacy, /rel="canonical" href="https:\/\/khm-agency\.vercel\.app\/privacy\.html"/);
  for (const language of ["ar", "en", "fr", "sw"]) {
    assert.match(privacyScript, new RegExp("^" + language + ":\\s*\\{", "m"));
  }
  for (const phrase of ["WhatsApp", "Google Fonts", "Vercel", "localStorage"]) {
    assert.match(privacyScript, new RegExp(phrase, "i"));
  }
  assert.match(sitemap, /privacy\.html/);
});

test("security headers and custom not-found page are configured", () => {
  const config = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
  const headers = config.headers[0].headers;
  for (const name of ["X-Content-Type-Options", "Referrer-Policy", "X-Frame-Options", "Permissions-Policy"]) {
    assert.ok(headers.some((header) => header.key === name), name + " header missing");
  }
  assert.ok(fs.existsSync(path.join(root, "404.html")), "custom 404 page missing");
});


test("structured data describes KHM's actual service catalogue", () => {
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(match, "JSON-LD block missing");
  const organization = JSON.parse(match[1]);
  assert.equal(organization["@type"], "Organization");
  assert.equal(organization.hasOfferCatalog.itemListElement.length, 6);
  assert.equal(organization.areaServed.name, "Africa");
});

test("privacy link label is translated in every language", () => {
  const translations = loadTranslations();
  assert.deepEqual(
    ["ar", "en", "fr", "sw"].map((language) => translations[language].privacyLink),
    ["سياسة الخصوصية", "Privacy policy", "Politique de confidentialité", "Sera ya faragha"]
  );
});

test("dedicated service pages are indexable and included in sitemap", () => {
  const services = ["web-design", "ecommerce", "maintenance", "seo", "security-performance", "content-automation"];
  for (const service of services) {
    const page = fs.readFileSync(path.join(root, "services", service + ".html"), "utf8");
    assert.match(page, /<title>[^<]+<\/title>/);
    assert.match(page, /name="description"/);
    assert.match(page, /rel="canonical"/);
    assert.match(page, /application\/ld\+json/);
    assert.match(sitemap, new RegExp("services/" + service + "\\.html"));
  }
  assert.equal((html.match(/class="service-link"/g) || []).length, 6);
});

test("project enquiry form has optional qualification fields in all languages", () => {
  for (const field of ["organisation", "entityType", "websiteStatus", "timeline"]) assert.match(html, new RegExp('name="' + field + '"'));
  for (const label of ["formOrg", "formEntityType", "formWebsiteStatus", "formTimeline"]) assert.match(html, new RegExp('data-i18n="' + label + '"'));
  for (const phrase of ["whatsappOrg", "whatsappEntityType", "whatsappWebsiteStatus", "whatsappTimeline"]) assert.match(script, new RegExp(phrase));
});

test("service enquiry links preselect the requested service", () => {
  assert.match(script, /new URLSearchParams\(window\.location\.search\)/);
  for (const [pageName, value] of [["web-design.html", "Website"], ["ecommerce.html", "E-commerce"], ["maintenance.html", "Maintenance"], ["seo.html", "SEO"], ["security-performance.html", "Security"], ["content-automation.html", "ContentAutomation"]]) {
    const page = fs.readFileSync(path.join(root, "services", pageName), "utf8");
    assert.match(page, new RegExp('service=' + value));
  }
});
