/*
 * Slide 1: coffee cups circling the title and flying towards the viewer
 * (a port of the "perspective tunnel hero" to plain JS), plus the detail
 * sheet that opens when a cup is clicked, and navigation between slides.
 */
(() => {
  'use strict';

  /* Parts a drink can be made of. Each has its own colour in the bar. */
  const PARTS = {
    coffee:   { label: 'Кофе',          color: '#6b3416' },
    water:    { label: 'Вода',          color: '#8fb0bd' },
    milk:     { label: 'Молоко',        color: '#f1e3c8' },
    foam:     { label: 'Молочная пена', color: '#c9ab80' },
    cream:    { label: 'Сливки',        color: '#e8c98f' },
    choco:    { label: 'Шоколад',       color: '#3b1d0e' },
    whip:     { label: 'Взбитые сливки', color: '#fff8ec' },
    ice:      { label: 'Лёд',           color: '#c6dde4' },
    icecream: { label: 'Мороженое',     color: '#f6e9cf' },
  };

  const STRENGTH_WORD = ['', 'очень мягкий', 'мягкий', 'средний', 'крепкий', 'очень крепкий'];

  const COFFEES = [
    {
      name: 'Эспрессо', kind: 'Классика', file: 'espresso',
      volume: '30 мл', strength: 5, price: '180 ₽',
      text: 'Короткий и плотный. Двойная порция свежей обжарки, девять атмосфер давления и рыжая крема с тигровыми пятнами.',
      parts: [['coffee', 100]],
      notes: ['горький шоколад', 'сухофрукты', 'карамель'],
      alt: 'Эспрессо в маленькой белой чашке, вид сверху',
    },
    {
      name: 'Американо', kind: 'Классика', file: 'americano',
      volume: '250 мл', strength: 3, price: '190 ₽',
      text: 'Эспрессо, долитый горячей водой. Вкус тот же, только длиннее и спокойнее: чтобы пить не торопясь.',
      parts: [['coffee', 20], ['water', 80]],
      notes: ['орех', 'какао', 'чистое послевкусие'],
      alt: 'Чёрный кофе в большой белой чашке',
    },
    {
      name: 'Капучино', kind: 'С молоком', file: 'cappuccino',
      volume: '180 мл', strength: 3, price: '240 ₽',
      text: 'Эспрессо, горячее молоко и плотная бархатная пена в равных долях. Рисунок на пене — за счёт заведения.',
      parts: [['coffee', 33], ['milk', 34], ['foam', 33]],
      notes: ['сливочность', 'молочный шоколад', 'лёгкая сладость'],
      alt: 'Капучино с рисунком-листом на пене',
    },
    {
      name: 'Латте', kind: 'С молоком', file: 'latte',
      volume: '300 мл', strength: 2, price: '260 ₽',
      text: 'Много шелковистого молока и совсем немного горечи. Самый мягкий способ начать утро.',
      parts: [['coffee', 15], ['milk', 70], ['foam', 15]],
      notes: ['тёплое молоко', 'ваниль', 'карамель'],
      alt: 'Латте с рисунком-сердцем в большой чашке',
    },
    {
      name: 'Флэт уайт', kind: 'С молоком', file: 'flat-white',
      volume: '160 мл', strength: 4, price: '270 ₽',
      text: 'Двойной эспрессо под тонким слоем микропены. Молока меньше, чем в латте, поэтому кофе слышно отчётливо.',
      parts: [['coffee', 38], ['milk', 55], ['foam', 7]],
      notes: ['жареный миндаль', 'мёд', 'плотное тело'],
      alt: 'Флэт уайт с маленьким рисунком на пене',
    },
    {
      name: 'Макиато', kind: 'Классика', file: 'macchiato',
      volume: '40 мл', strength: 5, price: '200 ₽',
      text: 'Эспрессо, «запятнанный» ложкой молочной пены. Крепость эспрессо, но с мягким сливочным краем.',
      parts: [['coffee', 85], ['foam', 15]],
      notes: ['тёмный шоколад', 'сливки', 'жжёный сахар'],
      alt: 'Эспрессо с белым пятном молочной пены',
    },
    {
      name: 'Раф', kind: 'Фирменный', file: 'raf',
      volume: '250 мл', strength: 2, price: '290 ₽',
      text: 'Эспрессо, сливки и ванильный сахар, взбитые паром вместе в густую пену. Сверху щепотка корицы. Почти десерт.',
      parts: [['coffee', 15], ['cream', 80], ['milk', 5]],
      notes: ['ваниль', 'сливки', 'корица'],
      alt: 'Раф с корицей на густой пене',
    },
    {
      name: 'Мокко', kind: 'Фирменный', file: 'mocha',
      volume: '300 мл', strength: 3, price: '310 ₽',
      text: 'Эспрессо встречает горячий шоколад и молоко. Сверху шапка взбитых сливок, шоколадный соус и какао.',
      parts: [['coffee', 20], ['choco', 15], ['milk', 50], ['whip', 15]],
      notes: ['какао', 'шоколадный соус', 'сливки'],
      alt: 'Мокко со взбитыми сливками и шоколадной спиралью',
    },
    {
      name: 'Айс-латте', kind: 'Холодный', file: 'iced-latte',
      volume: '350 мл', strength: 2, price: '280 ₽',
      text: 'Эспрессо, холодное молоко и лёд. Слоями, пока не перемешаешь трубочкой.',
      parts: [['coffee', 15], ['milk', 55], ['ice', 30]],
      notes: ['лёд', 'молоко', 'ореховая сладость'],
      alt: 'Айс-латте в высоком стакане со льдом и трубочкой',
    },
    {
      name: 'Гляссе', kind: 'Холодный', file: 'glace',
      volume: '250 мл', strength: 3, price: '320 ₽',
      text: 'Охлаждённый кофе и шарик ванильного пломбира, который медленно тает и превращает чашку в десерт.',
      parts: [['coffee', 70], ['icecream', 30]],
      notes: ['пломбир', 'ваниль', 'тёмный шоколад'],
      alt: 'Кофе с шариком ванильного мороженого',
    },
  ];

  // Cut-out photos: the cup alone on a transparent background.
  const photo = (file) => `./assets/cut/${file}.webp`;

  const stage = document.getElementById('menu');
  const contents = document.getElementById('contents');
  if (!stage || !contents) return;

  const layer = stage.querySelector('[data-layer]');
  const title = stage.querySelector('[data-title]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const interp = (x, xs, ys) => {
    if (x <= xs[0]) return ys[0];
    for (let i = 1; i < xs.length; i++) {
      if (x <= xs[i]) {
        const t = (x - xs[i - 1]) / (xs[i] - xs[i - 1]);
        return ys[i - 1] + (ys[i] - ys[i - 1]) * t;
      }
    }
    return ys[ys.length - 1];
  };

  /* ---------------- Cards ---------------- */

  const GOLDEN = 137.5 * (Math.PI / 180);
  const SPAN = 0.55;          // share of the scroll each card spends in flight
  const ORBIT = 0.045;        // radians per second the ring slowly turns
  const N = COFFEES.length;

  const cards = COFFEES.map((c, i) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'card';
    el.tabIndex = -1;
    el.setAttribute('aria-label', `${c.name}, ${c.price}. Открыть описание`);

    const frame = document.createElement('span');
    frame.className = 'card-frame';
    const img = document.createElement('img');
    img.src = photo(c.file);
    img.alt = '';
    img.draggable = false;
    img.decoding = 'async';
    const label = document.createElement('span');
    label.className = 'card-label';
    const b = document.createElement('b');
    b.textContent = c.name;
    const p = document.createElement('i');
    p.textContent = c.price;
    label.append(b, p);
    frame.append(img, label);
    el.append(frame);
    layer.append(el);

    el.addEventListener('click', () => openSheet(i));

    return {
      el, i,
      a0: i * GOLDEN,
      spread: 1 + (i % 3) * 0.08,
      rot: (i % 2 === 0 ? 1 : -1) * (3 + (i % 5) * 2),
      op: -1,
      live: null,
    };
  });

  /* ---------------- Menu grid ----------------
   Once the cups have flown past, the corridor ends in a plain menu: ten tiles
   you can pick from without hunting for a cup. It is also where you land when
   you come back from the contents slide. */

  let menuOn = false;
  const menu = document.createElement('div');
  menu.className = 'menu';
  menu.inert = true;
  menu.innerHTML = `
    <div class="menu-inner">
      <header class="menu-head">
        <div>
          <p class="eyebrow">Меню</p>
          <h2 class="menu-title">Десять напитков</h2>
        </div>
        <button type="button" class="pill" data-back>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          К чашкам
        </button>
      </header>
      <ul class="tiles" data-tiles></ul>
      <div class="menu-next">
        <a class="pill" href="#contents" data-nav>Оглавление
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </a>
      </div>
    </div>`;
  stage.append(menu);

  const tileList = menu.querySelector('[data-tiles]');
  const tiles = COFFEES.map((c, i) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tile';
    btn.setAttribute('aria-label', `${c.name}, ${c.price}. Открыть описание`);

    const ph = document.createElement('span');
    ph.className = 'tile-photo';
    const img = new Image();
    img.src = photo(c.file);
    img.alt = '';
    img.decoding = 'async';
    img.draggable = false;
    ph.append(img);

    const name = document.createElement('b');
    name.className = 'tile-name';
    name.textContent = c.name;

    const price = document.createElement('span');
    price.textContent = c.price;
    const dots = document.createElement('span');
    dots.className = 'strength strength-sm';
    dots.setAttribute('role', 'img');
    dots.setAttribute('aria-label', `крепость ${c.strength} из 5`);
    for (let k = 0; k < 5; k++) {
      const d = document.createElement('i');
      if (k < c.strength) d.className = 'on';
      dots.append(d);
    }
    const row = document.createElement('span');
    row.className = 'tile-row';
    row.append(price, dots);

    const bar = document.createElement('span');
    bar.className = 'mix-bar mix-bar-sm';
    bar.setAttribute('aria-hidden', 'true');
    for (const [key, pct] of c.parts) {
      const seg = document.createElement('span');
      seg.style.flexGrow = String(pct);
      seg.style.background = PARTS[key].color;
      bar.append(seg);
    }

    const body = document.createElement('span');
    body.className = 'tile-body';
    body.append(name, row, bar);
    btn.append(ph, body);
    const order = document.createElement('button');
    order.type = 'button'; order.className = 'drink-order';
    order.dataset.coffeeOrder = c.file;
    order.setAttribute('aria-label', `Заказать ${c.name}`);
    order.setAttribute('aria-haspopup', 'dialog');
    order.textContent = 'Заказать ↗';
    li.append(btn, order);
    tileList.append(li);
    btn.addEventListener('click', () => openSheet(i));
    return { el: btn, photo: ph };
  });

  // Ring geometry: the cups circle the title with enough clearance that the
  // headline stays readable, and never drift fully off the screen.
  let W = 0, H = 0, mobile = false, persp = 1200, ringX = 0, ringY = 0;
  function measure() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    mobile = W < 768;
    persp = mobile ? 900 : 1200;
    const cw = mobile ? clamp(W * 0.36, 120, 170) : clamp(W * 0.16, 170, 250);
    const ch = cw * 1.25;
    for (const c of cards) c.el.style.width = `${cw}px`;
    stage.style.perspective = `${persp}px`;

    const tw = title.offsetWidth / 2;
    const th = title.offsetHeight / 2;
    ringX = clamp(tw + cw * 0.62, W * 0.28, W / 2 - cw * 0.3);
    ringY = clamp(th + ch * 0.5, H * 0.28, H / 2 - ch * 0.28);
  }
  measure();
  new ResizeObserver(measure).observe(stage);

  /* ---------------- Motion state ---------------- */

  // Start almost empty and fly the first cups in on load.
  let target = 0.3;
  let prog = reduce ? target : 0.04;
  let time = 0;
  let tx = 0, ty = 0, px = 0, py = 0;
  let cardFocused = false;
  layer.addEventListener('focusin', (e) => { cardFocused = e.target.matches(':focus-visible'); });
  layer.addEventListener('focusout', () => { cardFocused = false; });

  if (!reduce) {
    addEventListener('pointermove', (e) => {
      tx = (e.clientX / innerWidth - 0.5) * 2;
      ty = (e.clientY / innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  const showMenu = () => { target = 1; play(); };
  const showCups = () => { target = 0.3; menu.scrollTop = 0; play(); };
  stage.querySelector('[data-show-menu]').addEventListener('click', showMenu);
  menu.querySelector('[data-back]').addEventListener('click', showCups);

  function render() {
    const farZ = mobile ? -1200 : -1700;
    const nearZ = mobile ? 300 : 450;
    const pan = mobile ? 14 : 36;

    for (const c of cards) {
      const start = (c.i / N) * (1 - SPAN);
      const local = clamp((prog - start) / SPAN, 0, 1);
      const z = lerp(farZ, nearZ, local);
      const op = interp(local, [0, 0.16, 0.82, 0.98], [0, 1, 1, 0]);
      const a = c.a0 + time * ORBIT;
      // Where the card should appear on screen: on the ring, opening out a
      // little as it comes closer. Then undo the perspective so it lands
      // exactly there instead of being pulled into the middle of the title.
      const grow = lerp(0.92, 1.14, local) * c.spread;
      const sx = Math.cos(a) * ringX * grow - px * pan;
      const sy = Math.sin(a) * ringY * grow - py * pan;
      const k = (persp - z) / persp;
      const x = sx * k;
      const y = sy * k;

      c.el.style.transform =
        `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) rotateZ(${c.rot}deg)`;
      if (Math.abs(op - c.op) > 0.001) {
        c.el.style.opacity = op.toFixed(3);
        c.el.style.visibility = op < 0.01 ? 'hidden' : '';
        c.op = op;
      }
      const live = op > 0.35;
      if (live !== c.live) {
        c.live = live;
        c.el.style.pointerEvents = live ? 'auto' : 'none';
        c.el.tabIndex = live ? 0 : -1;
      }
    }

    const titleOp = interp(prog, [0, 0.1, 0.6, 0.82], [0.35, 1, 1, 0]);
    title.style.transform = `scale(${interp(prog, [0, 0.3, 0.82], [0.86, 1, 1.2]).toFixed(4)})`;
    title.style.opacity = titleOp.toFixed(3);
    title.style.visibility = titleOp < 0.01 ? 'hidden' : '';

    // The menu fades in once every cup has gone by.
    const menuOp = interp(prog, [0.9, 1], [0, 1]);
    menu.style.opacity = menuOp.toFixed(3);
    const on = menuOp > 0.6;
    if (on !== menuOn) {
      menuOn = on;
      menu.inert = !on;
      menu.classList.toggle('is-on', on);
      stage.classList.toggle('menu-on', on);
    }
  }

  let raf = 0;
  let last = 0;
  let onScreen = true;

  function frame(now) {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    // The ring holds still while the detail sheet is open or a cup has
    // keyboard focus, so a focused cup does not drift away from the user.
    if (!sheetOpen && !reduce && !cardFocused) time += dt;
    prog += (target - prog) * (1 - Math.exp(-dt * 5));
    px += (tx - px) * (1 - Math.exp(-dt * 3));
    py += (ty - py) * (1 - Math.exp(-dt * 3));
    render();
    if (onScreen && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function play() {
    if (!raf && onScreen && !document.hidden) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    play();
  }).observe(stage);
  document.addEventListener('visibilitychange', play);
  render();
  play();

  /* ---------------- Navigation between slides ---------------- */

  let navLock = 0;
  function goTo(el) {
    navLock = performance.now() + 900;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const el = document.querySelector(a.getAttribute('href'));
      if (!el) return;
      e.preventDefault();
      goTo(el);
      history.replaceState(null, '', a.getAttribute('href'));
    });
  });

  const dots = document.querySelectorAll('[data-dot]');
  const markCurrent = (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      dots.forEach((d) => d.setAttribute('aria-current', String(d.dataset.dot === entry.target.id)));
    }
  };
  // A section is "current" while it crosses the middle line of the screen.
  const middle = new IntersectionObserver(markCurrent, { rootMargin: '-50% 0px -50% 0px', threshold: 0 });
  [stage, contents, document.getElementById('roast'), document.getElementById('about')].forEach((s) => s && middle.observe(s));

  const wheelDelta = (e) => (e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY);

  // The wheel flies the corridor. Once the far end is reached, a fresh flick
  // (after a short pause, so trackpad inertia does not carry you through)
  // moves on to the contents slide.
  const menuEdges = () => ({
    top: menu.scrollTop <= 1,
    bottom: menu.scrollTop + menu.clientHeight >= menu.scrollHeight - 2,
  });

  let lastWheel = 0;
  stage.addEventListener('wheel', (e) => {
    if (sheetOpen) { e.preventDefault(); return; }
    const now = performance.now();
    if (now < navLock) { e.preventDefault(); return; }
    const dy = wheelDelta(e);
    const quiet = now - lastWheel > 350;

    // In the menu, the wheel scrolls the menu first (it can be taller than
    // the screen). Only a fresh flick past either end leaves it.
    if (menuOn && target >= 1) {
      const edge = menuEdges();
      if ((dy > 0 && !edge.bottom) || (dy < 0 && !edge.top)) {
        lastWheel = now;
        return;                       // let the browser scroll the menu
      }
      e.preventDefault();
      lastWheel = now;
      if (!quiet) return;
      if (dy > 0) goTo(contents);
      else showCups();
      return;
    }

    e.preventDefault();
    lastWheel = now;
    if (dy > 0 && target >= 1) {
      if (quiet) goTo(contents);
      return;
    }
    if (dy < 0 && target <= 0) return;
    target = clamp(target + dy * 0.0008, 0, 1);
    play();
  }, { passive: false });

  // Contents ↔ roast flips like menu ↔ contents: one flick jumps a whole
  // slide instead of scrolling through the seam between them. Inside the
  // roast section the wheel scrolls normally; only its top edge flips back.
  const roastEl = document.getElementById('roast');
  let lastSlideWheel = 0;

  let contentsPush = 0;
  contents.addEventListener('wheel', (e) => {
    if (sheetOpen) return;
    const now = performance.now();
    lastSlideWheel = now;
    if (now < navLock) { e.preventDefault(); contentsPush = 0; return; }
    const dy = wheelDelta(e);
    if (dy < 0 && scrollY <= contents.offsetTop + 2) {
      e.preventDefault();
      goTo(stage);
      return;
    }
    if (dy > 0 && roastEl && scrollY + innerHeight >= roastEl.offsetTop - 4) {
      e.preventDefault();
      contentsPush += dy;
      if (contentsPush >= 90) { contentsPush = 0; goTo(roastEl); }
    } else {
      contentsPush = 0;
    }
  }, { passive: false });

  // Long sections (roast, about) scroll normally inside, but their edges flip
  // to the neighbouring slide. A flick that runs into an edge first settles
  // exactly on it; the next flick, after a short pause, makes the jump. That
  // pause keeps trackpad inertia from carrying you past a slide.
  const aboutEl = document.getElementById('about');
  const scrollToY = (y) => {
    navLock = performance.now() + 900;
    scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  };
  // Reaching an edge while turning the wheel flips to the next slide with the
  // same smooth slide as every other transition (no snapping to the edge
  // first, no pause needed).
  const edgeFlip = (el, { up, down }) => {
    el.addEventListener('wheel', (e) => {
      if (sheetOpen) return;
      const now = performance.now();
      lastSlideWheel = now;
      if (now < navLock) { e.preventDefault(); return; }
      const dy = wheelDelta(e);
      const top = el.offsetTop;
      const end = el.offsetTop + el.offsetHeight - innerHeight;
      if (up && dy < 0 && scrollY + dy <= top + 2) {
        e.preventDefault();
        up();
      } else if (down && dy > 0 && scrollY + dy >= end - 2) {
        e.preventDefault();
        down();
      }
    }, { passive: false });
  };

  if (roastEl) {
    edgeFlip(roastEl, {
      up: () => goTo(contents),
      down: aboutEl ? () => goTo(aboutEl) : null,
    });
  }
  if (aboutEl && roastEl) {
    edgeFlip(aboutEl, {
      up: () => scrollToY(roastEl.offsetTop + roastEl.offsetHeight - innerHeight),
      down: null,
    });
  }

  // Touch: drag to fly; a swipe up at the far end goes to the contents.
  let touchY = null, touchTravel = 0, touchStartedAtEnd = false;
  let touchInMenu = false, menuTopAtStart = false, menuBottomAtStart = false;
  stage.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    touchY = e.touches[0].clientY;
    touchTravel = 0;
    touchStartedAtEnd = target >= 1;
    touchInMenu = menuOn && target >= 1;
    const edge = menuEdges();
    menuTopAtStart = edge.top;
    menuBottomAtStart = edge.bottom;
  }, { passive: true });
  stage.addEventListener('touchmove', (e) => {
    if (touchY === null || sheetOpen) return;
    const y = e.touches[0].clientY;
    const d = touchY - y;
    touchY = y;
    touchTravel += d;
    if (touchInMenu) return;          // the menu scrolls itself
    target = clamp(target + d * 0.0025, 0, 1);
    play();
  }, { passive: true });
  stage.addEventListener('touchend', () => {
    if (touchY !== null) {
      if (touchInMenu) {
        if (touchTravel > 60 && menuBottomAtStart) goTo(contents);
        else if (touchTravel < -80 && menuTopAtStart) showCups();
      } else if (touchStartedAtEnd && touchTravel > 50) {
        goTo(contents);
      }
    }
    touchY = null;
  });

  addEventListener('keydown', (e) => {
    if (sheetOpen || document.querySelector('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (!onScreen || scrollY > stage.offsetHeight * 0.5) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault();
      if (menuOn && !menuEdges().bottom) menu.scrollBy({ top: 160, behavior: 'smooth' });
      else if (target >= 1) goTo(contents);
      else { target = clamp(target + 0.1, 0, 1); play(); }
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      if (menuOn && !menuEdges().top) menu.scrollBy({ top: -160, behavior: 'smooth' });
      else { target = clamp(target - 0.1, 0, 1); play(); }
    }
  });

  // "Смотреть меню" links (from the roast section or the roast page) land on
  // the menu itself, not on the flying cups.
  if (location.hash === '#drinks') {
    target = prog = 1;
    render();
    requestAnimationFrame(() => stage.scrollIntoView({ block: 'start' }));
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-open-drinks]');
    if (!a) return;
    e.preventDefault();
    showMenu();
    goTo(stage);
  });

  /* ---------------- Detail sheet ---------------- */

  const ICON = {
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };

  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.hidden = true;
  sheet.innerHTML = `
    <div class="sheet-backdrop" data-close></div>
    <div class="sheet-body" role="dialog" aria-modal="true" aria-labelledby="sheet-name">
      <div class="sheet-photo"><img alt="" draggable="false"></div>
      <div class="sheet-info">
        <p class="eyebrow sheet-kind" data-kind></p>
        <h2 class="sheet-name" id="sheet-name" data-name></h2>
        <p class="sheet-text" data-text></p>
        <dl class="sheet-meta">
          <div><dt>Объём</dt><dd data-volume></dd></div>
          <div><dt>Крепость</dt><dd><span class="strength" role="img" data-strength><i></i><i></i><i></i><i></i><i></i></span><span class="strength-word" data-strength-word></span></dd></div>
          <div><dt>Цена</dt><dd data-price></dd></div>
        </dl>
        <div class="mix">
          <p class="mix-title">Состав чашки</p>
          <div class="mix-bar" aria-hidden="true" data-mix-bar></div>
          <ul class="mix-legend" data-mix-legend></ul>
        </div>
        <ul class="sheet-notes" aria-label="Во вкусе" data-notes></ul>
        <button type="button" class="pill pill-solid sheet-order" data-sheet-order aria-haspopup="dialog"></button>
        <div class="sheet-nav">
          <button type="button" data-step="-1" aria-label="Предыдущий напиток">${ICON.prev}</button>
          <button type="button" data-step="1" aria-label="Следующий напиток">${ICON.next}</button>
          <span class="sheet-count" data-count></span>
        </div>
      </div>
    </div>
    <button type="button" class="sheet-close" data-close aria-label="Закрыть">${ICON.close}</button>`;
  document.body.append(sheet);

  const $ = (s) => sheet.querySelector(s);
  const photoBox = $('.sheet-photo');
  const photoImg = $('.sheet-photo img');
  const info = $('.sheet-info');
  const closeBtn = $('.sheet-close');

  let sheetOpen = false;
  let closing = false;
  let current = 0;
  let lifted = null;

  function lift(card) {
    if (lifted) lifted.el.classList.remove('is-lifted');
    lifted = card;
    if (card) card.el.classList.add('is-lifted');
  }

  function fill(i) {
    const c = COFFEES[i];
    $('[data-kind]').textContent = c.kind;
    $('[data-name]').textContent = c.name;
    $('[data-sheet-order]').textContent = `Заказать ${c.name} ↗`;
    $('[data-text]').textContent = c.text;
    $('[data-volume]').textContent = c.volume;
    $('[data-price]').textContent = c.price;

    const s = $('[data-strength]');
    s.setAttribute('aria-label', `${c.strength} из 5`);
    s.querySelectorAll('i').forEach((dot, k) => dot.classList.toggle('on', k < c.strength));
    $('[data-strength-word]').textContent = STRENGTH_WORD[c.strength];

    $('[data-mix-bar]').replaceChildren(...c.parts.map(([key, pct]) => {
      const seg = document.createElement('span');
      seg.style.flexGrow = String(pct);
      seg.style.background = PARTS[key].color;
      return seg;
    }));
    $('[data-mix-legend]').replaceChildren(...c.parts.map(([key, pct]) => {
      const li = document.createElement('li');
      const sw = document.createElement('i');
      sw.style.background = PARTS[key].color;
      const name = document.createElement('span');
      name.textContent = PARTS[key].label;
      const val = document.createElement('b');
      val.textContent = `${pct}%`;
      li.append(sw, name, val);
      return li;
    }));

    $('[data-notes]').replaceChildren(...c.notes.map((n) => {
      const li = document.createElement('li');
      li.textContent = n;
      return li;
    }));
    $('[data-count]').textContent = `${String(i + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')}`;

    photoImg.src = photo(c.file);
    photoImg.alt = c.alt;
  }

  // Grow the photo from where it was clicked. The start and end shapes can
  // differ (a square tile becomes a tall photo), so scale evenly and let a
  // clip-path trim the difference instead of stretching the picture.
  function flip(from, to, reverse) {
    const s = from.width / to.width;
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const crop = Math.max(0, (to.height - from.height / s) / 2);
    const frames = [
      { transform: `translate(${dx}px, ${dy}px) scale(${s})`, clipPath: `inset(${crop}px 0px ${crop}px 0px round ${18 / s}px)` },
      { transform: 'none', clipPath: 'inset(0px 0px 0px 0px round 24px)' },
    ];
    if (reverse) frames.reverse();
    return photoBox.animate(frames, {
      duration: reverse ? 420 : 640,
      easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
      fill: reverse ? 'forwards' : 'none',
    });
  }

  let origin = 'card';        // what was clicked: a flying cup or a menu tile
  const originOf = (i) => (origin === 'tile' ? tiles[i].photo : cards[i].el.querySelector('img'));
  const originVisible = (i) => (origin === 'tile' ? menuOn : cards[i].op > 0.3);

  function openSheet(i) {
    if (sheetOpen) return;
    sheetOpen = true;
    current = i;
    origin = menuOn ? 'tile' : 'card';
    fill(i);
    sheet.hidden = false;
    document.documentElement.classList.add('is-locked');
    requestAnimationFrame(() => sheet.classList.add('is-open'));

    const from = originOf(i).getBoundingClientRect();
    const to = photoBox.getBoundingClientRect();
    if (origin === 'card') lift(cards[i]);
    if (!reduce) {
      flip(from, to, false);
      info.animate(
        [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }],
        { duration: 520, delay: 180, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'backwards' },
      );
      closeBtn.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 250, fill: 'backwards' });
    }
    closeBtn.focus({ preventScroll: true });
  }

  function closeSheet(afterClose) {
    if (!sheetOpen || closing) return;
    closing = true;
    sheet.classList.remove('is-open');

    const card = cards[current];
    const backToOrigin = !reduce && originVisible(current);
    let anim;
    if (backToOrigin) {
      anim = flip(originOf(current).getBoundingClientRect(), photoBox.getBoundingClientRect(), true);
    } else {
      anim = photoBox.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduce ? 1 : 200, fill: 'forwards' });
    }
    info.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduce ? 1 : 160, fill: 'forwards' });
    closeBtn.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduce ? 1 : 160, fill: 'forwards' });

    const done = () => {
      sheet.hidden = true;
      for (const el of [photoBox, info, closeBtn]) el.getAnimations().forEach((a) => a.cancel());
      lift(null);
      document.documentElement.classList.remove('is-locked');
      sheetOpen = false;
      closing = false;
      const back = origin === 'tile'
        ? tiles[current].el
        : (card.live ? card.el : stage.querySelector('.stage-next'));
      back.focus({ preventScroll: true });
      play();
      if(typeof afterClose === 'function') afterClose(back);
    };
    anim.finished.then(done, done);
  }

  function step(d) {
    current = (current + d + N) % N;
    if (origin === 'card') lift(cards[current]);
    else tiles[current].el.scrollIntoView({ block: 'nearest' });
    fill(current);
    if (!reduce) {
      photoImg.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
      info.animate(
        [{ opacity: 0, transform: `translateX(${d * 18}px)` }, { opacity: 1, transform: 'none' }],
        { duration: 360, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
      );
    }
  }

  sheet.addEventListener('click', (e) => {
    if(e.target.closest('[data-sheet-order]')) { const item=COFFEES[current].file; closeSheet(opener=>document.dispatchEvent(new CustomEvent('coffee-order-open',{detail:{item,opener}}))); return; }
    if (e.target.closest('[data-close]')) closeSheet();
    const s = e.target.closest('[data-step]');
    if (s) step(Number(s.dataset.step));
  });

  sheet.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); closeSheet(); return; }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); return; }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); return; }
    if (e.key === 'Tab') {
      const items = [...sheet.querySelectorAll('button')];
      const first = items[0];
      const lastItem = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastItem.focus(); }
      else if (!e.shiftKey && document.activeElement === lastItem) { e.preventDefault(); first.focus(); }
    }
  });

  // Warm the cache so the sheet never waits on a photo.
  COFFEES.forEach((c) => { const im = new Image(); im.src = photo(c.file); });
})();
