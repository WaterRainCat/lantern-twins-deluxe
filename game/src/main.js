// Lantern Twins Deluxe — game state, input, markers, hints, scoring.
// Six scenes, each drawn twice (original + twin with difference switches
// on). Click a difference in either panel and it is ringed on both. A
// magnifier (Z, the Zoom button, or press-and-hold) enlarges either panel,
// a streak meter makes combo bonuses visible, and your best stars, score
// per scene and achievements are saved in localStorage.
import { SCENES } from './scenes.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const left = $('leftPanel'), right = $('rightPanel');
const lctx = left.getContext('2d'), rctx = right.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const baseSeed = Number(params.get('seed') ?? (Math.random() * 1e9 | 0)) >>> 0;

const DIFFICULTY = {
  classic: { count: 7, hints: 3, label: 'Classic' },
  deluxe: { count: 9, hints: 3, label: 'Deluxe' },
  master: { count: 11, hints: 2, label: 'Master' },
};
if (params.get('diff') && DIFFICULTY[params.get('diff')]) $('diffSelect').value = params.get('diff');

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* ---------- saved bests (localStorage, best-effort) ---------- */
const SAVE_KEY = 'lantern-twins-deluxe-save-v1';
function loadSave() {
  try {
    const raw = window.localStorage && window.localStorage.getItem(SAVE_KEY);
    const data = raw ? JSON.parse(raw) : null;
    if (data && typeof data === 'object') {
      // Older saves only carry `best` (five scenes); newer ones add
      // `achievements`. Sanitise both so a legacy or damaged save can
      // never crash the game — unknown scene ids are simply ignored.
      const best = data.best && typeof data.best === 'object' && !Array.isArray(data.best) ? data.best : {};
      const achievements = {};
      if (data.achievements && typeof data.achievements === 'object' && !Array.isArray(data.achievements)) {
        for (const [id, when] of Object.entries(data.achievements)) if (when) achievements[id] = when;
      }
      return { best, achievements };
    }
  } catch (err) { /* private mode, file://, quota — play on without a save */ }
  return { best: {}, achievements: {} };
}
const save = loadSave();
function persistSave() {
  try {
    if (window.localStorage) window.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch (err) { /* saving is a bonus, never a blocker */ }
}
function bestFor(sceneId) {
  const b = save.best[sceneId] || {};
  const stars = Number.isFinite(b.stars) ? b.stars | 0 : 0;
  const score = Number.isFinite(b.score) ? b.score | 0 : 0;
  return { stars: Math.min(3, Math.max(0, stars)), score: Math.max(0, score) };
}
function recordBest(sceneId, stars, score) {
  const prev = bestFor(sceneId);
  save.best[sceneId] = { stars: Math.max(prev.stars, stars), score: Math.max(prev.score, score) };
  persistSave();
  return save.best[sceneId];
}
function savedTotals() {
  let stars = 0, cleared = 0;
  for (const s of SCENES) {
    const b = bestFor(s.id);
    stars += b.stars;
    if (b.stars > 0) cleared++;
  }
  return { stars, cleared, maxStars: SCENES.length * 3 };
}

/* ---------- achievements (localStorage, best-effort) ---------- */
const ACHIEVEMENTS = [
  { id: 'first-find', icon: '🐾', name: 'First Find', desc: 'Ring your first difference.' },
  { id: 'streak-5', icon: '🔥', name: 'On Fire', desc: 'Find 5 differences in a row without a wrong click.' },
  { id: 'magnifier-find', icon: '🔎', name: 'Sharp Eyes', desc: 'Find a difference through the magnifier.' },
  { id: 'flawless', icon: '✨', name: 'Flawless', desc: 'Clear a scene with no wrong clicks and no hints.' },
  { id: 'swift', icon: '⚡', name: 'Swift Paws', desc: 'Clear a scene in under 60 seconds.' },
  { id: 'master', icon: '🏮', name: 'Master Hunter', desc: 'Clear any scene on Master difficulty (11 differences).' },
  { id: 'rooftop', icon: '🌧️', name: 'Rain Walker', desc: 'Clear the Rainy Rooftop scene.' },
  { id: 'grand-tour', icon: '🏆', name: 'Grand Tour', desc: 'Clear all six scenes on the tour.' },
];
const achCount = () => ACHIEVEMENTS.filter((a) => save.achievements[a.id]).length;
let toastQueue = [], toastBusy = false;
function showToast(title, sub = '') {
  toastQueue.push([title, sub]);
  if (toastBusy) return;
  toastBusy = true;
  const next = () => {
    const item = toastQueue.shift();
    if (!item) { toastBusy = false; return; }
    const el = $('toast');
    el.innerHTML = '';
    el.append(document.createTextNode(item[0]));
    if (item[1]) { const small = document.createElement('small'); small.textContent = item[1]; el.append(small); }
    el.classList.add('show');
    setTimeout(() => { el.classList.remove('show'); setTimeout(next, 320); }, 3000);
  };
  next();
}
function renderAchievements() {
  $('achBtn').innerHTML = `🏅 Achievements <b>${achCount()}/${ACHIEVEMENTS.length}</b>`;
  $('achPanel').innerHTML = `<div class="achGrid"><h2>🏅 Achievements — ${achCount()} of ${ACHIEVEMENTS.length} unlocked (saved on this device)</h2>` +
    ACHIEVEMENTS.map((a) => {
      const got = !!save.achievements[a.id];
      return `<div class="ach ${got ? 'got' : ''}"><div class="ico">${got ? a.icon : '🔒'}</div>` +
        `<div><b>${a.name}${got ? ' ✔' : ''}</b><span>${a.desc}</span></div></div>`;
    }).join('') + '</div>';
}
function unlock(id) {
  if (save.achievements[id]) return false;
  const ach = ACHIEVEMENTS.find((a) => a.id === id);
  if (!ach) return false;
  save.achievements[id] = Date.now();
  persistSave();
  try { sfx.achievement(); } catch (err) { /* audio is a bonus too */ }
  showToast(`🏅 Achievement unlocked: ${ach.icon} ${ach.name}`, ach.desc);
  renderAchievements();
  return true;
}

const game = {
  level: 0, active: [], found: new Set(), hintsLeft: 3, hintId: null, hintUntil: 0,
  score: 0, levelScore: 0, streak: 0, bestStreak: 0, wrong: 0, hintsUsed: 0,
  startedAt: 0, elapsedBefore: 0, running: false, finished: false,
  stars: SCENES.map(() => 0), ring: { x: 280, y: 280, show: false },
  marks: [], particles: [], started: false,
  zoom: { on: false, hold: false, panel: 'right', x: 280, y: 280, seen: false },
};

function difficulty() { return DIFFICULTY[$('diffSelect').value]; }
function scene() { return SCENES[game.level]; }
function elapsed() { return game.elapsedBefore + (game.running ? (Date.now() - game.startedAt) / 1000 : 0); }

function startLevel(level, keepScore = true) {
  game.level = level;
  const rand = rng(baseSeed + level * 1013904223);
  const pool = [...scene().diffs];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  game.active = pool.slice(0, Math.min(difficulty().count, pool.length));
  game.found = new Set();
  game.hintsLeft = difficulty().hints;
  game.hintId = null; game.wrong = 0; game.hintsUsed = 0;
  game.streak = 0; game.levelScore = 0; game.marks = []; game.particles = [];
  game.elapsedBefore = 0; game.startedAt = Date.now(); game.running = game.started; game.finished = false;
  game.ring = { x: 280, y: 280, show: false };
  if (!keepScore) { game.score = 0; game.stars = SCENES.map(() => 0); game.bestStreak = 0; }
  hideOverlay();
  setMessage(`${scene().emoji} ${scene().name} — ${scene().blurb}`);
  syncHud();
}

function syncHud() {
  const total = game.active.length, found = game.found.size, remain = total - found;
  $('levelPill').innerHTML = `<b>${game.level + 1} / ${SCENES.length}</b> · ${scene().name}`;
  $('remainingPill').innerHTML = remain === 0
    ? `🎉 <b>0</b> differences remain`
    : `🔍 <b>${remain}</b> difference${remain === 1 ? '' : 's'} remain`;
  $('foundPill').innerHTML = `Found <b>${found} / ${total}</b>`;
  $('scorePill').innerHTML = `Score <b>${game.score}</b>`;
  const pips = '●'.repeat(Math.min(game.streak, 5)) + '○'.repeat(Math.max(0, 5 - game.streak));
  const nextPts = 100 + Math.min(game.streak, 6) * 15;
  $('streakPill').innerHTML = `${game.streak >= 3 ? '🔥 ' : ''}Streak <b>×${game.streak}</b> ` +
    `<span class="pips">${pips}</span>${game.streak ? ` next find +${nextPts}` : ''}`;
  $('streakPill').classList.toggle('hot', game.streak >= 3);
  $('hintBtn').textContent = `💡 Hint (${game.hintsLeft})`;
  $('hintBtn').disabled = game.hintsLeft <= 0 || game.finished;
  const totals = savedTotals();
  const here = bestFor(scene().id);
  $('bestPill').innerHTML = `🏆 Best <b>★${totals.stars}/${totals.maxStars}</b>` +
    (here.stars ? ` · this scene ★${here.stars} · ${here.score}` : ` · ${totals.cleared}/${SCENES.length} scenes cleared`);
  $('zoomBtn').classList.toggle('on', game.zoom.on);
  $('zoomBtn').setAttribute('aria-pressed', String(game.zoom.on));
  $('zoomBtn').textContent = game.zoom.on ? '🔎 Zoom on (Z)' : '🔎 Zoom (Z)';
  $('progress').innerHTML = SCENES.map((s, i) => {
    const best = Math.max(game.stars[i] || 0, bestFor(s.id).stars);
    const cls = i === game.level && !game.finished ? 'now' : best ? 'done' : '';
    const stars = best ? ' ' + '★'.repeat(best) : '';
    return `<span class="dot ${cls}">${s.emoji} ${i + 1}. ${s.name}${stars}</span>`;
  }).join('');
  renderAchievements();
}
function setMessage(t) { $('message').textContent = t; }

function burst(x, y) {
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2, v = 1.2 + (i % 5) * 0.55;
    game.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.6, life: 1, hue: [45, 25, 130, 330][i % 4] });
  }
}

