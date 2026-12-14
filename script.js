const slides = [...document.querySelectorAll('.slide')];
const navLinks = [...document.querySelectorAll('.nav-link')];
const progress = document.getElementById('progress');
const current = document.getElementById('current-slide');
let activeIndex = 0;
let ticking = false;

function updateNavigation(index) {
  activeIndex = Math.max(0, Math.min(slides.length - 1, index));
  navLinks.forEach((link, i) => link.classList.toggle('active', i === activeIndex));
  current.textContent = String(activeIndex + 1).padStart(2, '0');
  progress.style.width = `${((activeIndex + 1) / slides.length) * 100}%`;
}
function goTo(index) {
  const target = Math.max(0, Math.min(slides.length - 1, index));
  slides[target].scrollIntoView({ behavior: 'smooth', block: 'start' });
  updateNavigation(target);
}
document.getElementById('prev').addEventListener('click', () => goTo(activeIndex - 1));
document.getElementById('next').addEventListener('click', () => goTo(activeIndex + 1));
navLinks.forEach((link, i) => link.addEventListener('click', (event) => {
  event.preventDefault();
  goTo(i);
}));
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
      updateNavigation(Number(entry.target.dataset.slide));
    }
  });
}, { threshold: [0.45, 0.65] });
slides.forEach(slide => observer.observe(slide));

// Keep the active slide's content animated in; reset off-screen slides
// so the entrance animation plays again when the visitor returns.
const entranceObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    entry.target.classList.toggle('is-visible', entry.isIntersecting);
  });
}, { threshold: 0.22 });
slides.forEach(slide => entranceObserver.observe(slide));
window.addEventListener('keydown', (event) => {
  if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(event.key)) {
    event.preventDefault(); goTo(activeIndex + 1);
  }
  if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(event.key)) {
    event.preventDefault(); goTo(activeIndex - 1);
  }
});
updateNavigation(0);


// Desktop cursor lighting: a restrained red ambient glow follows the pointer.
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const cursorLight = document.createElement('div');
  cursorLight.className = 'cursor-light';
  cursorLight.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cursorLight);

  let pointerFrame = null;
  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;

  window.addEventListener('pointermove', (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (pointerFrame) return;
    pointerFrame = requestAnimationFrame(() => {
      cursorLight.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) translate3d(-50%, -50%, 0)`;
      const activeSlide = slides[activeIndex];
      if (activeSlide) {
        const bounds = activeSlide.getBoundingClientRect();
        activeSlide.style.setProperty('--pointer-x', `${pointerX - bounds.left}px`);
        activeSlide.style.setProperty('--pointer-y', `${pointerY - bounds.top}px`);
      }
      pointerFrame = null;
    });
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    cursorLight.style.opacity = '0';
  });
  document.addEventListener('pointerenter', () => {
    cursorLight.style.opacity = '.19';
  });
}


// Responsive menu toggle for small screens.
const menuToggle = document.querySelector('.menu-toggle');
const mainNavigation = document.getElementById('main-navigation');
if (menuToggle && mainNavigation) {
  const closeMenu = () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    mainNavigation.classList.remove('is-open');
  };
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    mainNavigation.classList.toggle('is-open', !isOpen);
  });
  navLinks.forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 700) closeMenu();
  });
}
