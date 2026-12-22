// A flock crosses the mountains once, from beyond the left edge to beyond the right one, when the reader reaches the end of the page.
(() => {
  const foot = document.querySelector('.site-footer');
  if (!foot || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const TIME = 5000; // WCAG 2.2.2: motion that starts by itself stops within five seconds
  const lerp = (a, b, t) => a + (b - a) * t;
  const sinE = Math.sin(.5), cosE = Math.cos(.5), sinY = Math.sin(-.3), cosY = Math.cos(-.3);
  // x forward, distance along the wing; the last point is the tip
  const WING = [[.13, .04], [.22, .4], [.1, .72], [-.1, 1], [-.08, .7], [-.12, .42], [-.17, .05]];
  const BODY = [[.4, 0], [.3, .05], [.05, .07], [-.25, .04], [-.46, .1], [-.46, -.1], [-.25, -.04], [.05, -.07], [.3, -.05]];
  const FLOCK = Array.from({ length: 9 }, (_, i) => {
    const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
    return { x: -row * 30 - i * 17 % 11, y: side * row * 9 + i * 7 % 6, r: 15 - row * .8, phase: i * 1.7, rate: 8.5 + i % 3 * .7 };
  });

  function bird(c, x, y, r, phase) {
    const inner = .2 + .5 * Math.sin(phase), outer = inner - .15 + .5 * Math.sin(phase - 1);
    const at = (px, py, pz) => [x + (px * cosY - py * sinY) * r, y - ((px * sinY + py * cosY) * sinE + pz * cosE) * r];
    const fill = points => { c.beginPath(); points.forEach(p => c.lineTo(...p)); c.fill(); };
    for (const side of [1, -1]) fill(WING.map(([px, s]) => {
      const a = Math.min(s, .42), b = s - a;
      return at(px, side * (a * Math.cos(inner) + b * Math.cos(outer)), a * Math.sin(inner) + b * Math.sin(outer));
    }));
    fill(BODY.map(([px, py]) => at(px, py, 0)));
  }

  let flying = false, ready = true;
  function fly() {
    flying = true; ready = false;
    const canvas = document.createElement('canvas'), c = canvas.getContext('2d');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';
    const W = foot.clientWidth, H = foot.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    const k = Math.min(1.5, Math.max(.8, W / 1440));
    canvas.width = W * dpr; canvas.height = H * dpr; foot.append(canvas);
    let start;
    requestAnimationFrame(function frame(now) {
      start ??= now;
      const t = (now - start) / TIME, s = t * TIME / 1000;
      if (t >= 1) { canvas.remove(); flying = false; return; }
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(47,60,71,.9)';
      const x = lerp(-30 * k, W + 190 * k, t), y = H * (.5 - .07 * Math.sin(t * Math.PI));
      for (const b of FLOCK) {
        const bx = x + b.x * k;
        bird(c, bx, y + b.y * k + Math.sin(s * 1.6 + b.phase) * 3, b.r * k, s * b.rate + b.phase);
      }
      requestAnimationFrame(frame);
    });
  }

  // The last pixel of the page starts the flight; the footer has to leave the screen before the next one.
  const end = document.createElement('span');
  end.style.cssText = 'position:absolute;left:0;bottom:0;width:1px;height:1px';
  end.setAttribute('aria-hidden', 'true'); foot.append(end);
  new IntersectionObserver(([e]) => { if (e.isIntersecting && ready && !flying) fly(); }).observe(end);
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) ready = true; }).observe(foot);
})();