function guess(x, y) {
  if (!game.started || game.finished) return;
  const hit = game.active
    .filter((d) => !game.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= Math.max(d.r, 30))
    .sort((a, b) => Math.hypot(x - a.x, y - a.y) - Math.hypot(x - b.x, y - b.y))[0];
  if (hit) {
    const viaMagnifier = game.zoom.on || game.zoom.hold;
    game.found.add(hit.id);
    game.streak++; game.bestStreak = Math.max(game.bestStreak, game.streak);
    unlock('first-find');
    if (game.streak >= 5) unlock('streak-5');
    if (viaMagnifier) unlock('magnifier-find');
    const pts = 100 + Math.min(game.streak - 1, 6) * 15;
    game.score += pts; game.levelScore += pts;
    if (game.hintId === hit.id) game.hintId = null;
    burst(hit.x, hit.y);
    sfx.found(game.streak);
    const remain = game.active.length - game.found.size;
    const combo = game.streak >= 3 ? ` · 🔥×${game.streak} combo` : '';
    setMessage(remain === 0 ? `✔ ${hit.label}! That was the last one!${combo}` : `✔ ${hit.label}! +${pts} · ${remain} to go${combo}`);
    syncHud();
    if (remain === 0) completeLevel();
  } else {
    const already = game.active.some((d) => game.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= Math.max(d.r, 30));
    game.marks.push({ x, y, until: Date.now() + 650 });
    if (already) { setMessage('Already ringed — keep hunting!'); return; }
    game.wrong++; game.streak = 0;
    game.score = Math.max(0, game.score - 25); game.levelScore -= 25;
    sfx.wrong();
    setMessage('✘ Nothing different there. −25');
    syncHud();
  }
}

