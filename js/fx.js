/*
 * THE PYROTECHNICS DEPARTMENT
 * A single full-screen canvas that rains confetti, gold coins, dollar bills,
 * champagne bubbles, bee swarms and fireworks. Fire marshal not consulted.
 */
(function () {
  'use strict';

  var canvas, g, W = 0, H = 0, parts = [], running = false, reduced = false, last = 0;
  var MAX = 1800;
  var NEON = ['#ff2bd6', '#00f0ff', '#ffe600', '#39ff14', '#ff6a00', '#b026ff', '#ffffff'];

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }

  function init(el) {
    canvas = el; g = canvas.getContext('2d');
    resize(); window.addEventListener('resize', resize);
    if (!running) { running = true; requestAnimationFrame(loop); }
  }
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function add(p) { if (parts.length < MAX) parts.push(p); }

  // -------------------------------------------------------------- emitters
  function confetti(n, x, y) {
    n = reduced ? Math.min(n, 20) : n;
    for (var i = 0; i < n; i++) add({
      t: 'confetti', x: x == null ? rand(0, W) : x, y: y == null ? rand(-60, -10) : y,
      vx: rand(-4, 4), vy: y == null ? rand(1, 4) : rand(-12, -3), g: 0.12, drag: 0.985,
      w: rand(6, 12), h: rand(3, 7), rot: rand(0, 6.3), vr: rand(-0.3, 0.3), wob: rand(0, 6.3),
      c: pick(NEON), life: rand(220, 380)
    });
  }
  function coins(n, x, y) {
    n = reduced ? Math.min(n, 10) : n;
    for (var i = 0; i < n; i++) add({
      t: 'coin', x: x == null ? rand(0, W) : x + rand(-20, 20), y: y == null ? rand(-80, -10) : y,
      vx: rand(-5, 5), vy: y == null ? rand(2, 6) : rand(-16, -6), g: 0.35, drag: 0.995,
      r: rand(9, 15), spin: rand(0, 6.3), vs: rand(0.1, 0.3), life: 400, bounce: true
    });
  }
  function bills(n) {
    n = reduced ? Math.min(n, 6) : n;
    for (var i = 0; i < n; i++) add({
      t: 'bill', x: rand(0, W), y: rand(-120, -20), vx: rand(-1, 1), vy: rand(1, 2.5), g: 0.02, drag: 0.99,
      rot: rand(0, 6.3), vr: rand(-0.05, 0.05), wob: rand(0, 6.3), life: 600
    });
  }
  function bubbles(n, x, y) {
    n = reduced ? Math.min(n, 10) : n;
    for (var i = 0; i < n; i++) add({
      t: 'bubble', x: x + rand(-80, 80), y: y + rand(-20, 40), vx: rand(-0.5, 0.5), vy: rand(-4, -1.5), g: -0.02, drag: 0.99,
      r: rand(3, 10), wob: rand(0, 6.3), life: rand(80, 160)
    });
  }
  function bees(n, x, y) {
    n = reduced ? Math.min(n, 4) : n;
    for (var i = 0; i < n; i++) add({
      t: 'bee', x: x + rand(-40, 40), y: y + rand(-40, 40), vx: rand(-6, 6), vy: rand(-6, 6), g: 0, drag: 0.97,
      phase: rand(0, 6.3), life: rand(120, 200), jitter: true
    });
  }
  function firework(x, y, color) {
    x = x == null ? rand(W * 0.15, W * 0.85) : x;
    y = y == null ? rand(H * 0.1, H * 0.45) : y;
    // rocket first, then the burst
    add({ t: 'rocket', x: x, y: H + 10, tx: x, ty: y, vx: 0, vy: -(H - y) / 40, g: 0, drag: 1, life: 40, c: color || pick(NEON) });
  }
  function burst(x, y, c) {
    var n = reduced ? 25 : 90, shape = Math.random() < 0.25 ? 'heart' : 'ring';
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2, sp = rand(3, 7), vx, vy;
      if (shape === 'heart') {
        var hx = 16 * Math.pow(Math.sin(a), 3), hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
        vx = hx * 0.35; vy = hy * 0.35;
      } else { vx = Math.cos(a) * sp; vy = Math.sin(a) * sp; }
      add({ t: 'spark', x: x, y: y, vx: vx, vy: vy, g: 0.06, drag: 0.97, c: c, life: rand(50, 90), trail: [] });
    }
    add({ t: 'flash', x: x, y: y, r: 10, life: 12, c: c });
  }
  function sparkle(x, y, n) {
    for (var i = 0; i < (n || 12); i++) add({ t: 'star', x: x + rand(-60, 60), y: y + rand(-30, 30), vx: rand(-1, 1), vy: rand(-2, 0), g: 0.03, drag: 0.98, r: rand(4, 10), life: rand(30, 60), c: pick(NEON) });
  }

  // -------------------------------------------------------------- drawing
  function drawStar(x, y, r, c) {
    g.fillStyle = c; g.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.4 : r;
      g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    g.closePath(); g.fill();
  }

  function loop(ts) {
    requestAnimationFrame(loop);
    var dt = Math.min(3, (ts - last) / 16.67 || 1); last = ts;
    g.clearRect(0, 0, W, H);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life -= dt;
      if (p.life <= 0 || p.y > H + 200 || p.y < -400) {
        if (p.t === 'rocket') burst(p.x, p.y, p.c);
        parts.splice(i, 1); continue;
      }
      if (p.jitter) { p.vx += rand(-1.5, 1.5); p.vy += rand(-1.5, 1.5); }
      p.vx *= Math.pow(p.drag, dt); p.vy *= Math.pow(p.drag, dt); p.vy += p.g * dt;
      if (p.trail) { p.trail.push(p.x, p.y); if (p.trail.length > 10) p.trail.splice(0, 2); }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.bounce && p.y > H - p.r && p.vy > 0) { p.vy *= -0.45; p.vx *= 0.8; if (Math.abs(p.vy) < 1.5) p.life = Math.min(p.life, 40); }
      if (p.rot != null) p.rot += p.vr * dt;
      var fade = Math.min(1, p.life / 30);
      g.globalAlpha = fade;

      switch (p.t) {
        case 'confetti':
          p.wob += 0.1 * dt;
          g.save(); g.translate(p.x + Math.sin(p.wob) * 2, p.y); g.rotate(p.rot);
          g.scale(1, Math.cos(p.wob * 1.3)); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
          break;
        case 'coin':
          p.spin += p.vs * dt;
          var sx = Math.abs(Math.cos(p.spin));
          g.save(); g.translate(p.x, p.y); g.scale(Math.max(0.08, sx), 1);
          var grd = g.createRadialGradient(-p.r * 0.3, -p.r * 0.3, 1, 0, 0, p.r);
          grd.addColorStop(0, '#fff7b0'); grd.addColorStop(0.5, '#ffcc00'); grd.addColorStop(1, '#a86b00');
          g.fillStyle = grd; g.beginPath(); g.arc(0, 0, p.r, 0, 6.3); g.fill();
          g.strokeStyle = '#7a4d00'; g.lineWidth = 1.5; g.stroke();
          if (sx > 0.4) { g.fillStyle = '#7a4d00'; g.font = 'bold ' + (p.r * 1.2 | 0) + 'px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 0, 1); }
          g.restore();
          break;
        case 'bill':
          p.wob += 0.05 * dt; p.vx = Math.sin(p.wob) * 1.5;
          g.save(); g.translate(p.x, p.y); g.rotate(p.rot + Math.sin(p.wob) * 0.4); g.scale(1, 0.7 + 0.3 * Math.cos(p.wob * 2));
          g.fillStyle = '#86c27a'; g.fillRect(-26, -12, 52, 24);
          g.strokeStyle = '#2e6b2a'; g.lineWidth = 2; g.strokeRect(-24, -10, 48, 20);
          g.fillStyle = '#2e6b2a'; g.beginPath(); g.arc(0, 0, 7, 0, 6.3); g.fill();
          g.fillStyle = '#86c27a'; g.font = 'bold 10px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('15', 0, 1);
          g.restore();
          break;
        case 'bubble':
          p.wob += 0.15 * dt; p.x += Math.sin(p.wob) * 0.6;
          g.strokeStyle = 'rgba(255,240,180,0.9)'; g.lineWidth = 1.5; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.3); g.stroke();
          g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.arc(p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.25, 0, 6.3); g.fill();
          break;
        case 'bee':
          p.phase += 0.8 * dt;
          g.save(); g.translate(p.x, p.y); g.rotate(Math.atan2(p.vy, p.vx));
          g.fillStyle = 'rgba(220,240,255,0.7)';
          var wy = Math.sin(p.phase) * 4;
          g.beginPath(); g.ellipse(-1, -5 - wy * 0.3, 5, 3 + Math.abs(wy) * 0.4, -0.4, 0, 6.3); g.fill();
          g.fillStyle = '#ffd400'; g.beginPath(); g.ellipse(0, 0, 8, 5, 0, 0, 6.3); g.fill();
          g.fillStyle = '#111'; g.fillRect(-3, -5, 2.5, 10); g.fillRect(2, -5, 2.5, 10);
          g.beginPath(); g.arc(8, 0, 3, 0, 6.3); g.fill();
          g.restore();
          break;
        case 'rocket':
          g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x, p.y, 3, 0, 6.3); g.fill();
          g.fillStyle = 'rgba(255,200,80,0.5)'; g.beginPath(); g.arc(p.x + rand(-2, 2), p.y + 8, 2, 0, 6.3); g.fill();
          if (p.y <= p.ty) p.life = 0.0001;
          break;
        case 'spark':
          g.strokeStyle = p.c; g.lineWidth = 2; g.beginPath();
          for (var k = 0; k < p.trail.length; k += 2) g[k ? 'lineTo' : 'moveTo'](p.trail[k], p.trail[k + 1]);
          g.lineTo(p.x, p.y); g.stroke();
          g.fillStyle = '#fff'; g.fillRect(p.x - 1, p.y - 1, 2, 2);
          break;
        case 'flash':
          p.r += 12 * dt;
          var fg = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          fg.addColorStop(0, 'rgba(255,255,255,0.8)'); fg.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = fg; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.3); g.fill();
          break;
        case 'star':
          drawStar(p.x, p.y, p.r * fade, p.c);
          break;
      }
    }
    g.globalAlpha = 1;
  }

  window.VegasFX = {
    init: init,
    confetti: confetti, coins: coins, bills: bills, bubbles: bubbles, bees: bees,
    firework: firework, sparkle: sparkle,
    fireworks: function (n) { for (var i = 0; i < n; i++) setTimeout(function () { firework(); }, i * (reduced ? 400 : 180)); },
    setReduced: function (r) { reduced = r; },
    count: function () { return parts.length; },
    clear: function () { parts.length = 0; }
  };
})();
