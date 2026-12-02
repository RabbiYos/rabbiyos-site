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
  revealOnScroll();
});
