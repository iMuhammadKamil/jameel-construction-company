/* ============================================
   JCC Main JavaScript
   Navigation, Interactions, Utilities
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initActiveNav();
  initMobileNav();
  initDropdowns();
  initMobileAccordion();
  initProjectFilters();
  initBackToTop();
  initAccordions();
  initTabs();
  initSmoothScroll();
  initFormValidation();
  initScrollReveal();
  initSearch();
  initNewsletter();
});

/* --- Active Navigation State --- */
function initActiveNav() {
  const current = window.location.pathname.split('/').pop() || 'index.html';
  const clean = current.toLowerCase().replace(/\.html$/, '') || 'index';

  document.querySelectorAll('.nav__link, .mobile-nav__link').forEach(link => {
    const href = (link.getAttribute('href') || '').split('?')[0].replace(/^\.\.\//, '').replace(/\.html$/, '');

    let isActive = false;
    if (href === clean || href === current) {
      isActive = true;
    } else if (clean.startsWith('projects/') || clean === 'project-detail' || (current.includes('/projects/') && href === 'projects')) {
      isActive = href === 'projects';
    }

    if (isActive) {
      link.classList.add('nav__link--active');
      link.setAttribute('aria-current', 'page');
      const mobileLink = document.querySelector('.mobile-nav__link[href$="' + href + '.html"], .mobile-nav__link[href$="/' + href + '.html"]');
      if (mobileLink) mobileLink.classList.add('mobile-nav__link--active');
    }
  });

  // Mark section triggers (About Us / Projects) active on their sub-pages
  const relatedPages = {
    'dropdown-about': ['about', 'services', 'products', 'process'],
    'dropdown-projects': ['projects', 'gallery', 'case-studies', 'project-detail']
  };

  Object.keys(relatedPages).forEach(id => {
    const trigger = document.querySelector('.nav__trigger[aria-controls="' + id + '"]');
    if (!trigger) return;
    const isRelated = relatedPages[id].includes(clean);
    const inProjectsDir = current.includes('/projects/') && id === 'dropdown-projects';
    if (isRelated || inProjectsDir) {
      trigger.classList.add('nav__link--active');
    }
  });
}

/* --- Header Scroll Effect --- */
function initHeader() {
  const header = document.querySelector('.header');
  if (!header) return;

  const scrollThreshold = 50;

  function handleScroll() {
    if (window.scrollY > scrollThreshold) {
      header.classList.add('header--scrolled');
    } else {
      header.classList.remove('header--scrolled');
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}

/* --- Mobile Navigation --- */
function initMobileNav() {
  const toggle = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('.mobile-nav');
  if (!toggle || !mobileNav) return;

  function setOpen(isOpen) {
    toggle.classList.toggle('menu-toggle--active', isOpen);
    mobileNav.classList.toggle('mobile-nav--open', isOpen);
    mobileNav.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  function openMenu() {
    setOpen(true);
    const closeBtn = mobileNav.querySelector('.mobile-nav__close');
    if (closeBtn && window.innerWidth < 1024) closeBtn.focus();
  }

  toggle.addEventListener('click', () => {
    const isOpen = mobileNav.classList.contains('mobile-nav--open');
    if (isOpen) {
      setOpen(false);
      toggle.focus();
    } else {
      openMenu();
    }
  });

  const closeBtn = mobileNav.querySelector('.mobile-nav__close');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      setOpen(false);
      toggle.focus();
    });
  }

  // Close on link click
  mobileNav.querySelectorAll('.mobile-nav__link, .mobile-nav__sub-link').forEach(link => {
    link.addEventListener('click', () => {
      setOpen(false);
    });
  });

  // Close on escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileNav.classList.contains('mobile-nav--open')) {
      setOpen(false);
      toggle.focus();
    }
  });
}

