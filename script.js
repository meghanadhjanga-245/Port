// ===== Theme =====
(function () {
  try {
    var stored = localStorage.getItem('meghanadh-theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = stored || (prefersDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', theme === 'dark');
  } catch (e) {}
})();

function openEmail() {
  var email = 'meghanadhjanga02@gmail.com';
  // Copy to clipboard as a reliable fallback so the email always reaches them
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email);
    }
  } catch (e) {}
  showToast('Email copied: ' + email);
}

function showToast(msg) {
  var t = document.createElement('div');
  t.textContent = msg;
  t.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#171717;color:#fafafa;border:1px dashed #262626;padding:10px 16px;border-radius:8px;font-family:JetBrains Mono,monospace;font-size:12px;z-index:9999;opacity:0;transition:opacity .2s;';
  document.body.appendChild(t);
  requestAnimationFrame(function(){ t.style.opacity = '1'; });
  setTimeout(function(){ t.style.opacity = '0'; setTimeout(function(){ t.remove(); }, 200); }, 2200);
}

document.addEventListener('DOMContentLoaded', () => {
  // Theme toggle wiring
  function toggleTheme() {
    var isDark = document.documentElement.classList.toggle('dark');
    try { localStorage.setItem('meghanadh-theme', isDark ? 'dark' : 'light'); } catch (e) {}
  }
  ['theme-toggle', 'theme-toggle-mobile'].forEach(id => {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', toggleTheme);
  });

  // Mobile menu
  var menuBtn = document.getElementById('mobile-menu-btn');
  var mobileMenu = document.getElementById('mobile-menu');
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => mobileMenu.classList.toggle('hidden'));
    mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileMenu.classList.add('hidden')));
  }

  // Hover sound toggle (visual only)
  var hs = document.getElementById('hover-sound');
  if (hs) {
    hs.addEventListener('click', () => {
      var pressed = hs.getAttribute('aria-pressed') === 'true';
      hs.setAttribute('aria-pressed', String(!pressed));
      hs.textContent = pressed ? 'Enable hover sounds' : 'Disable hover sounds';
    });
  }

  // Project filters
  var pFilters = document.querySelectorAll('#project-filters .filter-btn');
  var pCards = document.querySelectorAll('#projects-list .project-card');
  pFilters.forEach(btn => {
    btn.addEventListener('click', () => {
      pFilters.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      var f = btn.getAttribute('data-filter');
      pCards.forEach(card => {
        var cats = (card.getAttribute('data-category') || '').split(/\s+/);
        var show = f === 'all' || cats.indexOf(f) !== -1;
        card.style.display = show ? '' : 'none';
      });
    });
  });

  // Skill filters
  var sFilters = document.querySelectorAll('#skill-filters .skill-filter');
  var sPills = document.querySelectorAll('#skills-list .skill-pill');
  sFilters.forEach(btn => {
    btn.addEventListener('click', () => {
      sFilters.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      var f = btn.getAttribute('data-skill');
      sPills.forEach(pill => {
        var cat = pill.getAttribute('data-cat');
        var show = f === 'all' || cat === f;
        pill.style.display = show ? '' : 'none';
      });
    });
  });

  // Contact form -> Web3Forms (key belongs to the site owner), with mailto fallback
  var contactForm = document.getElementById('contact-form');
  if (contactForm) {
    var OWNER_EMAIL = 'meghanadhjanga02@gmail.com';
    var statusEl = document.getElementById('contact-status');
    var submitBtn = document.getElementById('contact-submit');
    var setStatus = function (msg, isError) {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.classList.remove('hidden');
      statusEl.style.color = isError ? '#ef4444' : '';
    };
    var field = function (n) {
      var el = contactForm.querySelector('[name="' + n + '"]');
      return el ? el.value.trim() : '';
    };

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = field('name'), from = field('email'), subject = field('subject'), body = field('message');
      if (!name || !from || !subject || !body) {
        setStatus('Please fill in every field.', true);
        return;
      }
      var reply = contactForm.querySelector('[name="replyto"]');
      if (reply) reply.value = from;
      var subjectEl = contactForm.querySelector('[name="subject"]');
      if (subjectEl) subjectEl.value = subject + ' — from ' + name;

      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending…'; }
      setStatus('Sending your message…');

      fetch(contactForm.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(contactForm)
      })
        .then(function (r) { return r.json().catch(function () { return { success: r.ok }; }); })
        .then(function (data) {
          if (data && data.success) {
            contactForm.reset();
            setStatus('Thanks — your message was sent. I\'ll reply to ' + from + ' soon.');
            showToast('Message sent');
          } else {
            throw new Error((data && data.message) || 'Send failed');
          }
        })
        .catch(function () {
          var mailto = 'mailto:' + OWNER_EMAIL
            + '?subject=' + encodeURIComponent(subject + ' — from ' + name + ' (' + from + ')')
            + '&body=' + encodeURIComponent('Name: ' + name + '\nEmail: ' + from + '\n\n' + body);
          setStatus('Could not send from the page. Opening your email app instead…', true);
          window.location.href = mailto;
        })
        .then(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Send Direct Message'; }
        });
    });
  }

  // ===== New UX enhancements =====
  initScrollProgress();
  initBackToTop();
  initReveal();
  initActiveNav();
  initTypewriter();
  initCounters();
  initTilt();
  initCommandPalette();
  initHero3D();

  // Year
  var y = document.getElementById('current-year');
  if (y) y.textContent = new Date().getFullYear();

  // ===== Football game =====
  initFootball();
});


