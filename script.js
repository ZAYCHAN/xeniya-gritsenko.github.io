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
    {title:'Екатеринбург',kicker:'Проект / 2026',lead:'Поэтапное формирование проекта: от комплексного анализа участка и его окружения до концепции территории. Визуальные материалы собраны в последовательность проектной работы.',facts:['Екатеринбург','2026','2 раздела · 11 материалов'],cover:'Ekaterinburg/1_Концепция_Общий вид.jpg',stages:[
      {title:'Аналитика участка',desc:'Исследование контекста и исходных условий',items:[['Ситуационный план','Ekaterinburg/1_Ситуационный.jpg'],['Транспортная доступность','Ekaterinburg/1_Транспорт.jpg'],['Общественный транспорт','Ekaterinburg/1_Общественный транспорт.jpg'],['Социальные объекты','Ekaterinburg/1_Соц.объекты.jpg'],['Окружающая застройка','Ekaterinburg/1_Окружающая застройка.jpg']]},
      {title:'Концепция территории',desc:'Формирование пространственной структуры и сценария реализации',items:[['Общий вид','Ekaterinburg/1_Концепция_Общий вид.jpg'],['Схема застройки','Ekaterinburg/1_Концепция_Схема застройки.jpg'],['Схема паркования','Ekaterinburg/1_Концепция_Схема паркования.jpg'],['Технико-экономические показатели','Ekaterinburg/1_Концепция_ТЭП.jpg'],['Функциональная схема','Ekaterinburg/1_Концепция_Функциональная схема.jpg'],['Этапы застройки','Ekaterinburg/1_Концепция_Этапы застройки.jpg']]}
    ]},
    {title:'Щепкинский лес',kicker:'Мастер-план / 2026',lead:'Мастер-план территории в Ростовской области. Работа объединяет анализ природного и транспортного контекста, разработку концепции развития и принципы благоустройства.',facts:['Ростовская область','2026','3 этапа · 14 материалов'],cover:'RostovskayaOblast/2_Концепция_Общий вид.jpg',stages:[
      {title:'Аналитика участка',desc:'Природный, транспортный и функциональный контекст',items:[['Ситуационный план','RostovskayaOblast/2_Ситуационный.jpg'],['Транспортная схема','RostovskayaOblast/2_Транспорт.jpg'],['Транспорт района','RostovskayaOblast/2_транспорт район.jpg'],['Природные объекты','RostovskayaOblast/2_Природные объекты.jpg'],['Использование территории','RostovskayaOblast/2_Использование территории.jpg']]},
      {title:'Концепция территории',desc:'Пространственная организация и показатели проекта',items:[['Общий вид','RostovskayaOblast/2_Концепция_Общий вид.jpg'],['Схема застройки','RostovskayaOblast/2_Концепция_Схема застройки.jpg'],['Технико-экономические показатели','RostovskayaOblast/2_Концепция_ТЭП.jpg'],['Профили улиц','RostovskayaOblast/2_Концепция_Профили улиц.jpg'],['Рекреация','RostovskayaOblast/2_Концепция_Рекреация.jpg'],['Схема благоустройства','RostovskayaOblast/2_Концепция_Схема благоустройства.jpg'],['Функциональная схема','RostovskayaOblast/2_Концепция_Функция.jpg']]},
      {title:'Концепция благоустройства',desc:'Детализация общественных пространств и визуальные ориентиры',items:[['Узлы благоустройства','RostovskayaOblast/2_Концепция_Узлы благо.jpg'],['Референсы','RostovskayaOblast/2_Концепция_Рефы.jpg']]}
    ]},
    {title:'Симферополь',kicker:'Мастер-план / 2026',lead:'Мастер-план, в котором идея развития территории формируется через анализ ограничений и потенциала участка, а затем раскрывается в целостной функциональной и пространственной концепции.',facts:['Симферополь','2026','3 этапа · 13 материалов'],cover:'Simpheropol/3_Концепция_Общий вид.jpg',stages:[
      {title:'Аналитика участка',desc:'Изучение связей, окружения и градостроительных условий',items:[['Ситуационный план','Simpheropol/3_Ситуация.jpg'],['Транспортная схема','Simpheropol/3_Транспорт.jpg'],['Транспорт района','Simpheropol/3_Транспорт район.jpg'],['Социальные объекты','Simpheropol/3_Соц. объекты.jpg'],['Схема ограничений','Simpheropol/3_Схема ограничений.jpg']]},
      {title:'Идея проекта',desc:'Формирование концептуального замысла и сценария развития',items:[['Идея 01','Simpheropol/3_Идея_1.jpg'],['Идея 02','Simpheropol/3_Идея_2.jpg'],['Идея 03','Simpheropol/3_Идея_3.jpg'],['Идея 04','Simpheropol/3_Идея_4.jpg'],['Манифест','Simpheropol/3_Идея_Манифест.jpg']]},
      {title:'Концепция территории',desc:'Перевод идеи в функциональную и пространственную структуру',items:[['Общий вид','Simpheropol/3_Концепция_Общий вид.jpg'],['Схема застройки','Simpheropol/3_Концепция_Схема застройки.jpg'],['Функциональная схема','Simpheropol/3_Концепция_Функциональная схема.jpg']]}
    ]}
  ];

  const buildProject = project => {
    modalTitle.textContent = project.title;
    modalTitle.dataset.projectIndex = String(projects.indexOf(project));
    modalKicker.textContent = project.kicker;
    modalLead.textContent = project.lead;
    modalFacts.innerHTML = project.facts.map(fact => '<span>' + fact + '</span>').join('');
    let globalIndex = 0;
    modalStages.innerHTML = project.stages.map((stage, stageIndex) => {
      const items = stage.items.map(([label,src]) => {
        globalIndex += 1;
        const number = String(globalIndex).padStart(2, '0');
        return '<figure class="gallery-item"><button class="gallery-trigger" type="button" data-lightbox-index="' + (globalIndex - 1) + '" aria-label="Открыть изображение в полном размере: ' + label + '"><span class="gallery-visual"><img src="' + encodeURI(src) + '" alt="' + label + ' — ' + project.title + '" loading="lazy" decoding="async"><span class="gallery-zoom" aria-hidden="true">↗</span></span></button><figcaption><b>' + number + '</b>' + label + '</figcaption></figure>';
      }).join('');
      return '<section class="modal-stage"><div class="stage-heading"><span class="stage-number">0' + (stageIndex + 1) + '</span><h3 class="stage-title">' + stage.title + '</h3><span class="stage-description">' + stage.desc + '</span></div><div class="gallery-grid">' + items + '</div></section>';
    }).join('');
    const count = project.stages.reduce((sum, stage) => sum + stage.items.length, 0);
    const note = document.createElement('p');
    note.className = 'modal-endnote';
    note.textContent = count + ' материалов проекта';
    modalStages.appendChild(note);
  };

  // Keep each word together while retaining the per-letter hover animation
  const heroHeading = document.querySelector('.hero-title-wrap h1');
  if (heroHeading) {
    const walker = document.createTreeWalker(heroHeading, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    textNodes.forEach(node => {
      const fragment = document.createDocumentFragment();
      node.textContent.split(/(\\s+)/).forEach(token => {
        if (!token || /^\\s+$/.test(token)) {
          fragment.append(document.createTextNode(token));
          return;
        }
        const word = document.createElement('span');
        word.className = 'hero-word';
        [...token].forEach((character,index) => {
          const letter = document.createElement('span');
          letter.className = 'hero-letter';
          letter.style.setProperty('--letter-index', index % 12);
          letter.textContent = character;
          word.append(letter);
        });
        fragment.append(word);
      });
      node.replaceWith(fragment);
    });
  }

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

  // Project cover images
  document.querySelectorAll('.project-card').forEach((card,index) => {
    const image = card.querySelector('.project-image');
    if (image && projects[index]?.cover) {
      image.style.backgroundImage = 'linear-gradient(180deg,rgba(18,14,12,.06),rgba(18,14,12,.48)),url("' + encodeURI(projects[index].cover) + '")';
      image.style.backgroundSize = 'cover';
      image.style.backgroundPosition = 'center';
      image.classList.remove('image-placeholder');
    }
  });


  // Hero slider: arrows, pagination, mouse drag and touch swipe
  const heroSlider = document.querySelector('.hero-slider');
  if (heroSlider) {
    const slides = [...heroSlider.querySelectorAll('.hero-slide')];
    const dots = [...heroSlider.querySelectorAll('.hero-slider-pagination button')];
    let slideIndex = 0, dragStart = null, dragDelta = 0, dragging = false;
    const showSlide = index => {
      slideIndex = (index + slides.length) % slides.length;
      slides.forEach((slide,i) => {
        slide.classList.remove('is-featured','is-side-top','is-side-bottom');
        slide.classList.add(i === slideIndex ? 'is-featured' : i === (slideIndex + 1) % slides.length ? 'is-side-top' : 'is-side-bottom');
      });
      dots.forEach((dot,i) => { dot.classList.toggle('is-active',i === slideIndex); dot.setAttribute('aria-pressed',String(i === slideIndex)); });
    };
    heroSlider.querySelector('.hero-slider-prev')?.addEventListener('click',() => showSlide(slideIndex - 1));
    heroSlider.querySelector('.hero-slider-next')?.addEventListener('click',() => showSlide(slideIndex + 1));
    dots.forEach((dot,i) => dot.addEventListener('click',() => showSlide(i)));
    heroSlider.addEventListener('keydown',event => {
      if(event.key === 'ArrowLeft') showSlide(slideIndex - 1);
      if(event.key === 'ArrowRight') showSlide(slideIndex + 1);
    });
    heroSlider.addEventListener('pointerdown',event => {
      if(event.target.closest('button')) return;
      dragStart = event.clientX; dragDelta = 0; dragging = true;
      heroSlider.classList.add('is-dragging');
      heroSlider.setPointerCapture?.(event.pointerId);
    });
    heroSlider.addEventListener('pointermove',event => {
      if(!dragging) return;
      dragDelta = event.clientX - dragStart;
      const active = slides[slideIndex]?.querySelector('img');
      if(active) active.style.transform = 'translateX(' + Math.max(-100,Math.min(100,dragDelta * .22)) + 'px) scale(.99)';
    });
    const finishDrag = () => {
      if(!dragging) return;
      dragging = false; heroSlider.classList.remove('is-dragging');
      slides.forEach(slide => { const img=slide.querySelector('img'); if(img) img.style.transform=''; });
      if(Math.abs(dragDelta) > 45) showSlide(slideIndex + (dragDelta < 0 ? 1 : -1));
      dragStart = null; dragDelta = 0;
    };
    heroSlider.addEventListener('pointerup',finishDrag);
    heroSlider.addEventListener('pointercancel',finishDrag);
    showSlide(0);
  }

  // Full-screen image viewer for project drawings
  const lightbox = document.querySelector('.image-lightbox');
  const lightboxImage = lightbox?.querySelector('.lightbox-image');
  const lightboxCaption = lightbox?.querySelector('.lightbox-caption');
  const lightboxCounter = lightbox?.querySelector('.lightbox-counter');
  const lightboxClose = lightbox?.querySelector('.lightbox-close');
  let lightboxItems = [];
  let lightboxIndex = 0;
  let lightboxReturnFocus = null;
  const renderLightbox = () => {
    const item = lightboxItems[lightboxIndex];
    if (!item || !lightboxImage) return;
    lightboxImage.src = encodeURI(item.src);
    lightboxImage.alt = item.label + ' — ' + item.project;
    lightboxCaption.textContent = item.label + ' · ' + item.project;
    lightboxCounter.textContent = String(lightboxIndex + 1).padStart(2,'0') + ' / ' + String(lightboxItems.length).padStart(2,'0');
  };
  const openLightbox = index => {
    if (!lightbox || !lightboxItems[index]) return;
    lightboxIndex = index;
    lightboxReturnFocus = document.activeElement;
    renderLightbox();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden','false');
    document.body.classList.add('lightbox-open');
    lightboxClose?.focus({preventScroll:true});
  };
  const closeLightbox = () => {
    if (!lightbox?.classList.contains('open')) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden','true');
    document.body.classList.remove('lightbox-open');
    lightboxReturnFocus?.focus?.({preventScroll:true});
  };
  const moveLightbox = direction => {
    if (!lightboxItems.length) return;
    lightboxIndex = (lightboxIndex + direction + lightboxItems.length) % lightboxItems.length;
    renderLightbox();
  };
  modalStages?.addEventListener('click',event => {
    const trigger = event.target.closest('.gallery-trigger');
    if (!trigger) return;
    const projectIndex = Number(modal.querySelector('.modal-title')?.dataset.projectIndex ?? -1);
    const project = projects[projectIndex];
    if (!project) return;
    lightboxItems = project.stages.flatMap(stage => stage.items.map(([label,src]) => ({label,src,project:project.title})));
    openLightbox(Number(trigger.dataset.lightboxIndex));
  });
  lightboxClose?.addEventListener('click',closeLightbox);
  lightbox?.querySelector('.lightbox-prev')?.addEventListener('click',() => moveLightbox(-1));
  lightbox?.querySelector('.lightbox-next')?.addEventListener('click',() => moveLightbox(1));
  lightbox?.addEventListener('click',event => { if (event.target === lightbox) closeLightbox(); });
  let viewerStartX = null, viewerDeltaX = 0;
  lightboxImage?.addEventListener('pointerdown',event => {
    viewerStartX = event.clientX; viewerDeltaX = 0;
    lightboxImage.setPointerCapture?.(event.pointerId);
  });
  lightboxImage?.addEventListener('pointermove',event => {
    if(viewerStartX !== null) viewerDeltaX = event.clientX - viewerStartX;
  });
  const finishViewerDrag = () => {
    if(viewerStartX === null) return;
    if(Math.abs(viewerDeltaX) > 55) moveLightbox(viewerDeltaX < 0 ? 1 : -1);
    viewerStartX = null; viewerDeltaX = 0;
  };
  lightboxImage?.addEventListener('pointerup',finishViewerDrag);
  lightboxImage?.addEventListener('pointercancel',finishViewerDrag);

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
    if (event.key === 'Escape') { if (lightbox?.classList.contains('open')) closeLightbox(); else closeModal(); }
    if (lightbox?.classList.contains('open') && event.key === 'ArrowRight') moveLightbox(1);
    if (lightbox?.classList.contains('open') && event.key === 'ArrowLeft') moveLightbox(-1);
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