/* --- Desktop Dropdown Navigation --- */
function initDropdowns() {
  document.querySelectorAll('.nav__item').forEach(item => {
    const trigger = item.querySelector('.nav__trigger');
    const dropdown = item.querySelector('.nav__dropdown');
    if (!trigger || !dropdown) return;

    function open() {
      closeAllDropdowns();
      item.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
    }

    function close() {
      item.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
    }

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      if (item.classList.contains('is-open')) {
        close();
      } else {
        open();
      }
    });

    // Close on click outside
    document.addEventListener('click', (e) => {
      if (!item.contains(e.target)) close();
    });

    // Close when focus moves outside the item
    item.addEventListener('focusout', (e) => {
      if (!item.contains(e.relatedTarget)) close();
    });

    // Escape closes and returns focus to the trigger
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        close();
        trigger.focus();
      }
    });
  });

  function closeAllDropdowns() {
    document.querySelectorAll('.nav__item.is-open').forEach(item => {
      item.classList.remove('is-open');
      const t = item.querySelector('.nav__trigger');
      if (t) t.setAttribute('aria-expanded', 'false');
    });
  }
}

/* --- Mobile Nav Accordion --- */
function initMobileAccordion() {
  document.querySelectorAll('.mobile-nav__group').forEach(group => {
    const trigger = group.querySelector('.mobile-nav__trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isOpen = group.classList.contains('is-open');

      // Close sibling groups
      const nav = group.closest('.mobile-nav__links');
      if (nav) {
        nav.querySelectorAll('.mobile-nav__group.is-open').forEach(sibling => {
          if (sibling === group) return;
          sibling.classList.remove('is-open');
          const siblingTrigger = sibling.querySelector('.mobile-nav__trigger');
          if (siblingTrigger) siblingTrigger.setAttribute('aria-expanded', 'false');
        });
      }

      group.classList.toggle('is-open', !isOpen);
      trigger.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
    });
  });
}

/* --- Project Status Filters (projects.html) --- */
function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.projects-filter__btn');
  if (filterBtns.length === 0) return;

  const cards = document.querySelectorAll('.projects-card');
  const noResults = document.getElementById('no-results');

  function applyFilter(filter, btn) {
    filterBtns.forEach(b => {
      const active = b === btn;
      b.classList.toggle('projects-filter__btn--active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    let visibleCount = 0;
    cards.forEach(card => {
      const match = filter === 'all' || card.dataset.status === filter;
      card.style.display = match ? '' : 'none';
      if (match) visibleCount++;
    });

    if (noResults) noResults.style.display = visibleCount === 0 ? 'block' : 'none';
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter, btn));
  });

  // Support hash deep links (e.g. projects.html#filter-completed)
  function handleHash() {
    const hash = window.location.hash;
    if (!hash) return;
    const target = document.getElementById(hash.slice(1));
    if (target && target.classList.contains('projects-filter__btn')) {
      target.click();
    }
  }

  window.addEventListener('hashchange', handleHash);
  handleHash();

  if (noResults) {
    const resetBtn = noResults.querySelector('button');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => applyFilter('all', filterBtns[0]));
    }
  }
}

/* --- Back to Top --- */
function initBackToTop() {
  const btn = document.querySelector('.back-to-top');
  if (!btn) return;

  function handleScroll() {
    if (window.scrollY > 400) {
      btn.classList.add('back-to-top--visible');
    } else {
      btn.classList.remove('back-to-top--visible');
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* --- Accordion --- */
function initAccordions() {
  document.querySelectorAll('.accordion__item').forEach(item => {
    const trigger = item.querySelector('.accordion__trigger');
    if (!trigger) return;

    // Sync aria state with markup on load (e.g. first item marked open in HTML)
    syncAccordionState(item, trigger);

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('accordion__item--open');

      // Close all siblings
      const container = item.closest('.accordion');
      if (container) {
        container.querySelectorAll('.accordion__item').forEach(sibling => {
          if (sibling === item) return;
          sibling.classList.remove('accordion__item--open');
          const siblingTrigger = sibling.querySelector('.accordion__trigger');
          if (siblingTrigger) syncAccordionState(sibling, siblingTrigger);
        });
      }

      // Toggle current
      if (!isOpen) {
        item.classList.add('accordion__item--open');
      }
      syncAccordionState(item, trigger);
    });
  });
}

/* Keep aria-expanded / aria-hidden in sync with the accordion open state */
function syncAccordionState(item, trigger) {
  const isOpen = item.classList.contains('accordion__item--open');
  trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');

  const panelId = trigger.getAttribute('aria-controls');
  if (panelId) {
    const panel = document.getElementById(panelId);
    if (panel) panel.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
  }
}

/* --- Tabs --- */
function initTabs() {
  document.querySelectorAll('.tabs').forEach(tabContainer => {
    const tabs = tabContainer.querySelectorAll('.tab');
    const panels = tabContainer.parentElement.querySelectorAll('.tab-panel');

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.tab;

        tabs.forEach(t => t.classList.remove('tab--active'));
        tab.classList.add('tab--active');

        panels.forEach(panel => {
          panel.style.display = panel.dataset.panel === target ? 'block' : 'none';
        });
      });
    });
  });
}

