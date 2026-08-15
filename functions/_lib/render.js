function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function textToHtml(s) {
  return esc(s).replace(/\n/g, '<br>');
}

function stringsToHtml(list, liClass) {
  const cls = liClass ? ` class="${liClass}"` : '';
  return (list || []).map((s) => `<li${cls}>${textToHtml(s)}</li>`).join('');
}

const ARROW = '<span class="home-svc-card__arrow">→</span>';
const CHECK_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>';

const ICONS = {
  grid: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>',
  layers: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>',
  pin: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  check: CHECK_ICON,
  doc: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
  shield: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  users: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  gear: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  layersBig: '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>',
  shieldBig: '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  homeBig: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  mapPin: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  badge: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  award: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
  globe: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  file: '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>',
  usersBig: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
};

export function renderList(key, items) {
  switch (key) {
    case 'home.featured':
      return items
        .map(
          (i) => `<a href="${esc(i.href || '#')}" class="card project-card">
  <div class="card__image-wrapper">
    <img src="${esc(i.img || '')}" alt="${esc(i.alt || '')}" class="card__image" loading="lazy">
  </div>
  <div class="card__body">
    <h3 class="card__title">${esc(i.title || '')}</h3>
    <p class="card__text">${esc(i.text || '')}</p>
    <div class="card__meta">
      <span>${esc(i.city || '')}</span>
      <span>${esc(i.country || '')}</span>
    </div>
    <span class="card__link">View Project →</span>
  </div>
</a>`
        )
        .join('\n');

    case 'home.services':
      return items
        .map(
          (i) => `<a href="${esc(i.href || '#')}" class="home-svc-card reveal">
  <div class="home-svc-card__icon">
    ${i.icon || ICONS.layersBig}
  </div>
  <h3 class="home-svc-card__title">${esc(i.title || '')}</h3>
  <p class="home-svc-card__text">${esc(i.text || '')}</p>
  ${ARROW}
</a>`
        )
        .join('\n');

    case 'home.why':
      return items
        .map(
          (i) => `<div class="why-card reveal">
  <div class="why-card__number">${esc(i.number || '')}</div>
  <h3 class="why-card__title">${esc(i.title || '')}</h3>
  <p class="why-card__text">${esc(i.text || '')}</p>
</div>`
        )
        .join('\n');

    case 'about.capabilities':
      return items
        .map(
          (i) => `<div class="about-industry">
  <div class="about-industry__icon">
    ${ICONS.grid}
  </div>
  <h4>${esc(i.title || '')}</h4>
  <p>${esc(i.text || '')}</p>
</div>`
        )
        .join('\n');

    case 'about.highlights':
      return items
        .map(
          (i) => `<div class="about-highlight reveal">
  <div class="about-highlight__icon">
    ${ICONS.mapPin}
  </div>
  <div class="about-highlight__label" style="text-align: center;">${esc(i.label || '')}</div>
  <p class="about-highlight__desc">${esc(i.text || '')}</p>
</div>`
        )
        .join('\n');

    case 'about.values':
      return items
        .map(
          (i) => `<div class="about-value-item reveal">
  <div class="about-value-item__number">${esc(i.number || '')}</div>
  <h3 class="about-value-item__title">${esc(i.title || '')}</h3>
  <p class="about-value-item__text">${esc(i.text || '')}</p>
  <span class="about-value-item__arabic">${esc(i.arabic || '')}</span>
</div>`
        )
        .join('\n');

    case 'about.qualityList':
      return stringsToHtml(items, 'about-qs-block__list-item');

    case 'about.safetyList':
      return stringsToHtml(items, 'about-qs-block__list-item');

    case 'services.items':
      return items
        .map(
          (i, idx) => `<div class="svc-card${idx % 2 === 1 ? ' svc-card--right' : ''} reveal">
  <div class="svc-card__image">
    <img src="${esc(i.img || '')}" alt="${esc(i.alt || '')}" loading="lazy">
    <div class="svc-card__overlay"></div>
    <span class="svc-card__number">${esc(i.number || '')}</span>
  </div>
  <div class="svc-card__body">
    <div class="svc-card__icon">
      ${i.icon || ICONS.grid}
    </div>
    <h3 class="svc-card__title">${esc(i.title || '')}</h3>
    <p class="svc-card__text">${esc(i.text || '')}</p>
    <ul class="svc-card__features">
      ${stringsToHtml(i.features)}
    </ul>
    <a href="${esc(i.href || '#')}" class="btn btn--primary">${esc(i.btnText || 'View Service')}</a>
  </div>
</div>`
        )
        .join('\n');

    case 'services.why':
      return items
        .map(
          (i, idx) => `<div class="svc-why-card reveal">
  <div class="svc-why-card__icon">
    ${[ICONS.award, ICONS.usersBig, ICONS.gear, ICONS.shieldBig][idx % 4]}
  </div>
  <h3 class="svc-why-card__title">${esc(i.title || '')}</h3>
  <p class="svc-why-card__text">${esc(i.text || '')}</p>
</div>`
        )
        .join('\n');

    case 'services.process':
      return items
        .map(
          (i, idx) => `${idx > 0 ? `<div class="svc-process__arrow" aria-hidden="true">
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
</div>\n` : ''}<div class="svc-process__step reveal">
  <div class="svc-process__num">${esc(i.number || '')}</div>
  <h4 class="svc-process__title">${esc(i.title || '')}</h4>
  <p class="svc-process__text">${esc(i.text || '')}</p>
</div>`
        )
        .join('\n');

    case 'projects.stats':
      return items
        .map(
          (i) => `<div class="projects-stats__item reveal">
  <div class="projects-stats__number">${esc(i.number || '')}</div>
  <div class="projects-stats__label">${esc(i.label || '')}</div>
</div>`
        )
        .join('\n');

    case 'projects.items':
      return items
        .map(
          (i) => `<a href="${esc(i.href || '#')}" class="projects-card reveal" data-status="${esc(i.status || '')}">
  <div class="projects-card__image">
    <img src="${esc(i.img || '')}" alt="${esc(i.alt || '')}" loading="lazy">
    <span class="projects-card__badge projects-card__badge--status">${esc(i.badge || '')}</span>
  </div>
  <div class="projects-card__body">
    <h3 class="projects-card__title">${esc(i.title || '')}</h3>
    <p class="projects-card__location">${esc(i.location || '')}</p>
    <p class="projects-card__text">${esc(i.text || '')}</p>
    <span class="projects-card__link">View Project →</span>
  </div>
</a>`
        )
        .join('\n');

    case 'gallery.items':
      return items
        .map(
          (i) => {
            const variant = i.variant === 'tall' ? ' gallery-item--tall' : i.variant === 'wide' ? ' gallery-item--wide' : '';
            return `<div class="gallery-item${variant} reveal" data-category="${esc(i.category || '')}" data-title="${esc(i.title || '')}" data-location="${esc(i.location || '')}">
  <img src="${esc(i.img || '')}" alt="${esc(i.alt || '')}" loading="lazy">
  <div class="gallery-item__overlay">
    <span class="gallery-item__badge">${esc(i.badge || '')}</span>
    <h3 class="gallery-item__title">${esc(i.title || '')}</h3>
    <p class="gallery-item__location">${esc(i.location || '')}</p>
  </div>
</div>`;
          }
        )
        .join('\n');

    case 'caseStudies.cards':
      return items
        .map(
          (i) => `<a href="${esc(i.href || '#')}" class="cs-card reveal">
  <div class="cs-card__image">
    <img src="${esc(i.img || '')}" alt="${esc(i.alt || '')}" loading="lazy">
    <div class="cs-card__overlay">
      <span class="cs-card__read">View Project</span>
    </div>
  </div>
  <div class="cs-card__body">
    <div class="cs-card__tags">
      <span class="cs-card__tag">${esc(i.tag || '')}</span>
    </div>
    <h3 class="cs-card__title">${esc(i.title || '')}</h3>
    <div class="cs-card__summary">
      <div class="cs-card__item">
        <span class="cs-card__label">Location</span>
        <p>${esc(i.location || '')}</p>
      </div>
      <div class="cs-card__item">
        <span class="cs-card__label">Status</span>
        <p>${esc(i.status || '')}</p>
      </div>
    </div>
    <span class="cs-card__link">View Project →</span>
  </div>
</a>`
        )
        .join('\n');

    case 'careers.roles':
      return items
        .map(
          (i, idx) => `<div class="pj-scope__item">
  <div class="pj-scope__item-icon">
    ${[ICONS.grid, ICONS.gear, ICONS.users][idx % 3]}
  </div>
  <h4>${esc(i.title || '')}</h4>
  <p>${esc(i.text || '')}</p>
</div>`
        )
        .join('\n');

    case 'contact.offices':
      return items
        .map(
          (i) => `<div class="office-card reveal">
  <h3 class="office-card__title">${esc(i.title || '')}</h3>
  <p class="office-card__text">${esc(i.text || '')}</p>
  <p class="office-card__phone"><a href="tel:${esc(i.phoneTel || '')}">${esc(i.phone || '')}</a></p>
  <p class="office-card__email"><a href="mailto:${esc(i.emailMailto || '')}">${esc(i.email || '')}</a></p>
</div>`
        )
        .join('\n');

    case 'products.categories':
      return items
        .map(
          (i, idx) => `<a href="${esc(i.href || '#')}" class="prod-cat${idx % 2 === 1 ? ' prod-cat--right' : ''} reveal">
  <div class="prod-cat__image">
    <img src="${esc(i.img || '')}" alt="${esc(i.alt || '')}" loading="lazy">
    <div class="prod-cat__overlay"></div>
  </div>
  <div class="prod-cat__content">
    <div class="prod-cat__icon">
      ${i.icon || ICONS.layersBig}
    </div>
    <h3 class="prod-cat__title">${esc(i.title || '')}</h3>
    <p class="prod-cat__text">${esc(i.text || '')}</p>
    <div class="prod-cat__meta">
      ${(i.metas || []).map((m) => `<div class="prod-cat__meta-item">${CHECK_ICON}<span>${esc(m)}</span></div>`).join('')}
    </div>
    <span class="prod-cat__link">View Products →</span>
  </div>
</a>`
        )
        .join('\n');

    case 'products.quality':
      return items
        .map(
          (i, idx) => `<div class="prod-brand-card reveal">
  <div class="prod-brand-card__icon">
    ${[ICONS.badge, ICONS.award, ICONS.globe, ICONS.doc][idx % 4]}
  </div>
  <h3 class="prod-brand-card__title">${esc(i.title || '')}</h3>
  <p class="prod-brand-card__text">${esc(i.text || '')}</p>
</div>`
        )
        .join('\n');

    case 'products.downloads':
      return items
        .map(
          (i) => `<a href="downloads.html" class="prod-download-card reveal">
  <div class="prod-download-card__icon">
    ${ICONS.file}
  </div>
  <h3 class="prod-download-card__title">${esc(i.title || '')}</h3>
  <p class="prod-download-card__text">${esc(i.text || '')}</p>
  <span class="prod-download-card__format">${esc(i.format || '')}</span>
</a>`
        )
        .join('\n');

    default:
      return '';
  }
}
