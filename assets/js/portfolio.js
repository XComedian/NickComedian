'use strict';

document.body.classList.add('js-ready');

/* ==========================================================================
   0. Opening Chinese Scroll Unfurling Animation (画卷徐徐展开)
   ========================================================================== */
const scrollIntro = document.querySelector('#scroll-intro');
if (scrollIntro && document.documentElement.classList.contains('has-intro')) {
  let finished = false;
  const finishIntro = () => {
    if (finished) return;
    finished = true;
    scrollIntro.classList.add('is-fading');
    setTimeout(() => {
      document.documentElement.classList.remove('has-intro');
      scrollIntro.remove();
    }, 900);
  };

  // Click/tap anywhere to skip immediately
  scrollIntro.addEventListener('pointerdown', () => {
    scrollIntro.classList.add('is-unsealing', 'is-open');
    finishIntro();
  }, { once: true });

  // Unhurried choreography: rest closed -> unseal -> slowly unfurl -> reveal live page
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      setTimeout(() => scrollIntro.classList.add('is-unsealing'), 450);
      setTimeout(() => scrollIntro.classList.add('is-open'), 680);
      setTimeout(finishIntro, 2100);
    });
  });
}

/* ==========================================================================
   1. Light / Dark Ink Theme Toggle
   ========================================================================== */
const themeToggle = document.querySelector('#theme-toggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');

const applyTheme = (theme, persist) => {
  document.documentElement.setAttribute('data-theme', theme);
  if (themeMeta) {
    themeMeta.setAttribute('content', theme === 'dark' ? '#151719' : '#f7f4ed');
  }
  if (themeToggle) {
    themeToggle.setAttribute(
      'aria-label',
      theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
    );
  }
  if (persist) {
    try {
      localStorage.setItem('nick-portfolio-theme', theme);
    } catch (e) {}
  }
};

if (themeToggle) {
  const initialTheme = document.documentElement.getAttribute('data-theme') || 'light';
  applyTheme(initialTheme, false);

  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark', true);
  });
}

/* ==========================================================================
   2. Mobile Navigation Drawer
   ========================================================================== */
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-nav');

if (menuButton && nav) {
  menuButton.hidden = false;

  const closeMenu = () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    nav.classList.remove('is-open');
  };

  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav.classList.toggle('is-open', open);
  });

  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuButton.focus();
    }
  });

  document.addEventListener('click', event => {
    if (!nav.contains(event.target) && !menuButton.contains(event.target)) {
      closeMenu();
    }
  });

  window.matchMedia('(min-width: 781px)').addEventListener('change', closeMenu);
}

/* ==========================================================================
   3. Research Projects Horizontal Carousel
   ========================================================================== */
const researchTrack = document.querySelector('#research-track');
const prevBtn = document.querySelector('[data-carousel-prev]');
const nextBtn = document.querySelector('[data-carousel-next]');

if (researchTrack && prevBtn && nextBtn) {
  const updateCarouselButtons = () => {
    const maxScroll = researchTrack.scrollWidth - researchTrack.clientWidth;
    prevBtn.disabled = researchTrack.scrollLeft <= 6;
    nextBtn.disabled = researchTrack.scrollLeft >= maxScroll - 6;
  };

  const scrollByCard = direction => {
    const card = researchTrack.querySelector('.research-card');
    const step = card ? card.getBoundingClientRect().width + 28 : 396;
    researchTrack.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  prevBtn.addEventListener('click', () => scrollByCard(-1));
  nextBtn.addEventListener('click', () => scrollByCard(1));
  researchTrack.addEventListener('scroll', updateCarouselButtons, { passive: true });
  window.addEventListener('resize', updateCarouselButtons);
  updateCarouselButtons();
}

/* ==========================================================================
   4. Publication Topic Filtering
   ========================================================================== */
const publicationTools = document.querySelector('.publication-tools');
const filterButtons = document.querySelectorAll('[data-filter]');
const publications = [...document.querySelectorAll('.publication')];
const count = document.querySelector('.publication-count');

if (publicationTools && publications.length) {
  publicationTools.hidden = false;

  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      const topic = button.dataset.filter;
      filterButtons.forEach(other => {
        other.setAttribute('aria-pressed', String(other === button));
      });

      let visible = 0;
      publications.forEach(publication => {
        const show = topic === 'all' || publication.dataset.topics.split(' ').includes(topic);
        publication.hidden = !show;
        if (show) visible++;
      });

      if (count) {
        count.textContent = `${visible} publication${visible === 1 ? '' : 's'}`;
      }
    });
  });
}

/* ==========================================================================
   4. Organic Unclipped Sumi-e Ink Bloom on Click (宣纸墨染)
   ========================================================================== */
const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!prefersReducedMotion) {
  const bloomLayer = document.createElement('div');
  bloomLayer.className = 'ink-bloom-layer';
  bloomLayer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bloomLayer);

  document.addEventListener('pointerdown', event => {
    const target = event.target.closest('a, button, summary');
    if (!target) return;

    const drop = document.createElement('span');
    drop.className = 'ink-bloom-drop';
    drop.style.left = `${event.clientX}px`;
    drop.style.top = `${event.clientY}px`;
    drop.style.setProperty('--ink-rot', `${Math.round(Math.random() * 90 - 45)}deg`);
    bloomLayer.appendChild(drop);
    drop.addEventListener('animationend', () => drop.remove(), { once: true });
  });
}

/* ==========================================================================
   5. Gentle Scroll Reveal (Never leaves skipped sections hidden)
   ========================================================================== */
const revealNodes = [...document.querySelectorAll('[data-reveal]')];
if (revealNodes.length) {
  const revealAboveOrInView = () => {
    const cutoff = window.innerHeight + 120;
    revealNodes.forEach(node => {
      if (!node.classList.contains('is-visible') && node.getBoundingClientRect().top <= cutoff) {
        node.classList.add('is-visible');
      }
    });
  };

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealNodes.forEach(node => node.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 100px 0px' }
    );
    revealNodes.forEach(node => observer.observe(node));
    window.addEventListener('scroll', revealAboveOrInView, { passive: true });
    window.addEventListener('hashchange', () => setTimeout(revealAboveOrInView, 80));
    revealAboveOrInView();
  }
}