function useHint() {
  if (!game.started || game.finished || game.hintsLeft <= 0) return;
  const leftDiffs = game.active.filter((d) => !game.found.has(d.id));
  if (!leftDiffs.length) return;
  const pick = leftDiffs[Math.floor(Math.random() * leftDiffs.length)];
  game.hintsLeft--; game.hintsUsed++;
  game.hintId = pick.id; game.hintUntil = Date.now() + 4200;
  game.score = Math.max(0, game.score - 40); game.levelScore -= 40;
  sfx.hint();
  setMessage('💡 The pulsing lantern ring hides a difference… −40');
  syncHud();
}

function completeLevel() {
  game.finished = true; game.running = false;
  const t = elapsed();
  const timeBonus = Math.max(0, 300 - Math.floor(t) * 2);
  game.score += timeBonus; game.levelScore += timeBonus;
  const stars = game.wrong + game.hintsUsed * 2 <= 1 && t < 150 ? 3 : game.wrong + game.hintsUsed * 2 <= 5 ? 2 : 1;
  game.stars[game.level] = Math.max(game.stars[game.level], stars);
  const best = recordBest(scene().id, stars, game.levelScore);
  if (game.wrong === 0 && game.hintsUsed === 0) unlock('flawless');
  if (t < 60) unlock('swift');
  if ($('diffSelect').value === 'master') unlock('master');
  if (scene().id === 'rooftop') unlock('rooftop');
  if (savedTotals().cleared >= SCENES.length) unlock('grand-tour');
  sfx.win();
  syncHud();
  const last = game.level === SCENES.length - 1;
  setMessage(last ? '🏆 Grand tour complete — every difference ringed on both pictures!' : `🎉 ${scene().name} complete — all differences ringed!`);
  showOverlay({
    stars,
    title: last ? '🏆 Grand tour complete!' : `${scene().name} complete!`,
    line: last ? 'Every twin in all six scenes has been caught.' : `All ${game.active.length} differences found.`,
    stats: `Time ${fmtTime(t)} · time bonus +${timeBonus} · wrong clicks ${game.wrong} · hints ${game.hintsUsed}` +
      ` · saved best here ★${best.stars} · ${best.score} · 🏅 ${achCount()}/${ACHIEVEMENTS.length} achievements` +
      (last ? ` · total score ${game.score} · best streak ×${game.bestStreak} · ${game.stars.reduce((a, b) => a + b, 0)} / ${SCENES.length * 3} ★` : ` · score ${game.score}`),
    btn: last ? '↺ Play the tour again' : `Next: ${SCENES[game.level + 1].name} →`,
    alt: last ? null : 'Replay scene',
    onBtn: () => { sfx.click(); last ? startLevel(0, false) : startLevel(game.level + 1); },
    onAlt: () => { sfx.click(); startLevel(game.level); },
  });
}

