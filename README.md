# Awadh Hospital Pharmacy — public pharmacy record (design-10)

A complete, static, login-free public record for a pharmacy, built to the requirements of the
Uttar Pradesh FDA order dated 01 October 2026 (as supplied in the project brief). It publishes the
licence identity, every appointed pharmacist, a weekly stock list, a hospital-format price list, a
printable A4 counter poster with a QR code, and a convenience transcript of the order — in
**English and Hindi**.

The visual direction is **“surrealist cloud atlas in violet ink”** (Fly.io reference): a light
lavender canvas, white cards with violet-ink headings, full-bleed sky → indigo → pink gradients,
hand-drawn watercolor + ink-outline illustrations, and a floating pill navigation bar.

> **This is a demonstration record.** Awadh Hospital Pharmacy, its licence numbers, licence holder,
> address, pharmacists, registration numbers, stock, manufacturers, brands and prices are
> **fictional sample data**. Photos are licensed stock images used for illustration only. Nothing on
> the site is a real pharmacy record or an offer. The site sets no cookies, runs no analytics or
> trackers, collects no patient data and makes no third-party network requests.

---

## Live site and page map

Deployed with GitHub Pages (`main`, mirrored to `gh-pages`):

| Page | URL | What it is |
| --- | --- | --- |
| Site root | <https://subham460.github.io/design-10/> | Meta-refresh redirect to the English record (with a visible fallback link) |
| English record | <https://subham460.github.io/design-10/pharmacy/> | Licence & address, two pharmacists, weekly stock, price list, poster download, corrections phone |
| Hindi record | <https://subham460.github.io/design-10/hi/pharmacy/> | Full Hindi (`lang="hi"`) version of the same record |
| Poster print view (EN-first) | <https://subham460.github.io/design-10/poster/> | Live A4 print view + print button + direct PDF downloads |
| Poster print view (HI-first) | <https://subham460.github.io/design-10/hi/poster/> | Hindi-first bilingual poster |
| Order transcript | <https://subham460.github.io/design-10/order/> | Verbatim English order text (convenience copy), directions mapped to page sections |
| Hindi order page | <https://subham460.github.io/design-10/hi/order/> | Hindi chrome + explicitly unofficial Hindi summary + the same verbatim English transcript |
| Hindi redirect | <https://subham460.github.io/design-10/hi/> | Meta-refresh redirect to `/hi/pharmacy/` |
| Poster PDF (English-first) | `assets/downloads/awadh-counter-poster-a4.pdf` | Prebuilt, exactly one A4 page |
| Poster PDF (Hindi-first) | `assets/downloads/awadh-counter-poster-hi-a4.pdf` | Prebuilt, exactly one A4 page |
| QR code (PNG / SVG) | `assets/img/qr-pharmacy.png` · `.svg` | Encodes `https://subham460.github.io/design-10/pharmacy/` |

`/pharmacy/` is the canonical public record; the QR code on the poster, the poster previews and both
PDFs all encode the same URL. The site root is a redirect so the GitHub Pages landing URL leads
straight to the record.

---

## Demo disclosure and placeholder contacts

Every page carries a visible demo label. On the record pages the licence card header shows
**“Demonstration record / sample data”** (“प्रदर्शन रिकॉर्ड / नमूना डेटा”); the footer, poster,
order page and price panel repeat the disclosure. The footer states that the pharmacy is fictional,
the stock list is sample data and the photos are licensed stock images. The order page labels
itself a convenience transcript, says the signed original prevails, and states that it is not an
official Government of Uttar Pradesh publication and is not affiliated with the Government of Uttar
Pradesh.

The following values are **placeholders** and must be replaced before any real deployment:

| Placeholder | Value used in this demo | Where it lives |
| --- | --- | --- |
| Corrections / confirmation phone | `+91 90000 00000` (`tel:+919000000000`) | `assets/js/data.js` → `contacts` |
| WhatsApp link | `https://wa.me/919000000000` | `assets/js/data.js` → `contacts.whatsapp` |
| Email | `records@awadhpharmacy.in` | `assets/js/data.js` → `contacts.email` |
| Opening hours | `Monday–Saturday · 9:00 am – 6:00 pm` | `content/i18n.mjs` → `corrections.hours` (and short form) |
| Licence numbers | `LKO/20/2026/01847`, `LKO/21/2026/01848`, `LKO/20F/2026/01849` | `assets/js/data.js` → `identity.licences` |
| Licence holder / address | Smt. Meera Srivastava · Gomti Nagar, Lucknow | `assets/js/data.js` → `identity` |
| Pharmacists | Dr. Ananya Tripathi (`UP/SPC/2014/04821`), Rohan Srivastava (`UP/SPC/2018/11276`) | `assets/js/data.js` → `pharmacists` |
| Pharmacist photos | `assets/img/pharmacist-ananya.webp`, `pharmacist-rohan.webp` — licensed stock images, illustrative only | `assets/img/` |
| Stock list & counts | 28 rows — 20 in stock, 6 low stock, 2 out of stock | `assets/js/data.js` → `stock` |
| Price list | 20 rows, PTR and PTC in INR | `assets/js/data.js` → `prices` |
| Order transcript | Reproduced as supplied in the brief for this project | `content/order-transcript.mjs` |
| Canonical deployment URL | `https://subham460.github.io/design-10/` | `assets/js/data.js` → `meta.siteUrl` |

The phone number, email and WhatsApp link are demo placeholders, not monitored channels. The
record page labels the corrections line as placeholder contact details.

---

## Design system

Implemented in `assets/css/base.css` (tokens, chrome) and `record.css` / `poster.css` / `order.css`
(page styles). Key tokens:

| Token | Value | Use |
| --- | --- | --- |
| Canvas | `#f1f2f9` (`--iris`) | Page background |
| Cards | `#ffffff` (`--paper`) | Identity card, pharmacist cards, tables, sheets |
| Hairline / lavender | `#e7e6f4` (`--lavender`) | Card borders, dividers, input borders |
| Heading ink | `#281950` (`--violet-ink`) | Headings, names, primary text on light |
| Body | `#5e537c` (`--heather`) | Body copy |
| Muted / secondary | `#a39ac1` (`--mist`) on dark · `#676b89` (`--overcast`) on light | Captions, labels |
| Footer / dark panel | `#191034` (`--midnight`) | Footer, corrections panel, poster call panel |
| CTA / active violet | `#7c3aed` (`--electric-violet`) | The only saturated CTA fill; hover `#6d28d9` |
| Gradient band | `#7dd3fc → #a5b4fc → #f9a8d4` (sky → indigo → pink) | Full-bleed bands (stock section, poster scan band, promo wash) |
| Illustration pastels | lavender, peach `#fde3cf`, teal, mint `#a7f3d0`, cream, yellow | Watercolor artwork fills only |
| Max width | 1200px (`--max-width`), gutters 24px (16px ≤ 560px) | Content container |
| Section rhythm | `clamp(72px, 8.5vw, 116px)` | Space between chapters (96–120px target on desktop) |
| Radii | cards 16px, panels 24px, pills 9999px, tags 4px, inputs 10px | Across the site |
| Display type | Source Serif 4 — 64px / −2.88px tracking; 36px / −0.9px; 22px / −0.55px, responsive `clamp()` | Headlines |
| Body type | Bricolage Grotesque — 15–19px, positive tracking 0.018–0.05em | Body, UI, labels |
| Hindi type | Noto Sans Devanagari (body/UI) + Noto Serif Devanagari (display), self-hosted, taller line-heights via `html[lang="hi"]` | Devanagari text; Latin identifiers fall back to the Latin faces first |
| Shadows | Soft lavender-tinted card shadows only (`--shadow-card`, `--shadow-float`) | No hard black drops |

**Chrome.** A floating, pill-shaped header sits near the top of the viewport (centered within the
1200px shell, top-centre/left on the content grid) with the logo mark, primary nav, an EN/हिं
segmented pill switch and the corrections CTA. On ≤ 960px it collapses to logo + language switch +
menu toggle; the menu panel opens below the pill and closes on Escape, on link click, on a same-page
anchor click and when resizing to desktop.

**Illustrations.** All decorative artwork is original SVG drawn for this project (watercolor washes
built from layered translucent gradients and `feTurbulence`/soft blobs, with violet ink outlines):

| Asset | Where | Subject |
| --- | --- | --- |
| `assets/img/illustrations/hero-atlas.svg` | Record hero | Moon, drifting clouds, a fox-like creature reading beside a potion bottle, tumbling pills, a winged bottle |
| `assets/img/illustrations/stock-whale.svg` | Weekly stock band | Cloud-whale carrying pill and bottle cargo |
| `assets/img/illustrations/price-owl.svg` | Price list header | Bespectacled owl balancing a capsule against a coin on a hand-drawn balance, perched on books |
| `assets/img/illustrations/corrections-letter.svg` | Corrections band | Winged envelope with a wax seal and a tiny pencil |
| `assets/img/favicon.svg` | All pages | Violet rounded-square spark mark |

