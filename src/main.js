import './style.css';

/* ============================================================
   PawCare Vet — Main JavaScript
   ============================================================ */

// ── Theme Management ──────────────────────────────────────────
const themeToggle = document.getElementById('theme-toggle');
const initTheme = () => {
  const saved = localStorage.getItem('theme');
  if (saved) {
    document.documentElement.setAttribute('data-theme', saved);
  } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
};
initTheme();

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const target = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', target);
  localStorage.setItem('theme', target);
});

// ── Scrolled Header ──────────────────────────────────────────
const header = document.getElementById('site-header');
const onScroll = () => {
  header.classList.toggle('scrolled', window.scrollY > 40);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ── Mobile Menu ──────────────────────────────────────────────
const hamburger = document.getElementById('hamburger-btn');
const mobileMenu = document.getElementById('mobile-menu');
const mobileLinks = document.querySelectorAll('.mobile-link, .mobile-book');

function toggleMenu(open) {
  hamburger.classList.toggle('open', open);
  mobileMenu.classList.toggle('open', open);
  mobileMenu.setAttribute('aria-hidden', String(!open));
  hamburger.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
}

hamburger.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.contains('open');
  toggleMenu(!isOpen);
});
mobileLinks.forEach(link => {
  link.addEventListener('click', () => toggleMenu(false));
});

// ── Smooth Scroll Active Link Highlighting ───────────────────
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navAnchors.forEach(a => {
          a.style.color = a.getAttribute('href') === `#${id}`
            ? 'var(--color-primary)'
            : '';
        });
      }
    });
  },
  { rootMargin: '-40% 0px -55% 0px' }
);
sections.forEach(s => sectionObserver.observe(s));

// ── Scroll Animations ────────────────────────────────────────
const animElems = document.querySelectorAll('[data-animate]');
const animObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        animObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
animElems.forEach(el => animObserver.observe(el));

// ── Testimonials Carousel ─────────────────────────────────────
const track = document.getElementById('testimonials-track');
const dotsWrap = document.getElementById('tc-dots');
const prevBtn = document.getElementById('tc-prev');
const nextBtn = document.getElementById('tc-next');

const cards = Array.from(track.querySelectorAll('.testimonial-card'));
let current = 0;
let autoTimer;

function getVisible() {
  const w = window.innerWidth;
  if (w < 640) return 1;
  if (w < 960) return 2;
  return 3;
}

function buildDots() {
  dotsWrap.innerHTML = '';
  const vis = getVisible();
  const count = Math.ceil(cards.length / vis);
  for (let i = 0; i < count; i++) {
    const btn = document.createElement('button');
    btn.className = 'tc-dot' + (i === 0 ? ' active' : '');
    btn.setAttribute('aria-label', `Go to slide group ${i + 1}`);
    btn.setAttribute('role', 'tab');
    btn.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(btn);
  }
}

function goTo(index) {
  const vis = getVisible();
  const maxIndex = Math.ceil(cards.length / vis) - 1;
  current = Math.max(0, Math.min(index, maxIndex));

  const cardWidth = cards[0].offsetWidth + parseInt(getComputedStyle(track).gap);
  const offset = current * vis * cardWidth;
  track.style.transform = `translateX(-${offset}px)`;

  dotsWrap.querySelectorAll('.tc-dot').forEach((d, i) => {
    d.classList.toggle('active', i === current);
  });
}

function next() { goTo(current + 1); }
function prev() { goTo(current - 1); }

function startAuto() {
  clearInterval(autoTimer);
  autoTimer = setInterval(() => {
    const vis = getVisible();
    const max = Math.ceil(cards.length / vis) - 1;
    goTo(current >= max ? 0 : current + 1);
  }, 5500);
}

nextBtn.addEventListener('click', () => { next(); startAuto(); });
prevBtn.addEventListener('click', () => { prev(); startAuto(); });

// Touch/swipe support
let touchStartX = 0;
track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
track.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 40) {
    dx < 0 ? next() : prev();
    startAuto();
  }
});

window.addEventListener('resize', () => {
  buildDots();
  goTo(0);
});

buildDots();
goTo(0);
startAuto();

// ── Animate in data-animate elements ─────────────────────────
// Add data-animate attributes dynamically to key elements
function addAnimations() {
  const selectors = [
    { sel: '.service-card', delay: true },
    { sel: '.team-card', delay: true },
    { sel: '.testimonial-card', delay: false },
    { sel: '.contact-card', delay: true },
    { sel: '.about-feature', delay: true },
    { sel: '.section-header', delay: false },
    { sel: '.hero-badge', delay: false },
    { sel: '.trust-item', delay: true },
  ];
  selectors.forEach(({ sel, delay }) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.setAttribute('data-animate', '');
      if (delay) el.setAttribute('data-delay', String(Math.min(i + 1, 6)));
    });
  });
  // Re-observe after adding attributes
  animElems.forEach(el => animObserver.unobserve(el));
  document.querySelectorAll('[data-animate]').forEach(el => animObserver.observe(el));
}
addAnimations();

// ── Set min date on date picker ───────────────────────────────
const datePicker = document.getElementById('preferred-date');
if (datePicker) {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  datePicker.min = `${yyyy}-${mm}-${dd}`;
}

// ── Booking Form Submission ───────────────────────────────────
const form = document.getElementById('booking-form');
const successMsg = document.getElementById('form-success');
const submitBtn = document.getElementById('submit-booking-btn');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Basic validation
  let valid = true;
  form.querySelectorAll('[required]').forEach(field => {
    if (!field.value.trim()) {
      field.classList.add('error');
      valid = false;
    } else {
      field.classList.remove('error');
    }
  });

  if (!valid) {
    form.querySelector('.error')?.focus();
    return;
  }

  // Simulate submission
  submitBtn.disabled = true;
  submitBtn.innerHTML = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation:spin .7s linear infinite">
      <circle cx="12" cy="12" r="10" stroke-dasharray="32" stroke-dashoffset="12"/>
    </svg>
    Sending…
  `;

  await new Promise(r => setTimeout(r, 1600));

  form.style.display = 'none';
  successMsg.hidden = false;
  successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// Remove error state on input
form.querySelectorAll('input, select, textarea').forEach(field => {
  field.addEventListener('input', () => field.classList.remove('error'));
});

// Add spinner keyframe
const style = document.createElement('style');
style.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
document.head.appendChild(style);

console.log('%c🐾 PawCare Vet — Built with care', 'color:#2D6A4F;font-weight:bold;font-size:14px;');
