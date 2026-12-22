// ---------- Animation (kommt so in die echte Seite) ----------
const reveal = (() => {
  const clamp = x => Math.min(1, Math.max(0, x)), seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, x) => a + (b - a) * x;
  const out = x => 1 - (1 - x) ** 3, inOut = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2, smooth = x => x * x * (3 - 2 * x);
  const back = x => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
  const COLORS = ["#F2B935", "#FFE08A", "#D99A1E", "#FFFFFF", "#0A4A43", "#7EE0CC"];
  const OPEN = 1.85, END = 3.5;
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function star(c, x, y, r, rot, op) {
    if (r <= 0 || op <= 0) return;
    c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha *= op; c.fillStyle = "#F7C955"; c.beginPath(); c.moveTo(0, -r);
    const k = r * .15; c.bezierCurveTo(k, -k, k, -k, r, 0); c.bezierCurveTo(k, k, k, k, 0, r); c.bezierCurveTo(-k, k, -k, k, -r, 0); c.bezierCurveTo(-k, -k, -k, -k, 0, -r);
    c.fill(); c.restore();
  }
  function glow(c, x, y, r, op) {
    if (r <= 0 || op <= 0) return;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(255,244,199,.95)"); g.addColorStop(1, "rgba(255,216,102,0)");
    c.save(); c.globalAlpha *= op; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore();
  }
  // Geschenk aus dem Logo, Mitte (512,515); o = wie weit der Deckel offen ist
  function gift(c, x, y, s, sx, sy, o, color) {
    c.save(); c.translate(x, y); c.scale(s, s); c.translate(0, 295); c.scale(sx, sy); c.translate(-512, -810);
    c.fillStyle = c.strokeStyle = color;
    c.save(); c.beginPath(); c.rect(200, 480, 277, 340); c.rect(547, 480, 277, 340); c.clip(); rr(c, 262, 492, 500, 318, 34); c.fill(); c.restore();
    c.translate(226 - 14 * o, 475 - 120 * o); c.rotate(-22 * o * Math.PI / 180); c.translate(-226, -475);
    c.save(); c.beginPath(); c.rect(200, 370, 277, 115); c.rect(547, 370, 277, 115); c.clip(); rr(c, 226, 384, 572, 91, 24); c.fill(); c.restore();
    c.lineWidth = 42; c.lineCap = "round"; c.beginPath();
    c.moveTo(505, 330); c.bezierCurveTo(470, 262, 360, 232, 343, 282); c.bezierCurveTo(330, 330, 440, 370, 505, 330);
    c.moveTo(519, 330); c.bezierCurveTo(554, 262, 664, 232, 681, 282); c.bezierCurveTo(694, 330, 584, 370, 519, 330); c.stroke();
    c.beginPath(); c.arc(512, 327, 36, 0, 7); c.fill(); c.restore();
  }
  function make(cv, box) {
    const c = cv.getContext("2d"), W = innerWidth, H = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * d; cv.height = H * d; cv.style.width = W + "px"; cv.style.height = H + "px";
    let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const conf = Array.from({ length: 90 }, (_, i) => { const a = -Math.PI / 2 + (rnd() - .5) * 2.4, v = 640 * (.45 + rnd() * .75);
      return { vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: COLORS[i % 6], w: 4 + rnd() * 6, h: 3 + rnd() * 5, r: rnd() * 6, vr: (rnd() - .5) * 16, p: rnd() * 6, dot: rnd() < .3 }; });
    const spark = Array.from({ length: 16 }, () => ({ a: rnd() * 6.28, d: 60 + rnd() * 110, t: 1.05 + rnd() * .7, r: 5 + rnd() * 8 }));
    const S = .36, CX = W / 2, CY = H * .5;
    return t => {
      const b = box.getBoundingClientRect(), hx = b.left + b.width / 2, hy = b.top + b.height / 2, hs = b.width / 600;
      const color = getComputedStyle(box).color;
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
      // Mint breitet sich vom kleinen Geschenk aus und blendet später aus
      const grow = inOut(seg(t, 0, .5)), fade = 1 - smooth(seg(t, OPEN, OPEN + .5));
      if (fade > 0) { c.save(); c.globalAlpha = fade; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#7EE0CC"); g.addColorStop(1, "#38B89D");
        c.fillStyle = g; c.beginPath(); c.arc(hx, hy, 20 + grow * Math.hypot(W, H), 0, 7); c.fill(); c.restore(); }
      // Weg: oben -> Mitte -> wieder nach oben
      const go = inOut(seg(t, .05, .5)), ret = inOut(seg(t, OPEN - .05, OPEN + .5)), m = go * (1 - ret);
      let dy = 0, sy = 1;
      if (t < .75) sy = 1 - .12 * inOut(seg(t, .5, .75));
      else if (t < 1.2) { const j = seg(t, .75, 1.2); dy = -150 * 4 * j * (1 - j); sy = t < .87 ? lerp(.88, 1.07, out(seg(t, .75, .87))) : lerp(1.07, 1, inOut(seg(t, .87, 1.1))); }
      else { const l = seg(t, 1.2, 1.75); sy = 1 - .13 * Math.sin(l * Math.PI * 2.4) * Math.exp(-4.2 * l); }
      const o = out(seg(t, .83, 1.13)) * (1 - inOut(seg(t, OPEN - .1, OPEN + .35)));
      const x = lerp(hx, CX, m), y = lerp(hy, CY, m) + dy, s = lerp(hs, S, m), oy = y - 45 * s;
      const li = smooth(seg(t, .87, 1.13)) * (1 - smooth(seg(t, 1.55, 2.05)));
      if (li > 0) { c.save(); c.globalAlpha = .5 * li; c.fillStyle = "#FFE7A3"; c.beginPath();
        for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + t * .7, L = 250 * (.6 + .4 * li); c.moveTo(x, oy); c.lineTo(x + Math.cos(a - .09) * L, oy + Math.sin(a - .09) * L); c.lineTo(x + Math.cos(a + .09) * L, oy + Math.sin(a + .09) * L); c.closePath(); }
        c.fill(); c.restore(); glow(c, x, oy, 60 + 90 * li, li); }
      gift(c, x, y, s, 1 / Math.sqrt(sy), sy, o, t < OPEN ? "#0A4A43" : color);
      for (const [a, col, w] of [[1.01, "#F2B935", 6], [1.1, "#FFFFFF", 4]]) { const q = seg(t, a, a + .6);
        if (q > 0 && q < 1) { c.save(); c.globalAlpha = (1 - q) * .9; c.strokeStyle = col; c.lineWidth = w * (1 - q); c.beginPath(); c.arc(CX, CY - 150, lerp(20, 190, out(q)), 0, 7); c.stroke(); c.restore(); } }
      for (const p of spark) { const q = seg(t, p.t, p.t + .5); star(c, CX + Math.cos(p.a) * p.d, CY - 88 + Math.sin(p.a) * p.d * .8, p.r * Math.sin(q * Math.PI), q * 1.57, 1); }
      // Goldstern steigt auf und wird groß, dann erscheint der Name
      const up = seg(t, .95, 1.4);
      if (up > 0) { const z = 30 * back(up) * (1 + 1.6 * inOut(seg(t, OPEN - .15, OPEN + .3))), op = 1 - smooth(seg(t, OPEN, OPEN + .3)), yy = CY - 40 - out(up) * 150; glow(c, CX, yy, z * 2.2, .8 * op); star(c, CX, yy, z, t * 2.1, op); }
      const dt = t - 1.03;
      if (dt > 0) for (const p of conf) { const k = (1 - Math.exp(-1.4 * dt)) / 1.4, op = 1 - seg(dt, 1.7, 2.4);
        if (op <= 0) continue; c.save(); c.globalAlpha = op; c.fillStyle = p.c;
        c.translate(CX + p.vx * k + Math.sin(dt * 6 + p.p) * 8 * dt, CY - 150 + p.vy * k + 143 * dt * dt); c.rotate(p.r + p.vr * dt);
        if (p.dot) { c.beginPath(); c.arc(0, 0, p.w / 2.4, 0, 7); c.fill(); } else { const h = p.h * Math.abs(Math.cos(dt * 8 + p.p)) + .5; c.fillRect(-p.w / 2, -h / 2, p.w, h); } c.restore(); }
    };
  }
  // onOpen zeigt das Los, onEnd räumt auf. Antippen überspringt. Rückgabe: Abbrechen ohne Aufdecken.
  return function (box, card, onOpen, onEnd) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !Element.prototype.animate) {
      onOpen(); if (card.animate) card.animate([{ opacity: 0 }, { opacity: 1 }], 300); onEnd(); return () => {};
    }
    const cv = document.createElement("canvas"); cv.id = "fx"; cv.setAttribute("aria-hidden", "true"); document.body.append(cv);
    let opened = false, over = false, t = 0, last = 0;
    const width = innerWidth;
    const open = () => {
      if (opened) return;
      opened = true; cv.style.pointerEvents = "none"; onOpen();
      card.animate([{ transform: "scale(.86) translateY(24px)", opacity: 0 }, { transform: "scale(1.03)", opacity: 1, offset: .65 }, { transform: "none", opacity: 1 }], { duration: 600, easing: "ease-out" });
    };
    const clean = () => { over = true; cv.remove(); box.style.visibility = ""; removeEventListener("resize", turned); };
    const end = () => { if (!over) { clean(); open(); onEnd(); } };
    // Nur beim Drehen beenden: Ein- und Ausblenden der Adressleiste ändert bloß die Höhe.
    const turned = () => { if (innerWidth !== width) end(); };
    scrollTo(0, 0);
    const draw = make(cv, box); box.style.visibility = "hidden";
    const step = dt => { t += dt; if (t >= OPEN) open(); if (t >= END) end(); else draw(t); };
    cv.addEventListener("click", end); addEventListener("resize", turned);
    const loop = now => { if (over) return; step(last ? Math.min((now - last) / 1000, 1 / 30) : 0); last = now; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    setTimeout(end, 9000);  // Falls der Browser keine Bilder zeichnet, erscheint das Los trotzdem.
    return () => { if (!over) clean(); };
  };
})();