No photography is used as ornament. The only photographs are the two mandated pharmacist photos,
presented as labelled illustrative stock images. Each SVG carries `<title>`/`<desc>` with
`role="img"` for standalone use, and is `alt=""`/decorative where it merely decorates a heading.

### Font substitutions (design deviations)

The Fly.io design brief specifies **Mackinac**-style display serif and a warm **Fricolage
Grotesque** body face. Fricolage Grotesque is not distributed under an accessible open licence, and
Mackinac is a commercial typeface, so this build substitutes:

| Brief | Substitute | Licence |
| --- | --- | --- |
| Mackinac-style display serif | **Source Serif 4** Variable (display, optical size axis) | SIL OFL 1.1 |
| Fricolage Grotesque body | **Bricolage Grotesque** Variable (close grotesque sibling, same foundry family) | SIL OFL 1.1 |
| Devanagari body | **Noto Sans Devanagari** Variable | SIL OFL 1.1 |
| Devanagari display | **Noto Serif Devanagari** Variable | SIL OFL 1.1 |

All four are self-hosted WOFF2 in `assets/fonts/` with licence texts in `assets/fonts/licenses/`;
metrically they keep the brief’s display tracking (−2.88 / −0.9 / −0.55px) and body tracking/line
heights. Other deviations: the 96–120px section gap is implemented as
`clamp(72px, 8.5vw, 116px)` so small screens keep a tighter rhythm; the CSP permits inline **style
attributes** (used for poster scaling and decorative accents) but no inline scripts. All functional
text colours meet WCAG AA (the lowest tested pair is `#676b89` on `#f1f2f9` at 4.65:1); no
deliberately sub-AA palette choices are retained.

---

## How the site is built

```
design-10/
├── index.html, hi/index.html            redirect pages (generated)
├── pharmacy/index.html                  English record (generated)
├── hi/pharmacy/index.html               Hindi record (generated)
├── poster/index.html, hi/poster/…       live A4 print views (generated)
├── order/index.html, hi/order/…         order transcript pages (generated)
├── assets/
│   ├── css/    base.css · record.css · poster.css · order.css
│   ├── js/     data.js (single data source) · main.js · record.js · poster.js
│   ├── fonts/  BricolageGrotesque, SourceSerif4, NotoSansDevanagari, NotoSerifDevanagari (woff2) + licences
│   ├── img/    QR (png/svg), favicon.svg, pharmacist photos (webp), illustrations/*.svg, poster previews (webp)
│   └── downloads/  two prebuilt A4 poster PDFs
├── content/
│   ├── i18n.mjs                 English + Hindi copy dictionary (all UI strings)
│   └── order-transcript.mjs     verbatim order HTML (English, always rendered with lang="en")
├── tools/
│   ├── build.mjs                zero-dependency static generator (Node)
│   ├── make-qr.py               QR code generator (reads siteUrl + recordPath from data.js)
│   └── make-poster-assets.py    Playwright → previews + PDFs from the live print views
├── qa/                          local QA harness + artifact verifier (not part of the deployed site)
├── robots.txt · sitemap.xml · .nojekyll · .gitignore
```

Generated files are committed. **No build step is required to deploy**, and the JavaScript only
enhances already-complete HTML (stock/price search and filters, mobile menu, poster scaling, print
button, hash-preserving language switch). With JavaScript unavailable, every licence detail,
pharmacist, stock row, price row, poster and QR still renders statically; `mailto:`/`tel:` links and
the poster PDFs still work.

### To change content

1. Edit `assets/js/data.js` (identity, contacts, pharmacists, stock, prices, ISO dates) and/or
   `content/i18n.mjs` (UI wording) / `content/order-transcript.mjs` (order text).
2. Rebuild the pages and metadata:

   ```bash
   node tools/build.mjs
   ```

   The generator writes the eight HTML pages plus `robots.txt` and `sitemap.xml`. Stock and price
   rows are real static `<tr>` elements with `data-search` and `data-status` attributes; search
   blobs include both English and Hindi terms so a visitor can search in either script on either
   language version.