let overlayHandlers = { btn: null, alt: null };
function showOverlay({ stars, title, line, stats, btn, alt, onBtn, onAlt, center = false, scenes = false }) {
  $('overlayStars').textContent = stars ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '🏮 ★ 🏮';
  $('overlayTitle').textContent = title;
  $('overlayLine').textContent = line;
  $('overlayStats').textContent = stats;
  $('overlayBtn').textContent = btn;
  $('overlayAlt').style.display = alt ? '' : 'none';
  if (alt) $('overlayAlt').textContent = alt;
  $('overlayScenes').style.display = scenes ? '' : 'none';
  if (scenes) $('overlayScenes').innerHTML = SCENES.map((s, i) => {
    const b = bestFor(s.id).stars;
    return `<span>${s.emoji} ${i + 1}. ${s.name}${b ? ' ' + '★'.repeat(b) : ''}</span>`;
  }).join('');
  overlayHandlers = { btn: onBtn, alt: onAlt };
  $('overlay').classList.add('show');
  $('overlay').classList.toggle('center', center);
}
function hideOverlay() { $('overlay').classList.remove('show', 'center'); }
$('overlayBtn').addEventListener('click', () => overlayHandlers.btn && overlayHandlers.btn());
$('overlayAlt').addEventListener('click', () => overlayHandlers.alt && overlayHandlers.alt());