/* --- Smooth Scroll --- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const headerHeight = document.querySelector('.header')?.offsetHeight || 80;
        const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
      }
    });
  });
}

/* --- Form Validation --- */
function initFormValidation() {
  document.querySelectorAll('form[data-validate]').forEach(form => {
    form.addEventListener('submit', (e) => {
      let isValid = true;

      form.querySelectorAll('[required]').forEach(input => {
        removeError(input);

        if (!input.value.trim()) {
          showError(input, 'This field is required');
          isValid = false;
        } else if (input.type === 'email' && !isValidEmail(input.value)) {
          showError(input, 'Please enter a valid email');
          isValid = false;
        }
      });

      if (!isValid) {
        e.preventDefault();
        return;
      }

      // --- Handle valid submission ---
      e.preventDefault();

      // File size validation (max 5 MB)
      const fileInput = form.querySelector('input[type="file"]');
      if (fileInput && fileInput.files.length > 0) {
        const maxSize = 5242880; // 5 MB
        for (const file of fileInput.files) {
          if (file.size > maxSize) {
            alert('File "' + file.name + '" exceeds the 5 MB size limit. Please choose a smaller file.');
            return;
          }
        }
      }

      // Find a nearby success element
      const successEl =
        form.parentElement.querySelector('.form-success') ||
        form.parentElement.querySelector('.contact-success') ||
        form.parentElement.querySelector('[id$="Success"]');

      if (successEl) {
        form.style.display = 'none';
        successEl.style.display = 'block';
      }
    });
  });
}

function showError(input, message) {
  const group = input.closest('.form-group');
  if (!group) return;

  const error = document.createElement('span');
  error.className = 'form-error';
  error.textContent = message;
  error.style.cssText = 'color: var(--color-error); font-size: var(--text-sm); margin-top: var(--space-1); display: block;';
  group.appendChild(error);
  input.style.borderColor = 'var(--color-error)';
}

function removeError(input) {
  const group = input.closest('.form-group');
  if (!group) return;

  const error = group.querySelector('.form-error');
  if (error) error.remove();
  input.style.borderColor = '';
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/* --- Scroll Reveal --- */
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.reveal').forEach(el => {
    observer.observe(el);
  });
}

/* --- Search Functionality --- */
/* Static client-side search index covering every content area of the site.
   Titles, excerpts, and type are candidates for matching. */