3. If the URL, phone, licence numbers or poster layout changed, regenerate QR → build → previews/
   PDFs (steps in the next section) and commit the results.

### Dates come from one place

`assets/js/data.js` holds ISO dates only: `stockLastUpdated: 2026-12-28`,
`stockNextRefresh: 2027-01-04`, `priceEffective: 2026-12-28`. The build formats them with
`Intl.DateTimeFormat` (`en-IN` / `hi-IN`) and `timeZone: 'UTC'`, so the visible labels
(“Monday, 28 December 2026”, “Monday, 4 January 2027”, “सोमवार, 28 दिसंबर 2026”…) never drift from
the data and are never hard-coded in the HTML. Each date also appears in a `<time datetime="…">`
element. The weekly cadence copy (“Refreshed every Monday”) is a single dictionary key.

### Money

Prices are generated with
`new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 })`
and always display two decimals with Indian digit grouping (for example `₹22.40`, `₹26.00`).
Indian grouping matters at ₹1,00,000-style values; the demo rows use the same formatter.

---

## Requirement traceability

| Requirement | Where it is satisfied |
| --- | --- |
| **R1** Public, login-free, static-first; no analytics, cookies, patient data or third-party requests; root leads to `/pharmacy/` | Static HTML pages with no cookies, storage, analytics or third-party requests; all fonts, CSS, JS and images are same-origin; a meta CSP (`default-src 'self'`) restricts network access to self; `index.html` meta-refresh redirects to `pharmacy/`. |
| **R2** Licence name, holder, all licence numbers and full address in the first viewport at 1440×900 and 390×844, never behind tabs/modals | White licence identity card at the top of `/pharmacy/` and `/hi/pharmacy/`: licensed name, licence holder, Forms 20, 21 and 20F numbers, full licensed premises address, plus the “Demonstration record / sample data” tag. It sits inside the first viewport at 1440×900 and 390×844 — and at every tested width down to 320×680 — with no interactive hiding. |
| **R3** Every pharmacist with name, role, full SPC registration number, photo with alt text and consent date | “Every pharmacist, named and registered” section: two cards, each with a photo (`alt` naming the person, role and stock-image status), role pill, full SPC registration number and a consent-recorded date. Photos are labelled illustrative on each card. |
| **R4** Weekly stock with text statuses, last-updated and next-refresh dates | 28 static rows (20 in stock, 6 low stock, 2 out of stock) with text status pills (colour is never the only cue), “Last updated” and “Next refresh” date cards, cadence copy and `<time>` elements. |
| **R5** Indicative notice with phone; search + status filters, counts, empty state, reset | Dark “Check before you travel” notice containing the exact phrase “indicative — please call to confirm” and the corrections phone as a `tel:` link; search box (English + Hindi haystack), All / In stock / Low stock / Out of stock filter buttons with counts and `aria-pressed`, live `role="status"` result count, empty state with reset button that also restores the filters and returns focus to the search box. |
| **R6** 20-row price list with exact columns, definitions, effective date, INR formatting, caption, scoped headers, DOM labels on mobile, demo notice | White price panel on the sky→indigo→pink band: PTR and PTC definition cards, effective-date card, 20 static rows formatted with `Intl.NumberFormat('en-IN')`. Headers are exactly `Manufacturer name`, `Brand name`, `Generic drug name`, `PTR: Price to Retail (Hospital)`, `PTC: Price to Consumer` (and the specified Hindi labels on `/hi/`), each `<th scope="col">`, inside a `<caption>`ed table. At ≤ 1023px the table restacks into cards with real DOM `.cell-label` spans (no CSS `::before` content). Search, live count, empty state and reset included; a “sample data / not an offer” notice sits with the panel. |
| **R7** A4 portrait counter poster: one page at 100%, live print view, prebuilt PDF, QR decoding to the live URL, large typeable URL, licence numbers, address, corrections phone, “what you can check” | `/poster/` and `/hi/poster/` print views use the same `.poster-sheet` that is printed to `assets/downloads/awadh-counter-poster-a4.pdf` and `…-hi-a4.pdf`. Each PDF is exactly one A4 page (595 × 842 pt) and so is the live print view. The sheet carries the large URL in three typeable lines, a QR code, the three licence numbers, full address, the corrections phone with hours, “What you can check”, and the demo/legal strip. QR decoded from the PNG, both rendered poster pages and both rendered PDFs — all return `https://subham460.github.io/design-10/pharmacy/`. |
| **R8** Corrections phone `+91 90000 00000` / `tel:+919000000000` with hours, in record, poster, footer and near the stock notice | Dark plum corrections band with the phone as a `tel:` link and “Monday–Saturday · 9:00 am – 6:00 pm” (Hindi: “सोमवार–शनिवार · सुबह 9:00 – शाम 6:00”); also in the stock notice, footer, poster, mobile menu and header CTA. Copy explains the number can be used to report a wrong detail or confirm stock before travelling, and the placeholder status of the number is stated in the corrections block and footer. |
| **R9** Visible demo labels, illustrative photo labelling, documented placeholder contacts, order labelled convenience transcript with signed original prevailing, no government affiliation | “Demonstration record / sample data” tag in the licence card, the same phrase in the footer with fictional-pharmacy and stock-photo disclosures, photo notes on each pharmacist card, placeholder note in the corrections block, labels on both poster versions and the order page. Order disclaimer: convenience transcript, not a facsimile; signed original prevails; not an official publication; not affiliated with the Government of Uttar Pradesh. No government emblems are used. Placeholder contacts are listed above. |
| **R10** Complete English + Hindi; visible keyboard-accessible language switcher preserving page/anchor; `lang` + localised meta + hreflang; official identifiers untranslated; self-hosted Devanagari; localised dates/labels; bilingual poster with identical QR/URL/licence/phone; Hindi order page keeps English order wording verbatim and labels its Hindi summary unofficial | `/hi/pharmacy/`, `/hi/poster/`, `/hi/order/` mirror the English pages with `lang="hi"`, Hindi titles/descriptions/OG locale, `hreflang` pairs plus `x-default`, Hindi dates labels and numerals where appropriate. The EN/हिं pill switch in the floating header is on every page, is a real link and preserves the current hash via a small script. Official identifiers (pharmacy name and address, licence numbers, licence holder, pharmacist names/registrations, manufacturer/brand/generic names, URLs, phone, email) are never translated; Devanagari renders from self-hosted Noto Sans/Serif Devanagari. Both posters are bilingual (English-first and Hindi-first) with identical QR, URL, licence numbers, address and phone. On both order pages the transcript `<article>` is `lang="en"` and verbatim; the Hindi page adds a clearly labelled “informal, not an official translation” summary. |

