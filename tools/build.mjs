#!/usr/bin/env node
/* ==========================================================================
   Static site generator — Awadh Hospital Pharmacy public record
   "Cloud atlas in violet ink" visual direction (design-10)

   Zero dependencies. Reads:
     - assets/js/data.js             single source of record facts + ISO dates
     - content/i18n.mjs              English + Hindi copy dictionary
     - content/order-transcript.mjs  verbatim order text

   Writes plain HTML, robots.txt and sitemap.xml.
   Usage: node tools/build.mjs
   ========================================================================== */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dictionaries, hiOrderSummary, fmt } from '../content/i18n.mjs';
import { orderTranscriptHtml } from '../content/order-transcript.mjs';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..');

/* ---------- Load data.js (browser global) -------------------------------- */
const dataCode = fs.readFileSync(path.join(ROOT, 'assets/js/data.js'), 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(dataCode, sandbox, { filename: 'assets/js/data.js' });
const DATA = sandbox.window.PHARMACY_DATA;

const SITE = DATA.meta.siteUrl.endsWith('/') ? DATA.meta.siteUrl : DATA.meta.siteUrl + '/';
const RECORD_URL = SITE + DATA.meta.recordPath;
const abs = (p = '') => SITE + String(p).replace(/^\/+/, '');
const rel = (depth, p = '') => '../'.repeat(depth) + String(p).replace(/^\/+/, '');

/* ---------- Dates (derived only from ISO values in data.js) ------------- */
const dateObj = (iso) => new Date(iso + 'T00:00:00Z');
function dateLong(iso, lang) {
  return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  }).format(dateObj(iso));
}
function dateMedium(iso, lang) {
  return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  }).format(dateObj(iso));
}
function dateShort(iso, lang) {
  return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', lang === 'hi'
    ? { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }
    : { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }
  ).format(dateObj(iso));
}

const DATES = {
  stockLast: {
    iso: DATA.meta.stockLastUpdated,
    long: { en: dateLong(DATA.meta.stockLastUpdated, 'en'), hi: dateLong(DATA.meta.stockLastUpdated, 'hi') },
    short: { en: dateShort(DATA.meta.stockLastUpdated, 'en'), hi: dateShort(DATA.meta.stockLastUpdated, 'hi') }
  },
  stockNext: {
    iso: DATA.meta.stockNextRefresh,
    long: { en: dateLong(DATA.meta.stockNextRefresh, 'en'), hi: dateLong(DATA.meta.stockNextRefresh, 'hi') },
    short: { en: dateShort(DATA.meta.stockNextRefresh, 'en'), hi: dateShort(DATA.meta.stockNextRefresh, 'hi') }
  },
  priceEffective: {
    iso: DATA.meta.priceEffective,
    long: { en: dateLong(DATA.meta.priceEffective, 'en'), hi: dateLong(DATA.meta.priceEffective, 'hi') },
    short: { en: dateShort(DATA.meta.priceEffective, 'en'), hi: dateShort(DATA.meta.priceEffective, 'hi') }
  }
};

/* ---------- Helpers ------------------------------------------------------- */
const esc = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const norm = (value) => String(value ?? '').toLowerCase().replace(/\s+/g, ' ').trim();

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2
});
const money = (n) => inr.format(n);

const SPARK = '<svg class="spark" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 1c2.1 7.2 3.8 8.9 11 11-7.2 2.1-8.9 3.8-11 11-2.1-7.2-3.8-8.9-11-11 7.2-2.1 8.9-3.8 11-11Z"/></svg>';
const ARROW = '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 8h10M8.5 4l4 4-4 4"/></svg>';
const CHECK = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#7c3aed"/><path d="m6 10.3 2.6 2.6L14.2 7.3" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SEARCH_ICON = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="8.8" cy="8.8" r="5.6"/><path d="m13.1 13.1 3.8 3.8"/></svg>';
const INFO_ICON = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="7" stroke="currentColor" stroke-width="1.4"/><path d="M8 7.2v3.6M8 4.9v.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
const LOGO = (size = 38) => `<svg class="logo-mark" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true"><defs><linearGradient id="lg-${size}" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse"><stop stop-color="#a78bfa"/><stop offset=".55" stop-color="#7c3aed"/><stop offset="1" stop-color="#5b21b6"/></linearGradient></defs><rect x="3" y="3" width="58" height="58" rx="19" fill="url(#lg-${size})"/><rect x="6.5" y="6.5" width="51" height="51" rx="15.5" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.5"/><path d="M32 15c2.4 8.6 6.4 12.6 15 15-8.6 2.4-12.6 6.4-15 15-2.4-8.6-6.4-12.6-15-15 8.6-2.4 12.6-6.4 15-15Z" fill="#fff"/><circle cx="45.5" cy="45" r="3.4" fill="#fde3cf"/><circle cx="19.5" cy="45.5" r="2.4" fill="#c4b5fd"/></svg>`;

const CHAPTER_ICONS = [
  /* Licence — a scroll with a wax star */
  `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true"><path d="M16 10h22a4 4 0 0 1 4 4v25H16a4 4 0 0 0-4 4V14a4 4 0 0 1 4-4Z" fill="#fffaf0" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 43a4 4 0 0 0 4 4h26a4 4 0 0 0 4-4v-1H12v1Z" fill="#e7e6f4" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M21 19h12M21 25h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="36" cy="34" r="7" fill="#7c3aed" stroke="currentColor" stroke-width="2"/><path d="M36 29.5c.8 2.7 2.2 4.1 5 5-2.8.9-4.2 2.3-5 5-.8-2.7-2.2-4.1-5-5 2.8-.9 4.2-2.3 5-5Z" fill="#fff"/></svg>`,
  /* Pharmacists — a mortar, pestle and leaf */
  `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true"><path d="M13 27h26c0 9-5.5 16-13 16s-13-7-13-16Z" fill="#fffaf0" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M26 43v4M18 48h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="m32 17 9 15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M35 10c5-1 8 2 8 6-5 1-8-1-8-6Z" fill="#a7f3d0" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M21 34c2-3 4-4 6-5M29 35c0-2 0-4-1-6" stroke="#7c3aed" stroke-width="2" stroke-linecap="round"/><circle cx="18" cy="33" r="2.4" fill="#f9a8d4"/></svg>`,
  /* Weekly stock — capsule, bottle and leaf */
  `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true"><rect x="8" y="10" width="22" height="11" rx="5.5" transform="rotate(-28 8 10)" fill="#fffaf0" stroke="currentColor" stroke-width="2"/><path d="M15.8 10.9 25 16.2" stroke="currentColor" stroke-width="2"/><rect x="30" y="22" width="17" height="23" rx="5" fill="#fde3cf" stroke="currentColor" stroke-width="2"/><rect x="34.5" y="15" width="8" height="8" rx="2" fill="#a5b4fc" stroke="currentColor" stroke-width="2"/><path d="M36 32h5M36 37h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 36c6 8 15 10 22 7-2-6-7-9-13-8" fill="#b9ecd8" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 36c7 0 12 2 17 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  /* Price list — a hand-drawn balance */
  `<svg viewBox="0 0 56 56" fill="none" aria-hidden="true"><path d="M28 12v32M18 46h20M10 22h36" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="28" cy="20" r="4" fill="#f8c57a" stroke="currentColor" stroke-width="2"/><path d="M10 22 4 34M10 22l6 12M46 22l-6 12M46 22l6 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M4 34h12c-1 5-4 7-6 7s-5-2-6-7ZM40 34h12c-1 5-4 7-6 7s-5-2-6-7Z" fill="#fffaf0" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M24 36h8v4h-8z" fill="#a7f3d0" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`
];

