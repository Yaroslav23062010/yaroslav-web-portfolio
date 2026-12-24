/*
 * Roast & bean section (shared by the home page and /roast.html):
 *  - sections fade in as they scroll into view;
 *  - "Узнать страну" fans the four origin cards out from the centre;
 *  - the roast-degree handle switches between light, medium and dark.
 */
(() => {
  'use strict';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Reveal on scroll ---------------- */

  const items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    items.forEach((el) => io.observe(el));
  }

  /* ---------------- Standalone pages flow into each other ----------------
   On /roast.html, scrolling on past the bottom opens /about.html; on
   /about.html, scrolling up past the top goes back to the end of the roast
   page. (The home page has its own slide flips in tunnel.js.) */

  const page = document.body.classList;
  if (page.contains('page-roast') || page.contains('page-about')) {
    if (page.contains('page-roast') && location.hash === '#end') {
      requestAnimationFrame(() => scrollTo(0, document.documentElement.scrollHeight));
    }
    let push = 0;
    let leaving = false;
    addEventListener('wheel', (e) => {
      if (leaving) return;
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      const end = document.documentElement.scrollHeight - innerHeight;
      const next = page.contains('page-roast') && dy > 0 && scrollY >= end - 2;
      const prev = page.contains('page-about') && dy < 0 && scrollY <= 2;
      if (!next && !prev) { push = 0; return; }
      push += Math.abs(dy);
      if (push >= 90) {
        leaving = true;
        const to = next ? '/about.html' : '/roast.html#end';
        // Fade out, then the next page fades in: a soft cut, not a flash.
        page.add('leaving');
        setTimeout(() => { location.href = to; }, reduce ? 0 : 380);
      }
    }, { passive: true });
  }

  /* ---------------- "Узнать страну" ---------------- */

  const origins = document.querySelector('[data-origins]');
  if (origins) {
    const grid = origins.querySelector('[data-origins-grid]');
    const button = origins.querySelector('[data-origins-open]');
    const cards = [...grid.querySelectorAll('.origin')];
    // On a phone the cards stack in one tall column; folding them into the
    // middle would leave a screen of empty space, so there they just show.
    const wide = matchMedia('(min-width: 768px)');
    let open = false;

    // Each card's way back to the centre of the grid. Layout offsets ignore
    // transforms, so this is measured from where the card really sits.
    const place = () => {
      const cx = grid.offsetWidth / 2;
      const cy = grid.offsetHeight / 2;
      for (const c of cards) {
        c.style.setProperty('--dx', `${(cx - (c.offsetLeft + c.offsetWidth / 2)).toFixed(1)}px`);
        c.style.setProperty('--dy', `${(cy - (c.offsetTop + c.offsetHeight / 2)).toFixed(1)}px`);
      }
    };
    const sync = () => {
      origins.classList.toggle('fan', wide.matches);
      grid.inert = wide.matches && !open;
      place();
    };

    button.addEventListener('click', () => {
      open = true;
      origins.classList.add('is-open');
      button.setAttribute('aria-expanded', 'true');
      grid.inert = false;
      grid.tabIndex = -1;
      grid.focus({ preventScroll: true });
    });
    wide.addEventListener('change', sync);
    new ResizeObserver(place).observe(grid);
    sync();
  }

  /* ---------------- Roast degree ---------------- */

  const pick = document.querySelector('[data-pick]');
  if (pick) {
    const range = pick.querySelector('[data-pick-range]');
    const panels = [...pick.querySelectorAll('.pick-panel')];
    const ticks = [...pick.querySelectorAll('[data-pick-to]')];
    const NAMES = ['Светлая', 'Средняя', 'Тёмная'];
    const STOPS = [0, 50, 100];
    const levelOf = (v) => (v < 34 ? 0 : v > 66 ? 2 : 1);

    let level = -1;
    const show = (l) => {
      if (l === level) return;
      level = l;
      pick.dataset.level = String(l);
      range.setAttribute('aria-valuetext', NAMES[l]);
      for (const p of panels) {
        const on = Number(p.dataset.level) === l;
        p.classList.toggle('is-active', on);
        p.inert = !on;
        p.setAttribute('aria-hidden', String(!on));
      }
      ticks.forEach((t, k) => t.classList.toggle('is-on', k === l));
    };

    // Slide the handle to a stop instead of jumping there.
    let tween = 0;
    const glide = (to) => {
      cancelAnimationFrame(tween);
      range.value = String(to);
      show(levelOf(to));
    };

    // While dragging, the panel follows the handle; on release the handle
    // settles on the nearest roast.
    range.addEventListener('input', () => {
      cancelAnimationFrame(tween);
      show(levelOf(Number(range.value)));
    });
    range.addEventListener('change', () => glide(STOPS[levelOf(Number(range.value))]));

    // Arrow keys step a whole roast at a time, not one percent.
    range.addEventListener('keydown', (e) => {
      const dir = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
      if (dir === undefined && e.key !== 'Home' && e.key !== 'End') return;
      e.preventDefault();
      const cur = levelOf(Number(range.value));
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? 2 : Math.max(0, Math.min(2, cur + dir));
      glide(STOPS[next]);
    });

    ticks.forEach((t) => t.addEventListener('click', () => glide(Number(t.dataset.pickTo))));
    show(1);
  }
})();
