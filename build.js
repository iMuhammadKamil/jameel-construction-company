const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, 'src');
const DIST = path.join(__dirname, 'dist');
const COMPONENTS = path.join(SRC, 'components');
const PAGES = path.join(SRC, 'pages');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function readFile(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function writeFile(filePath, content) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, content, 'utf8');
}

function processTemplate(html, data = {}) {
  // Process {{include:filename}} tags
  html = html.replace(/\{\{include:([^}]+)\}\}/g, (match, filename) => {
    const includePath = path.join(SRC, 'components', filename);
    if (fs.existsSync(includePath)) {
      return readFile(includePath);
    }
    console.warn(`Include not found: ${filename}`);
    return '';
  });

  // Process {{var:variableName}} tags
  for (const [key, value] of Object.entries(data)) {
    const regex = new RegExp(`\\{\\{var:${key}\\}\\}`, 'g');
    html = html.replace(regex, value || '');
  }

  return html;
}

function loadContent(file) {
  const p = path.join(__dirname, file);
  if (fs.existsSync(p)) return require(p);
  return null;
}

function buildPage(pageFile, outputFile, data = {}) {
  const pagePath = path.join(PAGES, pageFile);
  if (!fs.existsSync(pagePath)) {
    console.warn(`Page not found: ${pageFile}`);
    return;
  }

  // Merge optional content data for detail pages (src/data/*.js)
  const slug = path.basename(outputFile, '.html');
  let merged = data;
  if (outputFile.startsWith('projects/')) {
    const content = loadContent('src/data/project-content.js');
    if (content && content[slug]) merged = { ...content[slug], ...data };
  } else if (outputFile.startsWith('case-studies/')) {
    const content = loadContent('src/data/case-studies-content.js');
    if (content && content[slug]) merged = { ...content[slug], ...data };
  } else if (outputFile.startsWith('news/')) {
    const content = loadContent('src/data/news-content.js');
    if (content && content[slug]) merged = { ...content[slug], ...data };
  }

  // Auto base path for shared components (header/footer/cta)
  const depth = outputFile.split('/').length - 1;
  merged = { ...merged, base: depth > 0 ? '../'.repeat(depth) : '' };

  let html = readFile(pagePath);
  html = processTemplate(html, merged);

  // Inject favicon into every page
  if (!html.includes('rel="icon"')) {
    html = html.replace('</head>', `  <link rel="icon" type="image/svg+xml" href="${merged.base}assets/favicon.svg">\n</head>`);
  }

  const outputPath = path.join(DIST, outputFile);
  writeFile(outputPath, html);
  console.log(`Built: ${outputFile}`);
}

function copyFile(srcFile, destFile) {
  const srcPath = path.join(__dirname, srcFile);
  const destPath = path.join(DIST, destFile);
  if (fs.existsSync(srcPath)) {
    ensureDir(path.dirname(destPath));
    fs.copyFileSync(srcPath, destPath);
    console.log(`Copied: ${destFile}`);
  }
}

