/* ============================================
   JCC Main JavaScript
   Navigation, Interactions, Utilities
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileNav();
  initBackToTop();
  initAccordions();
  initTabs();
  initSmoothScroll();
  initFormValidation();
  initScrollReveal();
  initSearch();
  initNewsletter();
});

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

  toggle.addEventListener('click', () => {
    const isOpen = mobileNav.classList.contains('mobile-nav--open');
    toggle.classList.toggle('menu-toggle--active');
    mobileNav.classList.toggle('mobile-nav--open');
    document.body.style.overflow = isOpen ? '' : 'hidden';
  });

  // Close on link click
  mobileNav.querySelectorAll('.mobile-nav__link').forEach(link => {
    link.addEventListener('click', () => {
      toggle.classList.remove('menu-toggle--active');
      mobileNav.classList.remove('mobile-nav--open');
      document.body.style.overflow = '';
    });
  });

  // Close on escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileNav.classList.contains('mobile-nav--open')) {
      toggle.classList.remove('menu-toggle--active');
      mobileNav.classList.remove('mobile-nav--open');
      document.body.style.overflow = '';
    }
  });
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
  { title: 'Royal Tower Residences', type: 'Project', url: 'projects/royal-tower-residences.html', excerpt: '32-storey luxury residential tower with panoramic city views and sustainable design, Dubai.' },
  { title: 'Marina Walk Commercial Hub', type: 'Project', url: 'projects/marina-walk-commercial.html', excerpt: 'Premium waterfront commercial complex with retail, offices, and dining overlooking the marina.' },
  { title: 'Jeddah Airport Expansion', type: 'Project', url: 'projects/jeddah-airport-expansion.html', excerpt: 'Major international terminal expansion adding gates, lounges, and passenger facilities in Saudi Arabia.' },
  { title: 'Palm Vista Estates', type: 'Project', url: 'projects/palm-vista-estates.html', excerpt: 'Exclusive community of 120 luxury villas with private beach access, Doha, Qatar.' },
  { title: 'Gulf Business Center', type: 'Project', url: 'projects/gulf-business-center.html', excerpt: 'Grade A office tower with LEED Gold certification and smart building technology, Bahrain.' },
  { title: 'Kuwait Industrial Complex', type: 'Project', url: 'projects/kuwait-industrial-complex.html', excerpt: 'State-of-the-art manufacturing facility with automated production lines and warehouse space.' },
  { title: 'Dubai Metro Extension', type: 'Project', url: 'projects/dubai-metro-extension.html', excerpt: '12km metro line extension connecting key commercial and residential districts across Dubai.' },
  { title: 'Oman Beach Resort', type: 'Project', url: 'projects/oman-beach-resort.html', excerpt: 'Luxury beachfront resort with 200 rooms, spa, and conference facilities, Muscat.' },
  { title: 'Riyadh Tech Park', type: 'Project', url: 'projects/riyadh-tech-park.html', excerpt: 'Cutting-edge technology campus with smart building features and a sustainability focus.' },
  { title: 'Sheikh Zayed Mosque Extension', type: 'Project', url: 'projects/sheikh-zayed-mosque-extension.html', excerpt: "Expansion and renovation of the iconic mosque's visitor facilities and courtyard areas." },
  { title: 'Al Noor Hospital', type: 'Project', url: 'projects/al-noor-hospital.html', excerpt: 'Modern 200-bed hospital with advanced medical facilities and patient-centred design.' },
  { title: 'King Saud University', type: 'Project', url: 'projects/king-saud-university.html', excerpt: 'Campus expansion including new faculty buildings, research labs, and student facilities.' },
  { title: 'Doha Festival City', type: 'Project', url: 'projects/doha-festival-city.html', excerpt: 'Massive mixed-use development featuring retail, entertainment, and residential components.' },
  { title: 'NEOM Bay Hospital', type: 'Project', url: 'projects/neom-bay-hospital.html', excerpt: 'Futuristic healthcare facility within NEOM featuring smart hospital technology.' },
  { title: 'American University of Dubai', type: 'Project', url: 'projects/american-university-dubai.html', excerpt: 'Campus modernization including new academic buildings, library, and student centre.' },
  { title: 'Abu Dhabi Government Complex', type: 'Project', url: 'projects/abu-dhabi-government-complex.html', excerpt: 'Prestigious administrative headquarters with sustainable design and smart building systems.' },
  { title: 'Saudi Aramco Facility', type: 'Project', url: 'projects/saudi-aramco-facility.html', excerpt: 'Industrial processing facility with specialized cladding and facade systems for extreme conditions.' },
  { title: 'King Abdulaziz Center', type: 'Project', url: 'projects/king-abdulaziz-center.html', excerpt: 'Cultural centre featuring complex geometric facade systems and innovative architecture.' },

  /* Services */
  { title: 'Aluminium Works', type: 'Service', url: 'aluminium-works.html', excerpt: 'Curtain walls, windows, partitions, and facades with precision fabrication and expert installation.' },
  { title: 'Glass Works', type: 'Service', url: 'glass-works.html', excerpt: 'Structural glazing, spider glazing, glass partitions, and doors for modern architecture.' },
  { title: 'Cladding Solutions', type: 'Service', url: 'cladding-solutions.html', excerpt: 'ACP, stone, and HPL exterior envelope systems for modern architecture.' },
  { title: 'Custom Solutions', type: 'Service', url: 'custom-solutions.html', excerpt: 'Bespoke fabrication and turnkey projects for specialized architectural requirements.' },
  { title: 'Accessories & Hardware', type: 'Service', url: 'accessories-hardware.html', excerpt: 'Premium architectural fittings and components for aluminium, glass, and cladding systems.' },

  /* Products */
  { title: 'Aluminium Systems', type: 'Product', url: 'products/aluminium-systems.html', excerpt: 'Schüco, Reynaers, and Hydro window, door, and curtain wall systems for facades.' },
  { title: 'Glass Types', type: 'Product', url: 'products/glass-types.html', excerpt: 'Tempered, laminated, insulated, and Low-E glass from Guardian, Pilkington, and AGC.' },
  { title: 'Cladding Panels', type: 'Product', url: 'products/cladding-panels.html', excerpt: 'ACP, HPL, stone, and fire-resistant panels for rainscreen and ventilated facades.' },
  { title: 'Hardware & Accessories', type: 'Product', url: 'products/hardware-accessories.html', excerpt: 'Door hardware, seals, gaskets, and glazing accessories from certified manufacturers.' },

  /* News */
  { title: 'Sustainable Construction Practices', type: 'News', url: 'news/sustainable-construction-practices.html', excerpt: 'How JCC leads with innovative materials, green building techniques, and energy-efficient methods.' },
  { title: 'JCC Awarded Best Contractor 2026', type: 'News', url: 'news/jcc-awarded-best-contractor.html', excerpt: 'Recognized for outstanding project delivery, safety standards, and client satisfaction.' },

  /* Careers */
  { title: 'Senior Project Manager', type: 'Career', url: 'careers/senior-project-manager.html', excerpt: 'Lead major construction and facade projects across the region; 8+ years experience, Dubai.' },
  { title: 'Site Engineer', type: 'Career', url: 'careers/site-engineer.html', excerpt: 'Engineering role supporting project delivery on site; 3-5 years experience, Abu Dhabi.' },
  { title: 'Safety Manager', type: 'Career', url: 'careers/safety-manager.html', excerpt: 'Drive JCC\'s zero-incident safety culture across project sites, Doha.' },
  { title: 'Quantity Surveyor', type: 'Career', url: 'careers/quantity-surveyor.html', excerpt: 'Manage commercial and cost functions for construction projects, Riyadh.' },
  { title: 'BIM Specialist', type: 'Career', url: 'careers/bim-specialist.html', excerpt: 'Develop and coordinate building information models for complex facade systems, Dubai.' },

  /* Pages */
  { title: 'Home', type: 'Page', url: 'index.html', excerpt: 'Jameel Construction Company delivering iconic projects across the Middle East since 1987.' },
  { title: 'About Us', type: 'Page', url: 'about.html', excerpt: '35+ years of building excellence, leadership, certifications, and quality commitment.' },
  { title: 'Services', type: 'Page', url: 'services.html', excerpt: 'Specialist construction solutions including aluminium, glass, cladding, and custom fabrications.' },
  { title: 'Projects', type: 'Page', url: 'projects.html', excerpt: 'Portfolio of landmark residential towers, commercial complexes, and infrastructure developments.' },
  { title: 'Products', type: 'Page', url: 'products.html', excerpt: 'Premium construction products — aluminium systems, glass types, cladding panels, and hardware.' },
  { title: 'Our Process', type: 'Page', url: 'process.html', excerpt: 'From consultation and planning to design, fabrication, installation, and project handover.' },
  { title: 'News & Media', type: 'Page', url: 'news.html', excerpt: 'Press releases, company updates, industry insights, and project announcements from JCC.' },
  { title: 'Careers', type: 'Page', url: 'careers.html', excerpt: 'Explore current openings in project management, engineering, and construction roles.' },
  { title: 'Contact Us', type: 'Page', url: 'contact.html', excerpt: 'Reach our teams in Dubai, Abu Dhabi, and across the Middle East for construction enquiries.' },
  { title: 'FAQs', type: 'Page', url: 'faqs.html', excerpt: 'Answers to common questions about JCC services, projects, products, and careers.' },
  { title: 'Downloads', type: 'Page', url: 'downloads.html', excerpt: 'Brochures, product catalogs, service documentation, and technical resources.' },
  { title: 'Sitemap', type: 'Page', url: 'sitemap.html', excerpt: 'Complete overview of every page on the JCC website.' },
  { title: 'Privacy Policy', type: 'Page', url: 'privacy.html', excerpt: 'How JCC collects, uses, and protects your personal information.' },
  { title: 'Terms & Conditions', type: 'Page', url: 'terms.html', excerpt: 'Terms of use governing the JCC website and services.' },
  { title: 'Cookie Policy', type: 'Page', url: 'cookies.html', excerpt: 'How JCC uses cookies to improve your experience on our website.' },
  { title: 'Gallery', type: 'Page', url: 'gallery.html', excerpt: 'Construction photography, project completions, events, and team activities.' },
  { title: 'Case Studies', type: 'Page', url: 'case-studies.html', excerpt: 'In-depth looks at JCC\'s most complex construction challenges and solutions.' },
  { title: 'Office Locations', type: 'Page', url: 'office-locations.html', excerpt: 'Regional office details in Dubai, Abu Dhabi, Riyadh, and other key markets.' },
  { title: 'Get In Touch', type: 'Page', url: 'get-in-touch.html', excerpt: 'Send your enquiry to the JCC team for quotes, partnerships, and support.' },
  { title: 'Job Application', type: 'Page', url: 'apply.html', excerpt: 'Submit your application directly through the JCC online recruitment form.' }
];

const POPULAR_SEARCH_QUERIES = ['Glass', 'Aluminium', 'Hospital', 'Careers'];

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
