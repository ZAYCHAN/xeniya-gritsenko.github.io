(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  const modal = document.querySelector('.modal');
  const modalClose = document.querySelector('.modal-close');
  const progressBar = document.querySelector('.scroll-progress span');
  const cursor = document.querySelector('.custom-cursor');
  const modalTitle = document.querySelector('.modal-title');
  const modalLead = document.querySelector('.modal-lead');
  const modalKicker = document.querySelector('.modal-kicker');
  const modalFacts = document.querySelector('.modal-facts');
  const modalStages = document.querySelector('.modal-stages');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastFocused = null;
  let ticking = false;

  const projects = [
    {
      title: 'Екатеринбург',
      kicker: 'Проект / 2026',
      lead: 'Поэтапное формирование проекта: от комплексного анализа участка и его окружения до концепции территории и проработки квартирографии.',
      facts: ['Екатеринбург', '2026', '3 этапа'],
      stages: [
        {title:'Аналитика участка',desc:'Исследование контекста и исходных условий',items:['Ситуационный план','Транспортная доступность','Общественный транспорт','Социальные объекты','Окружающая застройка']},
        {title:'Концепция территории',desc:'Формирование пространственной структуры',items:['Общий вид','Схема застройки','Схема паркования','Технико-экономические показатели','Функциональная схема','Этапы застройки']},
        {title:'Квартирография',desc:'Дополнительный этап проработки: подсчёт сводной квартирографии и определение типологии секций. Материалы могут относиться к предконцепту, концепции или мастер-плану.',items:[]}
      ]
    },
    {
      title: 'Щепкинский лес',
      kicker: 'Мастер-план / 2026',
      lead: 'Мастер-план территории в Ростовской области. Работа объединяет анализ природного и транспортного контекста, разработку концепции развития и принципы благоустройства.',
      facts: ['Ростовская область', '2026', 'Мастер-план'],
      stages: [
        {title:'Аналитика участка',desc:'Природный, транспортный и функциональный контекст',items:['Ситуационный план','Транспортная схема','Транспорт района','Природные объекты','Использование территории']},
        {title:'Концепция территории',desc:'Пространственная организация и показатели проекта',items:['Общий вид','Схема застройки','Технико-экономические показатели','Профили улиц','Рекреация','Схема благоустройства','Функциональная схема']},
        {title:'Концепция благоустройства',desc:'Детализация общественных пространств и визуальные ориентиры',items:['Узлы благоустройства','Референсы']}
      ]
    },
    {
      title: 'Симферополь',
      kicker: 'Мастер-план / 2026',
      lead: 'Мастер-план, в котором идея развития территории формируется через анализ ограничений и потенциала участка, а затем раскрывается в целостной функциональной и пространственной концепции.',
      facts: ['Симферополь', '2026', 'Мастер-план'],
      stages: [
        {title:'Аналитика участка',desc:'Изучение связей, окружения и градостроительных условий',items:['Ситуационный план','Транспортная схема','Транспорт района','Социальные объекты','Схема ограничений']},
        {title:'Идея проекта',desc:'Формирование концептуального замысла и сценария развития',items:['Идея 01','Идея 02','Идея 03','Идея 04','Манифест']},
        {title:'Концепция территории',desc:'Перевод идеи в функциональную и пространственную структуру',items:['Общий вид','Схема застройки','Функциональная схема']}
      ]
    }
  ];

  const buildProject = project => {
    modalTitle.textContent = project.title;
    modalKicker.textContent = project.kicker;
    modalLead.textContent = project.lead;
    modalFacts.innerHTML = project.facts.map(fact => '<span>' + fact + '</span>').join('');
    let globalIndex = 0;
    modalStages.innerHTML = project.stages.map((stage, stageIndex) => {
      const items = stage.items.map(item => {
        globalIndex += 1;
        const number = String(globalIndex).padStart(2, '0');
        return '<figure class="gallery-item"><div class="gallery-visual"><span>Изображение ' + number + '</span></div><figcaption><b>' + number + '</b>' + item + '</figcaption></figure>';
      }).join('');
      return '<section class="modal-stage"><div class="stage-heading"><span class="stage-number">0' + (stageIndex + 1) + '</span><h3 class="stage-title">' + stage.title + '</h3><span class="stage-description">' + stage.desc + '</span></div><div class="gallery-grid">' + items + '</div></section>';
    }).join('');
    const count = project.stages.reduce((sum, stage) => sum + stage.items.length, 0);
    const note = document.createElement('p');
    note.className = 'modal-endnote';
    note.textContent = count + ' материалов проекта · изображения будут размещены в этих блоках';
    modalStages.appendChild(note);
  };

  // Mobile navigation
  menuButton?.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
    menuButton.textContent = isOpen ? '×' : '☰';
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Открыть меню');
    if (menuButton) menuButton.textContent = '☰';
  }));

  // Reading progress and restrained hero parallax
  const updateScrollEffects = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    if (progressBar) progressBar.style.transform = 'scaleX(' + progress + ')';
    const blueprint = document.querySelector('.blueprint-bg svg');
    if (blueprint) blueprint.style.setProperty('--blueprint-y', (window.scrollY * .13) + 'px');
    if (!reduceMotion && window.innerWidth > 760) {
      const heroVisual = document.querySelector('[data-parallax]');
      if (heroVisual) {
        const rect = heroVisual.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
          const offset = Math.max(-22, Math.min(22, (window.innerHeight - rect.top) * .035));
          heroVisual.querySelector('.hero-image')?.style.setProperty('--parallax-y', offset + 'px');
        }
      }
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { window.requestAnimationFrame(updateScrollEffects); ticking = true; }
  }, {passive:true});
  window.addEventListener('resize', updateScrollEffects, {passive:true});
  updateScrollEffects();

  // Scroll reveals
  const revealTargets = document.querySelectorAll('[data-reveal],.section-heading,.project-card,.skill-row,.about-bottom,.contact-bottom');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach(el => el.classList.add('is-visible'));
  } else {
    revealTargets.forEach((el,index) => {
      if (el.dataset.reveal !== 'hero') el.classList.add('will-reveal');
      if (el.classList.contains('project-card') || el.classList.contains('skill-row')) el.style.setProperty('--reveal-delay', (Math.min(index % 4,3) * 75) + 'ms');
    });
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
      });
    }, {threshold:.12,rootMargin:'0px 0px -45px 0px'});
    revealTargets.forEach(el => { if (el.dataset.reveal !== 'hero') observer.observe(el); });
  }

  // Blueprint-like micro interaction when a competency opens
  document.querySelectorAll('.skill-row').forEach(row => row.addEventListener('toggle', () => {
    if (row.open) {
      row.classList.remove('skill-animating');
      void row.offsetWidth;
      row.classList.add('skill-animating');
      window.setTimeout(() => row.classList.remove('skill-animating'), 700);
    }
  }));

  // Project gallery modal
  const openModal = (card,index) => {
    lastFocused = card;
    buildProject(projects[index]);
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.body.classList.add('modal-open');
    modal.scrollTop = 0;
    modalClose?.focus({preventScroll:true});
  };
  const closeModal = () => {
    if (!modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
    document.body.classList.remove('modal-open');
    lastFocused?.focus({preventScroll:true});
  };
  document.querySelectorAll('.project-card').forEach((card,index) => card.addEventListener('click', () => openModal(card,index)));
  modalClose?.addEventListener('click',closeModal);
  modal?.addEventListener('click',event => { if (event.target === modal) closeModal(); });
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape') closeModal();
    if (event.key === 'Tab' && modal?.classList.contains('open')) {
      const focusables = modal.querySelectorAll('button,a[href],[tabindex]:not([tabindex="-1"])');
      if (!focusables.length) return;
      const first = focusables[0], last = focusables[focusables.length-1];
      if (event.shiftKey && document.activeElement === first) {event.preventDefault();last.focus();}
      else if (!event.shiftKey && document.activeElement === last) {event.preventDefault();first.focus();}
    }
  });

  // Custom cursor: use any connected mouse/trackpad, independent of reduced-motion preference
  if (cursor && window.matchMedia('(any-pointer:fine)').matches) {
    document.documentElement.classList.add('custom-cursor-active');
    const moveCursor = event => {
      cursor.style.setProperty('--cursor-x',event.clientX + 'px');
      cursor.style.setProperty('--cursor-y',event.clientY + 'px');
      cursor.classList.add('is-ready');
    };
    document.addEventListener('mousemove',moveCursor,{passive:true});
    document.addEventListener('mouseleave',() => cursor.classList.remove('is-ready'));
    document.addEventListener('mouseenter',() => cursor.classList.add('is-ready'));
  }
})();