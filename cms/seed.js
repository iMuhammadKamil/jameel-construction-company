const fs = require('fs');
const path = require('path');
const { parse } = require('node-html-parser');

const distDir = path.join(__dirname, '..', 'dist');
const outSql = path.join(__dirname, 'seed.sql');

const ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  copy: '\u00A9',
  reg: '\u00AE',
  trade: '\u2122',
  mdash: '\u2014',
  ndash: '\u2013',
  hellip: '\u2026',
  middot: '\u00B7',
  bull: '\u2022',
  times: '\u00D7',
  rsquo: '\u2019',
  lsquo: '\u2018',
  rdquo: '\u201D',
  ldquo: '\u201C',
  rarr: '\u2192',
  larr: '\u2190',
  uarr: '\u2191',
  darr: '\u2193',
  deg: '\u00B0',
  plusmn: '\u00B1',
  laquo: '\u00AB',
  raquo: '\u00BB',
};

function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#([0-9]+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-zA-Z0-9]+);/g, (m, name) => ENTITIES[name] || m);
}

function textOf(el) {
  let html = el.innerHTML || '';
  html = html.replace(/<br\s*\/?>/gi, '\n');
  html = html.replace(/<[^>]+>/g, '');
  html = decodeEntities(html);
  const lines = html
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter((l) => l.length > 0);
  return lines.join('\n');
}

function attrOf(el, name) {
  const v = el.getAttribute(name);
  return v == null ? '' : v;
}

function childElements(el) {
  return (el.childNodes || []).filter((n) => typeof n.tagName === 'string');
}

function firstText(el, sel) {
  const n = el.querySelector(sel);
  return n ? textOf(n) : '';
}

function allTexts(el, sel) {
  return (el.querySelectorAll(sel) || []).map((n) => textOf(n));
}

function firstAttr(el, sel, name) {
  const n = el.querySelector(sel);
  return n ? (n.getAttribute(name) || '') : '';
}

function stringsOf(el) {
  return childElements(el)
    .filter((n) => n.tagName.toLowerCase() === 'li')
    .map((n) => textOf(n));
}

const LIST_EXTRACT = {
  'home.featured': {
    skip: () => false,
    item: (n) => ({
      href: attrOf(n, 'href'),
      img: firstAttr(n, 'img', 'src'),
      alt: firstAttr(n, 'img', 'alt'),
      title: firstText(n, '.card__title'),
      text: firstText(n, '.card__text'),
      city: firstText(n, '.card__meta span:nth-of-type(1)') || (allTexts(n, '.card__meta span')[0] || ''),
      country: allTexts(n, '.card__meta span')[1] || '',
    }),
  },
  'home.services': {
    item: (n) => ({
      href: attrOf(n, 'href'),
      title: firstText(n, '.home-svc-card__title'),
      text: firstText(n, '.home-svc-card__text'),
    }),
  },
  'home.why': {
    item: (n) => ({
      number: firstText(n, '.why-card__number'),
      title: firstText(n, '.why-card__title'),
      text: firstText(n, '.why-card__text'),
    }),
  },
  'about.capabilities': {
    item: (n) => ({
      title: firstText(n, 'h4'),
      text: firstText(n, 'p'),
    }),
  },
  'about.highlights': {
    item: (n) => ({
      label: firstText(n, '.about-highlight__label'),
      text: firstText(n, '.about-highlight__desc'),
    }),
  },
  'about.values': {
    item: (n) => ({
      number: firstText(n, '.about-value-item__number'),
      title: firstText(n, '.about-value-item__title'),
      text: firstText(n, '.about-value-item__text'),
      arabic: firstText(n, '.about-value-item__arabic'),
    }),
  },
  'about.qualityList': { strings: true },
  'about.safetyList': { strings: true },
  'services.items': {
    item: (n) => ({
      img: firstAttr(n, '.svc-card__image img', 'src'),
      alt: firstAttr(n, '.svc-card__image img', 'alt'),
      number: firstText(n, '.svc-card__number'),
      title: firstText(n, '.svc-card__title'),
      text: firstText(n, '.svc-card__text'),
      features: allTexts(n, '.svc-card__features li'),
      href: firstAttr(n, '.btn', 'href'),
      btnText: firstText(n, '.btn'),
    }),
  },
  'services.why': {
    item: (n) => ({
      title: firstText(n, '.svc-why-card__title'),
      text: firstText(n, '.svc-why-card__text'),
    }),
  },
  'services.process': {
    skip: (n) => (n.getAttribute('class') || '').includes('svc-process__arrow'),
    item: (n) => ({
      number: firstText(n, '.svc-process__num'),
      title: firstText(n, '.svc-process__title'),
      text: firstText(n, '.svc-process__text'),
    }),
  },
  'projects.stats': {
    item: (n) => ({
      number: firstText(n, '.projects-stats__number'),
      label: firstText(n, '.projects-stats__label'),
    }),
  },
  'projects.items': {
    item: (n) => ({
      href: attrOf(n, 'href'),
      img: firstAttr(n, '.projects-card__image img', 'src'),
      alt: firstAttr(n, '.projects-card__image img', 'alt'),
      status: attrOf(n, 'data-status'),
      badge: firstText(n, '.projects-card__badge'),
      title: firstText(n, '.projects-card__title'),
      location: firstText(n, '.projects-card__location'),
      text: firstText(n, '.projects-card__text'),
    }),
  },
  'gallery.items': {
    item: (n) => {
      const cls = n.getAttribute('class') || '';
      const variant = cls.includes('gallery-item--tall') ? 'tall' : cls.includes('gallery-item--wide') ? 'wide' : '';
      return {
        category: attrOf(n, 'data-category'),
        title: attrOf(n, 'data-title'),
        location: attrOf(n, 'data-location'),
        img: firstAttr(n, 'img', 'src'),
        alt: firstAttr(n, 'img', 'alt'),
        badge: firstText(n, '.gallery-item__badge'),
        variant,
      };
    },
  },
  'caseStudies.cards': {
    item: (n) => {
      const items = n.querySelectorAll('.cs-card__summary .cs-card__item p');
      return {
        href: attrOf(n, 'href'),
        img: firstAttr(n, '.cs-card__image img', 'src'),
        alt: firstAttr(n, '.cs-card__image img', 'alt'),
        tag: firstText(n, '.cs-card__tag'),
        title: firstText(n, '.cs-card__title'),
        location: items[0] ? textOf(items[0]) : '',
        status: items[1] ? textOf(items[1]) : '',
      };
    },
  },
  'careers.roles': {
    item: (n) => ({
      title: firstText(n, 'h4'),
      text: firstText(n, 'p'),
    }),
  },
  'contact.offices': {
    item: (n) => ({
      title: firstText(n, '.office-card__title'),
      text: firstText(n, '.office-card__text'),
      phone: firstText(n, '.office-card__phone a'),
      phoneTel: firstAttr(n, '.office-card__phone a', 'href').replace(/^tel:/, ''),
      email: firstText(n, '.office-card__email a'),
      emailMailto: firstAttr(n, '.office-card__email a', 'href').replace(/^mailto:/, ''),
    }),
  },
  'products.categories': {
    item: (n) => ({
      href: attrOf(n, 'href'),
      img: firstAttr(n, '.prod-cat__image img', 'src'),
      alt: firstAttr(n, '.prod-cat__image img', 'alt'),
      title: firstText(n, '.prod-cat__title'),
      text: firstText(n, '.prod-cat__text'),
      metas: allTexts(n, '.prod-cat__meta-item span'),
    }),
  },
  'products.quality': {
    item: (n) => ({
      title: firstText(n, '.prod-brand-card__title'),
      text: firstText(n, '.prod-brand-card__text'),
    }),
  },
  'products.downloads': {
    item: (n) => ({
      title: firstText(n, '.prod-download-card__title'),
      text: firstText(n, '.prod-download-card__text'),
      format: firstText(n, '.prod-download-card__format'),
    }),
  },
};

