# KHM — Khaleek Mabsout Digital Services

Official multilingual website for KHM, a digital agency focused on website design and development for clients across Africa.

## Included
- Responsive, mobile-first website
- Arabic (default, RTL), English, French and Swahili language switching
- Service overview, agency introduction, delivery process, FAQ and contact section
- Six dedicated, multilingual service pages with service-specific SEO metadata and structured data
- Project enquiry form with optional organisation, website status and timeline qualification fields
- Service-specific enquiry links that preselect the requested service
- Four-language privacy policy explaining the WhatsApp contact flow and third-party services
- Custom 404 page and baseline security response headers
- Dependency-free automated regression tests
- GitHub Actions quality workflow for JavaScript syntax and site regression checks
- Sales toolkit: company profile, project intake, proposal template and first-contact message templates
- Contact form that prepares a WhatsApp message for the visitor to review and send
- No builder branding, watermark, paid framework or build step

## Run locally
Open `index.html` in a browser, or serve the folder with any static HTTP server.

## Quality checks
Run the dependency-free static website checks with Node.js 18 or newer:

```bash
node --test tests/site.test.js
node --check script.js
```

The checks cover SEO metadata, internal links, unique IDs, four-language translation coverage, contact flow, service options, pricing policy, branding constraints and responsive/accessibility styles.

## Service pages

Each service has a dedicated page under `services/`: website design, e-commerce, maintenance, SEO, security and performance, and content automation. The language selector supports Arabic, English, French and Swahili.

## Sales toolkit

Internal templates are stored in `sales/`. Adapt them to each prospect; do not send outreach automatically or publish unverified case studies, testimonials or fixed prices.

## Deploy
This is a static website. It can be deployed directly from this repository using GitHub Pages, Vercel, Netlify or any static hosting provider. For Vercel, import this repository and keep the framework preset as **Other** with no build command; the output directory is the repository root.

## Before public launch
1. Confirm the public contact numbers and email address in `index.html`.
2. Connect a custom domain if available.
3. Add only verified portfolio work, testimonials and client logos after receiving permission.
4. Test the WhatsApp contact flow on mobile.
5. Review translations and local legal/privacy requirements for the markets served.

## Pricing policy
KHM does not publish fixed prices on the website. Each quotation is prepared after understanding the client's scope, timeline, requirements and operating costs.
