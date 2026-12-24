const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const touchPrimary = window.matchMedia('(hover: none)');
const hero = document.querySelector('.hero');
const services = document.querySelector('#services');

function playSmoke(hero, rig) {
  const canvas = document.createElement('canvas');
  canvas.className = 'drive-smoke';
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('2d');
  if (!context) return () => {};

  const texture = document.createElement('canvas');
  texture.width = texture.height = 128;
  const brush = texture.getContext('2d');
  if (!brush) return () => {};
  const clouds = [[64,68,53],[44,57,35],[80,52,34],[40,78,27],[83,84,29],[58,40,25]];
  for (const [x,y,radius] of clouds) {
    const gradient = brush.createRadialGradient(x,y,2,x,y,radius);
    gradient.addColorStop(0,'#d8e2ee58');
    gradient.addColorStop(.48,'#a8b3c42d');
    gradient.addColorStop(1,'#8794ae00');
    brush.fillStyle = gradient;
    brush.fillRect(0,0,128,128);
  }

  hero.append(canvas);
  const puffs = [];
  const started = performance.now();
  const resolution = touchPrimary.matches ? .5 : 1;
  let dimensions;
  let emitted = 0;
  let frame;
  const resize = () => {
    dimensions = hero.getBoundingClientRect();
    canvas.width = Math.ceil(dimensions.width * resolution);
    canvas.height = Math.ceil(dimensions.height * resolution);
    context.setTransform(resolution, 0, 0, resolution, 0, 0);
  };
  resize();
  window.addEventListener('resize',resize);

  function draw(time) {
    if (time - started > 2350 || document.hidden || motion.matches) {
      stop();
      return;
    }
    context.clearRect(0,0,dimensions.width,dimensions.height);
    if (hero.classList.contains('is-driving') && time - emitted > 19) {
      const bounds = rig.getBoundingClientRect();
      const x = bounds.left - dimensions.left + bounds.width * .19;
      const y = bounds.top - hero.getBoundingClientRect().top + bounds.height * .94;
      if (x > -110 && x < dimensions.width + 55) {
        puffs.push({x,y,born:time,width:bounds.width,spin:Math.random()-.5});
      }
      emitted = time;
    }
    while (puffs.length && time - puffs[0].born > 1500) puffs.shift();
    for (const puff of puffs) {
      const age = (time - puff.born) / 1500;
      const size = Math.max(37,puff.width * (.11 + age * .57));
      context.save();
      context.globalAlpha = Math.sin(Math.PI * age) * (1 - age * .37) * .74;
      context.translate(puff.x - age * puff.width * .26, puff.y - age * size * .42);
      context.rotate(puff.spin * age);
      context.drawImage(texture,-size / 2,-size / 2,size,size * .72);
      context.restore();
    }
    frame = requestAnimationFrame(draw);
  }

  function stop() {
    cancelAnimationFrame(frame);
    window.removeEventListener('resize',resize);
    canvas.remove();
  }
  frame = requestAnimationFrame(draw);
  return stop;
}


if (hero && services) {
  const car = hero.querySelector('.drive-car');
  const rig = hero.querySelector('.drive-rig');
  let interacted = false;
  let stopSmoke = () => {};
  const interrupt = () => {
    interacted = true;
    stopSmoke();
  };
  const inputEvents = ['wheel', 'touchstart', 'keydown', 'pointerdown'];

  function animateIntro() {
    document.documentElement.classList.remove("intro-pending");
    if (interacted || motion.matches || location.hash || scrollY > 10 || document.hidden) return;
    hero.classList.add('is-driving');
    stopSmoke = playSmoke(hero,rig);
    const listeners = new AbortController();
    motion.addEventListener('change',() => {
      if (!motion.matches) return;
      stopSmoke();
      hero.classList.remove('is-driving');
      listeners.abort();
      inputEvents.forEach(event => window.removeEventListener(event, interrupt));
    },{signal:listeners.signal});
    rig.addEventListener('animationend', () => {
      setTimeout(() => hero.classList.remove("is-driving"), 245);
      listeners.abort();
      setTimeout(() => {
        if (!interacted && !motion.matches && scrollY < 10 && !document.hidden) {
          services.scrollIntoView({behavior: 'smooth'});
        }
        inputEvents.forEach(event => window.removeEventListener(event, interrupt));
      }, 850);
    }, {once: true,signal:listeners.signal});
  }

  if (!motion.matches && !location.hash && performance.getEntriesByType("navigation")[0]?.type !== "back_forward") {
    inputEvents.forEach(event => window.addEventListener(event, interrupt, {passive: true, once: true}));
    car.decode().then(animateIntro).catch(() => {
      document.documentElement.classList.remove("intro-pending");
      inputEvents.forEach(event => window.removeEventListener(event, interrupt));
    });
  }
}

