// ── NAV ──
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

const navToggle = document.querySelector('.nav-toggle');
const navLinks  = document.querySelector('.nav-links');
navToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
document.querySelectorAll('.nav-links a').forEach(a =>
  a.addEventListener('click', () => navLinks.classList.remove('open'))
);

// ── HERO PARALLAX ──
const heroBg = document.querySelector('.hero-bg');
window.addEventListener('scroll', () => {
  if (window.scrollY < window.innerHeight) {
    heroBg.style.transform = `translateY(${window.scrollY * 0.3}px)`;
  }
}, { passive: true });

// ── SLIDESHOW ──
class Slideshow {
  constructor(el) {
    this.el        = el;
    this.slides    = [...el.querySelectorAll('.slides-track .slide')];
    this.panels    = [...el.querySelectorAll('.panel-content')];
    this.dots      = [...el.querySelectorAll('.dot')];
    this.prevBtn   = el.querySelector('.slide-prev');
    this.nextBtn   = el.querySelector('.slide-next');
    this.total     = this.slides.length;
    this.current   = 0;

    this.prevBtn.addEventListener('click', () => this.go(this.current - 1));
    this.nextBtn.addEventListener('click', () => this.go(this.current + 1));
    this.dots.forEach((d, i) => d.addEventListener('click', () => this.go(i)));

    // Swipe support
    let startX = 0;
    const track = el.querySelector('.slides-track');
    track.addEventListener('pointerdown', e => { startX = e.clientX; }, { passive: true });
    track.addEventListener('pointerup', e => {
      const delta = e.clientX - startX;
      if (Math.abs(delta) > 40) this.go(this.current + (delta < 0 ? 1 : -1));
    }, { passive: true });

    // Click image → lightbox
    track.addEventListener('click', () => {
      const img = this.slides[this.current].querySelector('img');
      openLightbox(img.src, img.alt);
    });
  }

  go(i) {
    this.slides[this.current].classList.remove('active');
    this.panels[this.current].classList.remove('active');
    this.dots[this.current].classList.remove('active');
    this.current = ((i % this.total) + this.total) % this.total;
    this.slides[this.current].classList.add('active');
    this.panels[this.current].classList.add('active');
    this.dots[this.current].classList.add('active');
  }
}

// Init all slideshows
document.querySelectorAll('.slideshow').forEach(el => new Slideshow(el));

// Keyboard navigation (active slideshow = one in viewport)
document.addEventListener('keydown', e => {
  if (lightbox.classList.contains('open')) return;
  // Find slideshow most visible in viewport
  let best = null, bestRatio = 0;
  document.querySelectorAll('.slideshow').forEach(el => {
    const r = el.getBoundingClientRect();
    const visible = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
    const ratio = visible / el.offsetHeight;
    if (ratio > bestRatio) { bestRatio = ratio; best = el; }
  });
  if (!best || bestRatio < 0.3) return;
  const ss = best._ssInstance || (best._ssInstance = (() => {
    // Already instantiated — find it by walking the class instances
    return null;
  })());
  // Simpler: just click the nav buttons
  if (e.key === 'ArrowRight') best.querySelector('.slide-next').click();
  if (e.key === 'ArrowLeft')  best.querySelector('.slide-prev').click();
});

// ── LIGHTBOX ──
const lightbox = document.getElementById('lightbox');
const lbImg    = document.getElementById('lb-img');
const lbClose  = document.getElementById('lb-close');

function openLightbox(src, alt) {
  lbImg.src = src;
  lbImg.alt = alt || '';
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
  setTimeout(() => { lbImg.src = ''; }, 300);
}

lbClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
});

// ── SCROLL REVEAL ──
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 80);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
