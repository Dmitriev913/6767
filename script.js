/* ==========================================================================
   АЭС ВВЭР-1200 — Единый скрипт (script.js)
   Чистый Vanilla JS (ES6+), без фреймворков и сборщиков
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initHeroParticles();
  initSchemeInteractions();
  initHowItWorksStepper();
  initProfessionsAccordion();
  initLeadershipModal();
  initUnitAnimations();
});

/* 1. Мобильное меню */
function initMobileNav() {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  links.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* 2. Частицы в Hero (быстрые и тепловые нейтроны, по образцу #bv26-hero-final) */
function initHeroParticles() {
  const canvas = document.querySelector('.hero-particles');
  if (!canvas || !canvas.getContext) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  let width = 1;
  let height = 1;
  let particles = [];

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function makeParticle() {
    const fast = Math.random() < 0.36;
    const angle = rand(0, Math.PI * 2);
    const speed = fast ? rand(1.4, 2.3) : rand(0.35, 0.7);
    return {
      fast,
      x: rand(12, Math.max(20, width - 12)),
      y: rand(12, Math.max(20, height - 12)),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      speed,
      r: fast ? rand(0.85, 1.15) : rand(1.05, 1.45),
      alpha: fast ? rand(0.68, 0.9) : rand(0.45, 0.72)
    };
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.max(18, Math.min(36, Math.round((width * height) / 36000)));
    particles = Array.from({ length: count }, makeParticle);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  function render() {
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < p.r) { p.x = p.r; p.vx = Math.abs(p.vx); }
      if (p.x > width - p.r) { p.x = width - p.r; p.vx = -Math.abs(p.vx); }
      if (p.y < p.r) { p.y = p.r; p.vy = Math.abs(p.vy); }
      if (p.y > height - p.r) { p.y = height - p.r; p.vy = -Math.abs(p.vy); }

      const lightZone = p.y / height > 0.48;
      if (p.fast) {
        const tx = p.x - (p.vx / p.speed) * 6;
        const ty = p.y - (p.vy / p.speed) * 6;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(p.x, p.y);
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = lightZone
          ? `rgba(7, 91, 147, ${(p.alpha * 0.42).toFixed(2)})`
          : `rgba(240, 250, 255, ${(p.alpha * 0.6).toFixed(2)})`;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = lightZone
        ? `rgba(8, 91, 145, ${(p.alpha * 0.72).toFixed(2)})`
        : `rgba(235, 249, 255, ${p.alpha.toFixed(2)})`;
      ctx.fill();
    }
    requestAnimationFrame(render);
  }
  render();
}

/* 3. Интерактивность главной схемы АЭС */
function initSchemeInteractions() {
  const nodes = document.querySelectorAll('.scheme-node[data-href]');
  const statusBox = document.getElementById('scheme-info-box');
  if (!nodes.length) return;

  const defaultText = statusBox ? statusBox.innerHTML : '';

  nodes.forEach((node) => {
    const go = () => {
      const href = node.getAttribute('data-href');
      if (href) window.location.href = href;
    };

    const showInfo = () => {
      if (!statusBox) return;
      const title = node.getAttribute('data-title') || '';
      const desc = node.getAttribute('data-desc') || '';
      statusBox.innerHTML = `<strong>${title}</strong> — ${desc}`;
    };

    node.addEventListener('click', go);
    node.addEventListener('mouseenter', showInfo);
    node.addEventListener('focus', showInfo);
    node.addEventListener('mouseleave', () => {
      if (statusBox) statusBox.innerHTML = defaultText;
    });
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        go();
      }
    });
  });
}

