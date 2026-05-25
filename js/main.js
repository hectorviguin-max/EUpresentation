/* ============================================================
   CRMA.EU — Interactions
   - Smooth tab navigation
   - Scroll-triggered reveal animations
   - Active section detection
   - Animated counters and bars
   - Stakeholders inner tabs
   ============================================================ */

(function () {
  'use strict';

  // ─────────────────────────────────────────────
  // 1. TAB NAVIGATION (smooth scroll between sections)
  // ─────────────────────────────────────────────
  const tabButtons = document.querySelectorAll('[data-tab]');
  const sections = document.querySelectorAll('[data-section]');
  const nav = document.getElementById('nav');

  function scrollToSection(id) {
    const target = document.getElementById(id);
    if (!target) return;
    const navHeight = nav.offsetHeight + 24;
    const top = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
    window.scrollTo({ top, behavior: 'smooth' });
  }

  tabButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const id = btn.getAttribute('data-tab');
      scrollToSection(id);
    });
  });

  // Nav CTA scrolls to the Act section
  const navCta = document.getElementById('navCta');
  if (navCta) {
    navCta.addEventListener('click', () => scrollToSection('action'));
  }

  // ─────────────────────────────────────────────
  // 2. ACTIVE TAB DETECTION (scroll spy)
  // ─────────────────────────────────────────────
  const navTabs = document.querySelectorAll('.nav-tabs .tab-btn');

  const spy = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navTabs.forEach(t => {
          t.classList.toggle('active', t.getAttribute('data-tab') === id);
        });
      }
    });
  }, {
    rootMargin: '-40% 0px -55% 0px',
    threshold: 0
  });

  sections.forEach(s => spy.observe(s));

  // ─────────────────────────────────────────────
  // 3. NAV STATE ON SCROLL
  // ─────────────────────────────────────────────
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 40);
    lastScroll = y;
  }, { passive: true });

  // ─────────────────────────────────────────────
  // 4. REVEAL ON SCROLL (IntersectionObserver)
  // ─────────────────────────────────────────────
  const reveals = document.querySelectorAll('.reveal');

  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');

        // Trigger bar fills
        const bars = entry.target.querySelectorAll('.bar-fill');
        bars.forEach(bar => {
          const w = bar.getAttribute('data-width');
          requestAnimationFrame(() => { bar.style.width = w + '%'; });
        });

        // Trigger counter
        const counters = entry.target.querySelectorAll('.benchmark-num[data-target]');
        counters.forEach(c => animateCounter(c));

        revealObs.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -60px 0px'
  });

  reveals.forEach(el => revealObs.observe(el));

  // ─────────────────────────────────────────────
  // 5. COUNTER ANIMATION (benchmarks)
  // ─────────────────────────────────────────────
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const duration = 1600;
    const start = performance.now();

    function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      el.textContent = Math.round(target * eased);
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // ─────────────────────────────────────────────
  // 6. STAKEHOLDERS INNER TABS
  // ─────────────────────────────────────────────
  const stakeTabs = document.querySelectorAll('.stake-tab');
  const stakePanels = document.querySelectorAll('.stake-panel');

  stakeTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-stake');
      stakeTabs.forEach(t => t.classList.toggle('active', t === tab));
      stakePanels.forEach(p => {
        p.classList.toggle('active', p.getAttribute('data-panel') === target);
      });
    });
  });

  // ─────────────────────────────────────────────
  // 7. SUBTLE PARALLAX ON AMBIENT ORBS
  // ─────────────────────────────────────────────
  const orbs = document.querySelectorAll('.orb');
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const y = window.scrollY;
        orbs.forEach((orb, i) => {
          const speed = (i + 1) * 0.05;
          orb.style.transform = `translate3d(0, ${y * speed}px, 0)`;
        });
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // ─────────────────────────────────────────────
  // 8. KEYBOARD NAVIGATION (arrow keys between tabs)
  // ─────────────────────────────────────────────
  const tabIds = ['hero', 'intro', 'action', 'institutions', 'stakeholders', 'research'];

  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (!(e.altKey || e.metaKey)) return;

    const activeBtn = document.querySelector('.nav-tabs .tab-btn.active');
    if (!activeBtn) return;
    const current = activeBtn.getAttribute('data-tab');
    const idx = tabIds.indexOf(current);

    if (e.key === 'ArrowRight' && idx < tabIds.length - 1) {
      e.preventDefault();
      scrollToSection(tabIds[idx + 1]);
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      scrollToSection(tabIds[idx - 1]);
    }
  });

  // ─────────────────────────────────────────────
  // 9. MOBILE NAV TOGGLE
  // ─────────────────────────────────────────────
  const mobileToggle = document.getElementById('mobileToggle');
  const navTabsEl = document.querySelector('.nav-tabs');

  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      navTabsEl.classList.toggle('open');
    });

    document.querySelectorAll('.nav-tabs .tab-btn').forEach(b => {
      b.addEventListener('click', () => navTabsEl.classList.remove('open'));
    });
  }

  // ─────────────────────────────────────────────
  // 10. INITIAL FOCUS — load hero animations immediately
  // ─────────────────────────────────────────────
  window.addEventListener('load', () => {
    document.querySelectorAll('#hero .reveal').forEach((el, i) => {
      setTimeout(() => el.classList.add('in'), 100 + i * 120);
    });
  });

})();