function initFootball() {
  var btn = document.getElementById('play-football-btn');
  var modal = document.getElementById('football-modal');
  var closeBtn = document.getElementById('football-close');
  var restartBtn = document.getElementById('football-restart');
  var canvas = document.getElementById('football-canvas');
  if (!btn || !modal || !canvas) return;

  var W = 720, H = 380;
  var ctx = canvas.getContext('2d');

  function setupCanvas() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  setupCanvas();

  var keys = {};
  var running = false;
  var paused = false;
  var raf = null;
  var lastTs = 0;
  var touchLeft = false, touchRight = false;

  var ground = H - 26;
  var goalDepth = 56;
  var goalH = 108;
  var WIN_SCORE = 5;
  var GRAVITY = 0.62;
  var BALL_GRAVITY = 0.34;

  var player = { x: 140, y: ground - 56, w: 28, h: 56, vx: 0, vy: 0, onGround: true, jumpCd: 0 };
  var cpu = { x: W - 168, y: ground - 56, w: 28, h: 56, vx: 0, vy: 0, onGround: true, jumpCd: 0 };
  var ball = { x: W / 2, y: 104, vx: 0, vy: 0, r: 10, rot: 0, hitCd: 0 };

  var scoreYou = 0, scoreCpu = 0;
  var kickoffTimer = 0;
  var gameOver = false, winner = '';
  var particles = [];
  var shake = 0;
  var flash = 0, flashColor = '#10b981';

  function beep(freq, dur, type) {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ac = beep._ac || (beep._ac = new Ctx());
      if (ac.state === 'suspended' && ac.resume) ac.resume();
      var o = ac.createOscillator();
      var g = ac.createGain();
      o.type = type || 'square';
      o.frequency.value = freq;
      g.gain.value = 0.05;
      o.connect(g); g.connect(ac.destination);
      o.start();
      setTimeout(function () { try { o.stop(); } catch (e) {} }, dur);
    } catch (e) {}
  }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function spawnParticles(x, y, color, n) {
    for (var i = 0; i < (n || 12); i++) {
      particles.push({
        x: x, y: y,
        vx: (Math.random() - 0.5) * 7,
        vy: (Math.random() - 0.5) * 7 - 2,
        life: 26 + Math.random() * 22,
        max: 48,
        color: color,
        s: 2 + Math.random() * 2
      });
    }
  }

  function placeForKickoff() {
    player.x = 140; player.y = ground - player.h; player.vx = 0; player.vy = 0; player.onGround = true;
    cpu.x = W - 168; cpu.y = ground - cpu.h; cpu.vx = 0; cpu.vy = 0; cpu.onGround = true;
    ball.x = W / 2; ball.y = 104; ball.vx = 0; ball.vy = 0; ball.rot = 0; ball.hitCd = 0;
    kickoffTimer = 46;
  }

  function resetGame() {
    scoreYou = 0; scoreCpu = 0; gameOver = false; winner = '';
    paused = false; particles = []; shake = 0; flash = 0;
    placeForKickoff();
    updateScore();
  }

  function openModal() {
    modal.classList.remove('hidden');
    resetGame();
    running = true;
    lastTs = 0;
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  }

  function closeModal() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    modal.classList.add('hidden');
  }

  function updateScore() {
    var y = document.getElementById('fb-score-you');
    var c = document.getElementById('fb-score-cpu');
    var st = document.getElementById('fb-status');
    if (y) y.textContent = scoreYou;
    if (c) c.textContent = scoreCpu;
    if (!st) return;
    if (gameOver) st.textContent = winner + ' · tap to replay';
    else if (paused) st.textContent = 'Paused';
    else if (kickoffTimer > 0) st.textContent = 'Get ready…';
    else st.textContent = 'Play!';
  }

  function tryJump() {
    if (!running) return;
    if (gameOver) { resetGame(); return; }
    if (paused) { paused = false; updateScore(); return; }
    if (player.onGround) {
      player.vy = -12.4;
      player.onGround = false;
      beep(620, 45, 'triangle');
    }
  }

  function onKeyDown(e) {
    var k = e.key.toLowerCase();
    keys[k] = true;
    if (!running) return;
    if (k === 'arrowleft' || k === 'arrowright' || k === 'arrowup' || k === 'arrowdown' || e.key === ' ') {
      e.preventDefault();
    }
    if (e.key === ' ' || e.key === 'Spacebar') { tryJump(); return; }
    if (k === 'w' || k === 'arrowup') { tryJump(); return; }
    if (k === 'p') { paused = !paused; updateScore(); }
    if (k === 'r') { resetGame(); }
  }

  function onKeyUp(e) {
    keys[e.key.toLowerCase()] = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  btn.addEventListener('click', openModal);
  if (restartBtn) restartBtn.addEventListener('click', function () { resetGame(); });
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });

  // Touch / pointer controls (mobile)
  function bindCtl(el, onDown, onUp) {
    if (!el) return;
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      el.classList.add('is-active');
      if (el.setPointerCapture) { try { el.setPointerCapture(e.pointerId); } catch (err) {} }
      onDown();
    });
    var release = function (e) {
      if (e) e.preventDefault();
      el.classList.remove('is-active');
      if (onUp) onUp();
    };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('pointerleave', release);
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  var ctlLeft = document.querySelector('#fb-controls [data-ctl="left"]');
  var ctlRight = document.querySelector('#fb-controls [data-ctl="right"]');
  var ctlJump = document.querySelector('#fb-controls [data-ctl="jump"]');
  bindCtl(ctlLeft, function () { touchLeft = true; }, function () { touchLeft = false; });
  bindCtl(ctlRight, function () { touchRight = true; }, function () { touchRight = false; });
  bindCtl(ctlJump, function () { tryJump(); });

  // Tapping the pitch jumps too
  canvas.addEventListener('pointerdown', function (e) {
    if (!running) return;
    e.preventDefault();
    tryJump();
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && running) { paused = true; updateScore(); }
  });

  function scoreGoal(scorer) {
    if (scorer === 'you') {
      scoreYou++;
      flashColor = '#10b981';
      beep(880, 130, 'sine');
    } else {
      scoreCpu++;
      flashColor = '#8b5cf6';
      beep(160, 150, 'sawtooth');
    }
    flash = 42;
    shake = 14;
    spawnParticles(ball.x, ball.y, scorer === 'you' ? '#10b981' : '#8b5cf6', 26);
    updateScore();

    if (scoreYou >= WIN_SCORE || scoreCpu >= WIN_SCORE) {
      gameOver = true;
      winner = scoreYou >= WIN_SCORE ? 'You win the match!' : 'CPU wins the match';
      updateScore();
      return;
    }
    placeForKickoff();
  }

  function collide(e, isPlayer) {
    if (ball.x + ball.r < e.x || ball.x - ball.r > e.x + e.w) return;
    if (ball.y + ball.r < e.y || ball.y - ball.r > e.y + e.h) return;

    var ecx = e.x + e.w / 2, ecy = e.y + e.h / 2;
    var dx = ball.x - ecx, dy = ball.y - ecy;
    var ox = (e.w / 2 + ball.r) - Math.abs(dx);
    var oy = (e.h / 2 + ball.r) - Math.abs(dy);
    var power = isPlayer ? 8.8 : 8.2;

    if (dy < 0 && oy < ox) {
      // ball is above the body: head it away
      ball.y = e.y - ball.r - 0.5;
      ball.vy = -Math.max(power * 0.92, Math.abs(ball.vy) + 1.6);
      ball.vx += e.vx * 0.7;
      if (Math.abs(dx) < 6) ball.vx += isPlayer ? 2.6 : -2.6;
    } else {
      // ball is level with or below the body: push it sideways so it never
      // gets pinned under a player's feet
      var dir = Math.abs(dx) < 3 ? (isPlayer ? 1 : -1) : (dx < 0 ? -1 : 1);
      ball.x = dir < 0 ? e.x - ball.r - 0.5 : e.x + e.w + ball.r + 0.5;
      ball.vx = dir * Math.max(power, Math.abs(ball.vx) * 0.9) + e.vx * 0.5;
      if (ball.y + ball.r > ground - 2) ball.vy = -2.6;
    }

    ball.vx = clamp(ball.vx, -13, 13);
    ball.vy = clamp(ball.vy, -15, 16);
    ball.hitCd = 3;
    spawnParticles(ball.x, ball.y, isPlayer ? '#10b981' : '#8b5cf6', 5);
    beep(isPlayer ? 520 : 380, 40, 'triangle');
  }

  function update(dt) {
    if (flash > 0) flash -= dt;
    if (shake > 0) shake = Math.max(0, shake - dt * 0.8);
    if (ball.hitCd > 0) ball.hitCd -= dt;

    particles = particles.filter(function (p) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vy += 0.22 * dt; p.vx *= 0.99;
      p.life -= dt;
      return p.life > 0;
    });

    if (paused || gameOver) return;

    var left = keys['a'] || keys['arrowleft'] || touchLeft;
    var right = keys['d'] || keys['arrowright'] || touchRight;
    var maxSpd = 5.9;

    if (left && !right) player.vx -= 1.15 * dt;
    else if (right && !left) player.vx += 1.15 * dt;
    else player.vx *= Math.pow(0.7, dt);
    player.vx = clamp(player.vx, -maxSpd, maxSpd);
    player.x = clamp(player.x + player.vx * dt, 8, W / 2 - player.w - 8);

    if (player.jumpCd > 0) player.jumpCd -= dt;
    player.vy += GRAVITY * dt;
    player.y += player.vy * dt;
    if (player.y + player.h >= ground) {
      player.y = ground - player.h;
      player.vy = 0;
      player.onGround = true;
    }

    // ----- CPU -----
    if (cpu.jumpCd > 0) cpu.jumpCd -= dt;
    // stand slightly to the right of the ball so it gets driven back left
    var target = ball.x + 10 - cpu.w / 2;
    if (ball.x < W / 2 - 60) target = W / 2 + 40;
    target = clamp(target, W / 2 + 12, W - cpu.w - 12);
    var diff = target - cpu.x;
    cpu.vx = clamp(diff * 0.16, -4.5, 4.5);
    cpu.x = clamp(cpu.x + cpu.vx * dt, W / 2 + 12, W - cpu.w - 12);

    if (cpu.jumpCd <= 0 && cpu.onGround && ball.y < cpu.y - 14 &&
        Math.abs(ball.x - (cpu.x + cpu.w / 2)) < 96 && ball.x > W / 2 - 40) {
      cpu.vy = -11.6;
      cpu.onGround = false;
      cpu.jumpCd = 34;
    }
    cpu.vy += GRAVITY * dt;
    cpu.y += cpu.vy * dt;
    if (cpu.y + cpu.h >= ground) {
      cpu.y = ground - cpu.h;
      cpu.vy = 0;
      cpu.onGround = true;
    }

    // ----- Ball -----
    if (kickoffTimer > 0) {
      kickoffTimer -= dt;
      if (kickoffTimer <= 0) {
        ball.vx = (Math.random() < 0.5 ? -1 : 1) * 1.6;
        ball.vy = -1.5;
        updateScore();
      }
      return;
    }

    ball.vy += BALL_GRAVITY * dt;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    ball.rot += ball.vx * 0.055 * dt;

    if (ball.y + ball.r > ground) {
      ball.y = ground - ball.r;
      if (Math.abs(ball.vy) > 1.8) {
        ball.vy = -ball.vy * 0.66;
        beep(210, 28, 'sine');
      } else {
        ball.vy = 0;
      }
      ball.vx *= 0.985;
    }
    if (ball.y - ball.r < 0) { ball.y = ball.r; ball.vy = Math.abs(ball.vy) * 0.6; }

    // goals
    if (ball.x < goalDepth - ball.r && ball.y > ground - goalH + 8) { scoreGoal('cpu'); return; }
    if (ball.x > W - goalDepth + ball.r && ball.y > ground - goalH + 8) { scoreGoal('you'); return; }

    // side walls (only above the goal mouth)
    if (ball.x - ball.r < 0) { ball.x = ball.r; ball.vx = Math.abs(ball.vx) * 0.7; }
    if (ball.x + ball.r > W) { ball.x = W - ball.r; ball.vx = -Math.abs(ball.vx) * 0.7; }

    if (ball.hitCd <= 0) {
      collide(player, true);
      collide(cpu, false);
    }
  }

  function roundRect(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fill();
  }

  function drawGoal(x, dir) {
    var top = ground - goalH;
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, top, goalDepth - 2, goalH);

    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1;
    for (var i = 1; i < goalDepth / 9; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 9, top + 2);
      ctx.lineTo(x + i * 9, ground);
      ctx.stroke();
    }
    for (var j = 1; j < goalH / 11; j++) {
      ctx.beginPath();
      ctx.moveTo(x + 1, top + j * 11);
      ctx.lineTo(x + goalDepth - 1, top + j * 11);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = softColor;
    if (dir === 1) ctx.fillRect(x + goalDepth - 3, top - 2, 3, goalH + 2);
    else ctx.fillRect(x, top - 2, 3, goalH + 2);
  }

  function drawPlayer(e, color) {
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(e.x + e.w / 2, ground + 1, e.w * 0.58, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(e.x + e.w / 2, e.y + 9, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = color;
    roundRect(e.x + 2, e.y + 17, e.w - 4, e.h - 17, 9);

    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    roundRect(e.x + 2, e.y + e.h - 15, e.w - 4, 13, 5);
    ctx.restore();
  }

  var fgColor = '#fafafa', softColor = '#8a8a8a', lineColor = '#2a2a2a';

  function draw() {
    var styles = getComputedStyle(document.documentElement);
    fgColor = styles.getPropertyValue('--fg').trim() || '#fafafa';
    softColor = styles.getPropertyValue('--soft').trim() || '#8a8a8a';
    lineColor = styles.getPropertyValue('--line').trim() || '#2a2a2a';

    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    ctx.clearRect(-24, -24, W + 48, H + 48);

    // pitch
    ctx.fillStyle = 'rgba(16,185,129,0.06)';
    ctx.fillRect(0, ground, W, H - ground);

    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, ground + 0.5);
    ctx.lineTo(W, ground + 0.5);
    ctx.stroke();

    ctx.setLineDash([5, 7]);
    ctx.beginPath();
    ctx.moveTo(W / 2 + 0.5, 0);
    ctx.lineTo(W / 2 + 0.5, ground);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(W / 2, ground, 56, Math.PI, 0);
    ctx.stroke();

    drawGoal(0, 1);
    drawGoal(W - goalDepth, -1);

    drawPlayer(player, '#10b981');
    drawPlayer(cpu, '#8b5cf6');

    // ball
    ctx.save();
    ctx.translate(ball.x, ball.y);
    ctx.rotate(ball.rot);
    ctx.beginPath();
    ctx.arc(0, 0, ball.r, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.7)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.beginPath();
    ctx.arc(0, 0, ball.r * 0.4, 0, Math.PI * 2);
    ctx.fill();
    for (var k = 0; k < 5; k++) {
      var a = (k / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * ball.r * 0.66, Math.sin(a) * ball.r * 0.66, ball.r * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // particles
    particles.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.s, p.s);
    });
    ctx.globalAlpha = 1;

    // HUD score
    ctx.textAlign = 'center';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillStyle = softColor;
    ctx.fillText('YOU  ' + scoreYou + '   —   ' + scoreCpu + '  CPU', W / 2, 24);

    if (flash > 0) {
      ctx.globalAlpha = Math.min(1, flash / 20);
      ctx.fillStyle = flashColor;
      ctx.font = 'bold 46px "Instrument Serif", serif';
      ctx.fillText('GOAL!', W / 2, H / 2 - 6);
      ctx.globalAlpha = 1;
    }

    if (paused) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = fgColor;
      ctx.font = 'bold 34px "Instrument Serif", serif';
      ctx.fillText('Paused', W / 2, H / 2);
      ctx.font = '12px "JetBrains Mono", monospace';
      ctx.fillStyle = softColor;
      ctx.fillText('Press P or tap to resume', W / 2, H / 2 + 26);
    }

    if (gameOver) {
      ctx.fillStyle = 'rgba(0,0,0,0.62)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = fgColor;
      ctx.font = 'bold 38px "Instrument Serif", serif';
      ctx.fillText(winner, W / 2, H / 2 - 8);
      ctx.font = '13px "JetBrains Mono", monospace';
      ctx.fillStyle = softColor;
      ctx.fillText(scoreYou + ' — ' + scoreCpu + '  ·  tap to play again', W / 2, H / 2 + 26);
    }

    ctx.restore();
  }

  function loop(ts) {
    if (!running) return;
    if (!lastTs) lastTs = ts;
    var dt = (ts - lastTs) / 16.6667;
    lastTs = ts;
    dt = Math.min(Math.max(dt, 0.2), 2.2);
    update(dt);
    draw();
    raf = requestAnimationFrame(loop);
  }
}
// ===== Scroll progress bar =====
function initScrollProgress() {
  var bar = document.getElementById('scroll-progress');
  if (!bar) return;
  function update() {
    var h = document.documentElement;
    var scrolled = (h.scrollTop || document.body.scrollTop);
    var total = (h.scrollHeight - h.clientHeight) || 1;
    bar.style.width = Math.min(100, (scrolled / total) * 100) + '%';
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
}

// ===== Back to top =====
function initBackToTop() {
  var btn = document.getElementById('back-to-top');
  if (!btn) return;
  function update() {
    if (window.scrollY > 400) btn.classList.add('show'); else btn.classList.remove('show');
  }
  window.addEventListener('scroll', update, { passive: true });
  btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  update();
}

// ===== Scroll reveal =====
function initReveal() {
  if (!('IntersectionObserver' in window)) return;
  var els = document.querySelectorAll('main section, main article');
  els.forEach(function (el) { el.classList.add('reveal'); });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  els.forEach(function (el) { io.observe(el); });
}

// ===== Active nav highlighting =====
function initActiveNav() {
  var links = document.querySelectorAll('aside nav a[href^="#"]');
  if (!links.length) return;
  var map = {};
  links.forEach(function (a) { var id = a.getAttribute('href').slice(1); if (id) map[id] = a; });
  var sections = Object.keys(map).map(function (id) { return document.getElementById(id); }).filter(Boolean);
  if (!sections.length) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        links.forEach(function (a) { a.classList.remove('text-[var(--fg)]'); a.classList.add('text-[var(--soft)]'); });
        var a = map[e.target.id];
        if (a) { a.classList.remove('text-[var(--soft)]'); a.classList.add('text-[var(--fg)]'); }
      }
    });
  }, { threshold: 0.3, rootMargin: '-20% 0px -60% 0px' });
  sections.forEach(function (s) { io.observe(s); });
}

