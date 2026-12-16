(() => {
  'use strict';

  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Intro loader ---------- */
  const LOADER_DURATION = 3700;
  const LOADER_FADE = 900;

  const loader = document.getElementById('loader');
  const regions = ['header', 'main', 'footer']
    .map((sel) => document.querySelector(sel))
    .filter(Boolean);

  if (loader) {
    regions.forEach((el) => { el.inert = true; });

    window.setTimeout(() => {
      loader.classList.add('hide');
      document.body.classList.remove('loading');

      window.setTimeout(() => {
        loader.remove();
        document.body.classList.add('site-ready');
        regions.forEach((el) => { el.inert = false; });
      }, LOADER_FADE);
    }, LOADER_DURATION);
  } else {
    document.body.classList.remove('loading');
    document.body.classList.add('site-ready');
  }

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById('burger');
  const menu = document.getElementById('mobileMenu');
  const mobileBreakpoint = 860;

  if (burger && menu) {
    const openMenu = () => {
      menu.classList.add('open');
      burger.classList.add('active');
      burger.setAttribute('aria-expanded', 'true');
      burger.setAttribute('aria-label', 'Tutup menu');
    };

    const closeMenu = ({ restoreFocus = false } = {}) => {
      menu.classList.remove('open');
      burger.classList.remove('active');
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Buka menu');
      if (restoreFocus) burger.focus();
    };

    burger.addEventListener('click', () => {
      menu.classList.contains('open') ? closeMenu() : openMenu();
    });

    menu.querySelectorAll('[data-close]').forEach((link) => {
      link.addEventListener('click', () => closeMenu());
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.classList.contains('open')) {
        closeMenu({ restoreFocus: true });
      }
    });

    let resizeRAF = 0;
    window.addEventListener('resize', () => {
      cancelAnimationFrame(resizeRAF);
      resizeRAF = requestAnimationFrame(() => {
        if (window.innerWidth > mobileBreakpoint && menu.classList.contains('open')) {
          closeMenu();
        }
      });
    });
  }

  /* ---------- Smooth scroll with dynamic header offset ---------- */
  const header = document.querySelector('header');
  const headerOffset = () => (header ? header.offsetHeight : 0) + 8;

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href');

      if (!href || href === '#') {
        event.preventDefault();
        return;
      }

      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();

      const top =
        target.getBoundingClientRect().top + window.scrollY - headerOffset();

      window.scrollTo({
        top,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    });
  });

  /* ---------- Reveal on scroll ---------- */
  const revealItems = document.querySelectorAll('.reveal');

  if (revealItems.length) {
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('in'));
    } else {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.18, rootMargin: '0px 0px -40px 0px' }
      );

      revealItems.forEach((item) => observer.observe(item));
    }
  }
})();