/* 4. Пошаговая анимация двухконтурного цикла (how-it-works.html) */
function initHowItWorksStepper() {
  const buttons = Array.from(document.querySelectorAll('.step-btn[data-step]'));
  const readout = document.getElementById('cycle-step-desc');
  const svg = document.getElementById('cycle-svg');
  const playBtn = document.getElementById('cycle-play-btn');
  const progressBar = document.getElementById('cycle-progress-fill');
  if (!buttons.length || !readout || !svg) return;

  const steps = {
    1: {
      title: '01. Реактор ВВЭР-1200 (первый контур)',
      text: 'В активной зоне идёт управляемая цепная реакция деления урана-235. Вода под давлением 16 МПа нагревается с 298 °C до 328 °C, оставаясь в жидкой фазе.',
      ids: ['c-reactor', 'c-loop1-hot']
    },
    2: {
      title: '02. Парогенератор ПГВ-1000М',
      text: 'Теплоноситель 1-го контура проходит внутри 11 000 U-образных трубок и передаёт тепло нерадиоактивной воде 2-го контура, образуя сухой насыщенный пар давлением 6,8 МПа.',
      ids: ['c-sg', 'c-loop2-steam']
    },
    3: {
      title: '03. Главный циркуляционный насос (ГЦН)',
      text: 'Остывшая до 298 °C вода 1-го контура возвращается в реактор. Первый контур полностью герметичен и не имеет контакта со вторым.',
      ids: ['c-gcn', 'c-loop1-cold']
    },
    4: {
      title: '04. Турбины ТВД и ТНД, турбогенератор',
      text: 'Чистый пар 2-го контура последовательно расширяется в цилиндрах высокого и низкого давления, вращая ротор со скоростью 3000 об/мин и вырабатывая электроэнергию.',
      ids: ['c-turbine', 'c-shaft', 'c-gen', 'c-loop2-to-cond']
    },
    5: {
      title: '05. Конденсатор и система охлаждения',
      text: 'Отработанный пар конденсируется на трубках с холодной технической водой (3-й контур: градирня или озеро-охладитель), создавая вакуум 4–5 кПа.',
      ids: ['c-condenser', 'c-cooling', 'c-loop3']
    },
    6: {
      title: '06. Регенеративный подогрев: ПНД и ПВД',
      text: 'Конденсат нагревается отборами пара в ПНД (до 160 °C) и ПВД (до 220 °C), после чего питательный насос возвращает его в парогенератор.',
      ids: ['c-pnd', 'c-pvd', 'c-loop2-return']
    }
  };

  let current = 1;
  let timer = null;

  function activate(stepNum) {
    current = Number(stepNum);
    buttons.forEach((b) => {
      const active = Number(b.dataset.step) === current;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });

    const data = steps[current];
    if (data) {
      readout.innerHTML = `<h3>${data.title}</h3><p>${data.text}</p>`;
    }

    if (progressBar) {
      progressBar.style.width = `${(current / 6) * 100}%`;
    }

    svg.querySelectorAll('.cycle-part').forEach((el) => {
      el.style.opacity = '0.24';
    });
    if (data) {
      data.ids.forEach((id) => {
        const el = svg.getElementById(id);
        if (el) el.style.opacity = '1';
      });
    }
  }

  function stopAuto() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    if (playBtn) {
      playBtn.classList.remove('is-playing');
      playBtn.textContent = 'Запустить цикл';
    }
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      stopAuto();
      activate(btn.dataset.step);
    });
  });

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      if (timer) {
        stopAuto();
        return;
      }
      playBtn.classList.add('is-playing');
      playBtn.textContent = 'Остановить';
      activate(1);
      timer = setInterval(() => {
        const next = current >= 6 ? 1 : current + 1;
        activate(next);
      }, 2400);
    });
  }

  activate(1);
}