// ===== Typewriter =====
function initTypewriter() {
  var el = document.getElementById('hero-role');
  if (!el) return;
  var phrases = ['Full Stack & Systems Engineer', '3D Spatial Computing', 'Low-Latency Systems', 'Three.js · React · TypeScript'];
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;
  var pi = 0, ci = 0, deleting = false;
  function tick() {
    var phrase = phrases[pi];
    if (!deleting) {
      el.textContent = phrase.slice(0, ci + 1);
      ci++;
      if (ci === phrase.length) { deleting = true; setTimeout(tick, 1600); return; }
      setTimeout(tick, 60);
    } else {
      el.textContent = phrase.slice(0, ci - 1);
      ci--;
      if (ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; setTimeout(tick, 400); return; }
      setTimeout(tick, 35);
    }
  }
  setTimeout(tick, 800);
}

// ===== Animated counters =====
function initCounters() {
  var els = document.querySelectorAll('.counter');
  if (!els.length) return;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function animate(el) {
    var target = parseFloat(el.getAttribute('data-target'));
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduced) { el.textContent = target + suffix; return; }
    var dur = 1200, t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = target * eased;
      el.textContent = (Number.isInteger(target) ? Math.round(val) : val.toFixed(1)) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = (Number.isInteger(target) ? target : target.toFixed(1)) + suffix;
    }
    requestAnimationFrame(step);
  }
  if (!('IntersectionObserver' in window)) { els.forEach(animate); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); } });
  }, { threshold: 0.4 });
  els.forEach(function (el) { io.observe(el); });
}