function showStart() {
  const totals = savedTotals();
  showOverlay({
    stars: 0, center: true, scenes: true,
    title: 'Lantern Twins Deluxe',
    line: 'Six scenes, two pictures each — one of them is lying.',
    stats: `Spot ${difficulty().count} differences per scene (${difficulty().label}). Click either picture; ` +
      'found differences are ringed on both. Press Z (or press and hold) for the magnifier. ' +
      'Streaks earn bonus points, wrong clicks and hints cost a few, and 8 achievements ' +
      'reward sharp eyes. Keyboard: arrows/WASD + Enter, H for a hint.' +
      (totals.stars || achCount() ? ` Saved progress: ★${totals.stars}/${totals.maxStars}, ${totals.cleared}/${SCENES.length} scenes cleared, 🏅 ${achCount()}/${ACHIEVEMENTS.length} achievements.` : ''),
    btn: '▶ Start hunting',
    alt: null,
    onBtn: () => { game.started = true; sfx.click(); startLevel(0, false); },
  });
}

/* ---------- drawing ---------- */
function ring(c, x, y, r, col, w = 4.5) {
  c.strokeStyle = col; c.lineWidth = w;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.8;
  c.beginPath(); c.arc(x, y, r + 3.4, 0, Math.PI * 2); c.stroke();
}
/* Magnifier: a circular 1.9x lens over either panel. It redraws the scene
   (and the found rings) clipped to the lens, so what you see enlarged is
   exactly the picture underneath — differences included. */