/* 5. Аккордеон 10 профессий (professions.html) */
function initProfessionsAccordion() {
  const items = document.querySelectorAll('.acc-item');
  if (!items.length) return;

  items.forEach((item) => {
    const trigger = item.querySelector('.acc-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      items.forEach((other) => {
        other.classList.remove('open');
        const ot = other.querySelector('.acc-trigger');
        if (ot) ot.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/* 6. Модальное окно руководства станции */
function initLeadershipModal() {
  const cards = document.querySelectorAll('.leader-card[data-leader]');
  const backdrop = document.getElementById('leader-modal');
  const closeBtn = document.getElementById('leader-modal-close');
  if (!cards.length || !backdrop) return;

  const leaders = {
    timofeev: {
      name: 'Алексей Тимофеев',
      role: 'Начальник АЭС',
      photo: 'images/timofeev.jpg',
      bio: 'Окончил НИЯУ МИФИ по специальности «Атомные электрические станции и установки». Более 20 лет опыта в эксплуатации энергоблоков ВВЭР-1000 и ВВЭР-1200. Прошёл путь от инженера управления реактором до руководителя станции.',
      zone: 'Общее руководство станцией, ядерная и радиационная безопасность, взаимодействие с органами регулирования, стратегическое развитие и культура безопасности.',
      quote: 'Надёжность атомной станции строится на дисциплине, понимании физики процессов и безусловном приоритете безопасности над любыми производственными планами.'
    },
    terentyeva: {
      name: 'Виктория Терентьева',
      role: 'Заместитель главного инженера по ядерной безопасности и надёжности',
      photo: 'images/terentyeva.jpg',
      bio: 'Специалист в области нейтронно-физических расчётов и вероятностного анализа безопасности. Руководит службой контроля эксплуатационных пределов и противоаварийной готовности.',
      zone: 'Контроль соблюдения технологического регламента, анализ эксплуатационных событий, радиационный мониторинг и независимая экспертиза технических решений.',
      quote: 'Безопасность — это не разовый аудит, а непрерывная проверка каждого физического и организационного барьера защиты.'
    },
    aleksandrova: {
      name: 'Маша Александрова',
      role: 'Руководитель направления подготовки персонала и модернизации',
      photo: 'images/aleksandrova.jpg',
      bio: 'Специалист по полномасштабным тренажёрам блочных пунктов управления (БПУ) и инженерной психологии. Курирует программы допуска оперативных смен и внедрение систем предиктивной диагностики.',
      zone: 'Обучение и аттестация оперативного персонала, развитие инженерных компетенций, сопровождение программ модернизации оборудования.',
      quote: 'Даже самая совершенная автоматика ВВЭР требует инженера, который понимает каждый теплофизический процесс в деталях.'
    }
  };

  const mName = document.getElementById('modal-leader-name');
  const mRole = document.getElementById('modal-leader-role');
  const mPhoto = document.getElementById('modal-leader-photo');
  const mBio = document.getElementById('modal-leader-bio');
  const mZone = document.getElementById('modal-leader-zone');
  const mQuote = document.getElementById('modal-leader-quote');

  function openLeader(key) {
    const data = leaders[key];
    if (!data) return;
    mName.textContent = data.name;
    mRole.textContent = data.role;
    if (mPhoto) {
      mPhoto.src = data.photo;
      mPhoto.alt = data.name;
    }
    mBio.textContent = data.bio;
    mZone.textContent = data.zone;
    mQuote.textContent = `«${data.quote}»`;
    backdrop.classList.add('open');
  }

  function closeModal() {
    backdrop.classList.remove('open');
  }

  cards.forEach((card) => {
    card.addEventListener('click', () => openLeader(card.dataset.leader));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLeader(card.dataset.leader);
      }
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

/* 7. Инженерные Canvas-анимации для 8 блоков и передачи энергии */
function initUnitAnimations() {
  const canvas = document.querySelector('canvas[data-unit-anim]');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const type = canvas.dataset.unitAnim;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  let t = 0;
  const particles = Array.from({ length: 48 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1.5 + Math.random() * 2.4,
    s: 0.4 + Math.random() * 0.7
  }));

  function drawGrid(w, h) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 36) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 36) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  }

  function label(text, x, y, color = 'rgba(255,255,255,0.75)', align = 'left') {
    ctx.fillStyle = color;
    ctx.font = '600 12px Onest, Arial, sans-serif';
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
  }

  function draw() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#07355e';
    ctx.fillRect(0, 0, w, h);
    drawGrid(w, h);
    t += 0.022;

    if (type === 'heat-exchanger') {
      // Корпус горизонтального ПГВ-1000М
      ctx.strokeStyle = 'rgba(99, 181, 232, 0.65)';
      ctx.lineWidth = 2;
      ctx.strokeRect(w * 0.12, h * 0.2, w * 0.76, h * 0.62);

      // U-образные трубки 1-го контура
      for (let i = 0; i < 4; i++) {
        const y = h * (0.4 + i * 0.095);
        ctx.strokeStyle = '#f27a32';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(w * 0.12, y);
        ctx.lineTo(w * 0.76, y);
        ctx.stroke();

        // Движение теплоносителя внутри трубок
        const dotX = w * 0.14 + (((t * 75 + i * 45) % (w * 0.6)));
        ctx.fillStyle = '#ffd2b3';
        ctx.beginPath();
        ctx.arc(dotX, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Кипение и подъём пара 2-го контура
      particles.forEach((p) => {
        p.y -= 0.0038 * p.s;
        if (p.y < 0.22) p.y = 0.78;
        ctx.fillStyle = 'rgba(139, 212, 255, 0.7)';
        ctx.beginPath();
        ctx.arc(w * (0.16 + p.x * 0.66), h * p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });

      label('1-й контур: 328 °C / 16 МПа', w * 0.12, h * 0.14, '#f7a570');
      label('Пар 2-го контура: 284 °C / 6,8 МПа', w * 0.88, h * 0.14, '#8bd4ff', 'right');
    } else if (type === 'hp-turbine' || type === 'lp-turbine') {
      const isHP = type === 'hp-turbine';
      const cx = w * 0.5;
      const cy = h * 0.52;
      const blades = isHP ? 14 : 20;
      const radius = Math.min(w, h) * (isHP ? 0.27 : 0.34);
      const speed = isHP ? t * 2.1 : t * 1.4;

      // Поток пара слева направо
      particles.forEach((p) => {
        p.x += (isHP ? 0.009 : 0.0065) * p.s;
        if (p.x > 0.94) p.x = 0.06;
        ctx.fillStyle = isHP ? 'rgba(139, 212, 255, 0.55)' : 'rgba(99, 181, 232, 0.45)';
        ctx.fillRect(p.x * w, h * (0.2 + p.y * 0.64), 16, 1.8);
      });

      // Ротор турбины
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(speed);
      for (let i = 0; i < blades; i++) {
        ctx.rotate((Math.PI * 2) / blades);
        ctx.fillStyle = i % 2 === 0 ? '#63b5e8' : '#a8dcfa';
        ctx.fillRect(-2.5, -radius, 5, radius * 0.72);
      }
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fillStyle = '#063568';
      ctx.fill();
      ctx.strokeStyle = '#8bd4ff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();

      label(isHP ? 'Вход пара: 6,8 МПа' : 'Вход пара: 1,1 МПа', 24, 30, '#8bd4ff');
      label('Частота вращения: 3000 об/мин', w - 24, 30, 'rgba(255,255,255,0.75)', 'right');
    } else if (type === 'condenser') {
      ctx.strokeStyle = 'rgba(99, 181, 232, 0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(w * 0.14, h * 0.18, w * 0.72, h * 0.66);

      // Трубки с холодной водой 3-го контура
      for (let i = 0; i < 5; i++) {
        const y = h * (0.3 + i * 0.09);
        ctx.strokeStyle = '#63b5e8';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(w * 0.14, y);
        ctx.lineTo(w * 0.86, y);
        ctx.stroke();
      }

      // Капли конденсата
      particles.forEach((p) => {
        p.y += 0.0045 * p.s;
        if (p.y > 0.82) p.y = 0.2;
        ctx.fillStyle = 'rgba(210, 240, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(w * (0.18 + p.x * 0.64), h * p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });

      label('Вакуум: 4–5 кПа', 24, 30, '#8bd4ff');
      label('Конденсат: ~33 °C', w - 24, 30, 'rgba(255,255,255,0.75)', 'right');
    } else if (type === 'cooling-tower') {
      // Гиперболоид градирни
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(w * 0.3, h * 0.88);
      ctx.quadraticCurveTo(w * 0.41, h * 0.54, w * 0.37, h * 0.28);
      ctx.lineTo(w * 0.63, h * 0.28);
      ctx.quadraticCurveTo(w * 0.59, h * 0.54, w * 0.7, h * 0.88);
      ctx.closePath();
      ctx.stroke();

      // Подъём чистого водяного пара
      particles.forEach((p) => {
        p.y -= 0.003 * p.s;
        if (p.y < 0.06) p.y = 0.78;
        const drift = Math.sin(t + p.x * 6) * (0.8 - p.y) * 18;
        ctx.fillStyle = 'rgba(220, 240, 252, 0.26)';
        ctx.beginPath();
        ctx.arc(w * (0.42 + p.x * 0.16) + drift, h * p.y, p.r * 2.4, 0, Math.PI * 2);
        ctx.fill();
      });

      label('Высота башни: 150–175 м', 24, 30, 'rgba(255,255,255,0.75)');
      label('Охлаждение на 8–12 °C', w - 24, 30, '#8bd4ff', 'right');
    } else if (type === 'cooling-lake') {
      // Водная гладь и циркуляционная волна
      ctx.fillStyle = 'rgba(99, 181, 232, 0.22)';
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 10) {
        ctx.lineTo(x, h * 0.56 + Math.sin(x * 0.02 + t * 1.4) * 7);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#63b5e8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 10) {
        const y = h * 0.56 + Math.sin(x * 0.02 + t * 1.4) * 7;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Испарение с зеркала воды
      particles.forEach((p) => {
        p.y -= 0.0022 * p.s;
        if (p.y < 0.14) p.y = 0.56;
        ctx.fillStyle = 'rgba(180, 226, 250, 0.35)';
        ctx.beginPath();
        ctx.arc(p.x * w, h * p.y, p.r * 1.6, 0, Math.PI * 2);
        ctx.fill();
      });

      label('Циркуляция и испарительное охлаждение', 24, 30, '#8bd4ff');
    } else if (type === 'hp-heater' || type === 'lp-heater') {
      const isHP = type === 'hp-heater';
      const stroke = isHP ? '#f27a32' : '#63b5e8';
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(w * 0.18, h * 0.24, w * 0.64, h * 0.52);

      // Теплообменные секции
      for (let i = 0; i < 4; i++) {
        const y = h * (0.34 + i * 0.1);
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(w * 0.18, y);
        ctx.lineTo(w * 0.82, y);
        ctx.stroke();
      }

      particles.forEach((p) => {
        p.x += 0.0055 * p.s;
        if (p.x > 0.8) p.x = 0.2;
        ctx.fillStyle = stroke;
        ctx.beginPath();
        ctx.arc(p.x * w, h * (0.3 + p.y * 0.4), p.r, 0, Math.PI * 2);
        ctx.fill();
      });

      label(isHP ? 'Подогрев: 165 °C → 220 °C' : 'Подогрев: 33 °C → 160 °C', 24, 30, stroke);
    } else if (type === 'power-transmission') {
      const yMid = h * 0.54;
      ctx.strokeStyle = 'rgba(20, 150, 104, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(w * 0.06, yMid);
      ctx.lineTo(w * 0.94, yMid);
      ctx.stroke();

      particles.forEach((p) => {
        p.x += 0.008 * p.s;
        if (p.x > 0.94) p.x = 0.06;
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(p.x * w, yMid + Math.sin(p.x * 22 + t * 4) * 5, 2.8, 0, Math.PI * 2);
        ctx.fill();
      });

      label('Передача переменного тока 50 Гц · 330–500 кВ', 24, 28, '#6ee7b7');
    }

    requestAnimationFrame(draw);
  }
  draw();
}
