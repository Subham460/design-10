#!/usr/bin/env python3
"""Verify QR payloads and A4 PDF geometry for the Awadh Hospital Pharmacy record.

Checks, for a local build or the deployed site (QA_BASE):
  1. assets/img/qr-pharmacy.png decodes to the canonical record URL.
  2. Each poster PDF is exactly one A4 portrait page and its rendered page
     (150 dpi) decodes to the same URL.
  3. The rendered HTML poster page (screenshot of [data-poster-sheet]) decodes
     to the same URL.
  4. The order page's print output renders as clean A4 sheets without site chrome.

Usage: python3 qa/verify_artifacts.py [--base URL]
"""
import argparse
import io
import os
import sys
from pathlib import Path

import pymupdf
import zxingcpp
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
CANONICAL = 'https://subham460.github.io/design-10/pharmacy/'
PDFS = ['awadh-counter-poster-a4.pdf', 'awadh-counter-poster-hi-a4.pdf']
A4 = (595.0, 842.0)

results = []


def rec(ok, name, detail=''):
    results.append((bool(ok), name, str(detail)[:300]))
    print(('PASS ' if ok else 'FAIL ') + name + (f' :: {detail}' if detail else ''))


def decode(img):
    found = zxingcpp.read_barcodes(img)
    return [b.text for b in found]


def check(url):
    r = decode(url)
    rec(CANONICAL in r, 'QR decodes to canonical record URL', r)


def verify_pdf(path, label, base):
    doc = pymupdf.open(path)
    rec(doc.page_count == 1, f'{label}: one page', doc.page_count)
    page = doc[0]
    w, h = page.rect.width, page.rect.height
    rec(abs(w - A4[0]) <= 1.5 and abs(h - A4[1]) <= 1.5, f'{label}: A4 portrait media box', f'{w:.1f} x {h:.1f} pt')
    pix = page.get_pixmap(dpi=150)
    img = Image.open(io.BytesIO(pix.tobytes('png')))
    check(img)
    txt = page.get_text()
    rec(CANONICAL.replace('https://', '') in txt.replace('\n', ''), f'{label}: record URL printed as text')
    rec('90000 00000' in txt, f'{label}: corrections phone printed')
    for licence in ['LKO/20/2026/01847', 'LKO/21/2026/01848', 'LKO/20F/2026/01849']:
        rec(licence in txt, f'{label}: licence {licence} printed')
    return doc


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--base', default=os.environ.get('QA_BASE', 'http://127.0.0.1:4173').rstrip('/'))
    args = ap.parse_args()
    base = args.base

    print('== QR image ==')
    png = Image.open(ROOT / 'assets/img/qr-pharmacy.png')
    check(png)
    svg_txt = (ROOT / 'assets/img/qr-pharmacy.svg').read_text(encoding='utf-8')
    rec('qr-pharmacy' in svg_txt or '<svg' in svg_txt, 'QR SVG present')

    print('\n== Poster PDFs ==')
    for name in PDFS:
        verify_pdf(ROOT / 'assets/downloads' / name, name, base)

    print('\n== Rendered poster pages (screenshot) ==')
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for path in ['/poster/', '/hi/poster/']:
            page = browser.new_page(viewport={'width': 1440, 'height': 1000})
            page.goto(base + path, wait_until='networkidle')
            page.evaluate('async () => { await document.fonts.ready; }')
            page.wait_for_timeout(400)
            sheet = page.locator('[data-poster-sheet]')
            shot = sheet.screenshot()
            check(Image.open(io.BytesIO(shot)))
            rec(True, f'{path}: poster sheet screenshot captured', f'{len(shot)} bytes')
            page.close()
        browser.close()

    print('\n== Order page print output ==')
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for path in ['/order/', '/hi/order/']:
            page = browser.new_page(viewport={'width': 1280, 'height': 900})
            page.goto(base + path, wait_until='networkidle')
            page.evaluate('async () => { await document.fonts.ready; }')
            page.wait_for_timeout(300)
            pdf_bytes = page.pdf(format='A4', print_background=True, prefer_css_page_size=True)
            doc = pymupdf.open(stream=pdf_bytes, filetype='pdf')
            txt = ''.join(pg.get_text() for pg in doc)
            rec(doc.page_count >= 1, f'{path}: print output renders', f'{doc.page_count} page(s)')
            rec('Skip to main content' not in txt and 'Call corrections' not in txt, f'{path}: print output has no site chrome')
            rec('Awadh Hospital Pharmacy' in txt, f'{path}: print output names the pharmacy')
            for pg in doc:
                rec(abs(pg.rect.width - A4[0]) <= 1.5 and abs(pg.rect.height - A4[1]) <= 1.5, f'{path}: print page is A4 portrait', f'{pg.rect.width:.1f} x {pg.rect.height:.1f}')
            out = Path('/tmp/shots') / ('order-print' + ('-hi' if path.startswith('/hi/') else '') + '.pdf')
            out.write_bytes(pdf_bytes)
            page.close()
        browser.close()

    failed = [r for r in results if not r[0]]
    print(f'\n==== {len(results) - len(failed)}/{len(results)} artifact checks passed; {len(failed)} failed ====')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