const ZOOM_FACTOR = 1.9, ZOOM_RADIUS = 96;
function zoomActive() { return (game.zoom.on || game.zoom.hold) && game.started; }
function drawMagnifier(c, isTwin) {
  if (!zoomActive()) return;
  if (game.zoom.panel !== (isTwin ? 'right' : 'left')) return;
  const { x, y } = game.zoom;
  c.save();
  c.beginPath(); c.arc(x, y, ZOOM_RADIUS, 0, Math.PI * 2); c.clip();
  c.fillStyle = '#171433'; c.fillRect(x - ZOOM_RADIUS, y - ZOOM_RADIUS, ZOOM_RADIUS * 2, ZOOM_RADIUS * 2);
  c.translate(x, y); c.scale(ZOOM_FACTOR, ZOOM_FACTOR); c.translate(-x, -y);
  scene().draw(c, isTwin ? new Set(game.active.map((d) => d.id)) : new Set());
  for (const d of game.active) {
    if (!game.found.has(d.id)) continue;
    ring(c, d.x, d.y, Math.max(d.r, 30), '#2ee66b');
  }
  if (game.hintId && Date.now() < game.hintUntil) {
    const d = game.active.find((v) => v.id === game.hintId);
    if (d) ring(c, d.x, d.y, Math.max(d.r, 30), '#ffd23e', 5);
  }
  c.restore();
  // lens rim, handle and label
  c.strokeStyle = 'rgba(20,14,40,.55)'; c.lineWidth = 13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + ZOOM_RADIUS * 0.72, y + ZOOM_RADIUS * 0.72);
  c.lineTo(x + ZOOM_RADIUS * 1.12, y + ZOOM_RADIUS * 1.12); c.stroke();
  c.strokeStyle = '#ffd98a'; c.lineWidth = 6;
  c.beginPath(); c.arc(x, y, ZOOM_RADIUS, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2;
  c.beginPath(); c.arc(x, y, ZOOM_RADIUS - 5, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 7;
  c.beginPath(); c.arc(x, y, ZOOM_RADIUS - 14, Math.PI * 1.08, Math.PI * 1.42); c.stroke();
  c.fillStyle = '#ffd98a';
  c.beginPath(); c.arc(x, y, 3.2, 0, Math.PI * 2); c.fill();
  c.font = 'bold 15px "Trebuchet MS", sans-serif';
  const label = '🔎 1.9×';
  const tw = c.measureText(label).width + 18;
  c.fillStyle = 'rgba(23,20,51,.88)';
  c.beginPath(); c.roundRect(x - tw / 2, y + ZOOM_RADIUS - 14, tw, 24, 12); c.fill();
  c.strokeStyle = '#ffd98a'; c.lineWidth = 1.6; c.stroke();
  c.fillStyle = '#ffe9b8'; c.textAlign = 'center';
  c.fillText(label, x, y + ZOOM_RADIUS + 3);
  c.textAlign = 'left';
}
function drawPanel(c, isTwin, now) {
  scene().draw(c, isTwin ? new Set(game.active.map((d) => d.id)) : new Set());
  // hint pulse on both panels
  if (game.hintId && now < game.hintUntil) {
    const d = game.active.find((v) => v.id === game.hintId);
    if (d) {
      const pulse = 1 + Math.sin(now / 160) * 0.14;
      ring(c, d.x, d.y, Math.max(d.r, 30) * pulse, '#ffd23e', 5);
      c.font = '26px sans-serif'; c.fillText('💡', d.x + d.r * 0.72, d.y - d.r * 0.72);
    }
  }
  // found rings + check badges
  for (const d of game.active) {
    if (!game.found.has(d.id)) continue;
    const r = Math.max(d.r, 30);
    ring(c, d.x, d.y, r, '#2ee66b');
    const bx = d.x + r * 0.74, by = d.y - r * 0.74;
    c.fillStyle = '#1fae4e'; c.beginPath(); c.arc(bx, by, 13, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.beginPath(); c.arc(bx, by, 13, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(bx - 6, by); c.lineTo(bx - 1.6, by + 4.6); c.lineTo(bx + 6.4, by - 5); c.stroke();
  }
  // wrong-click marks
  game.marks = game.marks.filter((m) => now < m.until);
  for (const m of game.marks) {
    c.strokeStyle = '#ff4d4d'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(m.x - 13, m.y - 13); c.lineTo(m.x + 13, m.y + 13);
    c.moveTo(m.x + 13, m.y - 13); c.lineTo(m.x - 13, m.y + 13);
    c.stroke();
  }
  // keyboard ring (twin panel)
  if (isTwin && game.ring.show && game.started && !game.finished) {
    ring(c, game.ring.x, game.ring.y, 30, '#ffd23e', 4);
    c.fillStyle = '#ffd23e'; c.beginPath(); c.arc(game.ring.x, game.ring.y, 3.4, 0, Math.PI * 2); c.fill();
  }
  // sparkles
  for (const p of game.particles) {
    c.fillStyle = `hsla(${p.hue}, 95%, 65%, ${Math.max(p.life, 0)})`;
    c.beginPath(); c.arc(p.x, p.y, 3.6 * p.life + 1, 0, Math.PI * 2); c.fill();
  }
  drawMagnifier(c, isTwin);
}
function frame(now) {
  for (const p of game.particles) { p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.life -= 0.022; }
  game.particles = game.particles.filter((p) => p.life > 0);
  drawPanel(lctx, false, now);
  drawPanel(rctx, true, now);
  $('timePill').innerHTML = `⏱ <b>${fmtTime(elapsed())}</b>`;
  requestAnimationFrame(frame);
}

/* ---------- input ---------- */
function panelPos(canvas, ev) {
  const r = canvas.getBoundingClientRect();
  return { x: ((ev.clientX - r.left) / r.width) * 560, y: ((ev.clientY - r.top) / r.height) * 560 };
}
function setZoom(on) {
  game.zoom.on = on;
  if (on && !game.zoom.seen) {
    game.zoom.panel = 'right';
    game.zoom.x = game.ring.x; game.zoom.y = game.ring.y;
  }
  setMessage(on ? '🔎 Magnifier on — move over either picture, click to guess, Z to put it away.'
    : '🔎 Magnifier away — keep hunting!');
  syncHud();
}
for (const canvas of [left, right]) {
  const panelName = canvas === left ? 'left' : 'right';
  let pressTimer = null, pressHeld = false, pressPos = null;
  canvas.addEventListener('pointermove', (ev) => {
    const p = panelPos(canvas, ev);
    game.zoom.panel = panelName; game.zoom.x = p.x; game.zoom.y = p.y; game.zoom.seen = true;
    if (pressPos) pressPos = p;
  });
  canvas.addEventListener('pointerdown', (ev) => {
    const p = panelPos(canvas, ev);
    game.ring = { x: p.x, y: p.y, show: true };
    game.zoom.panel = panelName; game.zoom.x = p.x; game.zoom.y = p.y; game.zoom.seen = true;
    pressPos = p; pressHeld = false;
    // A quick click guesses on release; pressing and holding raises the
    // magnifier instead, so inspecting never costs a wrong-click penalty.
    pressTimer = setTimeout(() => { pressHeld = true; game.zoom.hold = true; }, 190);
    canvas.setPointerCapture && ev.pointerId !== undefined && canvas.setPointerCapture(ev.pointerId);
  });
  const release = (ev) => {
    if (!pressPos) return;
    clearTimeout(pressTimer);
    const p = panelPos(canvas, ev);
    const wasHold = pressHeld;
    pressPos = null; pressHeld = false; game.zoom.hold = false;
    if (!wasHold) guess(p.x, p.y);
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', () => {
    clearTimeout(pressTimer); pressPos = null; pressHeld = false; game.zoom.hold = false;
  });
}
$('zoomBtn').addEventListener('click', () => { sfx.click(); setZoom(!game.zoom.on); });
$('achBtn').addEventListener('click', () => {
  sfx.click();
  const panel = $('achPanel');
  const open = panel.classList.toggle('show');
  $('achBtn').setAttribute('aria-expanded', String(open));
  renderAchievements();
});
$('hintBtn').addEventListener('click', useHint);
$('restartBtn').addEventListener('click', () => { if (game.started) { sfx.click(); startLevel(game.level); } });
$('muteBtn').addEventListener('click', () => { $('muteBtn').textContent = sfx.toggleMute() ? '🔇' : '🔊'; });
$('diffSelect').addEventListener('change', () => {
  if (game.started) startLevel(game.level, false);
  else showStart();
});
window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  const step = ev.shiftKey ? 42 : 20;
  const moves = { arrowleft: [-step, 0], a: [-step, 0], arrowright: [step, 0], d: [step, 0], arrowup: [0, -step], w: [0, -step], arrowdown: [0, step], s: [0, step] };
  if (k === 'shift') {
    game.zoom.hold = true;
    if (!game.zoom.seen) { game.zoom.panel = 'right'; game.zoom.x = game.ring.x; game.zoom.y = game.ring.y; }
  } else if (moves[k]) {
    ev.preventDefault();
    game.ring.show = true;
    game.ring.x = Math.min(548, Math.max(12, game.ring.x + moves[k][0]));
    game.ring.y = Math.min(548, Math.max(12, game.ring.y + moves[k][1]));
    if (game.zoom.on || game.zoom.hold) {
      game.zoom.panel = 'right'; game.zoom.x = game.ring.x; game.zoom.y = game.ring.y; game.zoom.seen = true;
    }
  } else if (k === 'z') {
    if (!game.zoom.seen) { game.zoom.x = game.ring.x; game.zoom.y = game.ring.y; }
    setZoom(!game.zoom.on);
  } else if (k === 'enter' || k === ' ') {
    ev.preventDefault();
    if (!game.started) { game.started = true; startLevel(0, false); }
    else if (game.finished) overlayHandlers.btn && overlayHandlers.btn();
    else { game.ring.show = true; guess(game.ring.x, game.ring.y); }
  } else if (k === 'h') useHint();
  else if (k === 'r' && game.started) startLevel(game.level);
  else if (k === 'm') $('muteBtn').textContent = sfx.toggleMute() ? '🔇' : '🔊';
});
window.addEventListener('keyup', (ev) => {
  if (ev.key.toLowerCase() === 'shift') game.zoom.hold = false;
});