// ===== 3D tilt on project cards =====
function initTilt() {
  if (window.matchMedia && (window.matchMedia('(hover: none)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var cards = document.querySelectorAll('.project-card, .card-hover');
  cards.forEach(function (card) {
    card.classList.add('tilt');
    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = 'perspective(800px) rotateY(' + (x * 8) + 'deg) rotateX(' + (-y * 8) + 'deg) translateY(-2px)';
    });
    card.addEventListener('mouseleave', function () { card.style.transform = ''; });
  });
}

// ===== Command palette =====
function initCommandPalette() {
  var overlay = document.getElementById('cmdk-overlay');
  var input = document.getElementById('cmdk-input');
  var list = document.getElementById('cmdk-list');
  if (!overlay || !input || !list) return;
  var items = [
    { label: 'Go to Projects', action: function(){ location.hash='#projects'; } },
    { label: 'Go to Experience', action: function(){ location.hash='#experience'; } },
    { label: 'Go to Tech Stack', action: function(){ location.hash='#skills'; } },
    { label: 'Go to Contact', action: function(){ location.hash='#contact'; } },
    { label: 'Go to About', action: function(){ location.hash='#about'; } },
    { label: 'Play Football', action: function(){ var b=document.getElementById('play-football-btn'); if(b) b.click(); } },
    { label: 'Toggle theme', action: function(){ var b=document.getElementById('theme-toggle'); if(b) b.click(); } },
    { label: 'Email me', action: function(){ window.location.href='mailto:meghanadhjanga02@gmail.com'; } },
    { label: 'Back to top', action: function(){ window.scrollTo({top:0,behavior:'smooth'}); } }
  ];
  function render(q) {
    q = (q || '').toLowerCase();
    var filtered = items.filter(function (it) { return it.label.toLowerCase().indexOf(q) !== -1; });
    list.innerHTML = '';
    filtered.forEach(function (it, i) {
      var li = document.createElement('li');
      li.textContent = it.label;
      if (i === 0) li.classList.add('active');
      li.addEventListener('click', function () { close(); it.action(); });
      list.appendChild(li);
    });
    if (!filtered.length) { var li=document.createElement('li'); li.textContent='No matches'; li.style.cursor='default'; list.appendChild(li); }
  }
  function open() { overlay.classList.remove('hidden'); input.value=''; render(''); setTimeout(function(){ input.focus(); }, 10); }
  function close() { overlay.classList.add('hidden'); }
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(); }
    if (e.key === 'Escape' && !overlay.classList.contains('hidden')) close();
  });
  overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
  input.addEventListener('input', function () { render(input.value); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      var active = list.querySelector('li.active') || list.querySelector('li');
      if (active) active.click();
    }
  });
}

