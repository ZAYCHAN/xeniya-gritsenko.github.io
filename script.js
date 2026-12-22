(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  const modal = document.querySelector('.modal');
  const modalClose = document.querySelector('.modal-close');
  const progressBar = document.querySelector('.scroll-progress span');
  const cursor = document.querySelector('.custom-cursor');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastFocused = null;
  let ticking = false;

  // Mobile navigation
  menuButton?.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Открыть меню');
  }));

  // Scroll progress + subtle hero parallax
  const updateScrollEffects = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    if (progressBar) progressBar.style.transform = `scaleX(${progress})`;

    if (!reduceMotion && window.innerWidth > 760) {
      const heroVisual = document.querySelector('[data-parallax]');
      if (heroVisual) {
        const rect = heroVisual.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
          const offset = Math.max(-28, Math.min(28, (window.innerHeight - rect.top) * 0.045));
          heroVisual.querySelector('.hero-image')?.style.setProperty('--parallax-y', `${offset}px`);
        }
      }
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollEffects);
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', updateScrollEffects, { passive: true });
  updateScrollEffects();

  // Desktop wheel paging: one deliberate wheel gesture advances exactly one section.
  // Touch/mobile scrolling remains native so the page never fights a finger swipe.
  const pageSections = [...document.querySelectorAll('main > section')];
  if (pageSections.length > 1 && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    let pageLocked = false;
    let wheelGestureEnded = true;
    let wheelTotal = 0;
    let gestureTimer = 0;
    let unlockTimer = 0;

    const nearestSectionIndex = () => {
      const y = window.scrollY;
      let nearest = 0;
      let distance = Infinity;
      pageSections.forEach((section, index) => {
        const top = section.getBoundingClientRect().top + window.scrollY;
        const currentDistance = Math.abs(top - y);
        if (currentDistance < distance) {
          distance = currentDistance;
          nearest = index;
        }
      });
      return nearest;
    };

    window.addEventListener('wheel', event => {
      if (event.ctrlKey || modal?.classList.contains('open') || nav?.classList.contains('open')) return;
      if (Math.abs(event.deltaY) < 2) return;

      wheelGestureEnded = false;
      window.clearTimeout(gestureTimer);
      gestureTimer = window.setTimeout(() => {
        wheelGestureEnded = true;
        wheelTotal = 0;
        if (!pageLocked) return;
        window.clearTimeout(unlockTimer);
        unlockTimer = window.setTimeout(() => { pageLocked = false; }, 180);
      }, 190);

      if (pageLocked) {
        event.preventDefault();
        return;
      }

      wheelTotal += event.deltaY;
      if (Math.abs(wheelTotal) < 42) {
        event.preventDefault();
        return;
      }

      const direction = wheelTotal > 0 ? 1 : -1;
      const currentIndex = nearestSectionIndex();
      const nextIndex = Math.max(0, Math.min(pageSections.length - 1, currentIndex + direction));
      wheelTotal = 0;

      // At the document edges, leave the browser's natural behaviour intact.
      if (nextIndex === currentIndex) return;

      event.preventDefault();
      pageLocked = true;
      pageSections[nextIndex].scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.clearTimeout(unlockTimer);
      unlockTimer = window.setTimeout(() => {
        if (wheelGestureEnded) pageLocked = false;
      }, 1050);
    }, { passive: false });
  }

  // Reveal sections and individual content as it enters the viewport
  const revealTargets = document.querySelectorAll('[data-reveal], .section-heading, .project-card, .skill-row, .about-bottom, .contact-bottom');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach(el => el.classList.add('is-visible'));
  } else {
    revealTargets.forEach((el, index) => {
      el.classList.add('will-reveal');
      if (el.classList.contains('project-card') || el.classList.contains('skill-row')) {
        el.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 85}ms`);
      }
    });
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -45px 0px' });
    revealTargets.forEach(el => observer.observe(el));
  }

  // Project modal: cinematic entrance, keyboard close and focus restoration
  const openModal = card => {
    lastFocused = card;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    modalClose?.focus({ preventScroll: true });
  };
  const closeModal = () => {
    if (!modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    lastFocused?.focus({ preventScroll: true });
  };
  document.querySelectorAll('.project-card').forEach(card => card.addEventListener('click', () => openModal(card)));
  modalClose?.addEventListener('click', closeModal);
  modal?.addEventListener('click', event => { if (event.target === modal) closeModal(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeModal();
    if (event.key === 'Tab' && modal?.classList.contains('open')) {
      const focusables = modal.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])');
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  // Custom cursor is desktop-only and never replaces the native cursor on touch devices
  if (cursor && window.matchMedia('(pointer: fine)').matches && !reduceMotion) {
    document.body.classList.add('has-custom-cursor');
    window.addEventListener('pointermove', event => {
      cursor.style.setProperty('--cursor-x', `${event.clientX}px`);
      cursor.style.setProperty('--cursor-y', `${event.clientY}px`);
      cursor.classList.add('is-ready');
    }, { passive: true });
    document.querySelectorAll('a, button, .project-card').forEach(el => {
      el.addEventListener('pointerenter', () => cursor.classList.add('is-hovering'));
      el.addEventListener('pointerleave', () => cursor.classList.remove('is-hovering'));
    });
  }
})();