/* ---------- boot / screenshot modes ---------- */
function preFind(n) {
  for (const d of game.active.slice(0, n)) {
    game.found.add(d.id); game.streak++;
    game.score += 100 + Math.min(game.streak - 1, 6) * 15;
  }
  game.bestStreak = game.streak;
  syncHud();
}
game.started = true;
if (shot === 'cover' || shot === 'rooftop') {
  // Rainy Rooftop cover: five ringed, streak meter on fire, achievement toast.
  save.achievements = { 'first-find': 1, 'streak-5': 1, 'magnifier-find': 1, flawless: 1 };
  save.best = { harbor: { stars: 3, score: 1180 }, bookshop: { stars: 3, score: 1125 }, snow: { stars: 2, score: 940 }, aqua: { stars: 3, score: 1210 }, market: { stars: 3, score: 1195 } };
  startLevel(5, false); game.stars = [3, 3, 2, 3, 3, 0];
  preFind(5); game.elapsedBefore = 41; syncHud();
  showToast('🏅 Achievement unlocked: 🔥 On Fire', 'Find 5 differences in a row without a wrong click.');
  setMessage('✔ Five ringed on both pictures — 4 sneaky rooftop differences remain! · 🔥×5 combo');
} else if (shot === 'market') {
  startLevel(4, false); game.stars = [3, 3, 2, 3, 0, 0];
  preFind(3); game.elapsedBefore = 41; syncHud();
  setMessage('✔ Three ringed on both pictures — 6 sneaky night-market differences remain!');
} else if (shot === 'harbor') {
  startLevel(0, false); preFind(3); game.elapsedBefore = 38;
  setMessage('✔ Three ringed on both pictures — 6 sneaky differences remain!');
} else if (shot === 'play') {
  startLevel(1, false); game.stars = [3, 0, 0, 0, 0, 0];
  preFind(3); game.elapsedBefore = 54; syncHud();
  setMessage('✔ Three found in the bookshop — 6 differences remain!');
} else if (shot === 'zoom') {
  startLevel(3, false); game.stars = [3, 3, 2, 0, 0, 0];
  preFind(3); game.elapsedBefore = 63;
  game.zoom = { on: true, hold: false, panel: 'right', x: 368, y: 286, seen: true };
  syncHud();
  setMessage('🔎 Magnifier on the twin — 6 differences remain, press Z to put it away.');
} else if (shot === 'hint') {
  startLevel(2, false); game.stars = [3, 2, 0, 0, 0, 0];
  preFind(2); game.elapsedBefore = 47;
  const target = game.active[4];
  game.hintId = target.id; game.hintUntil = Date.now() + 60000;
  game.hintsLeft--; game.hintsUsed = 1; syncHud();
  setMessage('💡 The pulsing lantern ring hides a difference…');
} else if (shot === 'achievements') {
  save.achievements = { 'first-find': 1, 'streak-5': 1, 'magnifier-find': 1, flawless: 1, swift: 1 };
  save.best = { harbor: { stars: 3, score: 1180 }, bookshop: { stars: 3, score: 1125 }, snow: { stars: 2, score: 940 }, aqua: { stars: 3, score: 1210 }, market: { stars: 3, score: 1195 } };
  startLevel(5, false); game.stars = [3, 3, 2, 3, 3, 0];
  preFind(3); game.elapsedBefore = 35; syncHud();
  $('achPanel').classList.add('show');
  $('achBtn').setAttribute('aria-expanded', 'true');
  setMessage('🏅 Five achievements unlocked — three still hiding in the rain.');
} else if (shot === 'win') {
  startLevel(5, false); game.stars = [3, 3, 2, 3, 3, 0];
  preFind(game.active.length - 1); game.elapsedBefore = 96;
  const last = game.active[game.active.length - 1];
  game.found.add(last.id); game.streak++; game.bestStreak = game.streak; game.score += 115;
  completeLevel();
} else {
  game.started = false;
  startLevel(0, false);
  game.started = false; game.running = false;
  showStart();
}
requestAnimationFrame(frame);

// Small handle for automated play-tests (state snapshot, no cheats applied).
window.LanternTwinsDeluxe = {
  snapshot: () => ({
    level: game.level, scene: scene().name, started: game.started, finished: game.finished,
    active: game.active.map((d) => ({ id: d.id, x: d.x, y: d.y, r: d.r })),
    found: [...game.found], remaining: game.active.length - game.found.size,
    score: game.score, hintsLeft: game.hintsLeft, streak: game.streak, wrong: game.wrong,
    scenes: SCENES.map((s) => ({ id: s.id, name: s.name, pool: s.diffs.length })),
    zoom: { ...game.zoom, active: zoomActive() },
    best: Object.fromEntries(SCENES.map((s) => [s.id, bestFor(s.id)])),
    achievements: ACHIEVEMENTS.map((a) => ({ id: a.id, unlocked: !!save.achievements[a.id] })),
    saved: savedTotals(),
  }),
};