// ===== 3D Hero scene (Three.js, loaded on demand) =====
function initHero3D() {
  var canvas = document.getElementById('hero-3d');
  if (!canvas) return;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia && window.matchMedia('(hover: none)').matches;
  if (reduced) { canvas.style.display = 'none'; return; }
  if (!window.THREE) {
    import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js').then(function (THREE) {
      window.THREE = THREE;
      buildHero3D(canvas, THREE, coarse);
    }).catch(function () { canvas.style.display = 'none'; });
  } else {
    buildHero3D(canvas, window.THREE, coarse);
  }
}

function buildHero3D(canvas, THREE, coarse) {
  var section = canvas.parentElement;
  var w = section.clientWidth || 720;
  var h = section.clientHeight || 320;
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: !coarse });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1 : 1.5));
  renderer.setSize(w, h, false);
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
  camera.position.z = 6;
  var group = new THREE.Group();
  scene.add(group);

  var geo = new THREE.TorusKnotGeometry(1.1, 0.32, coarse ? 64 : 128, 16);
  var mat = new THREE.MeshStandardMaterial({ color: 0x10b981, wireframe: true, transparent: true, opacity: 0.35, metalness: 0.4, roughness: 0.6 });
  var knot = new THREE.Mesh(geo, mat);
  group.add(knot);

  var pCount = coarse ? 400 : 1200;
  var pGeo = new THREE.BufferGeometry();
  var positions = new Float32Array(pCount * 3);
  for (var i = 0; i < pCount; i++) {
    positions[i*3] = (Math.random() - 0.5) * 12;
    positions[i*3+1] = (Math.random() - 0.5) * 8;
    positions[i*3+2] = (Math.random() - 0.5) * 6;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  var pMat = new THREE.PointsMaterial({ color: 0xa3a3a3, size: coarse ? 0.03 : 0.02, transparent: true, opacity: 0.6 });
  var points = new THREE.Points(pGeo, pMat);
  scene.add(points);

  var ambient = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambient);
  var point = new THREE.PointLight(0x10b981, 1.2, 20);
  point.position.set(3, 3, 4);
  scene.add(point);

  var mouse = { x: 0, y: 0 };
  function onMove(e) {
    var r = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    mouse.y = -((e.clientY - r.top) / r.height - 0.5) * 2;
  }
  if (!coarse) window.addEventListener('mousemove', onMove);

  var running = true;
  var raf;
  function render() {
    if (!running) return;
    knot.rotation.x += 0.003;
    knot.rotation.y += 0.005;
    points.rotation.y += 0.0008;
    camera.position.x += (mouse.x * 0.6 - camera.position.x) * 0.05;
    camera.position.y += (mouse.y * 0.4 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(render);
  }
  render();

  function onResize() {
    w = section.clientWidth; h = section.clientHeight || 320;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', onResize);

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { running = false; if (raf) cancelAnimationFrame(raf); }
    else { running = true; render(); }
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { if (!running) { running = true; render(); } }
        else { running = false; if (raf) cancelAnimationFrame(raf); }
      });
    });
    io.observe(section);
  }
}
EOF