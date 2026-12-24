/*
 * Flowing lines behind the whole site. A plain-JS port of KokonutUI's
 * "Background Paths" (MIT, @dorianbaffier): a ribbon of lines in three depth
 * layers that keeps drifting and parts around the mouse cursor.
 */
(() => {
  'use strict';

  const canvas = document.querySelector('.paths');
  const ctx = canvas && canvas.getContext('2d');
  if (!ctx) return;

  const SAMPLES = 64;
  const OVERSCAN = 0.06;
  const DRAW_MS = 1400;
  const DRAW_STAGGER_MS = 40;
  const PART_RADIUS = 150;
  const PART_PUSH = 56;

  const LAYERS = [
    { width: 1, opacity: 0.16, phase: 0.6, pace: 0.7, part: 0.45 },
    { width: 1.25, opacity: 0.26, phase: 0.3, pace: 0.85, part: 0.75 },
    { width: 1.5, opacity: 0.4, phase: 0, pace: 1, part: 1 },
  ];

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const count = innerWidth < 768 ? 30 : 42;
  const speed = 1;
  const shape = {
    spread: 1,
    slope: Math.tan((-8 * Math.PI) / 180),
    interactive: !reduceMotion,
  };
  const perLayer = Math.max(1, Math.round(count / LAYERS.length));
  const frame = {
    width: 0,
    height: 0,
    time: 40,
    drawn: new Array(perLayer * LAYERS.length).fill(reduceMotion ? 1 : 0),
    pointer: { x: 0, y: 0, amount: 0, on: false },
  };

  function lineY(s, u, layer, band) {
    const t = frame.time * layer.pace;
    const x = u * frame.width;
    const center =
      frame.height * 0.5 +
      shape.slope * (x - frame.width / 2) +
      band * 0.1 * Math.sin(Math.PI * 2 * (0.75 * u + 0.1) + layer.phase + t * 0.35);
    const turn = 0.22 + 0.09 * Math.sin(t * 0.21 + layer.phase);
    const breathe = 0.3 * Math.sin(t * 0.5 + s * 4 + layer.phase);
    const twist = Math.cos(Math.PI * (u - turn) + s * (0.6 + breathe) + layer.phase);
    return center + s * shape.spread * band * twist;
  }

  function part(x, y, strength) {
    const p = frame.pointer;
    if (p.amount < 0.001) return y;
    const dx = x - p.x;
    const dy = y - p.y;
    const falloff = Math.exp(-(dx * dx + dy * dy) / (PART_RADIUS * PART_RADIUS));
    const side = dy / (Math.abs(dy) + 24);
    return y + side * falloff * PART_PUSH * strength * p.amount;
  }

  const xs = new Float32Array(SAMPLES + 1);
  const ys = new Float32Array(SAMPLES + 1);
  let color = getComputedStyle(canvas).color;

  function paint() {
    const { width, height } = frame;
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const band = Math.min(height, width * 1.1);

    LAYERS.forEach((layer, li) => {
      ctx.lineWidth = layer.width;
      for (let i = 0; i < perLayer; i++) {
        const drawn = frame.drawn[li * perLayer + i];
        if (drawn <= 0) continue;
        const s = perLayer === 1 ? 0 : i / (perLayer - 1) - 0.5;
        const lastK = Math.max(1, Math.ceil(SAMPLES * drawn));
        for (let k = 0; k <= lastK; k++) {
          const u = -OVERSCAN + (k / SAMPLES) * (1 + OVERSCAN * 2);
          const x = u * width;
          const y = lineY(s, u, layer, band);
          xs[k] = x;
          ys[k] = shape.interactive ? part(x, y, layer.part) : y;
        }
        ctx.globalAlpha = layer.opacity * (0.45 + 0.55 * (1 - Math.abs(s) * 2));
        ctx.beginPath();
        ctx.moveTo(xs[0], ys[0]);
        for (let k = 1; k < lastK; k++) {
          ctx.quadraticCurveTo(xs[k], ys[k], (xs[k] + xs[k + 1]) / 2, (ys[k] + ys[k + 1]) / 2);
        }
        ctx.lineTo(xs[lastK], ys[lastK]);
        ctx.stroke();
      }
    });
    ctx.globalAlpha = 1;
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    frame.width = canvas.clientWidth;
    frame.height = canvas.clientHeight;
    canvas.width = Math.round(frame.width * dpr);
    canvas.height = Math.round(frame.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint();
  }

  const easeOut = (t) => 1 - (1 - t) ** 3;
  let start = 0;
  let last = 0;
  let raf = 0;

  function loop(now) {
    raf = 0;
    if (!start) { start = now; last = now; }
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    frame.time += dt * speed;
    const elapsed = now - start;
    for (let i = 0; i < frame.drawn.length; i++) {
      if (frame.drawn[i] < 1) {
        const local = (elapsed - (i % perLayer) * DRAW_STAGGER_MS) / DRAW_MS;
        frame.drawn[i] = easeOut(Math.min(Math.max(local, 0), 1));
      }
    }
    const p = frame.pointer;
    p.amount += ((p.on ? 1 : 0) - p.amount) * 0.08;
    paint();
    if (!document.hidden) raf = requestAnimationFrame(loop);
  }
  function play() {
    if (!raf && !document.hidden && !reduceMotion) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }
  }

  resize();
  canvas.style.opacity = '1';
  new ResizeObserver(resize).observe(canvas);
  document.addEventListener('visibilitychange', play);

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !shape.interactive) return;
    frame.pointer.x = e.clientX;
    frame.pointer.y = e.clientY;
    frame.pointer.on = true;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { frame.pointer.on = false; });
  addEventListener('blur', () => { frame.pointer.on = false; });

  play();
})();
