// © 2026 Sachin Chandra. All rights reserved.
// Falling snow that piles up at the bottom; swipe or move over the pile to clear it.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const c = document.createElement('canvas');
  c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
  document.body.appendChild(c);
  const x = c.getContext('2d');

  const COLOR = 'rgba(150, 195, 235, 0.85)';   // soft ice blue for your dark and light themes
  const STEP = 6;            // width of one pile column
  const MAX = 70;            // maximum pile height
  let w, h, flakes, pile;

  const flake = (y) => ({
    x: Math.random() * w, y,
    r: 1 + Math.random() * 2.5,
    s: 0.4 + Math.random(),
    p: Math.random() * 6.28
  });

  function resize() {
    const sameWidth = w === innerWidth;   // phones resize when the address bar hides
    const d = devicePixelRatio || 1;
    w = innerWidth; h = innerHeight;
    c.width = w * d; c.height = h * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    if (sameWidth) return;
    flakes = Array.from({ length: Math.min(180, w / 7) }, () => flake(Math.random() * h));
    pile = new Array(Math.ceil(w / STEP) + 1).fill(0);
  }

  function clear(e) {
    const i = Math.round(e.clientX / STEP);
    if (e.clientY < h - MAX - 20) return;
    for (let k = i - 6; k <= i + 6; k++)
      if (pile[k] !== undefined) pile[k] *= 0.6;
  }
  addEventListener('pointermove', clear, { passive: true });
  addEventListener('touchmove', (e) => clear(e.touches[0]), { passive: true });

  function draw() {
    x.clearRect(0, 0, w, h);
    x.fillStyle = COLOR;

    for (const f of flakes) {
      f.y += f.s;
      f.p += 0.01;
      f.x += Math.sin(f.p) * 0.4;
      const i = Math.max(0, Math.min(pile.length - 1, Math.round(f.x / STEP)));
      if (f.y >= h - pile[i]) {
        for (let k = -2; k <= 2; k++)
          if (pile[i + k] !== undefined)
            pile[i + k] = Math.min(MAX, pile[i + k] + f.r * (3 - Math.abs(k)) * 0.15);
        Object.assign(f, flake(-5));
      }
      x.beginPath();
      x.arc(f.x, f.y, f.r, 0, 6.28);
      x.fill();
    }

    x.beginPath();
    x.moveTo(0, h);
    pile.forEach((v, i) => {
      // smooth the surface
      pile[i] = (v * 6 + (pile[i - 1] ?? v) + (pile[i + 1] ?? v)) / 8;
      x.lineTo(i * STEP, h - pile[i]);
    });
    x.lineTo(w, h);
    x.fill();

    requestAnimationFrame(draw);
  }

  addEventListener('resize', resize);
  resize();
  draw();
})();
