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

function buildPage(pageFile, outputFile, data = {}) {
  const pagePath = path.join(PAGES, pageFile);
  if (!fs.existsSync(pagePath)) {
    console.warn(`Page not found: ${pageFile}`);
    return;
  }

  // Auto base path for shared components (header/footer/cta)
  const depth = outputFile.split('/').length - 1;
  const merged = { ...data, base: depth > 0 ? '../'.repeat(depth) : '' };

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

function copyDir(srcDir, destDir) {
  const srcPath = path.join(__dirname, srcDir);
  const destPath = path.join(DIST, destDir);
  if (!fs.existsSync(srcPath)) return;
  ensureDir(destPath);
  for (const file of fs.readdirSync(srcPath)) {
    const s = path.join(srcPath, file);
    const d = path.join(destPath, file);
    if (fs.statSync(s).isDirectory()) {
      copyDir(path.join(srcDir, file), path.join(destDir, file));
    } else {
      fs.copyFileSync(s, d);
    }
  }
  console.log(`Copied: ${destDir}/`);
}

const PROJECT_GALLERY = (images) => {
  const base = '../assets/pdf/web/';
  return images.map((img, i) => `
    <div class="pj-gallery__item${i === 0 ? ' pj-gallery__item--wide' : ''}">
      <img src="${base}${img}.jpg" alt="Jameel Construction Company - aluminium and glass works" loading="lazy">
      <div class="pj-gallery__overlay"><span class="pj-gallery__caption">Aluminium &amp; Glass Works</span></div>
      <div class="pj-gallery__zoom"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg></div>
    </div>`).join('');
};

const PROJECT_RELATED = [
  { href: 'murooj-district-riyadh.html', img: 'p14_02', title: 'Murooj District, Riyadh' },
  { href: 'al-malqa-district-riyadh.html', img: 'p15_02', title: 'Al Malqa District, Riyadh' },
  { href: 'al-arqa-district-riyadh.html', img: 'p20_02', title: 'Al Arqa District, Riyadh' }
];

const relatedHtml = (exclude) => PROJECT_RELATED
  .filter(r => r.href !== exclude)
  .map(r => `<a href="../projects/${r.href}" class="pj-related-card"><div class="pj-related-card__image"><img src="../assets/pdf/web/${r.img}.jpg" alt="${r.title}" loading="lazy"></div><div class="pj-related-card__body"><span class="pj-related-card__badge">Aluminium &amp; Glass Works</span><h3 class="pj-related-card__title">${r.title}</h3><p class="pj-related-card__meta">Saudi Arabia</p></div></a>`)
  .join('');

const PROJECT_SCOPE = '<div class="pj-scope__item"><div class="pj-scope__item-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/></svg></div><h4>Aluminium Works</h4><p>Design and execution in various sizes per order</p></div><div class="pj-scope__item"><div class="pj-scope__item-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="18" rx="2"/><line x1="2" y1="12" x2="22" y2="12"/></svg></div><h4>Glass Works</h4><p>Glazing and structural glass systems</p></div><div class="pj-scope__item"><div class="pj-scope__item-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/></svg></div><h4>Facade &amp; Cladding</h4><p>ACP cladding and decorative cladding</p></div><div class="pj-scope__item"><div class="pj-scope__item-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/></svg></div><h4>Windows &amp; Doors</h4><p>Approved standard systems and accessories</p></div>';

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
  buildPage('privacy-policy.html', 'privacy-policy.html');
  buildPage('terms.html', 'terms.html');
  buildPage('cookies.html', 'cookies.html');
  buildPage('404.html', '404.html');

  // Build service pages
  buildPage('aluminium-works.html', 'aluminium-works.html');
  buildPage('glass-works.html', 'glass-works.html');
  buildPage('cladding-solutions.html', 'cladding-solutions.html');
  buildPage('custom-solutions.html', 'custom-solutions.html');
  buildPage('accessories-hardware.html', 'accessories-hardware.html');

  // Build product pages
  buildPage('aluminium-systems.html', 'products/aluminium-systems.html');
  buildPage('glass-types.html', 'products/glass-types.html');
  buildPage('cladding-panels.html', 'products/cladding-panels.html');
  buildPage('hardware-accessories.html', 'products/hardware-accessories.html');

  // Build real projects from the JCC company profile
  const projects = [
    {
      slug: 'al-thawan-district-al-khobar',
      title: 'Al Thawan District',
      location: 'Al Khobar, Saudi Arabia',
      hero: '../assets/pdf/web/p13_02.jpg',
      gallery: PROJECT_GALLERY(['p13_02', 'p13_03', 'p13_04', 'p13_05']),
      overview: 'JCC delivered aluminium and glass works in the Al Thawan District of Al Khobar. The works were executed in various sizes to order, using systems manufactured and installed according to approved standards and specifications. Execution was carried out by expert engineers and skilled, trained technicians using the latest equipment.',
      scopeDesc: 'The scope covered the manufacturing, supply and installation of aluminium and glass systems in various sizes according to order, executed to approved standards and specifications with supervision and quality control. The range included window systems, doors, glass facades, ACP cladding and decorative cladding alternatives.',
      related: relatedHtml('al-thawan-district-al-khobar')
    },
    {
      slug: 'murooj-district-riyadh',
      title: 'Murooj District',
      location: 'Riyadh, Saudi Arabia',
      hero: '../assets/pdf/web/p14_02.jpg',
      gallery: PROJECT_GALLERY(['p14_02', 'p14_03', 'p14_04', 'p14_05', 'p14_06']),
      overview: 'JCC executed aluminium and glass works in the Murooj District of Riyadh, including windows, doors and facade systems manufactured, supplied and installed to approved specifications. The project reflects our focus on precision of execution and the highest quality standards for the works entrusted to us.',
      scopeDesc: 'The scope covered the manufacturing, supply and installation of aluminium and glass systems in various sizes according to order, including structural glazing, curtain wall glazing and facade works, executed under supervision and quality control on site.',
      related: relatedHtml('murooj-district-riyadh')
    },
    {
      slug: 'al-malqa-district-riyadh',
      title: 'Al Malqa District',
      location: 'Riyadh, Saudi Arabia',
      hero: '../assets/pdf/web/p15_02.jpg',
      gallery: PROJECT_GALLERY(['p15_02', 'p15_03', 'p15_04', 'p15_05', 'p15_06']),
      overview: 'JCC carried out aluminium and glass works in the Al Malqa District of Riyadh. The scope covered the manufacture, supply and installation of aluminium and glass systems, executed with the precision and quality that define our work across the Kingdom.',
      scopeDesc: 'The scope covered the manufacturing, supply and installation of aluminium and glass systems in various sizes according to order, designed for different purposes and supported by a diverse range of accessories compatible with approved systems from leading global companies.',
      related: relatedHtml('al-malqa-district-riyadh')
    },
    {
      slug: 'al-arqa-district-riyadh',
      title: 'Al Arqa District',
      location: 'Riyadh, Saudi Arabia',
      hero: '../assets/pdf/web/p20_02.jpg',
      gallery: PROJECT_GALLERY(['p20_02', 'p20_03', 'p20_04', 'p20_05', 'p20_06', 'p20_07', 'p21_02', 'p21_03', 'p21_04', 'p21_05', 'p21_06']),
      overview: 'JCC delivered aluminium and glass works in the Al Arqa District of Riyadh, covering windows, doors, glass facades and cladding systems manufactured, supplied and installed according to approved standards and specifications.',
      scopeDesc: 'The scope covered the manufacturing, supply and installation of aluminium and glass systems in various sizes according to order, including glass facades, curtain walls and aluminium composite panel cladding, executed by expert engineers and skilled, trained technicians.',
      related: relatedHtml('al-arqa-district-riyadh')
    }
  ];

  projects.forEach(p => {
    buildPage('project-detail.html', `projects/${p.slug}.html`, {
      'project-title': p.title,
      'project-category': 'Aluminium & Glass Works',
      'project-location': p.location,
      'project-status': 'Completed',
      'project-overview': p.overview,
      'project-scope-desc': p.scopeDesc,
      'project-scope': PROJECT_SCOPE,
      'project-gallery': p.gallery,
      'project-related': p.related,
      'project-hero-image': p.hero
    });
  });

  // Build contact & inquiry pages
  buildPage('office-locations.html', 'office-locations.html');
  buildPage('get-in-touch.html', 'get-in-touch.html');
  buildPage('apply.html', 'apply.html');

  // Copy CSS and JS
  copyFile('src/css/design-system.css', 'css/design-system.css');
  copyFile('src/css/components.css', 'css/components.css');
  copyFile('src/css/pages.css', 'css/pages.css');
  copyFile('src/js/main.js', 'js/main.js');
  copyFile('src/assets/favicon.svg', 'assets/favicon.svg');
  copyFile('src/assets/logo.png', 'assets/logo.png');

  // Copy CMS admin app
  copyDir('admin', 'admin');

  // Copy PDF-extracted project images
  copyDir('src/assets/pdf/web', 'assets/pdf/web');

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
