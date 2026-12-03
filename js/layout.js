async function loadComponent(id, file) {
  const el = document.getElementById(id);
  if (!el) return;
  try {
    const res = await fetch(file);
    if (!res.ok) throw new Error(`Failed to load ${file}`);
    el.innerHTML = await res.text();
  } catch (err) {
    console.error(err);
  }
}

// מסמן בתפריט את הדף הנוכחי
function markCurrentPage() {
  const here = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  document.querySelectorAll('.site-nav a.nav-link, .site-nav a.dropdown-item').forEach(a => {
    if (a.getAttribute('href') === '#') return;
    const path = new URL(a.href, location.href).pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
    if (path === here) a.setAttribute('aria-current', 'page');
  });
}

// מתג שפה: מוביל לאותו דף בשפה השנייה
function setLangSwitch() {
  var raw = location.pathname;
  var ext = /\.html$/.test(raw) ? '.html' : '';
  var path = raw.replace(/\.html$/, '').replace(/\/index$/, '/');
  var isEn = path === '/en' || path.indexOf('/en/') === 0;
  var target;
  if (isEn) {
    target = path.replace(/^\/en/, '') || '/';
    if (target === '/light') target = '/posts/light';
  } else {
    target = path === '/posts/light' ? '/en/light' : (path === '/' ? '/en/' : '/en' + path);
  }
  if (!/\/$/.test(target)) target += ext;
  document.querySelectorAll('[data-lang-switch]').forEach(function (a) { a.setAttribute('href', target); });
}

// כניסה עדינה של סקשנים בגלילה (מכבד "תנועה מופחתת")
function revealOnScroll() {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const items = document.querySelectorAll('main .section > .container, main .cta-inner');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(el => {
    if (el.getBoundingClientRect().top < window.innerHeight) return; // מה שכבר על המסך לא זז
    el.classList.add('reveal');
    io.observe(el);
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  // הדף מגדיר את הנתיב דרך meta tag — ברירת מחדל: שורש
  const base = document.querySelector('meta[name="site-base"]')
               ?.getAttribute('content') ?? '';

  await loadComponent('site-header', base + 'header.html');
  await loadComponent('site-footer', base + 'footer.html');
  markCurrentPage();
  setLangSwitch();
  revealOnScroll();
});