/* ---------- Derived record facts ----------------------------------------- */
const ID = DATA.identity;
const CONTACT = DATA.contacts;
const PHONE_TEL = CONTACT.phoneHref;
const PHONE_TEXT = CONTACT.phoneDisplay;
const statusCounts = DATA.stock.reduce((acc, item) => {
  acc[item.status] = (acc[item.status] || 0) + 1;
  return acc;
}, {});
const COUNTS = { all: DATA.stock.length, in: statusCounts.in || 0, low: statusCounts.low || 0, out: statusCounts.out || 0 };
const PRICE_COUNT = DATA.prices.length;

const URL_LINES = (() => {
  const u = new URL(RECORD_URL);
  const segments = u.pathname.split('/').filter(Boolean);
  const lines = [u.origin];
  segments.forEach((segment, index) => {
    const last = index === segments.length - 1;
    lines.push('/' + segment + (last && RECORD_URL.endsWith('/') ? '/' : ''));
  });
  return lines;
})();

/* ---------- Page registry ------------------------------------------------ */
const PAGES = {
  record: {
    en: { out: 'pharmacy/index.html', canonical: SITE + 'pharmacy/', alt: 'hi/pharmacy/' },
    hi: { out: 'hi/pharmacy/index.html', canonical: SITE + 'hi/pharmacy/', alt: 'pharmacy/' }
  },
  poster: {
    en: { out: 'poster/index.html', canonical: SITE + 'poster/', alt: 'hi/poster/' },
    hi: { out: 'hi/poster/index.html', canonical: SITE + 'hi/poster/', alt: 'poster/' }
  },
  order: {
    en: { out: 'order/index.html', canonical: SITE + 'order/', alt: 'hi/order/' },
    hi: { out: 'hi/order/index.html', canonical: SITE + 'hi/order/', alt: 'order/' }
  }
};
const depthOf = (out) => out.split('/').length - 1;
const dirOf = (out) => out.replace(/index\.html$/, '');

/* ---------- Head --------------------------------------------------------- */
function renderHead({ lang, kind, depth }) {
  const t = dictionaries[lang];
  const page = PAGES[kind];
  const self = page[lang];
  const title = kind === 'record' ? t.meta.recordTitle : kind === 'poster' ? t.meta.posterTitle : t.meta.orderTitle;
  const desc = kind === 'record' ? t.meta.recordDesc : kind === 'poster' ? t.meta.posterDesc : t.meta.orderDesc;
  const cssKind = kind;
  const hiPreload = lang === 'hi'
    ? `\n  <link rel="preload" href="${rel(depth, 'assets/fonts/NotoSansDevanagari-Variable.woff2')}" as="font" type="font/woff2" crossorigin>\n  <link rel="preload" href="${rel(depth, 'assets/fonts/NotoSerifDevanagari-Variable.woff2')}" as="font" type="font/woff2" crossorigin>`
    : '';
  return `<!doctype html>
<html lang="${t.htmlLang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; font-src 'self'; base-uri 'self'; form-action 'none'">
  <meta name="color-scheme" content="light">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${self.canonical}">
  <link rel="alternate" hreflang="en-IN" href="${page.en.canonical}">
  <link rel="alternate" hreflang="hi" href="${page.hi.canonical}">
  <link rel="alternate" hreflang="x-default" href="${page.en.canonical}">
  <meta name="theme-color" content="#f1f2f9">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(ID.name)} — ${esc(t.brand.sub)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${self.canonical}">
  <meta property="og:locale" content="${t.ogLocale}">
  <meta property="og:image" content="${abs('assets/img/' + (lang === 'hi' ? 'poster-preview-hi.webp' : 'poster-preview.webp'))}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${rel(depth, 'assets/img/favicon.svg')}" type="image/svg+xml">
  <link rel="preload" href="${rel(depth, 'assets/fonts/BricolageGrotesque-Variable.woff2')}" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${rel(depth, 'assets/fonts/SourceSerif4-Variable.woff2')}" as="font" type="font/woff2" crossorigin>${hiPreload}
  <link rel="stylesheet" href="${rel(depth, 'assets/css/base.css')}">
  <link rel="stylesheet" href="${rel(depth, 'assets/css/' + cssKind + '.css')}">
</head>`;
}

/* ---------- Header ------------------------------------------------------- */
function renderHeader({ lang, kind, depth }) {
  const t = dictionaries[lang];
  const isRecord = kind === 'record';
  const recBase = isRecord ? '' : rel(depth, lang === 'hi' ? 'hi/pharmacy/' : 'pharmacy/');
  const homeHref = isRecord ? '#top' : recBase;
  const anchors = [
    ['licence', t.nav.licence],
    ['pharmacists', t.nav.pharmacists],
    ['stock', t.nav.stock],
    ['price-list', t.nav.prices],
    ['poster', t.nav.poster]
  ];
  const navLinks = anchors.map(([id, label]) =>
    `<a class="primary-nav__link" href="${isRecord ? '#' + id : recBase + '#' + id}">${esc(label)}</a>`
  ).join('\n        ');

  const selfPage = PAGES[kind][lang];
  const otherLang = lang === 'en' ? 'hi' : 'en';
  const other = PAGES[kind][otherLang];
  const altHref = rel(depth, other.out.replace(/index\.html$/, ''));
  const selfHref = rel(depth, dirOf(selfPage.out));

  const langSwitch = `<div class="lang-switch" role="group" aria-label="${esc(t.a11y.language)}">
        ${lang === 'en'
          ? `<a class="lang-switch__link is-active" href="${selfHref}" lang="en" hreflang="en-IN" aria-current="true" aria-label="${esc(t.lang.enShort)} — ${esc(t.lang.enSwitch)}">${esc(t.lang.enShort)}</a>
        <a class="lang-switch__link" href="${altHref}" lang="hi" hreflang="hi" aria-label="${esc(t.lang.hiShort)} — ${esc(t.lang.hiSwitch)}" data-lang-link data-base="${altHref}">${esc(t.lang.hiShort)}</a>`
          : `<a class="lang-switch__link" href="${altHref}" lang="en" hreflang="en-IN" aria-label="${esc(t.lang.enShort)} — ${esc(t.lang.enSwitch)}" data-lang-link data-base="${altHref}">${esc(t.lang.enShort)}</a>
        <a class="lang-switch__link is-active" href="${selfHref}" lang="hi" hreflang="hi" aria-current="true" aria-label="${esc(t.lang.hiShort)} — ${esc(t.lang.hiSwitch)}">${esc(t.lang.hiShort)}</a>`}
      </div>`;

  const cta = isRecord
    ? `<a class="btn btn--primary btn--sm header__cta" href="${PHONE_TEL}">${esc(t.nav.call)}</a>`
    : `<a class="btn btn--primary btn--sm header__cta" href="${recBase}">${esc(t.nav.publicRecord)}</a>`;

  const mobileLinks = anchors.map(([id, label]) =>
    `<a class="mobile-menu__link" href="${recBase}#${id}">${esc(label)}<span aria-hidden="true">↗</span></a>`
  ).join('\n          ');
  const orderHref = rel(depth, lang === 'hi' ? 'hi/order/' : 'order/');

  return `<header class="site-header" data-header>
  <div class="header-shell">
    <div class="header__inner">
      <a class="brand" href="${homeHref}">
        ${LOGO(38)}
        <span class="brand__text">
          <span class="brand__name">${esc(ID.shortName)}</span>
          <span class="brand__sub">${esc(t.brand.sub)} · Lucknow</span>
        </span>
      </a>
      <nav class="primary-nav" aria-label="${esc(t.a11y.primaryNav)}">
        ${navLinks}
      </nav>
      <div class="header__tools">
        ${langSwitch}
        ${cta}
        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-menu" aria-label="${esc(t.a11y.openMenu)}" data-label-open="${esc(t.a11y.openMenu)}" data-label-close="${esc(t.a11y.closeMenu)}" data-menu-toggle>
          <span class="menu-toggle__bars" aria-hidden="true"></span>
        </button>
      </div>
    </div>
    <div class="mobile-menu" id="site-menu" hidden>
      <nav class="mobile-menu__nav" aria-label="${esc(t.a11y.mobileNav)}">
          ${mobileLinks}
          <a class="mobile-menu__link" href="${orderHref}">${esc(t.nav.order)}<span aria-hidden="true">↗</span></a>
      </nav>
      <div class="mobile-menu__foot">
        <a class="btn btn--primary" href="${PHONE_TEL}">${esc(t.nav.call)} · ${esc(PHONE_TEXT)}</a>
        <a class="btn btn--secondary" href="${homeHref}">${esc(t.nav.publicRecord)}</a>
      </div>
    </div>
  </div>
</header>`;
}