const SEARCH_INDEX = [
  /* Projects */
  { title: 'Al Thawan District', type: 'Project', url: 'projects/al-thawan-district-al-khobar.html', excerpt: 'Aluminium and glass works executed in various sizes to order in Al Khobar, Saudi Arabia.' },
  { title: 'Murooj District', type: 'Project', url: 'projects/murooj-district-riyadh.html', excerpt: 'Windows, doors and facade systems manufactured and installed in Riyadh, Saudi Arabia.' },
  { title: 'Al Malqa District', type: 'Project', url: 'projects/al-malqa-district-riyadh.html', excerpt: 'Aluminium and glass systems manufactured, supplied and installed in Riyadh, Saudi Arabia.' },
  { title: 'Al Arqa District', type: 'Project', url: 'projects/al-arqa-district-riyadh.html', excerpt: 'Windows, doors, glass facades and cladding systems in Riyadh, Saudi Arabia.' },

  /* Services */
  { title: 'Aluminium Works', type: 'Service', url: 'aluminium-works.html', excerpt: 'Aluminium window systems, doors, partitions and facade works executed to approved specifications.' },
  { title: 'Glass Works', type: 'Service', url: 'glass-works.html', excerpt: 'Structural glazing, glass glazing, curtain wall glazing and glass facade works.' },
  { title: 'Cladding Solutions', type: 'Service', url: 'cladding-solutions.html', excerpt: 'ACP cladding, front elevation works and decorative cladding alternatives.' },
  { title: 'Custom Solutions', type: 'Service', url: 'custom-solutions.html', excerpt: 'Design and execution of aluminium sections for different purposes, in various sizes according to order.' },
  { title: 'Accessories & Hardware', type: 'Service', url: 'accessories-hardware.html', excerpt: 'A diverse range of accessories compatible with approved systems from the best global companies.' },

  /* Products */
  { title: 'Aluminium Systems', type: 'Product', url: 'products/aluminium-systems.html', excerpt: 'Aluminium window systems, doors, glass facades and structural systems in approved sizes.' },
  { title: 'Glass Types', type: 'Product', url: 'products/glass-types.html', excerpt: 'Glass glazing solutions including structural glazing and glass facades.' },
  { title: 'Cladding Panels', type: 'Product', url: 'products/cladding-panels.html', excerpt: 'ACP cladding, decorative cladding and fire resistant panels.' },
  { title: 'Hardware & Accessories', type: 'Product', url: 'products/hardware-accessories.html', excerpt: 'Accessories compatible with approved aluminium and glass systems.' },

  /* Pages */
  { title: 'Home', type: 'Page', url: 'index.html', excerpt: 'Jameel Construction Company — manufacturing, supply and installation of aluminium, glass and wood works.' },
  { title: 'About Us', type: 'Page', url: 'about.html', excerpt: 'Who we are — manufacturing, supply and installation in-house, with operations in Riyadh and Al Khobar.' },
  { title: 'Services', type: 'Page', url: 'services.html', excerpt: 'Specialist aluminium and glass solutions — aluminium works, glass works, cladding and accessories.' },
  { title: 'Projects', type: 'Page', url: 'projects.html', excerpt: 'Delivered aluminium and glass works across Riyadh and Al Khobar, Saudi Arabia.' },
  { title: 'Products', type: 'Page', url: 'products.html', excerpt: 'Aluminium systems, glass types, cladding panels, and hardware accessories.' },
  { title: 'Our Process', type: 'Page', url: 'process.html', excerpt: 'From consultation and design to manufacturing, installation, and project handover.' },
  { title: 'News & Media', type: 'Page', url: 'news.html', excerpt: 'Company updates and media coverage from JCC.' },
  { title: 'Careers', type: 'Page', url: 'careers.html', excerpt: 'Join a team of expert engineers and skilled, trained technicians across the Kingdom.' },
  { title: 'Contact Us', type: 'Page', url: 'contact.html', excerpt: 'Reach our teams in Riyadh and Al Khobar, Saudi Arabia, for aluminium and glass enquiries.' },
  { title: 'FAQs', type: 'Page', url: 'faqs.html', excerpt: 'Answers to common questions about JCC services, projects, and products.' },
  { title: 'Downloads', type: 'Page', url: 'downloads.html', excerpt: 'Brochures, product catalogs, service documentation, and technical resources.' },
  { title: 'Sitemap', type: 'Page', url: 'sitemap.html', excerpt: 'Complete overview of every page on the JCC website.' },
  { title: 'Privacy Policy', type: 'Page', url: 'privacy-policy.html', excerpt: 'How JCC collects, uses, and protects your personal information.' },
  { title: 'Terms & Conditions', type: 'Page', url: 'terms.html', excerpt: 'Terms of use governing the JCC website and services.' },
  { title: 'Cookie Policy', type: 'Page', url: 'cookies.html', excerpt: 'How JCC uses cookies to improve your experience on our website.' },
  { title: 'Gallery', type: 'Page', url: 'gallery.html', excerpt: 'Photography of aluminium and glass works delivered across Riyadh and Al Khobar.' },
  { title: 'Case Studies', type: 'Page', url: 'case-studies.html', excerpt: 'Aluminium and glass works delivered by JCC across the Kingdom.' },
  { title: 'Office Locations', type: 'Page', url: 'office-locations.html', excerpt: 'Our locations in Riyadh and Al Khobar, Saudi Arabia.' },
  { title: 'Get In Touch', type: 'Page', url: 'get-in-touch.html', excerpt: 'Send your enquiry to the JCC team for quotes, partnerships, and support.' },
  { title: 'Job Application', type: 'Page', url: 'apply.html', excerpt: 'Submit your application directly through the JCC online recruitment form.' }
];

