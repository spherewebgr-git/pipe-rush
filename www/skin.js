// Pipe Rush clay skin: art, layout, Pipes X/Y pill and the Settings / pause menu.
// Loaded after the game script; it replaces the drawing functions by name.
{
  const HOUSES = {1: {name: 'Plumber', img: 'house-plumber'}, 2: {name: 'Goldsmith', img: 'house-goldsmith'}};
  const house = () => HOUSES[level] || HOUSES[1];

  // ---------- images ----------
  const IMG = {};
  for (const n of ['pipe-copper-straight', 'pipe-copper-elbow', 'pipe-gold', 'hatch', 'key', 'ammonite', 'plumber']) {
    IMG[n] = new Image(); IMG[n].src = 'assets/' + n + '.png';
  }
  const ready = im => im && im.complete && im.naturalWidth > 0;
  function img(name, cx, cy, w, h, rot = 0, alpha = 1) {
    const im = IMG[name]; if (!ready(im)) return false;
    ctx.save(); ctx.translate(cx, cy); if (rot) ctx.rotate(rot); ctx.globalAlpha *= alpha;
    ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); return true;
  }
  const fit = (name, max) => { const im = IMG[name]; const s = max / Math.max(im.naturalWidth, im.naturalHeight); return [im.naturalWidth * s, im.naturalHeight * s]; };

  // ---------- board background ----------
  const pebbles = Array.from({length: 26}, (_, i) => ({x: (i * 97.3) % W, y: 70 + (i * 53.7) % (H - 70), r: 2 + (i * 7) % 5}));
  drawEarth = function () {
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#9a5732'); g.addColorStop(1, '#6f3a1f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // surface strip (row 0): light path under the house with a grass lip
    ctx.fillStyle = '#c08552'; ctx.fillRect(0, 0, W, Y + S);
    ctx.fillStyle = '#76b737'; ctx.fillRect(0, 0, W, 6);
    ctx.fillStyle = '#5f9a2b'; ctx.fillRect(0, 6, W, 2);
    ctx.fillStyle = '#7e4526'; ctx.fillRect(0, Y + S - 3, W, 5);
    for (const p of pebbles) { ctx.fillStyle = '#b78b6a'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 1.3, p.r, .3, 0, 7); ctx.fill(); ctx.fillStyle = '#d6b597'; ctx.beginPath(); ctx.ellipse(p.x - 1, p.y - 1, p.r * .6, p.r * .4, .3, 0, 7); ctx.fill(); }
    for (let y = 1; y < R; y++) for (let x = 0; x < C; x++) {
      const px = X + x * S, py = Y + y * S;
      round(px + 3, py + 4, S - 6, S - 6, 11, '#3f1f10');
      round(px + 3, py + 3, S - 6, S - 6, 11, '#6a361d');
      round(px + 5, py + 5, S - 10, S - 12, 9, '#7a4123');
    }
  };

  // ---------- tiles ----------
  drawPipe = function (t, x, y) {
    const cx = X + x * S + S / 2, cy = Y + y * S + S / 2;
    round(cx - 24, cy - 24, 48, 48, 10, '#8b4c2a');
    if (t.dir === 2) {
      const [w, h] = fit('pipe-copper-elbow', 44);
      if (!img('pipe-copper-elbow', cx, cy, w, h, (Math.floor(t.seed * 4)) * Math.PI / 2)) return;
    } else {
      const [w, h] = fit('pipe-copper-straight', 48);
      img('pipe-copper-straight', cx, cy, w, h, t.dir === 1 ? Math.PI / 2 : 0);
    }
  };
  drawGold = function (x, y) {
    const cx = X + x * S + S / 2, cy = Y + y * S + S / 2;
    round(cx - 24, cy - 24, 48, 48, 10, '#8b4c2a');
    ctx.save(); ctx.shadowColor = '#ffd76a'; ctx.shadowBlur = 10 + 4 * Math.sin(clock * 4);
    const [w, h] = fit('pipe-gold', 48); img('pipe-gold', cx, cy, w, h); ctx.restore();
  };
  drawRock = function (px, py, seed) {
    round(px + 3, py + 3, S - 6, S - 6, 11, '#4a2615');
    for (let i = 0; i < 3; i++) {
      const a = seed * 40 + i * 2.1, r = 6 + ((seed * 10 + i) % 1) * 5;
      const sx = px + S / 2 + Math.cos(a) * 12, sy = py + S / 2 + Math.sin(a) * 10;
      ctx.fillStyle = '#8f7b6c'; ctx.beginPath(); ctx.ellipse(sx, sy + 2, r + 2, r, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#b8a596'; ctx.beginPath(); ctx.ellipse(sx - 1, sy, r, r * .8, 0, 0, 7); ctx.fill();
    }
  };
  drawFossil = function (px, py) {
    const [w, h] = fit('ammonite', 40); img('ammonite', px + S / 2, py + S / 2 + 2, w, h);
  };
  function drawExit(px, py) {
    const cx = px + S / 2, cy = py + S / 2 + 2;
    if (key) { ctx.save(); ctx.globalAlpha = .45 + .25 * Math.sin(clock * 4); ctx.fillStyle = '#fff1a8'; ctx.beginPath(); ctx.arc(cx, cy, 27, 0, 7); ctx.fill(); ctx.restore(); }
    const [w, h] = fit('hatch', 48); img('hatch', cx, cy, w, h, 0, key ? 1 : .75);
    if (!key) { round(cx + 8, cy + 6, 14, 12, 3, '#6b5a4a'); ctx.strokeStyle = '#6b5a4a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cx + 15, cy + 6, 4, Math.PI, 0); ctx.stroke(); }
  }

  // ---------- player ----------
  drawPlayer = function () {
    const progress = travel && travel.duration ? Math.min(1, (clock - travel.start) / travel.duration) : 1;
    const e = progress * progress * (3 - 2 * progress);
    const x = travel ? travel.x + (player.x - travel.x) * e : player.x;
    const y = travel ? travel.y + (player.y - travel.y) * e : player.y;
    const cx = X + (x + .5) * S, cy = Y + (y + .5) * S;
    const bob = reducedMotion.matches ? 0 : work ? Math.sin(clock * 18) * 1.4 : Math.sin(clock * 3) * .6;
    ctx.fillStyle = '#2a120880'; ctx.beginPath(); ctx.ellipse(cx, cy + 22, 15, 4.5, 0, 0, 7); ctx.fill();
    const [w, h] = fit('plumber', 64);
    if (!img('plumber', cx, cy - 6 + bob, w, h)) return;
    if (work) {
      const tx = X + (work.x + .5) * S, ty = Y + (work.y + .5) * S, dir = Math.atan2(ty - cy, tx - cx);
      drawWrench(cx + Math.cos(dir) * 24, cy + Math.sin(dir) * 24, dir + Math.PI / 2 + Math.sin(clock * 17) * .65, boost > 0);
    }
  };

  // ---------- full frame (same order as the original draw) ----------
  draw = function () {
    drawEarth();
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) {
      const t = tile(x, y), px = X + x * S, py = Y + y * S;
      if (t.kind === 'pipe') { if (t.gold) drawGold(x, y); else drawPipe(t, x, y); }
      if (t.kind === 'wall') drawRock(px, py, t.seed);
      if (t.kind === 'exit') drawExit(px, py);
      if (t.leaking) drawLeak(px, py, t);
      if (t.fossil) {
        drawFossil(px, py);
        if (t.pieceReady) { ctx.save(); ctx.globalAlpha = .8 + .2 * Math.sin(clock * 6); round(px + 8, py + 2, 40, 13, 6, '#f8ebcd', '#c88a45'); text('TAP', px + 28, py + 9, 9, '#137266', 900); ctx.restore(); }
      }
      if (mode === 'play' && !work && near(x, y) && t.kind !== 'wall') {
        ctx.save(); ctx.lineWidth = 2.5; round(px + 3, py + 3, S - 6, S - 6, 11, null, t.kind === 'empty' ? '#f3dcb0aa' : '#fff3c8');
        ctx.strokeStyle = t.kind === 'empty' ? '#f3dcb0aa' : '#fff3c8'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
      }
    }
    if (level === 1 && mode === 'play' && !work && !queue.length) {
      const t = tutorialTarget();
      if (t) { const px = X + t.x * S, py = Y + t.y * S; ctx.save(); ctx.globalAlpha = .7 + .3 * Math.sin(clock * 4); round(px + 2, py + 2, S - 4, S - 4, 12, null); ctx.strokeStyle = '#ffd94a'; ctx.lineWidth = 3.5; ctx.stroke(); round(px + 3, py + 3, 18, 18, 9, '#ffd94a'); text(String(t.n), px + 12, py + 12, 11, '#5a3417', 900); ctx.restore(); }
    }
    if (flood) {
      const wy = waterY(); ctx.save(); ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, wy);
      for (let x = 0; x <= W; x += 5) ctx.lineTo(x, wy + Math.sin(x * .047 + clock * 6) * 4 + Math.sin(x * .09 - clock * 3) * 2);
      ctx.lineTo(W, H); ctx.closePath(); const g = ctx.createLinearGradient(0, wy, 0, H); g.addColorStop(0, '#5fd6e6b0'); g.addColorStop(1, '#13709aee');
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#c9f7ff'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      const sx = X + (flood.x + .5) * S, sy = Y + (flood.y + .5) * S;
      for (let i = 0; i < 9; i++) { const v = (clock * 1.5 + i * .13) % 1; ctx.fillStyle = `rgba(160,240,255,${1 - v})`; ctx.beginPath(); ctx.arc(sx + Math.sin(i * 2) * v * 37, sy - v * 45 + v * v * 50, 3 - v * 2, 0, 7); ctx.fill(); }
      round(14, 8, 185, 22, 11, '#f8ebcd', '#2a9fc4'); round(16, 10, 181 * Math.max(0, 1 - flood.t / flood.duration), 18, 9, '#4cc3dc'); text('FLOOD RISING', 106, 19, 10, '#0d4f63', 900);
    }
    drawQueue(); drawPlayer();
    if (fossilFlash > clock) {
      const yy = Y + (player.y + .5) * S, xx = X + (player.x + .5) * S, bx = Math.max(8, Math.min(W - 124, xx - 58)), by = yy > 85 ? yy - 76 : yy + 32;
      ctx.save(); ctx.globalAlpha = Math.min(1, (fossilFlash - clock) * 2); round(bx, by, 116, 25, 12, '#f8ebcd', '#c88a45'); text('BONE PIECE +1!', bx + 58, by + 13, 10, '#137266', 900); ctx.restore();
    }
    if (work) { const px = X + work.x * S, py = Y + work.y * S; round(px + 6, py + 44, 44, 7, 4, '#3f1f10'); round(px + 6, py + 44, 44 * Math.min(1, work.t / work.d), 7, 4, '#ffd94a'); }
    for (const p of particles) { ctx.globalAlpha = Math.max(0, p.life / p.max); round(p.x, p.y, p.size, p.size, 1, p.col); ctx.globalAlpha = 1; }
  };

  // ---------- layout ----------
  const top = document.querySelector('.top');
  const logo = document.querySelector('.logo');
  logo.innerHTML = 'Pipe<span>Rush</span><i class="logo-pipe" aria-hidden="true"></i>';
  const pill = document.createElement('div'); pill.className = 'house-pill'; pill.id = 'housePill';
  top.appendChild(pill);
  const pauseBtn = document.createElement('button');
  pauseBtn.className = 'round-btn'; pauseBtn.id = 'pauseBtn'; pauseBtn.setAttribute('aria-label', 'Settings');
  pauseBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4.2" height="16" rx="1.6"/><rect x="13.8" y="4" width="4.2" height="16" rx="1.6"/></svg>';
  top.appendChild(pauseBtn);

  const scene = document.querySelector('.scene');
  scene.insertAdjacentHTML('afterbegin', '<span class="tree l"></span><span class="tree r"></span><img class="house" alt="">');
  const houseImg = scene.querySelector('.house');

  const pipesPill = document.createElement('div');
  pipesPill.className = 'pipes-pill'; pipesPill.setAttribute('role', 'status');
  pipesPill.innerHTML = '<b id="pipesCount">Pipes 0/0</b><i aria-hidden="true"></i><img id="pillKey" src="assets/key.png" alt="Exit locked" class="locked">';
  document.querySelector('.board').after(pipesPill);


  // ---------- copy: sentence case, no shouting, no "WORD — fragment" ----------
  const tidy = str => {
    if (typeof str !== 'string') return str;
    let t = str.replace(/\s+—\s+/g, ': ').replace('glowing gray pipe', 'glowing pipe');
    if (t === t.toUpperCase() && /[A-Z]/.test(t)) t = t.charAt(0) + t.slice(1).toLowerCase().replace(/t-rex/g, 'T-Rex');
    return t;
  };
  const _setStatus = setStatus;
  setStatus = (m, sub) => _setStatus(tidy(m), tidy(sub));
  const _show = show;
  show = (sym, title, desc, btn, action) => _show(sym, tidy(title), desc, tidy(btn), action);
  $('heading').textContent = 'First descent';
  $('start').textContent = 'Start digging';

  // ---------- scene HUD: coins, leaks as drops, museum bones ----------
  document.querySelector('.stats').hidden = true;
  scene.insertAdjacentHTML('beforeend', `
    <div class="chip coins" aria-label="Coins this run"><span class="coin" aria-hidden="true"></span><b id="chipCoins">0</b></div>
    <div class="chip leaks" aria-label="Leaks"><span class="drops" id="chipDrops"><i></i><i></i><i></i></span></div>
    <div class="chip bones" aria-label="Museum pieces"><img src="assets/ammonite.png" alt=""><b id="chipBones">0/7</b></div>`);
  // fossil bar: ammonite art instead of the line drawing
  const fsvg = document.querySelector('.fossilbar svg');
  if (fsvg) fsvg.outerHTML = '<img class="fossil-icon" src="assets/ammonite.png" alt="">';
  document.querySelector('.bottom span').textContent = 'Drag a route, then let go to move.';
  $('reset').textContent = 'Restart house';

  let totalPipes = 0;
  const _build = build;
  build = function () {
    _build();
    totalPipes = board.flat().filter(t => t.kind === 'pipe').length;
    const h = house();
    pill.textContent = h.name;
    houseImg.src = 'assets/' + h.img + '.png'; houseImg.alt = h.name + "'s house";
    hud();
  };
  const _hud = hud;
  hud = function () {
    _hud();
    const left = board.flat().filter(t => t.kind === 'pipe').length;
    $('pipesCount').textContent = `Pipes ${Math.max(0, totalPipes - left)}/${totalPipes}`;
    $('chipCoins').textContent = coins - baseCoins;
    $('chipBones').textContent = museumPieces.size + '/7';
    [...$('chipDrops').children].forEach((d, i) => d.classList.toggle('on', i < Math.min(3, leakCount)));
    $('chipDrops').parentElement.setAttribute('aria-label', 'Leaks ' + Math.min(3, leakCount) + ' of 3');
    const k = $('pillKey'); k.className = key ? 'open' : 'locked'; k.alt = key ? 'Exit unlocked' : 'Exit locked';
  };

  // ---------- settings / pause ----------
  const SKEY = 'pipe-rush-settings-v1';
  let prefs = {music: true, fx: true};
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(SKEY) || '{}')); } catch {}
  const savePrefs = () => { try { localStorage.setItem(SKEY, JSON.stringify(prefs)); } catch {} };
  window.audioBlocked = () => (window._chan === 'music' ? !prefs.music : !prefs.fx);

  document.body.insertAdjacentHTML('beforeend', `
  <div class="settings" id="settings" hidden role="dialog" aria-modal="true" aria-labelledby="settingsTitle">
    <div class="settings-card">
      <div id="settingsMain">
        <h2 id="settingsTitle">Settings</h2>
        <div class="row"><span>Music</span><button class="toggle" role="switch" id="tMusic"></button></div>
        <div class="row"><span>Effects</span><button class="toggle" role="switch" id="tFx"></button></div>
        <button class="primary" id="resumeBtn">Resume</button>
        <button class="danger" id="quitBtn">Quit</button>
      </div>
      <div id="settingsConfirm" class="confirm" hidden>
        <h2>Leave this house?</h2>
        <p>Coins and finds from this attempt will be lost. Your museum stays safe.</p>
        <button class="danger" id="leaveBtn">Leave</button><br>
        <button class="ghost" id="stayBtn">Stay</button>
      </div>
    </div>
  </div>`);
  const S_ = $('settings');
  function paintToggles() {
    for (const [id, on] of [['tMusic', prefs.music], ['tFx', prefs.fx]]) { const b = $(id); b.setAttribute('aria-checked', on); b.textContent = on ? 'On' : 'Off'; }
  }
  let prevMode = null;
  function openSettings() {
    if (!S_.hidden) return;
    prevMode = mode;
    if (mode === 'play') { mode = 'paused'; stopDrag(); stopAmbience(); stopWaterAudio(); }
    $('quitBtn').hidden = prevMode !== 'play';
    $('settingsMain').hidden = false; $('settingsConfirm').hidden = true;
    paintToggles(); S_.hidden = false; $('resumeBtn').focus({preventScroll: true});
  }
  function closeSettings() {
    if (S_.hidden) return;
    S_.hidden = true;
    if (mode === 'paused') { mode = 'play'; startAmbience(); if (flood) startWaterAudio(); }
    pauseBtn.focus({preventScroll: true});
  }
  function showConfirm(on) { $('settingsMain').hidden = on; $('settingsConfirm').hidden = !on; (on ? $('stayBtn') : $('resumeBtn')).focus({preventScroll: true}); }
  pauseBtn.onclick = openSettings;
  $('resumeBtn').onclick = closeSettings;
  $('quitBtn').onclick = () => showConfirm(true);
  $('stayBtn').onclick = () => showConfirm(false);
  $('leaveBtn').onclick = () => {
    S_.hidden = true; runPieces.clear(); fossilRun = 0; coins = baseCoins; mode = 'overlay';
    show('🏠', house().name.toUpperCase() + "'S HOUSE", 'You left this house. Coins and finds from that attempt were not saved. Your museum is safe.', 'START AGAIN', () => play(true));
  };
  $('tMusic').onclick = () => { prefs.music = !prefs.music; savePrefs(); paintToggles(); };
  $('tFx').onclick = () => {
    prefs.fx = !prefs.fx; savePrefs(); paintToggles();
    if (!prefs.fx) { stopAmbience(); stopWaterAudio(); }
  };
  S_.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); $('settingsConfirm').hidden ? closeSettings() : showConfirm(false); } });

  window.PR = {
    openSettings, closeSettings,
    settingsOpen: () => !S_.hidden,
    confirmOpen: () => !S_.hidden && !$('settingsConfirm').hidden,
    backFromConfirm: () => showConfirm(false),
  };

  build(); mode = 'ready';
}