Additional quality requirements covered:

- **No horizontal overflow** at 1440, 1280, 1024, 961, 820, 768, 600, 390, 360 and 320 px on all six
  pages (the transcript’s five-column format table scrolls inside its own focusable, labelled region
  on narrow screens).
- **No console errors, page errors or failed requests**; every internal link, asset and anchor
  returns 200; all lazy images load with meaningful alt text.
- One `<h1>` per page; `header`/`nav`/`main`/`footer` landmarks; skip link as the first Tab stop;
  visible focus outlines; `aria-expanded` mobile menu that closes on Escape, on link click, on
  same-page anchor click and on crossing to desktop, returning focus to the toggle on Escape.
- Reduced-motion support (float animation, smooth scrolling and transitions disabled); clean print
  CSS for the poster (exactly one A4 sheet, no chrome) and the order transcript (no site chrome;
  print-only header, URL and caveat footer; two A4 pages per language).
- Tables use `<caption>`, `<th scope="col">`, `role="status"` live counts and labelled controls.

---

## QR code, poster PDFs and previews

Current QR target: `https://subham460.github.io/design-10/pharmacy/` (derived from `meta.siteUrl` +
`meta.recordPath` in `assets/js/data.js`).

Regeneration order (only needed if the URL, phone, licence data or poster design changes):

```bash
# 1. QR code (from the repo root) — writes qr-pharmacy.png and qr-pharmacy.svg
python3 tools/make-qr.py

# 2. Rebuild the pages so they reference the current assets
node tools/build.mjs

# 3. Serve locally, then render previews + PDFs from the live print views
python3 -m http.server 4173 &          # from the repo root
python3 tools/make-poster-assets.py    # writes 2 previews (~1588×2246) + 2 PDFs

# 4. Verify the QR decodes everywhere it is printed, plus PDF geometry and print output
python3 qa/verify_artifacts.py
```

`tools/make-poster-assets.py` waits for fonts, hides the print toolbar, screenshots each
`[data-poster-sheet]` to WebP for the record-page preview and prints the same page to PDF with
`prefer_css_page_size=True` so the PDF inherits the sheet’s exact A4 size.