const POPULAR_SEARCH_QUERIES = ['Glass', 'Aluminium', 'Cladding', 'Projects'];

function initSearch() {
  const searchInput = document.querySelector('.search-input');
  const searchResults = document.querySelector('.search-results');
  if (!searchInput || !searchResults) return;

  // Prefill from ?q= URL parameter so search.html?q=glass works on submit
  const urlQuery = new URLSearchParams(window.location.search).get('q');
  if (urlQuery !== null) {
    searchInput.value = urlQuery;
  }

  // Run an initial search on load when a query is present
  if (searchInput.value.trim()) {
    runSearch(searchInput.value.trim());
  } else {
    renderInitialState();
  }

  // Live search on input, debounced
  searchInput.addEventListener('input', debounce((e) => {
    const query = e.target.value.trim();
    if (!query) {
      renderInitialState();
      return;
    }
    runSearch(query);
  }, 300));

  function runSearch(rawQuery) {
    renderLoading();

    // Simulated latency so the loading state is visible even on instant queries
    setTimeout(() => {
      const query = rawQuery.toLowerCase();
      const results = SEARCH_INDEX.filter(item =>
        item.title.toLowerCase().includes(query) ||
        item.type.toLowerCase().includes(query) ||
        item.excerpt.toLowerCase().includes(query)
      );

      if (results.length === 0) {
        renderNoResults(rawQuery);
      } else {
        renderResults(results, rawQuery);
      }
    }, 250);
  }

  function renderInitialState() {
    searchResults.innerHTML =
      '<div class="search-results__empty">' +
        '<p class="search-results__empty-copy">Enter a search term to find relevant content across our website — projects, services, products, news, and more.</p>' +
        popularChipsMarkup() +
      '</div>';
  }

  function renderLoading() {
    searchResults.innerHTML =
      '<div class="search-results__loading" role="status" aria-live="polite">' +
        '<div class="spinner" aria-hidden="true"></div>' +
        '<p class="search-results__loading-text">Searching JCC content…</p>' +
      '</div>';
  }

  function renderNoResults(rawQuery) {
    searchResults.innerHTML =
      '<div class="search-results__empty">' +
        '<p class="search-results__empty-copy">No results found for "' + escapeHtml(rawQuery) + '". Try a different keyword, or browse one of these popular searches:</p>' +
        popularChipsMarkup() +
      '</div>';
  }

  function renderResults(results, rawQuery) {
    const cardMarkup = results.map(item =>
      '<a class="search-result" href="' + item.url + '">' +
        '<span class="search-result__type">' + item.type + '</span>' +
        '<h3 class="search-result__title">' + highlightText(item.title, rawQuery) + '</h3>' +
        '<p class="search-result__excerpt">' + highlightText(item.excerpt, rawQuery) + '</p>' +
      '</a>'
    ).join('');

    const resultWord = results.length === 1 ? 'result' : 'results';
    searchResults.innerHTML =
      '<p class="search-results__count">' + results.length + ' ' + resultWord + ' for "' + escapeHtml(rawQuery) + '"</p>' +
      cardMarkup;
  }

  function popularChipsMarkup() {
    return (
      '<div class="search-results__chips">' +
        '<span class="search-results__chips-label">Popular searches:</span>' +
        POPULAR_SEARCH_QUERIES.map(q =>
          '<a class="search-results__chip" href="search.html?q=' + encodeURIComponent(q) + '">' + q + '</a>'
        ).join('') +
      '</div>'
    );
  }
}

function debounce(fn, delay) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function highlightText(text, query) {
  if (!query) return text;
  const regex = new RegExp('(' + escapeRegExp(query) + ')', 'gi');
  return text.replace(regex, '<mark>$1</mark>');
}

/* --- Newsletter Signup --- */
function initNewsletter() {
  document.querySelectorAll('.newsletter-form').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = form.querySelector('input[type="email"]').value;
      if (email) {
        // Show success message
        const successMsg = document.createElement('div');
        successMsg.className = 'newsletter-success';
        successMsg.textContent = 'Thank you for subscribing!';
        successMsg.style.cssText = 'color: var(--color-success); margin-top: var(--space-2); font-size: var(--text-sm);';
        form.appendChild(successMsg);
        form.reset();
        setTimeout(() => successMsg.remove(), 3000);
      }
    });
  });
}