/* ---------- Footer ------------------------------------------------------- */
function renderFooter({ lang, kind, depth }) {
  const t = dictionaries[lang];
  const isRecord = kind === 'record';
  const recBase = isRecord ? '' : rel(depth, lang === 'hi' ? 'hi/pharmacy/' : 'pharmacy/');
  const anchorHref = (id) => (isRecord ? '#' + id : recBase + '#' + id);
  const posterHref = rel(depth, lang === 'hi' ? 'hi/poster/' : 'poster/');
  const orderHref = rel(depth, lang === 'hi' ? 'hi/order/' : 'order/');
  const pdfEn = rel(depth, 'assets/downloads/awadh-counter-poster-a4.pdf');
  const pdfHi = rel(depth, 'assets/downloads/awadh-counter-poster-hi-a4.pdf');
  const qrPng = rel(depth, 'assets/img/qr-pharmacy.png');
  const enRecord = rel(depth, 'pharmacy/');
  const hiRecord = rel(depth, 'hi/pharmacy/');

  return `<footer class="site-footer">
  <div class="footer-orbit" aria-hidden="true"><span></span><span></span><span></span></div>
  <div class="container">
    <div class="footer__top">
      <div class="footer__brand">
        <a class="footer__logo" href="${isRecord ? '#top' : recBase}">${LOGO(44)}<span>${esc(ID.name)}</span></a>
        <p class="footer__tagline">${esc(t.footer.tagline)}</p>
        <p class="footer__tag"><span class="tag tag--dark">${esc(t.brand.demoSample)}</span></p>
      </div>
      <div class="footer__cols">
        <div class="footer__col">
          <h2 class="footer__heading">${esc(t.footer.col.record)}</h2>
          <ul class="footer__list">
            <li><a href="${anchorHref('licence')}">${esc(t.nav.licence)}</a></li>
            <li><a href="${anchorHref('pharmacists')}">${esc(t.nav.pharmacists)}</a></li>
            <li><a href="${anchorHref('stock')}">${esc(t.nav.stock)}</a></li>
            <li><a href="${anchorHref('price-list')}">${esc(t.nav.prices)}</a></li>
            <li><a href="${anchorHref('corrections')}">${esc(t.footer.links.corrections)}</a></li>
          </ul>
        </div>
        <div class="footer__col">
          <h2 class="footer__heading">${esc(t.footer.col.resources)}</h2>
          <ul class="footer__list">
            <li><a href="${posterHref}">${esc(t.footer.links.printPoster)}</a></li>
            <li><a href="${pdfEn}" download>${esc(t.footer.links.posterPdfEn)}</a></li>
            <li><a href="${pdfHi}" download>${esc(t.footer.links.posterPdfHi)}</a></li>
            <li><a href="${orderHref}">${esc(t.footer.links.order)}</a></li>
            <li><a href="${qrPng}" download>${esc(t.footer.links.qr)}</a></li>
          </ul>
        </div>
        <div class="footer__col">
          <h2 class="footer__heading">${esc(t.footer.col.contact)}</h2>
          <ul class="footer__list">
            <li><a href="${PHONE_TEL}">${esc(PHONE_TEXT)}</a></li>
            <li><a href="mailto:${esc(CONTACT.email)}">${esc(CONTACT.email.split('@')[0])}@<wbr>${esc(CONTACT.email.split('@')[1] || '')}</a></li>
            <li><a href="${esc(CONTACT.whatsapp)}" rel="noopener noreferrer">${esc(t.corrections.whatsapp)}</a></li>
            <li><span class="footer__muted">${esc(t.corrections.hours)}</span></li>
          </ul>
        </div>
        <div class="footer__col">
          <h2 class="footer__heading">${esc(t.footer.col.language)}</h2>
          <ul class="footer__list">
            <li><a href="${enRecord}" lang="en" hreflang="en-IN">${esc(t.lang.enName)}</a></li>
            <li><a href="${hiRecord}" lang="hi" hreflang="hi">${esc(t.lang.hiName)}</a></li>
            <li><a href="${orderHref}">${esc(t.footer.links.order)}</a></li>
          </ul>
        </div>
      </div>
    </div>
    <div class="footer__disclosure">
      <p class="footer__disclosure-title">${SPARK} ${esc(t.footer.disclosureTitle)}</p>
      <div>
        <p class="footer__disclosure-text">${esc(t.footer.disclosure)}</p>
        <p class="footer__disclosure-text">${esc(t.footer.orderNote)}</p>
      </div>
    </div>
    <div class="footer__bottom">
      <span>© 2026 ${esc(ID.name)} · ${esc(t.footer.rights)}</span>
      <span class="footer__built">${SPARK} ${esc(t.footer.built)}</span>
    </div>
  </div>
</footer>`;
}

/* ---------- Record: hero + identity ------------------------------------- */
function renderIdentity(t) {
  const licences = ID.licences.map((licence) =>
    `<li><span class="licence-list__form">${esc(licence.form)}</span><span class="licence-list__num">${esc(licence.number)}</span></li>`
  ).join('');
  return `<aside class="identity" id="licence" aria-labelledby="licence-title">
        <div class="identity__bar">
          <p class="eyebrow" id="licence-title">${SPARK} ${esc(t.identity.eyebrow)}</p>
          <span class="tag tag--demo"><span class="tag__dot" aria-hidden="true"></span>${esc(t.identity.demoTag)}</span>
        </div>
        <dl class="identity__grid">
          <div class="identity__cell identity__cell--name">
            <dt>${esc(t.identity.nameLabel)}</dt>
            <dd class="identity__name">${esc(ID.name)}</dd>
          </div>
          <div class="identity__cell identity__cell--holder">
            <dt>${esc(t.identity.holderLabel)}</dt>
            <dd>${esc(ID.licenceHolder)}</dd>
          </div>
          <div class="identity__cell identity__cell--licences">
            <dt>${esc(t.identity.licencesLabel)}</dt>
            <dd><ul class="licence-list">${licences}</ul></dd>
          </div>
          <div class="identity__cell identity__cell--address">
            <dt>${esc(t.identity.addressLabel)}</dt>
            <dd class="identity__address">${esc(ID.address)}</dd>
          </div>
        </dl>
      </aside>`;
}