Printing manually: open `/poster/` (or `/hi/poster/`), choose A4 portrait, scale **100%**, enable
background graphics, margins none. The toolbar and site header/footer do not print.

---

## Run locally

```bash
# from the repository root
python3 -m http.server 4173
# open http://127.0.0.1:4173/  (redirects to /pharmacy/)
```

The site is plain files; no Node modules are installed for deployment. Node 22+ is only needed for
the generator (`node tools/build.mjs`), Python 3 with Pillow/qrcode for the QR tool, and
Playwright + PyMuPDF for the poster/preview generator and the QA harness.

---

## QA

The harness lives in `qa/run_qa.py` (with `qa/package.json` for axe-core), and
`qa/verify_artifacts.py` verifies QR payloads and PDF geometry/print output.

**Latest local run (`http://127.0.0.1:4173`): 355 / 355 checks passed; 0 failed.**
**Latest production run (`https://subham460.github.io/design-10`): 355 / 355 checks passed; 0 failed.**
**Artifact verification (QR + PDFs + order print): 32 / 32 checks passed; 0 failed.**

Coverage:

- **Layout & runtime sweep** — 6 pages × 10 viewports (1440×900, 1280×800, 1024×768, 961×800,
  820×1180, 768×1024, 600×900, 390×844, 360×780, 320×680): status 200, no console errors, no page
  errors, no failed requests or ≥400 responses, no horizontal overflow or unclipped off-screen
  elements, one `<h1>`, landmarks, skip link, no duplicate IDs, no missing in-page anchors, all
  images loaded with alt text, all fonts loaded, no cookies and no local/session storage. Plus
  first-viewport licence block checks at every width and redirect checks for `/` and `/hi/`.
- **Content checks (EN + HI)** — licence identity, both pharmacists and registration numbers, photo
  alts, 28 stock rows with 20/6/2 status counts, dates and cadence phrases, indicative notice, exact
  price headers, 20 rows, 40 currency values matching `₹#.##`, DOM cell labels, definitions,
  effective date, poster actions, phone/tel/hours, demo labels and disclosures, canonical and
  `hreflang` triplets, localised title/description, Hindi phrases and untranslated identifiers.
- **Interaction** — filter buttons (counts 28 → 6 → 2 → 20 → 28), stock search, empty states and
  reset (stock + price), price search narrowing, live-region roles, mobile menu open/Escape/link
  click/same-page-link close and focus return, desktop nav visibility, skip link as first Tab stop
  with Enter → `#main`, language switch preserving `#price-list` in both directions, no JS errors
  during interaction.
- **axe-core 4.14** (WCAG 2 A/AA, 2.1 A/AA, 2.2 AA + best practice) on all six pages at 1440×900 and
  390×844 — **0 violations**.
- **Reduced motion** — float animation `none`, smooth scrolling `auto`, transitions collapsed.
- **Print** — print emulation on both poster pages and both order pages confirms site chrome and
  toolbar are hidden; live print-to-PDF yields one A4 page for each poster and a clean two-page
  transcript per language with the print-only header/URL/caveat footer.
- **Language switch matrix, order transcript checks, internal link/asset audit** (50 internal
  targets, all 200, all anchors present; the only external references are the demo `wa.me` contact
  link), all fonts/images/PDFs/QRs return 200.
- **QR decoding** (zxing-cpp) from `qr-pharmacy.png`, both rendered poster pages and both rendered
  PDFs at 150 dpi — all decode to `https://subham460.github.io/design-10/pharmacy/`; PDFs are one
  page at 595 × 842 pt (A4 portrait) and the order print output is clean A4 portrait in both
  languages.

Re-running the harness:

```bash
# once
pip install playwright pymupdf pillow zxing-cpp qrcode
python3 -m playwright install chromium
npm --prefix qa install

# build + serve, then in another shell
node tools/build.mjs
python3 -m http.server 4173 &
QA_BASE=http://127.0.0.1:4173 python3 qa/run_qa.py
QA_BASE=http://127.0.0.1:4173 python3 qa/verify_artifacts.py
```

Suites: `sweep`, `redirects`, `content`, `functional`, `axe`, `print`, `lang`, `order`, `assets`
(default runs all). Some assertions in the harness check demo-specific words (dates, counts, Hindi
phrases) — update those if the demo data changes. The QA sweep promotes lazy images to eager and
waits for them before measuring, so “broken image” results are deterministic.