// Build all pages
function build() {
  console.log('Building JCC Website...\n');

  ensureDir(DIST);

  // Build main pages
  buildPage('home.html', 'index.html');
  buildPage('about.html', 'about.html');
  buildPage('services.html', 'services.html');
  buildPage('projects.html', 'projects.html');
  buildPage('products.html', 'products.html');
  buildPage('process.html', 'process.html');
  buildPage('news.html', 'news.html');
  buildPage('careers.html', 'careers.html');
  buildPage('contact.html', 'contact.html');
  buildPage('gallery.html', 'gallery.html');
  buildPage('case-studies.html', 'case-studies.html');

  // Build utility pages
  buildPage('search.html', 'search.html');
  buildPage('sitemap.html', 'sitemap.html');
  buildPage('faqs.html', 'faqs.html');
  buildPage('downloads.html', 'downloads.html');
  buildPage('privacy.html', 'privacy.html');
  buildPage('terms.html', 'terms.html');
  buildPage('cookies.html', 'cookies.html');
  buildPage('404.html', '404.html');

  // Build service detail pages
  buildPage('aluminium-works.html', 'aluminium-works.html');
  buildPage('glass-works.html', 'glass-works.html');
  buildPage('cladding-solutions.html', 'cladding-solutions.html');
  buildPage('custom-solutions.html', 'custom-solutions.html');
  buildPage('accessories-hardware.html', 'accessories-hardware.html');

  // Build aluminium systems as standalone page (not template)
  buildPage('aluminium-systems.html', 'products/aluminium-systems.html');

  // Build glass types as standalone page (not template)
  buildPage('glass-types.html', 'products/glass-types.html');

  // Build cladding panels as standalone page (not template)
  buildPage('cladding-panels.html', 'products/cladding-panels.html');

  // Build hardware & accessories as standalone page (not template)
  buildPage('hardware-accessories.html', 'products/hardware-accessories.html');

  // Build detail pages
  buildPage('project-detail.html', 'projects/royal-tower-residences.html', {
    'project-title': 'Royal Tower Residences',
    'project-category': 'Residential',
    'project-location': 'Dubai, UAE',
    'project-year': '2024',
    'project-status': 'Completed',
    'project-client': 'Al Nakheel Development',
    'project-area': '45,000 sqm',
    'project-scope': 'Full Facade & Interior',
    'project-hero-image': 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1920&h=800&fit=crop',
    'project-desc': 'A landmark 32-storey residential tower featuring luxury apartments with panoramic city views, premium amenities, and sustainable design principles.',
    'project-overview': 'Royal Tower Residences stands as a landmark in Dubai\'s skyline, rising 32 storeys to deliver luxury apartment living with unmatched panoramic city views. JCC was appointed to deliver the complete facade package, combining aluminium curtain walls, structural glazing, and premium cladding systems to create a striking architectural statement. The project demanded precision engineering to achieve the tower\'s distinctive curved profile while meeting the highest standards of thermal performance, acoustic insulation, and weather resistance in Dubai\'s demanding climate.',
    'project-features': '<li>32-storey residential tower with 180 luxury apartments</li><li>Full-height curtain wall glazing with panoramic city views</li><li>Premium aluminium and cladding facade systems</li><li>LEED Gold sustainability certification</li><li>Smart home integration throughout</li><li>Private amenity deck with infinity pool</li>',
    'project-scope-desc': 'JCC delivered a comprehensive facade package encompassing design, engineering, fabrication, and installation. The scope included aluminium curtain wall systems, structural glazing, decorative cladding panels, and integrated shading elements. Our team worked closely with the architect and main contractor to achieve the tower\'s distinctive aesthetic while ensuring long-term performance and maintainability.',
    'project-scope-highlights': '<div class="pj-scope__item"><div class="pj-scope__item-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/></svg></div><h4>Curtain Wall</h4><p>Unitised aluminium curtain wall system</p></div><div class="pj-scope__item"><div class="pj-scope__item-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="18" rx="2"/><line x1="2" y1="12" x2="22" y2="12"/></svg></div><h4>Structural Glazing</h4><p>High-performance insulated glass units</p></div><div class="pj-scope__item"><div class="pj-scope__item-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/></svg></div><h4>ACP Cladding</h4><p>Aluminium composite panel system</p></div><div class="pj-scope__item"><div class="pj-scope__item-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg></div><h4>Shading</h4><p>Integrated solar shading elements</p></div>',
    'project-challenges': '<div class="pj-challenge"><div class="pj-challenge__header"><div class="pj-challenge__icon pj-challenge__icon--challenge"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></div><span class="pj-challenge__label">Challenge</span></div><h3>Curved Facade Geometry</h3><p>The tower\'s distinctive curved profile required complex 3D modelling and precision fabrication to ensure every panel and fitting aligned perfectly across 32 storeys.</p></div><div class="pj-challenge"><div class="pj-challenge__header"><div class="pj-challenge__icon pj-challenge__icon--solution"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div><span class="pj-challenge__label">Solution</span></div><h3>BIM Coordination</h3><p>Full BIM coordination with the design team enabled precise panel scheduling and automated CNC programming, reducing installation time by 20%.</p></div><div class="pj-challenge"><div class="pj-challenge__header"><div class="pj-challenge__icon pj-challenge__icon--challenge"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></div><span class="pj-challenge__label">Challenge</span></div><h3>Extreme Climate Performance</h3><p>Dubai\'s extreme heat and humidity required facade systems with exceptional thermal performance and long-term weather resistance.</p></div><div class="pj-challenge"><div class="pj-challenge__header"><div class="pj-challenge__icon pj-challenge__icon--solution"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div><span class="pj-challenge__label">Solution</span></div><h3>High-Performance Systems</h3><p>Premium insulated glazing units with low-e coatings and thermally broken aluminium profiles achieved U-values below 1.4 W/mÂ²K.</p></div>',
    'project-results': '<div class="pj-result"><div class="pj-result__number">45K</div><div class="pj-result__label">Square Metres</div></div><div class="pj-result"><div class="pj-result__number">18</div><div class="pj-result__label">Months Duration</div></div><div class="pj-result"><div class="pj-result__number">0</div><div class="pj-result__label">Safety Incidents</div></div><div class="pj-result"><div class="pj-result__number">LEED</div><div class="pj-result__label">Gold Certified</div></div>',
    'project-related': '<a href="../projects/marina-walk-commercial.html" class="pj-related-card"><div class="pj-related-card__image"><img src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&h=400&fit=crop" alt="Marina Walk Commercial Hub" loading="lazy"></div><div class="pj-related-card__body"><span class="pj-related-card__badge">Commercial</span><h3 class="pj-related-card__title">Marina Walk Commercial Hub</h3><p class="pj-related-card__meta">Abu Dhabi, UAE â€¢ 2023</p></div></a><a href="../projects/palm-vista-estates.html" class="pj-related-card"><div class="pj-related-card__image"><img src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&h=400&fit=crop" alt="Palm Vista Estates" loading="lazy"></div><div class="pj-related-card__body"><span class="pj-related-card__badge">Residential</span><h3 class="pj-related-card__title">Palm Vista Estates</h3><p class="pj-related-card__meta">Doha, Qatar â€¢ 2023</p></div></a><a href="../projects/oman-beach-resort.html" class="pj-related-card"><div class="pj-related-card__image"><img src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&h=400&fit=crop" alt="Oman Beach Resort" loading="lazy"></div><div class="pj-related-card__body"><span class="pj-related-card__badge">Residential</span><h3 class="pj-related-card__title">Oman Beach Resort</h3><p class="pj-related-card__meta">Muscat, Oman â€¢ 2025</p></div></a>',
    'project-gallery': '<div class="pj-gallery__item pj-gallery__item--wide"><img src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=900&h=500&fit=crop" alt="Royal Tower Residences - exterior view" loading="lazy"><div class="pj-gallery__overlay"><span class="pj-gallery__caption">Exterior View</span></div><div class="pj-gallery__zoom"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg></div></div><div class="pj-gallery__item"><img src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&h=450&fit=crop" alt="Royal Tower Residences - curtain wall detail" loading="lazy"><div class="pj-gallery__overlay"><span class="pj-gallery__caption">Curtain Wall Detail</span></div><div class="pj-gallery__zoom"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg></div></div><div class="pj-gallery__item"><img src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&h=450&fit=crop" alt="Royal Tower Residences - installation progress" loading="lazy"><div class="pj-gallery__overlay"><span class="pj-gallery__caption">Installation Progress</span></div><div class="pj-gallery__zoom"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg></div></div><div class="pj-gallery__item"><img src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&h=450&fit=crop" alt="Royal Tower Residences - completed facade" loading="lazy"><div class="pj-gallery__overlay"><span class="pj-gallery__caption">Completed Facade</span></div><div class="pj-gallery__zoom"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg></div></div><div class="pj-gallery__item pj-gallery__item--wide"><img src="https://images.unsplash.com/photo-1545558014-8692077e9b5c?w=900&h=500&fit=crop" alt="Royal Tower Residences - night view" loading="lazy"><div class="pj-gallery__overlay"><span class="pj-gallery__caption">Night View</span></div><div class="pj-gallery__zoom"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg></div></div>'
  });
  buildPage('project-detail.html', 'projects/marina-walk-commercial.html', {
    'project-title': 'Marina Walk Commercial Hub',
    'project-category': 'Commercial',
    'project-location': 'Abu Dhabi, UAE',
    'project-year': '2023',
    'project-status': 'Completed',
    'project-client': 'Gulf Properties LLC',
    'project-area': '28,000 sqm',
    'project-scope': 'Complete Facade Package',
    'project-hero-image': 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1920&h=800&fit=crop',
    'project-desc': 'A premium waterfront commercial complex with retail spaces, offices, and dining facilities overlooking the marina.',
    'project-overview': 'Marina Walk Commercial Hub is a premier waterfront development in Abu Dhabi, combining retail, dining, and office spaces in a striking architectural composition. JCC delivered the complete facade package, including structural glazing, aluminium framing, and decorative cladding that maximises marina views while providing thermal comfort and weather protection.',
    'project-features': '<li>Premium waterfront commercial complex</li><li>Full-height structural glazing for marina views</li><li>Aluminium and glass entrance canopies</li><li>Decorative cladding and feature elements</li><li>Sustainable building systems</li>',
    'project-scope-desc': 'JCC provided end-to-end facade services from design coordination through installation, delivering a premium building envelope that meets the demands of Abu Dhabi\'s waterfront environment.',
    'project-scope-highlights': '<div class="pj-scope__item"><div class="pj-scope__item-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="18" rx="2"/><line x1="2" y1="12" x2="22" y2="12"/></svg></div><h4>Structural Glazing</h4><p>Marine-grade glazing systems</p></div><div class="pj-scope__item"><div class="pj-scope__item-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/></svg></div><h4>Aluminium Works</h4><p>Precision framing and entrances</p></div><div class="pj-scope__item"><div class="pj-scope__item-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/></svg></div><h4>Cladding</h4><p>Decorative panel systems</p></div><div class="pj-scope__item"><div class="pj-scope__item-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg></div><h4>Canopies</h4><p>Entrance canopy structures</p></div>',
    'project-challenges': '<div class="pj-challenge"><div class="pj-challenge__header"><div class="pj-challenge__icon pj-challenge__icon--challenge"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></div><span class="pj-challenge__label">Challenge</span></div><h3>Marine Environment</h3><p>The waterfront location exposed the facade to salt spray and high humidity, requiring materials with exceptional corrosion resistance.</p></div><div class="pj-challenge"><div class="pj-challenge__header"><div class="pj-challenge__icon pj-challenge__icon--solution"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div><span class="pj-challenge__label">Solution</span></div><h3>Marine-Grade Materials</h3><p>PVDF-coated aluminium and marine-grade stainless steel fixings ensured long-term durability in the harsh coastal environment.</p></div>',
    'project-results': '<div class="pj-result"><div class="pj-result__number">28K</div><div class="pj-result__label">Square Metres</div></div><div class="pj-result"><div class="pj-result__number">14</div><div class="pj-result__label">Months Duration</div></div><div class="pj-result"><div class="pj-result__number">0</div><div class="pj-result__label">Safety Incidents</div></div><div class="pj-result"><div class="pj-result__number">98%</div><div class="pj-result__label">On-Time Delivery</div></div>',
    'project-related': '<a href="../projects/royal-tower-residences.html" class="pj-related-card"><div class="pj-related-card__image"><img src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&h=400&fit=crop" alt="Royal Tower Residences" loading="lazy"></div><div class="pj-related-card__body"><span class="pj-related-card__badge">Residential</span><h3 class="pj-related-card__title">Royal Tower Residences</h3><p class="pj-related-card__meta">Dubai, UAE â€¢ 2024</p></div></a><a href="../projects/gulf-business-center.html" class="pj-related-card"><div class="pj-related-card__image"><img src="https://images.unsplash.com/photo-1577495508048-b635879837f1?w=600&h=400&fit=crop" alt="Gulf Business Center" loading="lazy"></div><div class="pj-related-card__body"><span class="pj-related-card__badge">Commercial</span><h3 class="pj-related-card__title">Gulf Business Center</h3><p class="pj-related-card__meta">Bahrain â€¢ 2024</p></div></a><a href="../projects/riyadh-tech-park.html" class="pj-related-card"><div class="pj-related-card__image"><img src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&h=400&fit=crop" alt="Riyadh Tech Park" loading="lazy"></div><div class="pj-related-card__body"><span class="pj-related-card__badge">Commercial</span><h3 class="pj-related-card__title">Riyadh Tech Park</h3><p class="pj-related-card__meta">Riyadh, Saudi Arabia â€¢ 2026</p></div></a>',
    'project-gallery': '<div class="pj-gallery__item pj-gallery__item--wide"><img src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=900&h=500&fit=crop" alt="Marina Walk Commercial Hub - exterior" loading="lazy"><div class="pj-gallery__overlay"><span class="pj-gallery__caption">Waterfront View</span></div><div class="pj-gallery__zoom"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div></div><div class="pj-gallery__item"><img src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&h=450&fit=crop" alt="Marina Walk - structural glazing" loading="lazy"><div class="pj-gallery__overlay"><span class="pj-gallery__caption">Structural Glazing</span></div><div class="pj-gallery__zoom"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div></div><div class="pj-gallery__item"><img src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&h=450&fit=crop" alt="Marina Walk - entrance canopy" loading="lazy"><div class="pj-gallery__overlay"><span class="pj-gallery__caption">Entrance Canopy</span></div><div class="pj-gallery__zoom"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div></div>'
  });
  buildPage('project-detail.html', 'projects/jeddah-airport-expansion.html', {
    'project-title': 'Jeddah Airport Expansion',
    'project-category': 'Government',
    'project-location': 'Jeddah, Saudi Arabia',
    'project-year': '2025',
    'project-status': 'In Progress',
    'project-client': 'Saudi Aviation Authority',
    'project-area': '120,000 sqm',
    'project-scope': 'Terminal Facade Systems',
    'project-hero-image': 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1920&h=800&fit=crop',
    'project-desc': 'Major expansion of the international terminal including new gates, lounges, and passenger facilities.',
    'project-overview': 'The Jeddah Airport Expansion is a major infrastructure project involving the extension of the international terminal to accommodate growing passenger volumes. JCC has been appointed to deliver the terminal facade systems, including curtain walls, structural glazing, and cladding that will define the airport\'s modern architectural identity.',
    'project-features': '<li>120,000 sqm terminal expansion</li><li>Modern curtain wall facade systems</li><li>Energy-efficient glazing solutions</li><li>Compliance with aviation security standards</li><li>Integration with existing terminal structure</li>',
    'project-scope-desc': 'JCC is delivering comprehensive facade solutions for the terminal expansion, working within the operational constraints of an active airport environment.',
    'project-scope-highlights': '<div class="pj-scope__item"><div class="pj-scope__item-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="18" rx="2"/><line x1="2" y1="12" x2="22" y2="12"/></svg></div><h4>Curtain Walls</h4><p>Terminal facade systems</p></div><div class="pj-scope__item"><div class="pj-scope__item-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/></svg></div><h4>Cladding</h4><p>External panel systems</p></div><div class="pj-scope__item"><div class="pj-scope__item-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg></div><h4>Glazing</h4><p>High-performance glass</p></div><div class="pj-scope__item"><div class="pj-scope__item-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/></svg></div><h4>Canopies</h4><p>Entrance structures</p></div>',
    'project-challenges': '<div class="pj-challenge"><div class="pj-challenge__header"><div class="pj-challenge__icon pj-challenge__icon--challenge"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></div><span class="pj-challenge__label">Challenge</span></div><h3>Active Airport Operations</h3><p>Construction work had to be carried out while the airport remained fully operational, requiring strict safety protocols and phased installation.</p></div><div class="pj-challenge"><div class="pj-challenge__header"><div class="pj-challenge__icon pj-challenge__icon--solution"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div><span class="pj-challenge__label">Solution</span></div><h3>Phased Installation</h3><p>Modular unitised curtain wall systems enabled rapid installation during restricted working hours, minimising disruption to airport operations.</p></div>',
    'project-results': '<div class="pj-result"><div class="pj-result__number">120K</div><div class="pj-result__label">Square Metres</div></div><div class="pj-result"><div class="pj-result__number">24</div><div class="pj-result__label">Months Duration</div></div><div class="pj-result"><div class="pj-result__number">0</div><div class="pj-result__label">Safety Incidents</div></div><div class="pj-result"><div class="pj-result__number">LEED</div><div class="pj-result__label">Silver Target</div></div>',
    'project-related': '<a href="../projects/abu-dhabi-government-complex.html" class="pj-related-card"><div class="pj-related-card__image"><img src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&h=400&fit=crop" alt="Abu Dhabi Government Complex" loading="lazy"></div><div class="pj-related-card__body"><span class="pj-related-card__badge">Government</span><h3 class="pj-related-card__title">Abu Dhabi Government Complex</h3><p class="pj-related-card__meta">Abu Dhabi, UAE â€¢ 2024</p></div></a><a href="../projects/dubai-metro-extension.html" class="pj-related-card"><div class="pj-related-card__image"><img src="https://images.unsplash.com/photo-1545558014-8692077e9b5c?w=600&h=400&fit=crop" alt="Dubai Metro Extension" loading="lazy"></div><div class="pj-related-card__body"><span class="pj-related-card__badge">Government</span><h3 class="pj-related-card__title">Dubai Metro Extension</h3><p class="pj-related-card__meta">Dubai, UAE â€¢ 2024</p></div></a><a href="../projects/doha-festival-city.html" class="pj-related-card"><div class="pj-related-card__image"><img src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&h=400&fit=crop" alt="Doha Festival City" loading="lazy"></div><div class="pj-related-card__body"><span class="pj-related-card__badge">Commercial</span><h3 class="pj-related-card__title">Doha Festival City</h3><p class="pj-related-card__meta">Doha, Qatar â€¢ 2024</p></div></a>',
    'project-gallery': '<div class="pj-gallery__item pj-gallery__item--wide"><img src="https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=900&h=500&fit=crop" alt="Jeddah Airport Expansion - terminal view" loading="lazy"><div class="pj-gallery__overlay"><span class="pj-gallery__caption">Terminal Overview</span></div><div class="pj-gallery__zoom"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div></div><div class="pj-gallery__item"><img src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&h=450&fit=crop" alt="Jeddah Airport - facade installation" loading="lazy"><div class="pj-gallery__overlay"><span class="pj-gallery__caption">Facade Installation</span></div><div class="pj-gallery__zoom"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div></div><div class="pj-gallery__item"><img src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&h=450&fit=crop" alt="Jeddah Airport - structural glazing" loading="lazy"><div class="pj-gallery__overlay"><span class="pj-gallery__caption">Structural Glazing</span></div><div class="pj-gallery__zoom"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div></div>'
  });
  buildPage('project-detail.html', 'projects/palm-vista-estates.html', {
    'project-title': 'Palm Vista Estates',
    'project-category': 'Residential',
    'project-location': 'Doha, Qatar',
    'project-year': '2023',
    'project-status': 'Completed',
    'project-client': 'Qatar Development Bank',
    'project-area': '85,000 sqm',
    'project-scope': 'Villa Facade Systems',
    'project-hero-image': 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1920&h=800&fit=crop',
    'project-desc': 'An exclusive community of 120 luxury villas with private beaches and world-class amenities.',
    'project-overview': 'Palm Vista Estates is an exclusive residential community in Doha featuring 120 luxury villas with private beach access and premium amenities. JCC delivered the facade packages for all villas, creating a cohesive architectural identity while accommodating individual customisation requirements.',
    'project-features': '<li>120 luxury villas with private beach access</li><li>Aluminium and glass facade systems</li><li>Custom shading and privacy screens</li><li>Consistent architectural language across community</li><li>Low-maintenance, durable materials</li>',
    'project-scope-desc': 'JCC designed and installed facade systems for 120 villas, balancing architectural consistency with individual owner preferences.',
    'project-scope-highlights': '<div class="pj-scope__item"><div class="pj-scope__item-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/></svg></div><h4>Window Systems</h4><p>High-performance aluminium windows</p></div><div class="pj-scope__item"><div class="pj-scope__item-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/></svg></div><h4>Door Systems</h4><p>Sliding and swing door packages</p></div><div class="pj-scope__item"><div class="pj-scope__item-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/></svg></div><h4>Shading</h4><p>Custom privacy and solar screens</p></div><div class="pj-scope__item"><div class="pj-scope__item-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></div><h4>Cladding</h4><p>Durable exterior panels</p></div>',
    'project-challenges': '<div class="pj-challenge"><div class="pj-challenge__header"><div class="pj-challenge__icon pj-challenge__icon--challenge"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></div><span class="pj-challenge__label">Challenge</span></div><h3>Scale and Consistency</h3><p>Delivering consistent quality and architectural identity across 120 individual villas required meticulous planning and quality control.</p></div><div class="pj-challenge"><div class="pj-challenge__header"><div class="pj-challenge__icon pj-challenge__icon--solution"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></div><span class="pj-challenge__label">Solution</span></div><h3>Modular Approach</h3><p>Standardised module library with customisable options enabled rapid production while maintaining design flexibility for individual villas.</p></div>',
    'project-results': '<div class="pj-result"><div class="pj-result__number">120</div><div class="pj-result__label">Villas Delivered</div></div><div class="pj-result"><div class="pj-result__number">85K</div><div class="pj-result__label">Square Metres</div></div><div class="pj-result"><div class="pj-result__number">0</div><div class="pj-result__label">Safety Incidents</div></div><div class="pj-result"><div class="pj-result__number">100%</div><div class="pj-result__label">Client Satisfaction</div></div>',
    'project-related': '<a href="../projects/royal-tower-residences.html" class="pj-related-card"><div class="pj-related-card__image"><img src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&h=400&fit=crop" alt="Royal Tower Residences" loading="lazy"></div><div class="pj-related-card__body"><span class="pj-related-card__badge">Residential</span><h3 class="pj-related-card__title">Royal Tower Residences</h3><p class="pj-related-card__meta">Dubai, UAE â€¢ 2024</p></div></a><a href="../projects/oman-beach-resort.html" class="pj-related-card"><div class="pj-related-card__image"><img src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&h=400&fit=crop" alt="Oman Beach Resort" loading="lazy"></div><div class="pj-related-card__body"><span class="pj-related-card__badge">Residential</span><h3 class="pj-related-card__title">Oman Beach Resort</h3><p class="pj-related-card__meta">Muscat, Oman â€¢ 2025</p></div></a><a href="../projects/marina-walk-commercial.html" class="pj-related-card"><div class="pj-related-card__image"><img src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&h=400&fit=crop" alt="Marina Walk Commercial Hub" loading="lazy"></div><div class="pj-related-card__body"><span class="pj-related-card__badge">Commercial</span><h3 class="pj-related-card__title">Marina Walk Commercial Hub</h3><p class="pj-related-card__meta">Abu Dhabi, UAE â€¢ 2023</p></div></a>',
    'project-gallery': '<div class="pj-gallery__item pj-gallery__item--wide"><img src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=900&h=500&fit=crop" alt="Palm Vista Estates - community view" loading="lazy"><div class="pj-gallery__overlay"><span class="pj-gallery__caption">Community Overview</span></div><div class="pj-gallery__zoom"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div></div><div class="pj-gallery__item"><img src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&h=450&fit=crop" alt="Palm Vista - villa facade" loading="lazy"><div class="pj-gallery__overlay"><span class="pj-gallery__caption">Villa Facade</span></div><div class="pj-gallery__zoom"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div></div><div class="pj-gallery__item"><img src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&h=450&fit=crop" alt="Palm Vista - window detail" loading="lazy"><div class="pj-gallery__overlay"><span class="pj-gallery__caption">Window Detail</span></div><div class="pj-gallery__zoom"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div></div>'
  });
  buildPage('project-detail.html', 'projects/gulf-business-center.html', {
    'project-title': 'Gulf Business Center',
    'project-category': 'Commercial',
    'project-location': 'Bahrain',
    'project-year': '2024',
    'project-status': 'Completed',
    'project-client': 'Gulf Holding Group',
    'project-area': '52,000 sqm',
    'project-desc': 'A Grade A office tower with LEED Gold certification and smart building technology.'
  });
  buildPage('project-detail.html', 'projects/kuwait-industrial-complex.html', {
    'project-title': 'Kuwait Industrial Complex',
    'project-category': 'Industrial',
    'project-location': 'Kuwait City, Kuwait',
    'project-year': '2022',
    'project-status': 'Completed',
    'project-client': 'Kuwait Industries Co.',
    'project-area': '120,000 sqm',
    'project-desc': 'A state-of-the-art manufacturing facility with automated production lines and warehouse space.'
  });
  buildPage('project-detail.html', 'projects/dubai-metro-extension.html', {
    'project-title': 'Dubai Metro Extension',
    'project-category': 'Government',
    'project-location': 'Dubai, UAE',
    'project-year': '2024',
    'project-status': 'Completed',
    'project-client': 'RTA Dubai',
    'project-area': '45,000 sqm',
    'project-desc': '12km metro line extension connecting key commercial and residential districts.'
  });
  buildPage('project-detail.html', 'projects/oman-beach-resort.html', {
    'project-title': 'Oman Beach Resort',
    'project-category': 'Residential',
    'project-location': 'Muscat, Oman',
    'project-year': '2025',
    'project-status': 'In Progress',
    'project-client': 'Oman Tourism Development',
    'project-area': '95,000 sqm',
    'project-desc': 'A luxury beachfront resort with 200 rooms, spa, and conference facilities.'
  });
  buildPage('project-detail.html', 'projects/riyadh-tech-park.html', {
    'project-title': 'Riyadh Tech Park',
    'project-category': 'Commercial',
    'project-location': 'Riyadh, Saudi Arabia',
    'project-year': '2026',
    'project-status': 'In Progress',
    'project-client': 'Saudi Technology Ventures',
    'project-area': '78,000 sqm',
    'project-desc': 'A cutting-edge technology campus with smart building features and sustainability focus.'
  });
  buildPage('project-detail.html', 'projects/sheikh-zayed-mosque-extension.html', {
    'project-title': 'Sheikh Zayed Mosque Extension',
    'project-category': 'Religious',
    'project-location': 'Abu Dhabi, UAE',
    'project-year': '2024',
    'project-status': 'Completed',
    'project-client': 'Sheikh Zayed Foundation',
    'project-area': '35,000 sqm',
    'project-desc': 'Expansion and renovation of the iconic mosque\'s visitor facilities and courtyard areas.'
  });
  buildPage('project-detail.html', 'projects/al-noor-hospital.html', {
    'project-title': 'Al Noor Hospital',
    'project-category': 'Healthcare',
    'project-location': 'Sharjah, UAE',
    'project-year': '2023',
    'project-status': 'Completed',
    'project-client': 'Sharjah Health Authority',
    'project-area': '42,000 sqm',
    'project-desc': 'A 200-bed modern hospital with advanced medical facilities and patient-centred design.'
  });
  buildPage('project-detail.html', 'projects/king-saud-university.html', {
    'project-title': 'King Saud University',
    'project-category': 'Education',
    'project-location': 'Riyadh, Saudi Arabia',
    'project-year': '2025',
    'project-status': 'In Progress',
    'project-client': 'King Saud University',
    'project-area': '65,000 sqm',
    'project-desc': 'Campus expansion including new faculty buildings, research labs, and student facilities.'
  });
  buildPage('project-detail.html', 'projects/doha-festival-city.html', {
    'project-title': 'Doha Festival City',
    'project-category': 'Commercial',
    'project-location': 'Doha, Qatar',
    'project-year': '2024',
    'project-status': 'Completed',
    'project-client': 'Festival City Development',
    'project-area': '180,000 sqm',
    'project-desc': 'A massive mixed-use development featuring retail, entertainment, and residential components.'
  });
  buildPage('project-detail.html', 'projects/neom-bay-hospital.html', {
    'project-title': 'NEOM Bay Hospital',
    'project-category': 'Healthcare',
    'project-location': 'NEOM, Saudi Arabia',
    'project-year': '2026',
    'project-status': 'In Progress',
    'project-client': 'NEOM Company',
    'project-area': '55,000 sqm',
    'project-desc': 'A futuristic healthcare facility within the NEOM development featuring smart hospital technology.'
  });
  buildPage('project-detail.html', 'projects/american-university-dubai.html', {
    'project-title': 'American University of Dubai',
    'project-category': 'Education',
    'project-location': 'Dubai, UAE',
    'project-year': '2023',
    'project-status': 'Completed',
    'project-client': 'American University of Dubai',
    'project-area': '38,000 sqm',
    'project-desc': 'Campus modernization including new academic buildings, library, and student centre.'
  });
  buildPage('project-detail.html', 'projects/abu-dhabi-government-complex.html', {
    'project-title': 'Abu Dhabi Government Complex',
    'project-category': 'Government',
    'project-location': 'Abu Dhabi, UAE',
    'project-year': '2024',
    'project-status': 'Completed',
    'project-client': 'Abu Dhabi Government',
    'project-area': '92,000 sqm',
    'project-desc': 'A prestigious administrative headquarters featuring sustainable design and smart building systems.'
  });
  buildPage('project-detail.html', 'projects/saudi-aramco-facility.html', {
    'project-title': 'Saudi Aramco Facility',
    'project-category': 'Industrial',
    'project-location': 'Dhahran, Saudi Arabia',
    'project-year': '2023',
    'project-status': 'Completed',
    'project-client': 'Saudi Aramco',
    'project-area': '150,000 sqm',
    'project-desc': 'Industrial processing facility with specialized cladding and facade systems for extreme conditions.'
  });
  buildPage('project-detail.html', 'projects/king-abdulaziz-center.html', {
    'project-title': 'King Abdulaziz Center',
    'project-category': 'Cultural',
    'project-location': 'Dhahran, Saudi Arabia',
    'project-year': '2024',
    'project-status': 'Completed',
    'project-client': 'Saudi Aramco',
    'project-area': '62,000 sqm',
    'project-desc': 'Cultural centre featuring complex geometric facade systems and innovative architectural design.'
  });

  // Build case study detail pages
  buildPage('case-study-detail.html', 'case-studies/royal-tower-curtain-wall.html', {
    'cs-title': 'Curved Curtain Wall on a 32-Storey Residential Tower',
    'cs-desc': 'How JCC delivered a complex curved facade across 32 storeys with zero tolerance for misalignment.',
    'cs-hero-image': 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1920&h=800&fit=crop',
    'cs-tags': '<span class="csd-hero__tag">Facade Engineering</span><span class="csd-hero__tag">Complex Geometry</span>',
    'cs-location': 'Dubai, UAE',
    'cs-year': '2024',
    'cs-category': 'Residential',
    'cs-client': 'Al Nakheel Development',
    'cs-scope': 'Full Facade Package',
    'cs-area': '45,000 sqm',
    'cs-duration': '18 months',
    'cs-overview': 'Royal Tower Residences is a landmark 32-storey residential tower in Dubai featuring luxury apartments with panoramic city views. JCC was appointed to deliver the complete facade package, including a complex curved curtain wall system that defines the tower\'s distinctive architectural identity.',
    'cs-challenge': 'The tower\'s distinctive curved profile required complex 3D modelling and precision fabrication to ensure every panel and fitting aligned perfectly across 32 storeys. The curved geometry meant that standard off-the-shelf solutions were not viable, and every component needed to be custom-engineered. Additionally, Dubai\'s extreme climate demanded facade systems with exceptional thermal performance and long-term weather resistance.',
    'cs-solution': 'JCC implemented a comprehensive BIM coordination process with the design team, enabling precise panel scheduling and automated CNC programming. We developed a unitised curtain wall system with parametrically designed components that accommodated the curved geometry while maintaining thermal performance. Each panel was individually modelled, fabricated, and quality-checked before installation.',
    'cs-innovations': '<li>Full BIM coordination with parametric facade modelling</li><li>Unitised curtain wall system for curved geometry</li><li>Automated CNC fabrication for precision components</li><li>Real-time quality monitoring during installation</li>',
    'cs-results-desc': 'The project was delivered on time and within budget, achieving LEED Gold certification while maintaining the highest standards of quality and safety.',
    'cs-results': '<div class="csd-result-card"><div class="csd-result-card__number">45K</div><div class="csd-result-card__label">Square Metres</div></div><div class="csd-result-card"><div class="csd-result-card__number">18</div><div class="csd-result-card__label">Months</div></div><div class="csd-result-card"><div class="csd-result-card__number">20%</div><div class="csd-result-card__label">Faster Install</div></div>',
    'cs-testimonial': 'JCC\'s expertise in complex facade engineering was instrumental in achieving our architectural vision. Their BIM coordination and precision fabrication ensured every panel aligned perfectly across 32 storeys.',
    'cs-testimonial-author': 'Ahmed Al-Rashid',
    'cs-testimonial-role': 'Project Director, Al Nakheel Development',
    'cs-related': '<a href="../case-studies/jeddah-airport-terminal.html" class="csd-related-card"><div class="csd-related-card__image"><img src="https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=600&h=400&fit=crop" alt="Jeddah Airport Terminal" loading="lazy"></div><div class="csd-related-card__body"><div class="csd-related-card__tags"><span class="csd-related-card__tag">Large Scale</span></div><h3 class="csd-related-card__title">Terminal Expansion While Maintaining Operations</h3><p class="csd-related-card__meta">Jeddah, Saudi Arabia â€¢ 2025</p></div></a><a href="../case-studies/sheikh-zayed-restoration.html" class="csd-related-card"><div class="csd-related-card__image"><img src="https://images.unsplash.com/photo-1564769625905-50e93615e769?w=600&h=400&fit=crop" alt="Sheikh Zayed Mosque" loading="lazy"></div><div class="csd-related-card__body"><div class="csd-related-card__tags"><span class="csd-related-card__tag">Heritage</span></div><h3 class="csd-related-card__title">Restoring an Architectural Icon</h3><p class="csd-related-card__meta">Abu Dhabi, UAE â€¢ 2024</p></div></a><a href="../case-studies/palm-vista-villas.html" class="csd-related-card"><div class="csd-related-card__image"><img src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&h=400&fit=crop" alt="Palm Vista Estates" loading="lazy"></div><div class="csd-related-card__body"><div class="csd-related-card__tags"><span class="csd-related-card__tag">Large Scale</span></div><h3 class="csd-related-card__title">120 Villa Facades with Consistent Quality</h3><p class="csd-related-card__meta">Doha, Qatar â€¢ 2023</p></div></a>'
  });

  buildPage('case-study-detail.html', 'case-studies/jeddah-airport-terminal.html', {
    'cs-title': 'Terminal Expansion While Maintaining Airport Operations',
    'cs-desc': 'How JCC installed 120,000 sqm of facade systems while the airport remained fully operational.',
    'cs-hero-image': 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1920&h=800&fit=crop',
    'cs-tags': '<span class="csd-hero__tag">Large Scale</span><span class="csd-hero__tag">Sustainability</span>',
    'cs-location': 'Jeddah, Saudi Arabia',
    'cs-year': '2025',
    'cs-category': 'Government',
    'cs-client': 'Saudi Aviation Authority',
    'cs-scope': 'Terminal Facade Systems',
    'cs-area': '120,000 sqm',
    'cs-duration': '24 months',
    'cs-overview': 'The Jeddah Airport Expansion is a major infrastructure project involving the extension of the international terminal to accommodate growing passenger volumes. JCC was appointed to deliver the terminal facade systems while the airport remained fully operational.',
    'cs-challenge': 'Construction work had to be carried out while the airport remained fully operational, requiring strict safety protocols and phased installation. The terminal handles millions of passengers annually, and any disruption to operations was not acceptable.',
    'cs-solution': 'JCC implemented a phased installation approach using modular unitised curtain wall systems that could be rapidly installed during restricted working hours. We coordinated closely with airport operations to schedule work during off-peak periods and implemented strict safety protocols to prevent any impact on airport functions.',
    'cs-innovations': '<li>Modular unitised curtain wall for rapid installation</li><li>Phased installation during off-peak hours</li><li>Real-time coordination with airport operations</li><li>Zero disruption to airport functions</li>',
    'cs-results-desc': 'The project was delivered with zero disruption to airport operations, demonstrating JCC\'s ability to execute complex facade installations in operational environments.',
    'cs-results': '<div class="csd-result-card"><div class="csd-result-card__number">120K</div><div class="csd-result-card__label">Square Metres</div></div><div class="csd-result-card"><div class="csd-result-card__number">0</div><div class="csd-result-card__label">Disruptions</div></div><div class="csd-result-card"><div class="csd-result-card__number">24</div><div class="csd-result-card__label">Months</div></div>',
    'cs-testimonial': 'JCC delivered the facade installation with zero disruption to our airport operations. Their phased approach and strict safety protocols were exemplary.',
    'cs-testimonial-author': 'Mohammed Al-Harbi',
    'cs-testimonial-role': 'Director of Infrastructure, Saudi Aviation Authority',
    'cs-related': '<a href="../case-studies/royal-tower-curtain-wall.html" class="csd-related-card"><div class="csd-related-card__image"><img src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&h=400&fit=crop" alt="Royal Tower" loading="lazy"></div><div class="csd-related-card__body"><div class="csd-related-card__tags"><span class="csd-related-card__tag">Complex Geometry</span></div><h3 class="csd-related-card__title">Curved Curtain Wall on a 32-Storey Tower</h3><p class="csd-related-card__meta">Dubai, UAE â€¢ 2024</p></div></a><a href="../case-studies/riyadh-tech-campus.html" class="csd-related-card"><div class="csd-related-card__image"><img src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&h=400&fit=crop" alt="Riyadh Tech Park" loading="lazy"></div><div class="csd-related-card__body"><div class="csd-related-card__tags"><span class="csd-related-card__tag">Sustainability</span></div><h3 class="csd-related-card__title">LEED Platinum Technology Campus</h3><p class="csd-related-card__meta">Riyadh, Saudi Arabia â€¢ 2026</p></div></a><a href="../case-studies/marina-walk-waterfront.html" class="csd-related-card"><div class="csd-related-card__image"><img src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&h=400&fit=crop" alt="Marina Walk" loading="lazy"></div><div class="csd-related-card__body"><div class="csd-related-card__tags"><span class="csd-related-card__tag">Facade Engineering</span></div><h3 class="csd-related-card__title">Marine-Grade Facade Systems</h3><p class="csd-related-card__meta">Abu Dhabi, UAE â€¢ 2023</p></div></a>'
  });

  buildPage('case-study-detail.html', 'case-studies/sheikh-zayed-restoration.html', {
    'cs-title': 'Restoring and Extending an Architectural Icon',
    'cs-desc': 'How JCC extended visitor facilities while preserving the mosque\'s iconic architectural character.',
    'cs-hero-image': 'https://images.unsplash.com/photo-1564769625905-50e93615e769?w=1920&h=800&fit=crop',
    'cs-tags': '<span class="csd-hero__tag">Heritage</span><span class="csd-hero__tag">Facade Engineering</span>',
    'cs-location': 'Abu Dhabi, UAE',
    'cs-year': '2024',
    'cs-category': 'Religious',
    'cs-client': 'Sheikh Zayed Foundation',
    'cs-scope': 'Extension & Restoration',
    'cs-area': '35,000 sqm',
    'cs-duration': '14 months',
    'cs-overview': 'The Sheikh Zayed Grand Mosque is one of the world\'s most iconic religious buildings. JCC was appointed to extend the visitor facilities and courtyard areas while preserving the mosque\'s architectural integrity.',
    'cs-challenge': 'Any extension or modification to such an iconic building required absolute precision in matching existing materials, finishes, and architectural details. The work had to be carried out with minimal impact on the mosque\'s daily operations and visitor experience.',
    'cs-solution': 'JCC conducted extensive material analysis and photographic documentation to ensure perfect matching of existing finishes. We developed custom fabrication techniques to replicate intricate architectural details and implemented a phased approach that kept the mosque open throughout the project.',
    'cs-innovations': '<li>Material analysis for perfect finish matching</li><li>Custom fabrication for intricate architectural details</li><li>Phased installation with zero operational impact</li><li>3D scanning for dimensional accuracy</li>',
    'cs-results-desc': 'The extension was completed with 100% design fidelity, seamlessly blending new and existing elements while maintaining the mosque\'s iconic character.',
    'cs-results': '<div class="csd-result-card"><div class="csd-result-card__number">35K</div><div class="csd-result-card__label">Square Metres</div></div><div class="csd-result-card"><div class="csd-result-card__number">100%</div><div class="csd-result-card__label">Design Fidelity</div></div><div class="csd-result-card"><div class="csd-result-card__number">14</div><div class="csd-result-card__label">Months</div></div>',
    'cs-testimonial': 'JCC demonstrated exceptional sensitivity to the architectural character of the mosque. The extension seamlessly blends with the original structure.',
    'cs-testimonial-author': 'Dr. Khalid Al-Mulla',
    'cs-testimonial-role': 'Director, Sheikh Zayed Foundation',
    'cs-related': '<a href="../case-studies/royal-tower-curtain-wall.html" class="csd-related-card"><div class="csd-related-card__image"><img src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&h=400&fit=crop" alt="Royal Tower" loading="lazy"></div><div class="csd-related-card__body"><div class="csd-related-card__tags"><span class="csd-related-card__tag">Complex Geometry</span></div><h3 class="csd-related-card__title">Curved Curtain Wall on a 32-Storey Tower</h3><p class="csd-related-card__meta">Dubai, UAE â€¢ 2024</p></div></a><a href="../case-studies/jeddah-airport-terminal.html" class="csd-related-card"><div class="csd-related-card__image"><img src="https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=600&h=400&fit=crop" alt="Jeddah Airport" loading="lazy"></div><div class="csd-related-card__body"><div class="csd-related-card__tags"><span class="csd-related-card__tag">Large Scale</span></div><h3 class="csd-related-card__title">Terminal Expansion While Maintaining Operations</h3><p class="csd-related-card__meta">Jeddah, Saudi Arabia â€¢ 2025</p></div></a><a href="../case-studies/king-abdulaziz-geometry.html" class="csd-related-card"><div class="csd-related-card__image"><img src="https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=600&h=400&fit=crop" alt="King Abdulaziz Center" loading="lazy"></div><div class="csd-related-card__body"><div class="csd-related-card__tags"><span class="csd-related-card__tag">Complex Geometry</span></div><h3 class="csd-related-card__title">Complex Geometric Facade</h3><p class="csd-related-card__meta">Dhahran, Saudi Arabia â€¢ 2024</p></div></a>'
  });

  buildPage('news-detail.html', 'news/sustainable-construction-practices.html', {
    'news-title': 'Sustainable Construction Practices for the Future',
    'news-date': 'August 5, 2026',
    'news-category': 'Industry Insights',
    'news-author': 'JCC Editorial Team',
    'news-excerpt': 'Exploring how JCC is leading the charge in sustainable construction with innovative materials, green building techniques, and energy-efficient methods.',
    'news-image': 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=900&h=500&fit=crop',
    'news-lead': 'The construction industry is undergoing a transformative shift towards sustainability, and JCC is proud to be at the forefront of this movement. As we continue to deliver landmark projects across the Middle East, we are integrating innovative green building practices that reduce environmental impact while delivering exceptional results.',
    'news-content': '<h2>The Shift Towards Sustainable Construction</h2><p>Traditional construction methods have long been associated with high carbon emissions, excessive waste generation, and resource depletion. However, the industry is evolving, and companies like JCC are leading the charge in adopting sustainable practices that benefit both the environment and the bottom line.</p><p>Our commitment to sustainability is not just about meeting regulatory requirements â€” it is about building a better future for the communities we serve. From material selection to energy-efficient design, every decision we make considers its environmental impact.</p><h2>Innovative Green Building Materials</h2><p>One of the key areas where JCC is making significant strides is in the use of sustainable building materials. We have partnered with leading suppliers to incorporate recycled steel, low-carbon concrete, and sustainably sourced timber into our projects.</p><p>Our precast concrete solutions now include mixes with up to 30% recycled content, reducing the carbon footprint of our concrete elements without compromising structural performance. Similarly, our steel procurement prioritizes suppliers who use electric arc furnace technology, which produces significantly less CO2 than traditional methods.</p><h2>Energy-Efficient Design</h2><p>Every project we undertake incorporates energy-efficient design principles. This includes optimizing building orientation for natural lighting, specifying high-performance glazing systems, and integrating smart building management systems that reduce energy consumption by up to 40%.</p><p>Our design-build approach allows us to integrate sustainability from the earliest stages of a project, ensuring that green building principles are embedded in every aspect of the design and construction process.</p><h2>Waste Reduction and Circular Economy</h2><p>JCC has implemented comprehensive waste management programs across all our projects. Through careful planning, material optimization, and on-site recycling, we have achieved waste diversion rates of over 80% on recent projects.</p><p>We are also embracing circular economy principles, finding new uses for construction waste and partnering with recycling facilities to ensure that materials are reused wherever possible.</p><h2>Looking Ahead</h2><p>As we look to the future, JCC remains committed to pushing the boundaries of sustainable construction. We are investing in research and development, training our workforce in green building practices, and setting ambitious targets for carbon reduction across our operations.</p><p>The path to sustainable construction is a journey, not a destination. At JCC, we are committed to continuous improvement and innovation, ensuring that every project we build contributes to a more sustainable future for the construction industry and the communities we serve.</p>',
    'news-related': '<a href="../news/jcc-awarded-best-contractor.html" class="news-detail__related-item"><h4>JCC Awarded Best Contractor 2026</h4><span>July 20, 2026</span></a><a href="../news/jcc-expands-operations-to-new-markets.html" class="news-detail__related-item"><h4>JCC Expands Operations to New Markets</h4><span>June 15, 2026</span></a>'
  });
  buildPage('news-detail.html', 'news/jcc-awarded-best-contractor.html', {
    'news-title': 'JCC Awarded Best Contractor 2026',
    'news-date': 'July 20, 2026',
    'news-category': 'Company News',
    'news-author': 'JCC Communications',
    'news-excerpt': 'Recognized for outstanding project delivery, safety standards, and client satisfaction at the GCC Construction Awards.',
    'news-image': 'https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?w=900&h=500&fit=crop',
    'news-lead': 'JCC has been named Best Contractor 2026 at the prestigious GCC Construction Awards, recognizing our commitment to excellence in project delivery, safety standards, and client satisfaction across the region.',
    'news-content': '<h2>A Night of Recognition</h2><p>The GCC Construction Awards ceremony, held in Dubai, brought together leading construction companies from across the region to celebrate excellence in the industry. JCC was selected from among hundreds of nominees to receive the coveted Best Contractor 2026 award.</p><p>This recognition reflects the hard work and dedication of our entire team, from project managers and engineers to site workers and support staff. It is a testament to our unwavering commitment to delivering exceptional results for our clients.</p><h2>Excellence in Project Delivery</h2><p>Over the past year, JCC has successfully delivered several landmark projects across the Middle East, including the Royal Tower Residences in Dubai, the Gulf Business Center, and the Doha Festival City expansion. Each project was completed on time, within budget, and to the highest quality standards.</p><p>Our ability to consistently deliver complex projects on schedule while maintaining strict quality controls has been a key factor in our success. We employ advanced project management methodologies, BIM technology, and lean construction principles to optimize every aspect of our delivery process.</p><h2>Safety First</h2><p>Safety is at the core of everything we do at JCC. We maintain an industry-leading safety record with comprehensive safety management systems aligned with ISO 45001 standards. Our goal is zero incidents on every project, and we continuously invest in safety technology, training, and awareness programs to achieve this.</p><p>In the past year, we have achieved over 2 million man-hours without a lost-time incident across our projects â€” a remarkable achievement that reflects our strong safety culture.</p><h2>Client Satisfaction</h2><p>Our clients are at the heart of our business. We maintain long-term relationships built on trust, transparency, and consistent delivery. Our client satisfaction rate exceeds 95%, with many clients returning for repeat business.</p><p>We achieve this through proactive communication, regular progress updates, and a commitment to understanding and meeting our clients unique needs and expectations.</p>',
    'news-related': '<a href="../news/sustainable-construction-practices.html" class="news-detail__related-item"><h4>Sustainable Construction Practices for the Future</h4><span>August 5, 2026</span></a><a href="../news/jcc-expands-operations-to-new-markets.html" class="news-detail__related-item"><h4>JCC Expands Operations to New Markets</h4><span>June 15, 2026</span></a>'
  });

  buildPage('job-detail.html', 'careers/senior-project-manager.html', {
    'job-title': 'Senior Project Manager',
    'job-department': 'Project Management',
    'job-location': 'Dubai, UAE',
    'job-type': 'Full-time',
    'job-experience': '8+ years'
  });
buildPage('job-detail.html', 'careers/site-engineer.html', {
    'job-title': 'Site Engineer',
    'job-department': 'Engineering',
    'job-location': 'Abu Dhabi, UAE',
    'job-type': 'Full-time',
    'job-experience': '3-5 years'
  });
  buildPage('apply.html', 'apply.html');

  // Build additional case studies defined in src/data/case-studies-content.js
  const csContent = loadContent('src/data/case-studies-content.js');
  if (csContent) {
    const csBuilt = new Set(['royal-tower-curtain-wall', 'jeddah-airport-terminal', 'sheikh-zayed-restoration']);
    for (const slug of Object.keys(csContent)) {
      if (!csBuilt.has(slug)) buildPage('case-study-detail.html', `case-studies/${slug}.html`, {});
    }
  }

  // Build additional news articles defined in src/data/news-content.js
  const newsContent = loadContent('src/data/news-content.js');
  if (newsContent) {
    const newsBuilt = new Set(['sustainable-construction-practices', 'jcc-awarded-best-contractor']);
    for (const slug of Object.keys(newsContent)) {
      if (!newsBuilt.has(slug)) buildPage('news-detail.html', `news/${slug}.html`, {});
    }
  }

  buildPage('job-detail.html', 'careers/safety-manager.html', {
    'job-title': 'Safety Manager',
    'job-department': 'Health & Safety',
    'job-location': 'Doha, Qatar',
    'job-type': 'Full-time',
    'job-experience': '5+ years'
  });
  buildPage('job-detail.html', 'careers/quantity-surveyor.html', {
    'job-title': 'Quantity Surveyor',
    'job-department': 'Commercial',
    'job-location': 'Riyadh, Saudi Arabia',
    'job-type': 'Full-time',
    'job-experience': '4+ years'
  });
  buildPage('job-detail.html', 'careers/bim-specialist.html', {
    'job-title': 'BIM Specialist',
    'job-department': 'Technology',
    'job-location': 'Dubai, UAE',
    'job-type': 'Full-time',
    'job-experience': '3+ years'
  });

  // Build contact & inquiry pages
  buildPage('office-locations.html', 'office-locations.html');
  buildPage('get-in-touch.html', 'get-in-touch.html');

  // Copy CSS and JS
  copyFile('src/css/design-system.css', 'css/design-system.css');
  copyFile('src/css/components.css', 'css/components.css');
  copyFile('src/css/pages.css', 'css/pages.css');
  copyFile('src/js/main.js', 'js/main.js');
  copyFile('src/assets/favicon.svg', 'assets/favicon.svg');

  console.log('\nBuild complete!');
}

// Watch mode
if (process.argv.includes('--watch')) {
  console.log('Watching for changes...');
  build();

  const chokidar = require('chokidar');
  chokidar.watch(SRC, { ignoreInitial: true }).on('all', (event, filePath) => {
    console.log(`\n${event}: ${path.relative(__dirname, filePath)}`);
    build();
  });
} else {
  build();
}