function renderHero({ t, depth }) {
  const titleB = t.hero.titleB ? ` ${esc(t.hero.titleB)}` : '';
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="hero__art" aria-hidden="true">
      <img src="${rel(depth, 'assets/img/illustrations/hero-atlas.svg')}" width="1440" height="760" alt="" fetchpriority="high">
    </div>
    <div class="container hero__inner">
      <div class="hero__copy">
        <p class="eyebrow hero__eyebrow">${SPARK} ${esc(t.hero.eyebrow)}</p>
        <h1 class="t-display hero__title" id="hero-title">${esc(t.hero.titleA)} <span class="hero__accent">${esc(t.hero.titleMark)}</span>${titleB}</h1>
        <p class="t-lede hero__lede">${esc(t.hero.lede)}</p>
        <div class="hero__actions">
          <a class="btn btn--primary btn--lg" href="#stock">${esc(t.hero.ctaStock)} ${ARROW}</a>
          <a class="btn btn--outline btn--lg" href="#price-list">${esc(t.hero.ctaPrices)}</a>
        </div>
      </div>
      ${renderIdentity(t)}
      <ul class="hero__meta" aria-label="${esc(t.eyebrowMeta || 'Record promises')}">
        ${t.hero.meta.map((item) => `<li>${CHECK}<span>${esc(item)}</span></li>`).join('')}
      </ul>
    </div>
  </section>`;
}

/* ---------- Record: chapters -------------------------------------------- */
function renderChapters(t) {
  const tints = ['lavender', 'sky', 'peach', 'mint'];
  const cards = t.explore.cards.map((card, i) => `<a class="chapter-card chapter-card--${tints[i]}" href="${card.href}">
        <span class="chapter-card__top">
          <span class="chapter-card__num">${esc(card.num)}</span>
          <span class="chapter-card__doodle" aria-hidden="true">${CHAPTER_ICONS[i]}</span>
        </span>
        <span class="eyebrow chapter-card__kicker">${esc(card.kicker)}</span>
        <span class="chapter-card__title">${esc(card.title)}</span>
        <span class="chapter-card__text">${esc(fmt(card.text, { stockCount: COUNTS.all, priceCount: PRICE_COUNT }))}</span>
        <span class="chapter-card__cta">${esc(card.cta)} ${ARROW}</span>
      </a>`).join('\n      ');
  return `<section class="chapters" aria-labelledby="chapters-title">
    <div class="container">
      <header class="chapters__head">
        <div>
          <p class="eyebrow">${SPARK} ${esc(t.explore.eyebrow)}</p>
          <h2 class="t-heading chapters__title" id="chapters-title">${esc(t.explore.title)}</h2>
        </div>
        <p class="chapters__lede">${esc(t.explore.lede)}</p>
      </header>
      <div class="chapter-grid">
      ${cards}
      </div>
    </div>
  </section>`;
}

/* ---------- Shared section head ----------------------------------------- */
function sectionHead({ eyebrow, title, lede, id }) {
  return `<header class="section-head">
        <div class="section-head__copy">
          <p class="eyebrow">${SPARK} ${esc(eyebrow)}</p>
          <h2 class="t-heading section-head__title" id="${id}">${esc(title)}</h2>
        </div>
        <div class="section-head__side">
          <span class="section-head__rule" aria-hidden="true"></span>
          <p class="section-head__lede">${esc(lede)}</p>
        </div>
      </header>`;
}

/* ---------- Record: pharmacists ----------------------------------------- */
function renderPharmacists({ t, depth }) {
  const cards = DATA.pharmacists.map((person) => {
    const role = t.pharm.roles[person.roleKey] || person.roleKey;
    const alt = fmt(t.pharm.altTemplate, { name: person.name, role });
    return `<article class="pharm-card">
          <div class="pharm-card__portrait">
            <img class="pharm-card__photo" src="${rel(depth, person.photo)}" width="${person.photoWidth}" height="${person.photoHeight}" loading="lazy" decoding="async" alt="${esc(alt)}">
          </div>
          <div class="pharm-card__body">
            <span class="role-pill">${SPARK} ${esc(role)}</span>
            <h3 class="t-subheading pharm-card__name">${esc(person.name)}</h3>
            <dl class="pharm-card__meta">
              <div>
                <dt>${esc(t.pharm.regLabel)}</dt>
                <dd class="pharm-card__reg">${esc(person.registration)}</dd>
              </div>
              <div>
                <dt>${esc(t.pharm.consentLabel)}</dt>
                <dd><time datetime="${esc(person.consentDate)}">${esc(dateMedium(person.consentDate, t.htmlLang === 'hi' ? 'hi' : 'en'))}</time></dd>
              </div>
            </dl>
            <p class="pharm-card__note">${INFO_ICON} ${esc(t.pharm.photoNote)}</p>
          </div>
        </article>`;
  }).join('\n        ');
  return `<section class="section section--pharmacists" id="pharmacists" aria-labelledby="pharmacists-title">
    <div class="container">
      ${sectionHead({ eyebrow: t.pharm.eyebrow, title: t.pharm.title, lede: t.pharm.lede, id: 'pharmacists-title' })}
      <div class="pharm-grid">
        ${cards}
      </div>
    </div>
  </section>`;
}

/* Search blobs include both languages so visitors can search in either script */
function stockSearchBlob(item) {
  const en = dictionaries.en;
  const hi = dictionaries.hi;
  return norm([
    item.name, item.nameHi, item.form, item.formHi,
    en.stock.categories[item.categoryKey], hi.stock.categories[item.categoryKey],
    en.stock.status[item.status], hi.stock.status[item.status]
  ].filter(Boolean).join(' '));
}
function priceSearchBlob(row) {
  return norm([row.manufacturer, row.brand, row.generic].join(' '));
}

/* ---------- Record: weekly stock ---------------------------------------- */
function renderStock({ t, lang, depth }) {
  const isHi = lang === 'hi';
  const rows = DATA.stock.map((item) => {
    const name = isHi && item.nameHi ? item.nameHi : item.name;
    const form = isHi && item.formHi ? item.formHi : item.form;
    const category = t.stock.categories[item.categoryKey] || item.categoryKey;
    const status = t.stock.status[item.status];
    return `<tr data-status="${esc(item.status)}" data-search="${esc(stockSearchBlob(item))}">
                <td class="cell--name">
                  <span class="cell-label">${esc(t.stock.col.medicine)}</span>
                  <span class="cell-value">
                    <span class="stock-name">${esc(name)}</span>
                    <span class="stock-form">${esc(form)}</span>
                  </span>
                </td>
                <td class="cell--cat">
                  <span class="cell-label">${esc(t.stock.col.category)}</span>
                  <span class="cell-value stock-cat">${esc(category)}</span>
                </td>
                <td class="cell--status">
                  <span class="cell-label">${esc(t.stock.col.status)}</span>
                  <span class="status status--${esc(item.status)}"><span class="status__dot" aria-hidden="true"></span>${esc(status)}</span>
                </td>
              </tr>`;
  }).join('\n              ');

  const filterButtons = [
    ['all', t.stock.all, COUNTS.all],
    ['in', t.stock.status.in, COUNTS.in],
    ['low', t.stock.status.low, COUNTS.low],
    ['out', t.stock.status.out, COUNTS.out]
  ].map(([value, label, count], index) =>
    `<button class="filter${index === 0 ? ' is-active' : ''}" type="button" data-stock-filter="${value}" aria-pressed="${index === 0 ? 'true' : 'false'}">${esc(label)} <span class="filter__count" aria-hidden="true">${count}</span></button>`
  ).join('\n            ');

  const caption = fmt(t.stock.caption, { date: DATES.stockLast.long[lang], count: COUNTS.all });
  const countAll = fmt(t.stock.allCount, { total: COUNTS.all });
  const countInitial = fmt(t.stock.count, { shown: COUNTS.all, total: COUNTS.all });

  return `<section class="section section--stock" id="stock" aria-labelledby="stock-title">
    <div class="stock-band">
      <div class="stock-band__stars" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="container stock-band__inner">
        <div class="stock-band__copy">
          <p class="eyebrow eyebrow--ink">${SPARK} ${esc(t.stock.eyebrow)}</p>
          <h2 class="t-heading stock-band__title" id="stock-title">${esc(t.stock.title)}</h2>
          <span class="rule rule--ink" aria-hidden="true"></span>
          <p class="stock-band__lede">${esc(t.stock.lede)}</p>
        </div>
        <div class="stock-band__art" aria-hidden="true">
          <img src="${rel(depth, 'assets/img/illustrations/stock-whale.svg')}" width="560" height="440" alt="" loading="lazy" decoding="async">
        </div>
      </div>
    </div>

    <div class="container stock-body">
      <div class="stock-meta">
        <div class="date-card">
          <p class="eyebrow">${esc(t.stock.lastUpdated)}</p>
          <p class="date-card__date"><time datetime="${DATES.stockLast.iso}">${esc(DATES.stockLast.long[lang])}</time></p>
          <p class="date-card__meta">${esc(t.stock.cadence)}</p>
        </div>
        <div class="date-card">
          <p class="eyebrow">${esc(t.stock.nextRefresh)}</p>
          <p class="date-card__date"><time datetime="${DATES.stockNext.iso}">${esc(DATES.stockNext.long[lang])}</time></p>
          <p class="date-card__meta">${esc(t.stock.cadence)}</p>
        </div>
        <div class="notice">
          <span class="notice__icon" aria-hidden="true">${INFO_ICON}</span>
          <div>
            <p class="notice__title">${esc(t.stock.noticeTitle)}</p>
            <p>${esc(t.stock.noticeBefore)} <a class="inline-phone" href="${PHONE_TEL}">${esc(PHONE_TEXT)}</a>${esc(t.stock.noticeAfter)}</p>
          </div>
        </div>
      </div>

      <div class="table-tools">
        <div class="field field--search">
          <label class="field__label" for="stock-search">${esc(t.stock.searchLabel)}</label>
          <div class="search">
            ${SEARCH_ICON}
            <input id="stock-search" type="search" placeholder="${esc(t.stock.searchPlaceholder)}" autocomplete="off" spellcheck="false" data-stock-search aria-controls="stock-table">
          </div>
        </div>
        <div class="filters" role="group" aria-label="${esc(t.stock.filterLabel)}">
            ${filterButtons}
        </div>
      </div>

      <div class="result-bar">
        <p class="result-count" role="status" aria-live="polite" data-stock-count data-template="${esc(t.stock.count)}" data-all="${esc(countAll)}">${esc(countInitial)}</p>
      </div>

      <div class="table-wrap table-wrap--stock" role="region" aria-label="${esc(caption)}" tabindex="0">
        <table class="data-table stock-table" id="stock-table" data-stock-table>
          <caption class="sr-only">${esc(caption)}</caption>
          <thead>
            <tr>
              <th scope="col">${esc(t.stock.col.medicine)}</th>
              <th scope="col">${esc(t.stock.col.category)}</th>
              <th scope="col">${esc(t.stock.col.status)}</th>
            </tr>
          </thead>
          <tbody>
              ${rows}
          </tbody>
        </table>
      </div>

      <div class="empty" data-stock-empty hidden>
        <span class="empty__art" aria-hidden="true">${SPARK}</span>
        <p class="empty__title">${esc(t.stock.emptyTitle)}</p>
        <p data-empty-text data-template="${esc(t.stock.emptyText)}">${esc(fmt(t.stock.emptyText, { total: COUNTS.all }))}</p>
        <button class="btn btn--outline btn--sm" type="button" data-stock-reset>${esc(t.stock.clear)}</button>
      </div>

      <p class="footnote">${INFO_ICON} <span>${esc(t.stock.note)} <a class="inline-phone" href="${PHONE_TEL}">${esc(PHONE_TEXT)}</a></span></p>
    </div>
  </section>`;
}

/* ---------- Record: hospital price list --------------------------------- */
function renderPriceList({ t, lang, depth }) {
  const rows = DATA.prices.map((row) => `<tr data-search="${esc(priceSearchBlob(row))}">
                <td class="cell--manufacturer">
                  <span class="cell-label">${esc(t.price.col.manufacturer)}</span>
                  <span class="cell-value">${esc(row.manufacturer)}</span>
                </td>
                <td class="cell--brand">
                  <span class="cell-label">${esc(t.price.col.brand)}</span>
                  <span class="cell-value price-brand">${esc(row.brand)}</span>
                </td>
                <td class="cell--generic">
                  <span class="cell-label">${esc(t.price.col.generic)}</span>
                  <span class="cell-value price-generic">${esc(row.generic)}</span>
                </td>
                <td class="cell--ptr">
                  <span class="cell-label">${esc(t.price.col.ptr)}</span>
                  <span class="cell-value price-value">${esc(money(row.ptr))}</span>
                </td>
                <td class="cell--ptc">
                  <span class="cell-label">${esc(t.price.col.ptc)}</span>
                  <span class="cell-value price-value">${esc(money(row.ptc))}</span>
                </td>
              </tr>`).join('\n              ');

  const caption = fmt(t.price.caption, { date: DATES.priceEffective.long[lang] });
  const countInitial = fmt(t.price.count, { shown: PRICE_COUNT, total: PRICE_COUNT });
  const countAll = fmt(t.price.allCount, { total: PRICE_COUNT });

  return `<section class="section section--prices" id="price-list" aria-labelledby="price-title">
    <div class="container">
      <div class="price-head">
        <div class="price-head__copy">
          <p class="eyebrow">${SPARK} ${esc(t.price.eyebrow)}</p>
          <h2 class="t-heading price-head__title" id="price-title">${esc(t.price.title)}</h2>
          <span class="rule" aria-hidden="true"></span>
          <p class="price-head__lede">${esc(t.price.lede)}</p>
        </div>
        <div class="price-head__art" aria-hidden="true">
          <img src="${rel(depth, 'assets/img/illustrations/price-owl.svg')}" width="500" height="430" alt="" loading="lazy" decoding="async">
        </div>
      </div>

      <div class="price-panel">
        <div class="defs">
          <div class="def">
            <span class="def__abbr" aria-hidden="true">${esc(t.price.ptrAbbr)}</span>
            <div>
              <h3 class="def__title">${esc(t.price.ptrLabel)}</h3>
              <p>${esc(t.price.ptrDef)}</p>
            </div>
          </div>
          <div class="def">
            <span class="def__abbr def__abbr--alt" aria-hidden="true">${esc(t.price.ptcAbbr)}</span>
            <div>
              <h3 class="def__title">${esc(t.price.ptcLabel)}</h3>
              <p>${esc(t.price.ptcDef)}</p>
            </div>
          </div>
        </div>

        <div class="price-meta">
          <div class="date-card date-card--inline">
            <p class="eyebrow">${esc(t.price.effective)}</p>
            <p class="date-card__date"><time datetime="${DATES.priceEffective.iso}">${esc(DATES.priceEffective.long[lang])}</time></p>
          </div>
          <div class="price-demo">
            <span class="price-demo__mark" aria-hidden="true">${SPARK}</span>
            <p><strong>${esc(t.price.demoTitle)}</strong> ${esc(fmt(t.price.demoText, { count: PRICE_COUNT }))}</p>
          </div>
        </div>

        <div class="table-tools">
          <div class="field field--search">
            <label class="field__label" for="price-search">${esc(t.price.searchLabel)}</label>
            <div class="search">
              ${SEARCH_ICON}
              <input id="price-search" type="search" placeholder="${esc(t.price.searchPlaceholder)}" autocomplete="off" spellcheck="false" data-price-search aria-controls="price-table">
            </div>
          </div>
        </div>

        <div class="result-bar">
          <p class="result-count" role="status" aria-live="polite" data-price-count data-template="${esc(t.price.count)}" data-all="${esc(countAll)}">${esc(countInitial)}</p>
        </div>

        <div class="table-wrap table-wrap--prices" role="region" aria-label="${esc(caption)}" tabindex="0">
          <table class="data-table price-table" id="price-table" data-price-table>
            <caption class="sr-only">${esc(caption)}</caption>
            <thead>
              <tr>
                <th scope="col">${esc(t.price.col.manufacturer)}</th>
                <th scope="col">${esc(t.price.col.brand)}</th>
                <th scope="col">${esc(t.price.col.generic)}</th>
                <th scope="col">${esc(t.price.col.ptr)}</th>
                <th scope="col">${esc(t.price.col.ptc)}</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
        </div>

        <div class="empty" data-price-empty hidden>
          <span class="empty__art" aria-hidden="true">${SPARK}</span>
          <p class="empty__title">${esc(t.price.emptyTitle)}</p>
          <p data-empty-text data-template="${esc(t.price.emptyText)}">${esc(fmt(t.price.emptyText, { total: PRICE_COUNT }))}</p>
          <button class="btn btn--outline btn--sm" type="button" data-price-reset>${esc(t.price.clear)}</button>
        </div>

        <p class="footnote">${INFO_ICON} <span>${esc(t.price.note)} ${esc(t.price.confirmBefore)} <a class="inline-phone" href="${PHONE_TEL}">${esc(PHONE_TEXT)}</a>${esc(t.price.confirmAfter)}</span></p>
      </div>
    </div>
  </section>`;
}

/* ---------- Record: counter poster promo -------------------------------- */
function renderPromo({ t, lang, depth }) {
  const isHi = lang === 'hi';
  const previewSrc = rel(depth, 'assets/img/' + (isHi ? 'poster-preview-hi.webp' : 'poster-preview.webp'));
  const pdfHref = rel(depth, 'assets/downloads/' + (isHi ? 'awadh-counter-poster-hi-a4.pdf' : 'awadh-counter-poster-a4.pdf'));
  const printHref = rel(depth, isHi ? 'hi/poster/' : 'poster/');
  const ticks = t.promo.ticks.map((item) => `<li>${CHECK}<span>${esc(item)}</span></li>`).join('');
  return `<section class="section section--promo" id="poster" aria-labelledby="poster-title">
    <div class="container">
      <div class="poster-promo">
        <div class="poster-promo__glow" aria-hidden="true"></div>
        <div class="poster-promo__copy">
          <p class="eyebrow eyebrow--light">${SPARK} ${esc(t.promo.eyebrow)}</p>
          <h2 class="t-heading poster-promo__title" id="poster-title">${esc(t.promo.title)}</h2>
          <p class="poster-promo__lede">${esc(t.promo.lede)}</p>
          <ul class="ticks">${ticks}</ul>
          <div class="poster-promo__actions">
            <a class="btn btn--primary btn--lg" href="${pdfHref}" download>${esc(t.promo.pdf)} ${ARROW}</a>
            <a class="btn btn--ghost btn--lg" href="${printHref}">${esc(t.promo.print)} ${ARROW}</a>
          </div>
        </div>
        <div class="poster-promo__art">
          <span class="poster-promo__spark poster-promo__spark--one" aria-hidden="true">${SPARK}</span>
          <span class="poster-promo__spark poster-promo__spark--two" aria-hidden="true">${SPARK}</span>
          <span class="poster-promo__spark poster-promo__spark--three" aria-hidden="true">${SPARK}</span>
          <img class="poster-promo__preview" src="${previewSrc}" width="1588" height="2246" loading="lazy" decoding="async" alt="${esc(t.promo.previewAlt)}">
          <a class="poster-promo__qr" href="${printHref}">
            <img src="${rel(depth, 'assets/img/qr-pharmacy.svg')}" width="42" height="42" alt="">
            <span>${esc(t.promo.qrCaption)}</span>
          </a>
        </div>
      </div>
    </div>
  </section>`;
}

/* ---------- Record: corrections ----------------------------------------- */
function renderCorrections(t, depth) {
  return `<section class="corrections" id="corrections" aria-labelledby="corrections-title">
    <div class="corrections__wash" aria-hidden="true"></div>
    <div class="container corrections__grid">
      <div class="corrections__copy">
        <p class="eyebrow eyebrow--ink">${SPARK} ${esc(t.corrections.eyebrow)}</p>
        <h2 class="t-heading corrections__title" id="corrections-title">${esc(t.corrections.title)}</h2>
        <p class="corrections__body">${esc(t.corrections.body)}</p>
        <p class="corrections__placeholder">${INFO_ICON} ${esc(t.corrections.placeholder)}</p>
      </div>
      <div class="corrections__card">
        <img class="corrections__art" src="${rel(depth, 'assets/img/illustrations/corrections-letter.svg')}" width="440" height="320" alt="" loading="lazy" decoding="async" aria-hidden="true">
        <p class="eyebrow">${esc(t.corrections.cardLabel)}</p>
        <a class="corrections__phone" href="${PHONE_TEL}">${esc(PHONE_TEXT)}</a>
        <p class="corrections__hours">${esc(t.corrections.hours)}</p>
        <div class="corrections__actions">
          <a class="btn btn--primary" href="${PHONE_TEL}">${esc(t.corrections.call)} ${ARROW}</a>
          <a class="btn btn--outline" href="${esc(CONTACT.whatsapp)}" rel="noopener noreferrer">${esc(t.corrections.whatsapp)}</a>
        </div>
      </div>
    </div>
  </section>`;
}

/* ---------- Record page -------------------------------------------------- */
function renderRecord({ lang, depth }) {
  const t = dictionaries[lang];
  return `<main id="main" tabindex="-1">
  ${renderHero({ t, depth })}
  ${renderChapters(t)}
  ${renderPharmacists({ t, depth })}
  ${renderStock({ t, lang, depth })}
  ${renderPriceList({ t, lang, depth })}
  ${renderPromo({ t, lang, depth })}
  ${renderCorrections(t, depth)}
</main>
<script src="${rel(depth, 'assets/js/main.js')}" defer></script>
<script src="${rel(depth, 'assets/js/record.js')}" defer></script>`;
}

/* ---------- Poster sheet (bilingual, primary language = lang) ----------- */
function renderPosterSheet({ lang, depth }) {
  const t = dictionaries[lang];
  const otherLang = lang === 'en' ? 'hi' : 'en';
  const o = dictionaries[otherLang];
  const p = t.poster;
  const q = o.poster;
  const primaryHours = lang === 'en' ? 'Mon–Sat · 9:00 am – 6:00 pm' : 'सोम–शनि · सुबह 9:00 – शाम 6:00';
  const otherHours = otherLang === 'en' ? 'Mon–Sat · 9:00 am – 6:00 pm' : 'सोम–शनि · सुबह 9:00 – शाम 6:00';
  const primaryLegal = lang === 'en' ? p.legal : p.legalHi;
  const otherLegal = otherLang === 'en' ? q.legal : q.legalHi;
  const qrAlt = fmt(p.qrAlt, { url: RECORD_URL });
  const qrSrc = rel(depth, 'assets/img/qr-pharmacy.svg');
  const licences = ID.licences.map((licence) => `<li><span>${esc(licence.form)}</span><strong>${esc(licence.number)}</strong></li>`).join('\n          ');
  const checks = p.checks.map((item, index) => `<li>
            <span class="poster-sheet__num" aria-hidden="true">${index + 1}</span>
            <div>
              <p class="poster-sheet__check-primary" lang="${lang}">${esc(item[lang])}</p>
              <p class="poster-sheet__check-alt" lang="${otherLang}">${esc(item[otherLang])}</p>
            </div>
          </li>`).join('\n          ');

  return `<article class="poster-sheet poster-sheet--${lang}" data-poster-sheet aria-label="${esc(t.posterPage.sheetLabel)}">
  <div class="poster-sheet__wash poster-sheet__wash--a" aria-hidden="true"></div>
  <div class="poster-sheet__wash poster-sheet__wash--b" aria-hidden="true"></div>
  <div class="poster-sheet__wash poster-sheet__wash--c" aria-hidden="true"></div>
  <header class="poster-sheet__top">
    <div class="poster-sheet__brand">
      <span class="poster-sheet__mark">${LOGO(46)}</span>
      <div>
        <p class="poster-sheet__eyebrow" lang="${lang}">${esc(p.eyebrow)}</p>
        <p class="poster-sheet__pharmacy">${esc(ID.name)}</p>
      </div>
    </div>
    <p class="poster-sheet__place" lang="${lang}">${esc(p.place)}</p>
  </header>

  <div class="poster-sheet__hero">
    <div>
      <h2 class="poster-sheet__headline" lang="${lang}">${esc(p.headlineA)}<br>${esc(p.headlineB)}</h2>
      <p class="poster-sheet__headline-alt" lang="${otherLang}">${esc(q.headlineA)} ${esc(q.headlineB)}</p>
    </div>
    <div class="poster-sheet__moon" aria-hidden="true"><span></span><span></span><span></span></div>
  </div>

  <section class="poster-sheet__scan" aria-label="${esc(p.eyebrow)}">
    <div class="poster-sheet__scan-copy">
      <p class="poster-sheet__label" lang="${lang}">${esc(p.urlPrompt)}</p>
      <p class="poster-url" lang="en">
        ${URL_LINES.map((line) => `<span>${esc(line)}</span>`).join('')}
      </p>
      <p class="poster-url-alt" lang="${otherLang}">${esc(q.urlPrompt)}</p>
      <p class="poster-sheet__nologin" lang="${lang}">${esc(p.noLogin)}</p>
    </div>
    <div class="poster-sheet__qr">
      <img src="${qrSrc}" width="140" height="140" alt="${esc(qrAlt)}">
      <p lang="${lang}">${esc(p.scanCaption)}</p>
      <p class="poster-sheet__qr-alt" lang="${otherLang}">${esc(q.scanCaption)}</p>
    </div>
  </section>

  <div class="poster-sheet__cols">
    <section class="poster-sheet__checks" aria-label="${esc(p.checksTitle)}">
      <h3 class="poster-sheet__label"><span lang="${lang}">${esc(p.checksTitle)}</span> <span class="poster-sheet__label-alt" lang="${otherLang}">· ${esc(q.checksTitle)}</span></h3>
      <ul>
          ${checks}
      </ul>
    </section>
    <section class="poster-sheet__identity" aria-label="${esc(p.licenceLabel)}">
      <h3 class="poster-sheet__label"><span lang="${lang}">${esc(p.licenceLabel)}</span> <span class="poster-sheet__label-alt" lang="${otherLang}">· ${esc(q.licenceLabel)}</span></h3>
      <ul class="poster-sheet__licences" lang="en">
          ${licences}
      </ul>
      <p class="poster-sheet__label poster-sheet__label--tight"><span lang="${lang}">${esc(p.addressLabel)}</span> <span class="poster-sheet__label-alt" lang="${otherLang}">· ${esc(q.addressLabel)}</span></p>
      <p class="poster-sheet__address" lang="en">${esc(ID.address)}</p>
    </section>
  </div>

  <div class="poster-sheet__end">
    <section class="poster-sheet__call" aria-label="${esc(p.correctionsLabel)}">
      <div class="poster-sheet__call-copy">
        <p class="poster-sheet__label poster-sheet__label--light"><span lang="${lang}">${esc(p.correctionsLabel)}</span> <span class="poster-sheet__label-alt" lang="${otherLang}">· ${esc(q.correctionsLabel)}</span></p>
        <p class="poster-sheet__call-text" lang="${lang}">${esc(p.correctionsText)}</p>
        <p class="poster-sheet__call-text-alt" lang="${otherLang}">${esc(q.correctionsText)}</p>
      </div>
      <div class="poster-sheet__call-phone">
        <a href="${PHONE_TEL}">${esc(PHONE_TEXT)}</a>
        <p lang="${lang}">${esc(primaryHours)}</p>
        <p class="poster-sheet__call-hours-alt" lang="${otherLang}">${esc(otherHours)}</p>
      </div>
    </section>
    <footer class="poster-sheet__legal">
      <p lang="${lang}">${esc(primaryLegal)}</p>
      <p lang="${otherLang}">${esc(otherLegal)}</p>
      <p class="poster-sheet__version"><span lang="${lang}">${esc(p.version)}</span><span aria-hidden="true">·</span><span>subham460.github.io/design-10/pharmacy/</span></p>
    </footer>
  </div>
</article>`;
}

/* ---------- Poster page -------------------------------------------------- */
function renderPosterPage({ lang, depth }) {
  const t = dictionaries[lang];
  const recHref = rel(depth, lang === 'hi' ? 'hi/pharmacy/' : 'pharmacy/');
  const pdfEn = rel(depth, 'assets/downloads/awadh-counter-poster-a4.pdf');
  const pdfHi = rel(depth, 'assets/downloads/awadh-counter-poster-hi-a4.pdf');
  return `<main id="main" class="poster-page" tabindex="-1">
  <div class="poster-toolbar no-print">
    <div class="container">
      <a class="poster-toolbar__back" href="${recHref}">${esc(t.posterPage.back)}</a>
      <p class="eyebrow">${SPARK} ${esc(t.posterPage.eyebrow)}</p>
      <h1 class="t-heading poster-toolbar__title">${esc(t.posterPage.heading)}</h1>
      <p class="poster-toolbar__lede">${esc(t.posterPage.lede)}</p>
      <div class="poster-toolbar__actions">
        <button class="btn btn--primary btn--lg" type="button" data-print>${esc(t.posterPage.print)}</button>
        <a class="btn btn--outline" href="${pdfEn}" download>${esc(t.posterPage.pdfEn)}</a>
        <a class="btn btn--outline" href="${pdfHi}" download>${esc(t.posterPage.pdfHi)}</a>
      </div>
      <p class="poster-toolbar__note">${INFO_ICON} ${esc(t.posterPage.note)}</p>
    </div>
  </div>
  <div class="poster-stage" data-poster-stage>
    <div class="poster-frame" data-poster-frame>
      ${renderPosterSheet({ lang, depth })}
    </div>
  </div>
</main>
<script src="${rel(depth, 'assets/js/main.js')}" defer></script>
<script src="${rel(depth, 'assets/js/poster.js')}" defer></script>`;
}

/* ---------- Order page --------------------------------------------------- */
function renderOrderPage({ lang, depth }) {
  const t = dictionaries[lang];
  const isHi = lang === 'hi';
  const recHref = rel(depth, isHi ? 'hi/pharmacy/' : 'pharmacy/');
  const otherRecHref = rel(depth, isHi ? 'pharmacy/' : 'hi/pharmacy/');

  const summary = isHi
    ? `<aside class="order-summary" lang="hi" aria-labelledby="summary-title">
      <p class="eyebrow">${SPARK} ${esc(t.order.summaryTitle)}</p>
      <p>${esc(hiOrderSummary)}</p>
    </aside>`
    : '';

  const mapRows = t.order.map.map((row) => {
    const href = row.languageLink ? otherRecHref + '#top' : recHref + row.href;
    return `<li class="map-row">
        <span class="map-row__req">${esc(row.req)}</span>
        <div class="map-row__body">
          <p class="map-row__direction">${esc(row.direction)}</p>
          <p class="map-row__where"><a href="${href}">${esc(row.where)} ${ARROW}</a></p>
        </div>
      </li>`;
  }).join('\n      ');

  return `<main id="main" class="order-page" tabindex="-1">
  <div class="container container--narrow">
    <header class="order-hero">
      <p class="eyebrow">${SPARK} ${esc(t.order.eyebrow)}</p>
      <h1 class="t-display-lg order-hero__title">${esc(t.order.title)}</h1>
      <p class="t-lede order-hero__lede">${esc(t.order.lede)}</p>
      <div class="order-hero__actions">
        <button class="btn btn--primary btn--lg" type="button" data-print>${esc(t.order.print)} ${ARROW}</button>
        <a class="btn btn--outline btn--lg" href="${recHref}">${esc(t.order.back)}</a>
      </div>
    </header>

    <div class="order-print-head" aria-hidden="true">
      <p><strong>${esc(t.order.printHeader)}</strong></p>
      <p>${esc(RECORD_URL)}</p>
    </div>

    <aside class="order-disclaimer" aria-labelledby="order-disc-title">
      <span class="order-disclaimer__mark" aria-hidden="true">${SPARK}</span>
      <div>
        <h2 class="t-subheading order-disclaimer__title" id="order-disc-title">${esc(t.order.disclaimerTitle)}</h2>
        <p>${esc(t.order.disclaimer)}</p>
      </div>
    </aside>

    ${summary}

    <section class="order-transcript" aria-labelledby="transcript-label">
      <div class="order-transcript__bar">
        <h2 class="eyebrow" id="transcript-label">${esc(t.order.transcriptLabel)}</h2>
        <p class="order-transcript__note">${esc(t.order.transcriptNote)}</p>
      </div>
      <div class="order-paper">
        <article class="transcript" lang="en" xml:lang="en" aria-label="${esc(t.order.transcriptLabel)}">
          ${orderTranscriptHtml}
        </article>
      </div>
    </section>

    <section class="order-map" aria-labelledby="order-map-title">
      <p class="eyebrow">${SPARK} ${esc(t.order.mappingEyebrow)}</p>
      <h2 class="t-heading order-map__title" id="order-map-title">${esc(t.order.mappingTitle)}</h2>
      <p class="order-map__lede">${esc(t.order.mappingLede)}</p>
      <ol class="map-list">
      ${mapRows}
      </ol>
    </section>
  </div>

  <div class="order-print-foot" aria-hidden="true"><p>${esc(t.order.printFooter)}</p></div>
</main>
<script src="${rel(depth, 'assets/js/main.js')}" defer></script>`;
}

/* ---------- Compose page ------------------------------------------------- */
function renderPage({ kind, lang, depth }) {
  const body = kind === 'record' ? renderRecord({ lang, depth }) : kind === 'poster' ? renderPosterPage({ lang, depth }) : renderOrderPage({ lang, depth });
  const t = dictionaries[lang];
  return `${renderHead({ lang, kind, depth })}
<body id="top" class="page-${kind}">
<a class="skip-link" href="#main">${esc(t.a11y.skip)}</a>
${renderHeader({ lang, kind, depth })}
${body}
${renderFooter({ lang, kind, depth })}
</body>
</html>
`;
}

/* ---------- Redirect pages ----------------------------------------------- */
function renderRedirect({ lang, targetHref, canonical, depth }) {
  const t = dictionaries[lang];
  const title = lang === 'hi' ? 'सार्वजनिक रिकॉर्ड खोला जा रहा है…' : 'Opening the public record…';
  return `<!doctype html>
<html lang="${t.htmlLang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="refresh" content="0; url=${targetHref}">
  <meta name="color-scheme" content="light">
  <title>${esc(title)} | ${esc(ID.name)}</title>
  <link rel="canonical" href="${canonical}">
  <link rel="icon" href="${rel(depth, 'assets/img/favicon.svg')}" type="image/svg+xml">
  <link rel="preload" href="${rel(depth, 'assets/fonts/BricolageGrotesque-Variable.woff2')}" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${rel(depth, 'assets/fonts/SourceSerif4-Variable.woff2')}" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${rel(depth, 'assets/css/base.css')}">
</head>
<body>
  <main id="main" class="redirect-page">
    <div class="redirect-card">
      <span class="redirect-card__mark">${LOGO(52)}</span>
      <p class="eyebrow">${SPARK} ${esc(t.brand.sub)} · ${esc(ID.shortName)}</p>
      <h1 class="t-heading">${esc(title)}</h1>
      <p>${esc(t.hero.lede)}</p>
      <p><a class="btn btn--primary btn--lg" href="${targetHref}">${esc(t.nav.publicRecord)} ${ARROW}</a></p>
    </div>
  </main>
</body>
</html>
`;
}

/* ---------- Write everything --------------------------------------------- */
const outputs = [];

function emit(relativePath, content) {
  const target = path.join(ROOT, relativePath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const next = content.replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n');
  fs.writeFileSync(target, next, 'utf8');
  outputs.push(relativePath);
}

for (const kind of Object.keys(PAGES)) {
  for (const lang of ['en', 'hi']) {
    const out = PAGES[kind][lang].out;
    emit(out, renderPage({ kind, lang, depth: depthOf(out) }));
  }
}

emit('index.html', renderRedirect({ lang: 'en', targetHref: './pharmacy/', canonical: SITE + 'pharmacy/', depth: 0 }));
emit('hi/index.html', renderRedirect({ lang: 'hi', targetHref: './pharmacy/', canonical: SITE + 'hi/pharmacy/', depth: 1 }));

emit('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
const sitemapUrls = [
  SITE,
  PAGES.record.en.canonical,
  PAGES.record.hi.canonical,
  PAGES.poster.en.canonical,
  PAGES.poster.hi.canonical,
  PAGES.order.en.canonical,
  PAGES.order.hi.canonical
];
emit('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`);

console.log(`Built ${outputs.length} files for ${ID.name}`);
console.log(`Stock: ${COUNTS.all} items (in ${COUNTS.in}, low ${COUNTS.low}, out ${COUNTS.out}) · Prices: ${PRICE_COUNT} rows`);
console.log(`Dates: stock last updated ${DATES.stockLast.long.en} · next ${DATES.stockNext.long.en} · price effective ${DATES.priceEffective.long.en}`);
console.log(`Canonical record URL: ${RECORD_URL}`);
console.log(`Poster URL lines: ${URL_LINES.join(' / ')}`);