const sections = {};
const order = [];

function record(section, key, value) {
  if (!sections[section]) {
    sections[section] = {};
    order.push(section);
  }
  sections[section][key] = value;
}

function scanFile(file) {
  const html = fs.readFileSync(file, 'utf8');
  const root = parse(html);
  const els = root.querySelectorAll('[data-cms-text], [data-cms-html], [data-cms-attr], [data-cms-list]');
  for (const el of els) {
    const t = el.getAttribute('data-cms-text');
    if (t) {
      const dot = t.indexOf('.');
      record(t.slice(0, dot), t.slice(dot + 1), textOf(el));
    }
    const h = el.getAttribute('data-cms-html');
    if (h) {
      const dot = h.indexOf('.');
      record(h.slice(0, dot), h.slice(dot + 1), decodeEntities(el.innerHTML || '').trim());
    }
    const a = el.getAttribute('data-cms-attr');
    if (a) {
      const name = el.getAttribute('data-cms-attr-name');
      const dot = a.indexOf('.');
      record(a.slice(0, dot), a.slice(dot + 1), attrOf(el, name));
    }
    const l = el.getAttribute('data-cms-list');
    if (l) {
      const cfg = LIST_EXTRACT[l];
      if (!cfg) {
        console.error('No extractor for list:', l);
        continue;
      }
      const dot = l.indexOf('.');
      const items = childElements(el)
        .filter((n) => n.tagName.toLowerCase() !== 'script' && !(cfg.skip && cfg.skip(n)))
        .map((n) => (cfg.strings ? textOf(n) : cfg.item(n)));
      record(l.slice(0, dot), l.slice(dot + 1), items);
    }
  }
}

const htmlFiles = fs.readdirSync(distDir).filter((f) => f.endsWith('.html'));
if (htmlFiles.length === 0) {
  console.error('No HTML files in dist/. Run `npm run build` first.');
  process.exit(1);
}
for (const f of htmlFiles) scanFile(path.join(distDir, f));

let sql = `CREATE TABLE IF NOT EXISTS sections (name TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at INTEGER NOT NULL);\n\n`;
const now = Math.floor(Date.now() / 1000);
for (const name of order) {
  const json = JSON.stringify(sections[name]).replace(/'/g, "''");
  sql += `INSERT OR REPLACE INTO sections (name, data, updated_at) VALUES ('${name}', '${json}', ${now});\n`;
}

fs.writeFileSync(outSql, sql);
console.log(`Wrote ${outSql}`);
for (const name of order) {
  const keys = Object.keys(sections[name]).length;
  console.log(`  ${name}: ${keys} fields`);
}