---

## Deployment

The repository root is the site root. GitHub Pages serves from the `gh-pages` branch (the
`main:gh-pages` mirror), so both branches must be pushed after changes:

```bash
git push origin main
git push origin main:gh-pages
```

`.nojekyll` is present so Pages serves the files as-is. After pushing, check:

```bash
gh api repos/Subham460/design-10/pages --jq '{status, source}'
curl -sI https://subham460.github.io/design-10/pharmacy/ | head -1
```

If the deployment URL changes, update `meta.siteUrl` in `assets/js/data.js`, then regenerate the QR,
previews and PDFs as described above (the canonical, `hreflang`, `og:url`, sitemap and robots URLs
are derived from `siteUrl` automatically).

---

## Replacing the demo with a real pharmacy

1. Replace every placeholder in `assets/js/data.js`: identity, licences, contacts, pharmacists
   (with real consent dates and photos the pharmacists have agreed to publish), stock rows and
   prices. Keep ISO dates in the `meta` block and update them each week (the generator formats the
   labels).
2. Replace the two pharmacist photos with real images and update the photo disclosure copy in
   `content/i18n.mjs` (`pharm.photoNote`, `promo.ticks`, footer disclosure) so it no longer calls
   them stock images. Remove the “demo”/“sample”/“fictional” wording only when the data is real,
   and keep the placeholder-status statement for the corrections line accurate.
3. Verify the order transcript against the signed order; `content/order-transcript.mjs` is a
   convenience copy, not a facsimile.
4. Set `meta.siteUrl` to the real deployment URL (with the record path at `meta.recordPath`), then
   run the regeneration order: QR → build → previews/PDFs.
5. Re-run the QA harness and update its demo-specific assertions (counts, dates, wording).

---

## Fonts, licences and asset provenance

- **Bricolage Grotesque Variable** — SIL Open Font License 1.1
  (`assets/fonts/licenses/BricolageGrotesque-OFL.txt`)
- **Source Serif 4 Variable** — SIL Open Font License 1.1
  (`assets/fonts/licenses/SourceSerif4-OFL.txt`)
- **Noto Sans Devanagari Variable** — SIL Open Font License 1.1
  (`assets/fonts/licenses/NotoSansDevanagari-OFL.txt`)
- **Noto Serif Devanagari Variable** — SIL Open Font License 1.1
  (`assets/fonts/licenses/NotoSerifDevanagari-OFL.txt`)
- **Illustrations** (`hero-atlas.svg`, `stock-whale.svg`, `price-owl.svg`,
  `corrections-letter.svg`) and the **favicon** are original artwork drawn for this project.
  `price-owl.svg` and `stock-whale.svg` were drawn specifically for their sections; nothing is
  traced or sourced from third-party icon sets. Inline UI glyphs (chapter icons, spark, arrow,
  check, info, search) are hand-written SVG paths in `tools/build.mjs` or the JS modules.
- **Pharmacist photos** are licensed stock images used for illustration only; see the
  disclosure on every pharmacist card and in the footer.
- **QR code** is generated locally by `tools/make-qr.py`; no external QR image service is used.

All four fonts are self-hosted as WOFF2 in `assets/fonts/` and declared with `@font-face` in
`assets/css/base.css`.

---

## Notes and limitations

- The Hindi page’s order summary is an informal reading aid, not an official translation; the
  order text itself is always the verbatim English supplied. Hindi legal wording should be
  reviewed by the pharmacy’s counsel before a real deployment.
- The demo date labels intentionally show December 2026 / January 2027 because those are the ISO
  dates in `data.js`; they are not tied to the current system clock (so the record is reproducible
  and snapshot-testable). Update the ISO dates weekly in real use.
- The transcript’s five-column format table is wider than a phone screen by design (it reproduces
  the order’s table); it scrolls horizontally inside its own labelled, keyboard-focusable region and
  the page body itself never overflows.
- The stock search index includes both English and Hindi names; official medicine names are not
  translated, so Hindi search works with either script.
- Fonts are substituted as documented above because the brief’s named faces are not available under
  an accessible open licence.
- GitHub Pages must be enabled for the repository with `gh-pages` as the source; the `main` branch
  always holds the same generated files.

---

*Built as a static site with zero runtime dependencies. Public by design. Login-free. No tracking,
no cookies.*