const hover = window.matchMedia('(hover: hover) and (pointer: fine)');
for (const card of document.querySelectorAll('.service-card')) {
  const menu = card.querySelector('details');
  const trigger = menu.querySelector('summary');
  let openedByPointer = false;
  card.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch' || !hover.matches || menu.open) return;
    openedByPointer = true;
    menu.open = true;
  });
  card.addEventListener('pointerleave', () => {
    if (openedByPointer && !menu.contains(document.activeElement)) menu.open = false;
    openedByPointer = false;
  });
  card.addEventListener('click', event => {
    if (menu.contains(event.target)) return;
    if (!openedByPointer) menu.open = !menu.open;
    openedByPointer = false;
  });
  trigger.addEventListener('click', event => {
    if (openedByPointer && event.detail > 0) {
      event.preventDefault();
      openedByPointer = false;
    }
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      openedByPointer = false;
      trigger.focus();
    }
  });
}

const catalog = document.querySelector('.site-catalog');
catalog?.querySelector('nav').addEventListener('click',event=>{
  if (event.target.closest('a')) catalog.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && catalog?.open) {
    catalog.open = false;
    catalog.querySelector('summary').focus();
  }
});
document.addEventListener('click', event => {
  if (catalog?.open && !catalog.contains(event.target)) catalog.open = false;
});

const form = document.querySelector('.booking-form');
if (form) form.querySelector("button").disabled = false;
form?.addEventListener('submit', event => {
  event.preventDefault();
  const status = form.querySelector('.form-status');
  status.hidden = false;
  status.textContent = 'Поля заполнены. В демонстрационной версии заявка никуда не отправляется.';
});


const backLink = document.querySelector(".back-link");
backLink?.addEventListener("click", event => {
  if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const index = window.navigation?.currentEntry?.index;
  const previous = index > 0 ? window.navigation.entries()[index - 1]?.url : document.referrer;
  if (!previous || history.length < 2) return;
  const address = new URL(previous);
  if (new URL(".",address).href !== new URL(".",location.href).href) return;
  event.preventDefault();
  history.back();
});

const homeHeader = document.querySelector('.header-home');
if (homeHeader && hero && services) {
  const wordmark = homeHeader.querySelector('.header-wordmark');
  const bookingLink = homeHeader.querySelector('.forma-book');
  const narrowLayout = window.matchMedia('(max-width: 640px)');
  let observer;

  function setCompact(compact) {
    if (compact && !homeHeader.classList.contains('is-compact')) {
      const focused = document.activeElement;
      if (catalog?.contains(focused) || focused === bookingLink) {
        wordmark?.focus({preventScroll: true});
      }
      if (catalog?.open) catalog.open = false;
    }
    homeHeader.classList.toggle('is-compact', compact);
  }

  function observeHero() {
    // The hero ends exactly where the services anchor begins.
    const anchorOffset = parseFloat(getComputedStyle(services).scrollMarginTop) || 0;
    observer?.disconnect();
    observer = new IntersectionObserver(entries => {
      setCompact(!entries.at(-1).isIntersecting);
    }, {rootMargin: `-${anchorOffset + 1}px 0px 0px 0px`});
    observer.observe(hero);
  }

  narrowLayout.addEventListener('change', observeHero);
  observeHero();
}
