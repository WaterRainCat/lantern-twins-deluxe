// Lantern Twins Deluxe — six hand-drawn canvas scenes.
// Each scene is drawn twice: once plain, once with a set of difference
// switches on. Every candidate difference knows where it lives, so the
// game can ring it on both panels the moment it is found. No images,
// no fonts, no network: the art is code.

const TAU = Math.PI * 2;
function circ(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function ell(c, x, y, rx, ry, fill, rot = 0) { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); }
function rr(c, x, y, w, h, r, fill) {
  c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill();
}
function line(c, pts, stroke, w = 3, cap = 'round') {
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = cap; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke();
}
function poly(c, pts, fill) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}
function star(c, x, y, r, fill, rot = -Math.PI / 2) {
  c.fillStyle = fill; c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r, a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fill();
}
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function cloud(c, x, y, s, fill) {
  ell(c, x, y, 34 * s, 15 * s, fill); ell(c, x - 24 * s, y + 5 * s, 24 * s, 12 * s, fill);
  ell(c, x + 26 * s, y + 5 * s, 26 * s, 12 * s, fill); ell(c, x + 2 * s, y - 9 * s, 24 * s, 14 * s, fill);
}
function lantern(c, x, y, s, body, glow = true) {
  if (glow) { const g = c.createRadialGradient(x, y, 2, x, y, 34 * s); g.addColorStop(0, 'rgba(255,205,110,.55)'); g.addColorStop(1, 'rgba(255,205,110,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 34 * s, 0, TAU); c.fill(); }
  ell(c, x, y, 13 * s, 16 * s, body);
  c.strokeStyle = 'rgba(90,40,20,.45)'; c.lineWidth = 1.4 * s;
  for (const dx of [-8, -4, 0, 4, 8]) { c.beginPath(); c.ellipse(x, y, Math.max(2, (13 - Math.abs(dx)) * s), 16 * s, 0, 0, TAU); c.stroke(); }
  rr(c, x - 6 * s, y - 20 * s, 12 * s, 5 * s, 2, '#7a3b1e'); rr(c, x - 6 * s, y + 15 * s, 12 * s, 5 * s, 2, '#7a3b1e');
  line(c, [[x, y + 20 * s], [x, y + 30 * s]], '#e8b64c', 2 * s); circ(c, x, y + 33 * s, 3 * s, '#e8b64c');
}
// A sitting cat, the house mascot. opts: scarf, hat, glasses, bow, closed
function cat(c, x, y, s, fur, opts = {}) {
  const dark = opts.dark || 'rgba(60,35,25,.55)';
  // tail
  c.strokeStyle = fur; c.lineWidth = 11 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + 26 * s, y + 34 * s); c.quadraticCurveTo(x + 52 * s, y + 30 * s, x + 48 * s, y + 2 * s); c.stroke();
  line(c, [[x + 50 * s, y + 12 * s], [x + 42 * s, y + 10 * s]], dark, 3 * s);
  ell(c, x, y + 22 * s, 30 * s, 26 * s, fur);               // body
  ell(c, x, y + 30 * s, 17 * s, 17 * s, opts.belly || '#fff3e0');
  tri(c, x - 24 * s, y - 18 * s, x - 20 * s, y - 42 * s, x - 4 * s, y - 28 * s, fur); // ears
  tri(c, x + 24 * s, y - 18 * s, x + 20 * s, y - 42 * s, x + 4 * s, y - 28 * s, fur);
  tri(c, x - 20 * s, y - 24 * s, x - 18 * s, y - 36 * s, x - 9 * s, y - 27 * s, '#f6a8b8');
  tri(c, x + 20 * s, y - 24 * s, x + 18 * s, y - 36 * s, x + 9 * s, y - 27 * s, '#f6a8b8');
  circ(c, x, y - 12 * s, 27 * s, fur);                       // head
  ell(c, x, y - 2 * s, 15 * s, 11 * s, opts.belly || '#fff3e0');
  if (opts.closed) {
    line(c, [[x - 16 * s, y - 16 * s], [x - 7 * s, y - 13 * s]], '#3a2a22', 2.6 * s);
    line(c, [[x + 7 * s, y - 13 * s], [x + 16 * s, y - 16 * s]], '#3a2a22', 2.6 * s);
  } else {
    ell(c, x - 11 * s, y - 16 * s, 3.4 * s, 4.6 * s, '#2c211c'); ell(c, x + 11 * s, y - 16 * s, 3.4 * s, 4.6 * s, '#2c211c');
    circ(c, x - 10 * s, y - 18 * s, 1.3 * s, '#fff'); circ(c, x + 12 * s, y - 18 * s, 1.3 * s, '#fff');
  }
  tri(c, x - 3.4 * s, y - 7 * s, x + 3.4 * s, y - 7 * s, x, y - 3.4 * s, '#e56b8a');
  c.strokeStyle = '#8a5a4a'; c.lineWidth = 1.8 * s;
  c.beginPath(); c.arc(x - 4 * s, y - 3 * s, 4.4 * s, 0.15, Math.PI * 0.85); c.stroke();
  c.beginPath(); c.arc(x + 4 * s, y - 3 * s, 4.4 * s, 0.15, Math.PI * 0.85); c.stroke();
  for (const m of [-1, 1]) for (let i = 0; i < 3; i++)
    line(c, [[x + m * 16 * s, y - (6 - i * 4) * s], [x + m * 34 * s, y - (9 - i * 5) * s]], 'rgba(90,60,45,.5)', 1.4 * s);
  ell(c, x - 17 * s, y + 46 * s, 11 * s, 6 * s, fur); ell(c, x + 17 * s, y + 46 * s, 11 * s, 6 * s, fur); // paws
  if (opts.scarf) {
    rr(c, x - 22 * s, y + 8 * s, 44 * s, 11 * s, 5 * s, opts.scarf);
    rr(c, x + 10 * s, y + 16 * s, 11 * s, 24 * s, 4 * s, opts.scarf);
    line(c, [[x + 12 * s, y + 40 * s], [x + 12 * s, y + 46 * s]], opts.scarf, 2 * s);
    line(c, [[x + 18 * s, y + 40 * s], [x + 18 * s, y + 46 * s]], opts.scarf, 2 * s);
  }
  if (opts.hat) { // sailor / winter cap
    c.fillStyle = opts.hat; c.beginPath(); c.arc(x, y - 30 * s, 24 * s, Math.PI, TAU); c.fill();
    rr(c, x - 26 * s, y - 34 * s, 52 * s, 8 * s, 4 * s, opts.hatBand || '#fff');
    circ(c, x, y - 56 * s, 6 * s, opts.hatBand || '#fff');
  }
  if (opts.bow) {
    tri(c, x + 16 * s, y - 34 * s, x + 34 * s, y - 44 * s, x + 34 * s, y - 24 * s, opts.bow);
    tri(c, x + 16 * s, y - 34 * s, x + 2 * s, y - 44 * s, x + 2 * s, y - 24 * s, opts.bow);
    circ(c, x + 16 * s, y - 34 * s, 4.4 * s, opts.bow);
  }
  if (opts.glasses) {
    c.strokeStyle = '#5a3a22'; c.lineWidth = 2.4 * s;
    c.beginPath(); c.arc(x - 11 * s, y - 16 * s, 9 * s, 0, TAU); c.stroke();
    c.beginPath(); c.arc(x + 11 * s, y - 16 * s, 9 * s, 0, TAU); c.stroke();
    line(c, [[x - 2 * s, y - 17 * s], [x + 2 * s, y - 17 * s]], '#5a3a22', 2.4 * s);
  }
}
function pine(c, x, y, s, col, snow) {
  rr(c, x - 4 * s, y - 14 * s, 8 * s, 16 * s, 2, '#5a3d28');
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 11) * s, top = y - (78 - i * 24) * s, bot = y - (26 - i * 22) * s;
    tri(c, x - w / 2, bot, x + w / 2, bot, x, top, col);
    if (snow) tri(c, x - w * 0.22, top + 16 * s, x + w * 0.22, top + 16 * s, x, top, '#eef6ff');
  }
}
function fish(c, x, y, s, col, dir = 1) {
  ell(c, x, y, 16 * s, 9 * s, col);
  tri(c, x - dir * 14 * s, y, x - dir * 26 * s, y - 10 * s, x - dir * 26 * s, y + 10 * s, col);
  circ(c, x + dir * 9 * s, y - 2 * s, 2.2 * s, '#17303a');
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2 * s;
  c.beginPath(); c.arc(x + dir * 3 * s, y, 7 * s, -1.1, 1.1); c.stroke();
}

/* ---------------- Scene 1 · Harbor Dawn ---------------- */
function drawHarbor(c, D) {
  c.fillStyle = grad(c, 0, 0, 0, 560, [[0, '#2e4a7a'], [0.42, '#e8906a'], [0.58, '#f7c873'], [0.62, '#3f7d8c'], [1, '#1d4e5e']]);
  c.fillRect(0, 0, 560, 560);
  for (const [x, y, r] of [[60, 46, 2], [150, 30, 1.6], [250, 52, 2], [340, 28, 1.5], [520, 120, 1.8], [40, 120, 1.5]])
    circ(c, x, y, r, 'rgba(255,240,200,.8)');
  // sun / moon
  if (D.has('sunmoon')) {
    circ(c, 468, 84, 34, '#f4ecd2'); circ(c, 452, 74, 30, '#41598a');
    star(c, 512, 140, 8, '#ffe9a8');
  } else {
    const g = c.createRadialGradient(468, 84, 6, 468, 84, 78);
    g.addColorStop(0, 'rgba(255,214,120,.95)'); g.addColorStop(0.45, 'rgba(255,170,90,.45)'); g.addColorStop(1, 'rgba(255,170,90,0)');
    c.fillStyle = g; c.beginPath(); c.arc(468, 84, 78, 0, TAU); c.fill();
    circ(c, 468, 84, 34, '#ffd873'); circ(c, 468, 84, 27, '#ffe9a8');
  }
  cloud(c, 150, 78, 1.05, 'rgba(255,214,190,.92)');
  cloud(c, 330, 118, 0.8, 'rgba(255,200,180,.85)');
  if (D.has('cloud')) cloud(c, 238, 52, 0.72, 'rgba(255,226,205,.95)');
  // distant hills + sea sparkle
  poly(c, [[0, 348], [90, 300], [190, 348]], '#33506e'); poly(c, [[380, 348], [480, 306], [560, 348]], '#2c4763');
  c.fillStyle = 'rgba(255,220,150,.5)';
  for (let i = 0; i < 26; i++) { const x = (i * 83) % 540 + 10, y = 356 + ((i * 47) % 92); rr(c, x, y, 16 + (i % 3) * 8, 3, 2, 'rgba(255,220,150,.45)'); }
  // distant fishing boats on the horizon (background detail, both panels)
  for (const [bx, by, bs] of [[226, 340, 0.55], [452, 336, 0.7], [520, 344, 0.45]]) {
    poly(c, [[bx - 20 * bs, by], [bx + 20 * bs, by], [bx + 12 * bs, by + 8 * bs], [bx - 12 * bs, by + 8 * bs]], '#2c4763');
    tri(c, bx, by - 26 * bs, bx, by - 2 * bs, bx + 15 * bs, by - 2 * bs, 'rgba(255,244,220,.85)');
    line(c, [[bx, by - 28 * bs], [bx, by]], '#2c4763', 2);
  }
  // lighthouse rock + tower
  poly(c, [[18, 392], [58, 338], [128, 338], [158, 392]], '#4a4a63');
  poly(c, [[58, 392], [78, 196], [112, 196], [128, 392]], '#f3ead8');
  const stripe = D.has('stripe') ? '#8a5fb0' : '#2e8b9a';
  poly(c, [[72, 252], [117, 252], [121, 292], [68, 292]], stripe);
  poly(c, [[64, 330], [124, 330], [127, 362], [61, 362]], stripe);
  rr(c, 70, 176, 50, 24, 4, '#37415e');
  rr(c, 82, 180, 26, 17, 3, D.has('lamp') ? '#5a6478' : '#ffe28a');
  tri(c, 64, 178, 126, 178, 95, 146, '#c9503c');
  circ(c, 95, 142, 5, '#37415e');
  if (!D.has('beam')) {
    c.fillStyle = 'rgba(255,226,140,.30)';
    poly(c, [[108, 188], [330, 140], [330, 216]], 'rgba(255,226,140,.30)');
    poly(c, [[82, 188], [8, 158], [8, 214]], 'rgba(255,226,140,.22)');
  }
  rr(c, 88, 356, 15, 30, 6, '#6b4630'); circ(c, 99, 372, 2, '#ffd873');
  // keeper's hut
  rr(c, 140, 352, 74, 48, 4, '#e8dcc2'); tri(c, 132, 354, 222, 354, 177, 322, '#b5533c');
  rr(c, 152, 366, 20, 20, 3, D.has('hutwin') ? '#4a5468' : '#ffdf8a');
  line(c, [[162, 366], [162, 386]], '#8a6a4a', 2.4); line(c, [[152, 376], [172, 376]], '#8a6a4a', 2.4);
  rr(c, 188, 368, 16, 32, 3, '#6b4630');
  // big sailboat
  line(c, [[318, 356], [318, 196]], '#5a3d28', 5);
  tri(c, 324, 204, 324, 340, 404, 340, '#fff6e3');
  tri(c, 312, 216, 312, 340, 252, 340, D.has('sail') ? '#f2a65a' : '#fdfbf4');
  if (D.has('patch')) { rr(c, 344, 282, 26, 26, 3, '#e56b8a'); line(c, [[344, 282], [370, 308]], '#fff', 2); line(c, [[370, 282], [344, 308]], '#fff', 2); }
  if (!D.has('flag')) { tri(c, 318, 196, 318, 214, 348, 205, '#e2603a'); }
  poly(c, [[238, 352], [420, 352], [392, 392], [266, 392]], '#8a4a32');
  poly(c, [[238, 352], [420, 352], [412, 366], [248, 366]], D.has('hull') ? '#2e8b9a' : '#e8b64c');
  for (const x of [286, 322, 358]) circ(c, x, 378, 7, '#f7e8c8');
  lantern(c, 404, 322, 0.85, '#e2603a');
  line(c, [[404, 292], [404, 304]], '#5a3d28', 2.4);
  // little rowboat + fisher cat silhouette
  poly(c, [[452, 408], [536, 408], [518, 434], [468, 434]], '#3f6d8c');
  rr(c, 452, 402, 84, 9, 4, '#e8b64c');
  cat(c, 494, 384, 0.62, '#5a5a72', { hat: D.has('fisherhat') ? '#e2603a' : '#f2c14e', hatBand: '#fff3e0' });
  line(c, [[516, 384], [548, 356]], '#6b4630', 3); line(c, [[548, 356], [548, 396]], 'rgba(255,255,255,.75)', 1.6);
  circ(c, 548, 398, 3.4, '#e2603a');
  // buoy
  const buoy = D.has('buoy') ? '#3fae6a' : '#e2483a';
  poly(c, [[222, 424], [244, 424], [238, 452], [228, 452]], buoy);
  rr(c, 224, 434, 18, 7, 2, '#fff'); circ(c, 233, 418, 6, buoy); circ(c, 233, 418, 3, '#ffe28a');
  ell(c, 233, 456, 26, 5, 'rgba(255,255,255,.35)');
  // jumping fish
  if (!D.has('fish')) {
    fish(c, 428, 452, 1.05, '#f2a65a', -1);
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.4;
    c.beginPath(); c.arc(428, 468, 22, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    circ(c, 406, 458, 3, '#dff4ff'); circ(c, 450, 456, 2.6, '#dff4ff');
  }
  // gulls
  const gull = (x, y, s) => { c.strokeStyle = '#f7f2e4'; c.lineWidth = 3 * s; c.lineCap = 'round'; c.beginPath(); c.arc(x - 11 * s, y, 11 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke(); c.beginPath(); c.arc(x + 11 * s, y, 11 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke(); };
  gull(210, 150, 1); gull(392, 96, 0.8); gull(120, 196, 0.7);
  if (D.has('gull')) gull(286, 176, 0.95);
  // dock foreground
  c.fillStyle = '#6e4a30'; c.fillRect(0, 486, 560, 74);
  for (let x = 0; x < 560; x += 56) line(c, [[x, 486], [x, 560]], 'rgba(40,22,12,.5)', 3);
  line(c, [[0, 486], [560, 486]], '#8a5f3c', 6);
  for (const x of [36, 196, 356, 516]) rr(c, x, 462, 16, 40, 3, '#54371f');
  // crates + fruit
  rr(c, 58, 440, 56, 48, 4, '#a9713f'); line(c, [[58, 456], [114, 456]], '#7d5028', 3); line(c, [[58, 472], [114, 472]], '#7d5028', 3);
  const fruit = D.has('fruit') ? '#f28c28' : '#d93b3b';
  for (const [x, y] of [[72, 438], [90, 432], [104, 440]]) { circ(c, x, y, 9, fruit); ell(c, x + 4, y - 10, 6, 3.4, '#3fae6a', -0.5); }
  rr(c, 122, 456, 44, 32, 4, '#96653a'); line(c, [[122, 472], [166, 472]], '#7d5028', 3);
  // rope coil + bucket
  c.strokeStyle = '#d9b878'; c.lineWidth = 5;
  for (const r of [20, 14, 8]) { c.beginPath(); c.ellipse(452, 512, r, r * 0.55, 0, 0, TAU); c.stroke(); }
  poly(c, [[496, 488], [528, 488], [522, 524], [502, 524]], '#7d8aa0');
  rr(c, 494, 484, 36, 8, 3, '#5a6a80');
  if (!D.has('bucketfish')) fish(c, 512, 480, 0.72, '#7fc8d8', 1);
  // hero cat on the dock with a lantern
  lantern(c, 252, 462, 1.05, '#e2603a');
  line(c, [[252, 424], [252, 442]], '#3a2a22', 2.6);
  cat(c, 310, 452, 1.08, '#f2a65a', { scarf: D.has('scarf') ? '#2e8b9a' : '#c93b54', hat: '#37415e', hatBand: '#f2c14e' });
  star(c, 180, 516, 11, '#f28c6a'); circ(c, 180, 516, 3, '#ffd9b8');
  // barrels, bunting and shells dressing the dock (background detail)
  for (const bx of [186, 214]) {
    rr(c, bx, 500, 24, 34, 7, '#8a5f3c');
    line(c, [[bx, 510], [bx + 24, 510]], '#5d3a26', 3); line(c, [[bx, 524], [bx + 24, 524]], '#5d3a26', 3);
    ell(c, bx + 12, 500, 12, 4, '#a9713f');
  }
  c.strokeStyle = 'rgba(255,230,190,.75)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(36, 466); c.quadraticCurveTo(116, 492, 196, 466); c.stroke();
  const dockFlags = ['#e2603a', '#e8b64c', '#2e8b9a', '#e56b8a', '#3fae6a'];
  for (let i = 0; i < 5; i++) {
    const t = 0.1 + i * 0.2, fx = 36 + 160 * t, fy = 466 + 24 * Math.sin(t * Math.PI);
    tri(c, fx - 8, fy, fx + 8, fy, fx, fy + 16, dockFlags[i]);
  }
  for (const [sx, sy] of [[392, 524], [420, 540], [66, 540]]) {
    c.fillStyle = '#f7c8d8'; c.beginPath(); c.arc(sx, sy, 9, Math.PI, TAU); c.closePath(); c.fill();
    line(c, [[sx, sy], [sx, sy - 8]], '#e58bb0', 1.8);
  }
}

/* ---------------- Scene 2 · Cozy Bookshop ---------------- */
function drawBookshop(c, D) {
  c.fillStyle = grad(c, 0, 0, 0, 560, [[0, '#4a3350'], [0.7, '#5d3f4a'], [1, '#3c2a38']]);
  c.fillRect(0, 0, 560, 560);
  // wallpaper dots
  c.fillStyle = 'rgba(255,220,180,.10)';
  for (let y = 24; y < 470; y += 42) for (let x = 22 + ((y / 42) % 2) * 21; x < 560; x += 42) circ(c, x, y, 3, 'rgba(255,220,180,.10)');
  // arched window
  rr(c, 36, 58, 148, 236, 70, '#2c3558'); rr(c, 46, 68, 128, 216, 60, grad(c, 0, 60, 0, 290, [[0, '#26355e'], [1, '#4a5a8a']]));
  if (D.has('winmoon')) { star(c, 128, 116, 17, '#ffe9a8'); star(c, 76, 150, 9, '#fff3c8'); }
  else { circ(c, 128, 114, 21, '#f4ecd2'); circ(c, 117, 106, 18, '#2c3c66'); star(c, 70, 150, 8, '#ffe9a8'); }
  for (const [x, y] of [[66, 96], [92, 190], [150, 176], [64, 238], [140, 240]]) star(c, x, y, 5, 'rgba(255,240,200,.85)');
  poly(c, [[46, 284], [90, 232], [128, 262], [160, 238], [174, 284]], '#1f2c4c');
  line(c, [[110, 68], [110, 284]], '#8a6a4a', 6); line(c, [[46, 178], [174, 178]], '#8a6a4a', 6);
  rr(c, 28, 288, 164, 12, 4, '#7d5636');
  // curtains tied back at the window (background detail)
  poly(c, [[36, 66], [66, 66], [52, 200], [36, 250]], 'rgba(160,60,80,.88)');
  poly(c, [[184, 66], [154, 66], [168, 200], [184, 250]], 'rgba(160,60,80,.88)');
  circ(c, 50, 202, 6, '#e8b64c'); circ(c, 170, 202, 6, '#e8b64c');
  // a garland of paper stars over the shelves (background detail)
  c.strokeStyle = 'rgba(255,230,190,.65)'; c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(356, 40); c.quadraticCurveTo(446, 66, 536, 40); c.stroke();
  for (let i = 0; i < 5; i++) {
    const t = 0.1 + i * 0.2, gx = 356 + 180 * t, gy = 40 + 24 * Math.sin(t * Math.PI);
    star(c, gx, gy + 9, 7, i % 2 ? '#f2c14e' : '#f28bb4');
  }
  // plant on sill
  poly(c, [[66, 288], [94, 288], [88, 262], [72, 262]], '#c9603c');
  for (const [dx, dy, r] of [[-14, -22, -0.7], [0, -30, 0], [14, -22, 0.7], [-7, -34, -0.3], [8, -34, 0.3]])
    ell(c, 80 + dx, 262 + dy, 7, 15, '#3f9e63', r);
  if (D.has('flower')) { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; circ(c, 80 + Math.cos(a) * 8, 222 + Math.sin(a) * 8, 6, '#f28bb4'); } circ(c, 80, 222, 5, '#ffd873'); }
  // bookshelves right
  const shelfCols = ['#c9503c', '#2e8b9a', '#e8b64c', '#7a5fb0', '#3fae6a', '#e56b8a', '#4a7fc9', '#d97b36'];
  rr(c, 352, 52, 188, 318, 8, '#5d3d26'); rr(c, 362, 62, 168, 298, 6, '#6e4a30');
  for (let row = 0; row < 3; row++) {
    const yBase = 150 + row * 104;
    let x = 370;
    for (let i = 0; x < 512; i++) {
      const w = 15 + ((i * 7 + row * 3) % 9), h = 62 + ((i * 11 + row * 5) % 20);
      let col = shelfCols[(i + row * 3) % shelfCols.length];
      if (row === 0 && i === 4 && D.has('bookcol')) col = '#f4ecd2';
      if (!(row === 1 && i === 6 && D.has('bookgap'))) {
        rr(c, x, yBase - h, w, h, 2, col);
        rr(c, x + 3, yBase - h + 8, w - 6, 4, 2, 'rgba(255,244,214,.75)');
        rr(c, x + 3, yBase - 16, w - 6, 4, 2, 'rgba(255,244,214,.55)');
      }
      x += w + 3;
    }
    rr(c, 362, yBase, 168, 10, 3, '#54371f');
  }
  // globe + tiny plant on top shelf area
  circ(c, 492, 330, 24, '#4a9ec9'); ell(c, 484, 322, 11, 7, '#3fae6a', 0.4); ell(c, 502, 338, 9, 6, '#3fae6a', -0.4);
  line(c, [[492, 354], [492, 366]], '#8a6a4a', 5); rr(c, 476, 364, 32, 6, 3, '#8a6a4a');
  if (!D.has('globeflag')) { line(c, [[492, 306], [492, 288]], '#5a3d28', 2.6); tri(c, 492, 288, 492, 300, 510, 294, '#e2603a'); }
  // ladder
  line(c, [[330, 384], [362, 84]], '#8a5f3c', 7); line(c, [[362, 384], [394, 84]], '#8a5f3c', 7);
  for (let i = 0; i < 6; i++) { const t = i / 5; line(c, [[334 + 28 * t, 356 - 248 * t], [366 + 28 * t, 356 - 248 * t]], '#a9713f', 6); }
  // bunting
  c.strokeStyle = 'rgba(255,230,190,.8)'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(196, 44); c.quadraticCurveTo(276, 84, 352, 44); c.stroke();
  const buntCols = ['#e2603a', '#e8b64c', '#2e8b9a', '#e56b8a', '#3fae6a', '#7a5fb0'];
  for (let i = 0; i < 6; i++) {
    const t = 0.08 + i * 0.165, x = 196 + 156 * t, y = 44 + 40 * Math.sin(t * Math.PI) - 4;
    const col = i === 3 && D.has('bunting') ? '#f4ecd2' : buntCols[i];
    tri(c, x - 11, y, x + 11, y, x, y + 24, col);
  }
  // hanging lamp
  line(c, [[272, 0], [272, 92]], '#2c211c', 3.4);
  const lampCol = D.has('lamp') ? '#2e8b9a' : '#e8a13c';
  const g = c.createRadialGradient(272, 128, 4, 272, 128, 96);
  g.addColorStop(0, 'rgba(255,214,130,.5)'); g.addColorStop(1, 'rgba(255,214,130,0)');
  c.fillStyle = g; c.beginPath(); c.arc(272, 128, 96, 0, TAU); c.fill();
  poly(c, [[238, 128], [306, 128], [288, 92], [256, 92]], lampCol);
  circ(c, 272, 132, 11, '#ffe9a8');
  // poster
  rr(c, 214, 158, 96, 122, 6, '#f3e6c8'); rr(c, 222, 166, 80, 106, 4, '#33456e');
  circ(c, 262, 206, 24, '#f2c14e'); // poster cat face
  tri(c, 244, 192, 248, 172, 258, 186, '#f2c14e'); tri(c, 280, 192, 276, 172, 266, 186, '#f2c14e');
  circ(c, 253, 204, 3, '#2c211c'); circ(c, 271, 204, 3, '#2c211c');
  tri(c, 259, 212, 265, 212, 262, 216, '#e56b8a');
  if (D.has('poster')) star(c, 262, 248, 13, '#ffe9a8');
  else { c.strokeStyle = '#ffe9a8'; c.lineWidth = 4; c.beginPath(); c.arc(262, 244, 14, 0.3, Math.PI - 0.3); c.stroke(); }
  // clock
  circ(c, 262, 330, 30, '#f3e6c8'); c.strokeStyle = '#7d5636'; c.lineWidth = 6; c.beginPath(); c.arc(262, 330, 30, 0, TAU); c.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; circ(c, 262 + Math.sin(a) * 23, 330 - Math.cos(a) * 23, 1.8, '#7d5636'); }
  const hourA = D.has('clock') ? 2.4 : -0.7;
  line(c, [[262, 330], [262 + Math.sin(hourA) * 15, 330 - Math.cos(hourA) * 15]], '#3a2a22', 4.4);
  line(c, [[262, 330], [262 + Math.sin(0.9) * 21, 330 - Math.cos(0.9) * 21]], '#3a2a22', 3);
  circ(c, 262, 330, 3.4, '#c9503c');
  // floor + rug
  c.fillStyle = '#4a3226'; c.fillRect(0, 470, 560, 90);
  for (let x = 0; x < 560; x += 70) line(c, [[x, 470], [x - 18, 560]], 'rgba(20,12,8,.45)', 3);
  ell(c, 252, 508, 196, 44, D.has('rug') ? '#2e6d7a' : '#8a3b4e');
  ell(c, 252, 508, 168, 35, D.has('rug') ? '#3f8b9a' : '#a34a5e');
  for (let i = 0; i < 9; i++) star(c, 118 + i * 34, 508 + (i % 2 ? 9 : -9), 6, 'rgba(255,230,180,.8)');
  // armchair + reading cat
  rr(c, 150, 356, 128, 104, 26, '#7a4a6e'); rr(c, 138, 396, 34, 66, 16, '#8a567e'); rr(c, 256, 396, 34, 66, 16, '#8a567e');
  rr(c, 166, 420, 96, 34, 14, D.has('cushion') ? '#e8b64c' : '#c9607a');
  cat(c, 214, 388, 1.02, '#8a8aa8', { glasses: !D.has('glasses'), bow: '#e56b8a' });
  // open book in paws
  poly(c, [[178, 438], [214, 428], [214, 462], [178, 470]], '#fff6e3');
  poly(c, [[250, 438], [214, 428], [214, 462], [250, 470]], '#fdf0d2');
  line(c, [[214, 428], [214, 462]], '#c9b088', 2.4);
  for (let i = 0; i < 3; i++) { line(c, [[186, 442 + i * 8], [206, 438 + i * 8]], '#b09a78', 2); line(c, [[222, 438 + i * 8], [242, 442 + i * 8]], '#b09a78', 2); }
  if (D.has('bookstar')) star(c, 232, 450, 7, '#e8a13c');
  // side table, teapot, steam
  ell(c, 96, 436, 52, 10, '#6e4a30'); rr(c, 90, 436, 12, 52, 4, '#54371f');
  ell(c, 84, 420, 24, 17, '#2e8b9a'); circ(c, 84, 402, 6, '#256d7a');
  poly(c, [[104, 414], [124, 402], [108, 428]], '#2e8b9a');
  c.strokeStyle = '#256d7a'; c.lineWidth = 5; c.beginPath(); c.arc(62, 418, 12, Math.PI * 0.6, Math.PI * 1.55); c.stroke();
  if (!D.has('steam')) {
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.lineCap = 'round';
    for (const dx of [-7, 5]) { c.beginPath(); c.moveTo(84 + dx, 394); c.quadraticCurveTo(78 + dx, 380, 86 + dx, 368); c.stroke(); }
  }
  rr(c, 116, 424, 22, 14, 4, '#e56b8a'); ell(c, 127, 424, 11, 4, '#8a4a32');
  // book stack on floor
  const stack = [['#c9503c', 404, 492, 74], ['#2e8b9a', 412, 472, 62], ['#e8b64c', 420, 454, 50]];
  for (const [col, x, y, w] of stack) { rr(c, x, y, w, 20, 4, col); rr(c, x + 6, y + 4, w - 14, 12, 2, '#fff6e3'); }
  lantern(c, 500, 452, 0.95, '#e56b8a');
  // sleeping kitten on rug
  ell(c, 330, 506, 30, 15, '#f2a65a'); circ(c, 356, 498, 15, '#f2a65a');
  tri(c, 346, 488, 348, 476, 354, 486, '#f2a65a'); tri(c, 364, 488, 366, 476, 358, 486, '#f2a65a');
  line(c, [[348, 498], [354, 498]], '#3a2a22', 2.2); line(c, [[360, 498], [366, 498]], '#3a2a22', 2.2);
  // paw prints wandering across the floorboards (background detail)
  for (const [px, py, pr] of [[52, 512, 0.4], [84, 528, -0.3], [116, 514, 0.4], [452, 530, -0.3], [484, 516, 0.4]]) {
    ell(c, px, py, 6, 4.6, 'rgba(255,220,190,.34)', pr);
    for (const dx of [-6, 0, 6]) circ(c, px + dx, py - 7, 2.2, 'rgba(255,220,190,.34)');
  }
  // little framed prints on the wall by the clock (background detail)
  rr(c, 196, 300, 34, 42, 4, '#7d5636'); rr(c, 200, 304, 26, 34, 3, '#33456e');
  circ(c, 213, 318, 7, '#f4ecd2'); star(c, 213, 332, 5, '#ffe9a8');
  rr(c, 300, 306, 30, 36, 4, '#7d5636'); rr(c, 304, 310, 22, 28, 3, '#5d3f4a');
  fish(c, 315, 324, 0.62, '#7fd8f2');
  c.fillStyle = '#cfc6f2'; c.font = 'bold 17px Trebuchet MS, sans-serif';
  c.fillText('z', 378, 484); c.font = 'bold 13px Trebuchet MS, sans-serif'; c.fillText('z', 390, 472);
}

/* ---------------- Scene 3 · Snowy Camp ---------------- */
function drawSnow(c, D) {
  c.fillStyle = grad(c, 0, 0, 0, 560, [[0, '#141c3e'], [0.55, '#2c3c66'], [0.72, '#5a7aa8'], [1, '#dfeaf8']]);
  c.fillRect(0, 0, 560, 560);
  for (let i = 0; i < 46; i++) circ(c, (i * 97) % 548 + 6, (i * 53) % 240 + 10, i % 5 ? 1.5 : 2.4, 'rgba(255,248,225,.9)');
  // aurora
  const aurora = (col, off) => {
    c.fillStyle = col; c.beginPath(); c.moveTo(-10, 92 + off);
    c.bezierCurveTo(140, 30 + off, 300, 130 + off, 570, 52 + off);
    c.lineTo(570, 96 + off); c.bezierCurveTo(320, 168 + off, 150, 74 + off, -10, 132 + off);
    c.closePath(); c.fill();
  };
  aurora('rgba(80,230,170,.34)', 0);
  if (!D.has('aurora')) aurora('rgba(190,120,255,.26)', 34);
  // moon
  if (D.has('moon')) { circ(c, 78, 82, 30, '#f4ecd2'); circ(c, 64, 72, 26, '#1c2750'); }
  else { circ(c, 78, 82, 30, '#f7efda'); circ(c, 66, 72, 6, '#e3d5b4'); circ(c, 90, 94, 4.4, '#e3d5b4'); circ(c, 84, 66, 3.4, '#e3d5b4'); }
  if (D.has('bigstar')) star(c, 486, 66, 15, '#ffe9a8');
  // mountains
  poly(c, [[-10, 356], [110, 218], [230, 356]], '#46598a'); poly(c, [[72, 262], [110, 218], [148, 262], [126, 252], [110, 266], [94, 252]], '#eef6ff');
  poly(c, [[330, 356], [452, 226], [570, 356]], '#3c4f7e'); poly(c, [[416, 268], [452, 226], [488, 268], [468, 258], [452, 272], [436, 258]], '#eef6ff');
  // snow field
  c.fillStyle = grad(c, 0, 340, 0, 560, [[0, '#e8f2fc'], [1, '#c4daf2']]); c.fillRect(0, 348, 560, 212);
  ell(c, 110, 392, 150, 30, '#f2f8ff'); ell(c, 470, 404, 140, 32, '#eef6ff');
  // pines
  pine(c, 44, 400, 1.25, '#1f4d4a', true); pine(c, 104, 416, 0.95, '#27635c', !D.has('pinesnow'));
  pine(c, 512, 412, 1.15, '#1f4d4a', true); pine(c, 462, 392, 0.8, '#27635c', true);
  // a low fence marching through the drifts (background detail)
  for (const fx of [8, 140, 404, 532]) rr(c, fx, 420, 8, 42, 3, '#6b4630');
  line(c, [[4, 434], [150, 434]], '#7d5636', 5); line(c, [[4, 450], [150, 450]], '#7d5636', 5);
  line(c, [[400, 434], [548, 434]], '#7d5636', 5); line(c, [[400, 450], [548, 450]], '#7d5636', 5);
  // owl on branch
  line(c, [[452, 300], [520, 286]], '#4a3524', 7);
  ell(c, 492, 272, 17, 21, '#8a6a4a'); ell(c, 492, 280, 11, 13, '#e8d8b8');
  tri(c, 478, 258, 482, 246, 488, 256, '#8a6a4a'); tri(c, 506, 258, 502, 246, 496, 256, '#8a6a4a');
  if (D.has('owl')) { line(c, [[480, 268], [488, 268]], '#2c211c', 2.6); line(c, [[496, 268], [504, 268]], '#2c211c', 2.6); }
  else { circ(c, 484, 268, 5, '#fff'); circ(c, 500, 268, 5, '#fff'); circ(c, 484, 268, 2.6, '#2c211c'); circ(c, 500, 268, 2.6, '#2c211c'); }
  tri(c, 489, 274, 495, 274, 492, 279, '#e8a13c');
  // cabin
  rr(c, 176, 330, 196, 118, 6, '#7a4a30');
  for (let y = 348; y < 448; y += 18) line(c, [[176, y], [372, y]], 'rgba(50,28,16,.45)', 3);
  poly(c, [[158, 336], [390, 336], [340, 276], [208, 276]], '#5d3a26');
  poly(c, [[158, 336], [390, 336], [372, 318], [176, 318]], '#f2f8ff');
  poly(c, [[208, 276], [340, 276], [372, 318], [176, 318]], 'rgba(242,248,255,.92)');
  rr(c, 322, 238, 26, 48, 3, '#6a6a7a'); rr(c, 318, 232, 34, 10, 3, '#f2f8ff');
  if (!D.has('smoke')) for (const [x, y, r] of [[338, 218, 10], [350, 196, 13], [366, 172, 16]]) circ(c, x, y, r, 'rgba(240,246,255,.85)');
  else for (const [x, y, r] of [[338, 218, 10]]) circ(c, x, y, r, 'rgba(240,246,255,.85)');
  // cabin windows + door + wreath
  for (const x of [198, 312]) {
    const lit = !(x === 312 && D.has('cabinwin'));
    rr(c, x, 356, 40, 42, 5, lit ? '#ffd873' : '#33415e');
    line(c, [[x + 20, 356], [x + 20, 398]], '#5d3a26', 4); line(c, [[x, 377], [x + 40, 377]], '#5d3a26', 4);
    rr(c, x - 3, 398, 46, 7, 3, '#f2f8ff');
  }
  rr(c, 256, 362, 38, 86, 8, '#4a6d5a'); circ(c, 286, 406, 3.4, '#ffd873');
  c.strokeStyle = '#2e7d4f'; c.lineWidth = 7; c.beginPath(); c.arc(275, 386, 13, 0, TAU); c.stroke();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; circ(c, 275 + Math.cos(a) * 13, 386 + Math.sin(a) * 13, 3, '#e2483a'); }
  if (!D.has('wreathbow')) { tri(c, 275, 402, 262, 410, 264, 396, '#e2483a'); tri(c, 275, 402, 288, 410, 286, 396, '#e2483a'); }
  // string lights along roof
  c.strokeStyle = 'rgba(40,30,20,.7)'; c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(166, 340); c.quadraticCurveTo(274, 368, 382, 340); c.stroke();
  const bulbCols = ['#e2483a', '#ffd873', '#3fae6a', '#4a9ec9', '#e56b8a', '#ffd873', '#e2483a'];
  for (let i = 0; i < 7; i++) {
    const t = 0.06 + i * 0.147, x = 166 + 216 * t, y = 340 + 26 * Math.sin(t * Math.PI);
    const col = i === 3 && D.has('bulb') ? '#f4ecd2' : bulbCols[i];
    circ(c, x, y + 6, 5.4, col); circ(c, x - 1.6, y + 4, 1.7, 'rgba(255,255,255,.85)');
  }
  // tent right
  tri(c, 404, 462, 512, 462, 458, 386, D.has('tent') ? '#2e8b9a' : '#e07b39');
  tri(c, 434, 462, 482, 462, 458, 410, '#7a3b1e');
  tri(c, 458, 410, 482, 462, 458, 462, '#f2c14e');
  line(c, [[458, 386], [458, 368]], '#5a3d28', 3);
  if (!D.has('tentflag')) tri(c, 458, 368, 458, 380, 478, 374, '#e2483a');
  // snowman left
  circ(c, 96, 466, 34, '#f7fbff'); circ(c, 96, 412, 24, '#f7fbff'); circ(c, 96, 372, 17, '#f7fbff');
  rr(c, 76, 340, 40, 8, 3, '#2c3558'); rr(c, 84, 316, 24, 26, 3, '#2c3558'); rr(c, 84, 334, 24, 7, 2, '#c93b54');
  circ(c, 90, 368, 2.6, '#2c211c'); circ(c, 102, 368, 2.6, '#2c211c');
  tri(c, 96, 374, 122, 379, 96, 382, '#f28c28');
  for (const y of [404, 420, 452, 470]) circ(c, 96, y, 3.2, '#2c3558');
  line(c, [[76, 408], [44, 384]], '#6b4630', 4.4); line(c, [[116, 408], [146, 388]], '#6b4630', 4.4);
  rr(c, 78, 386, 36, 10, 5, D.has('snowmanscarf') ? '#2e8b9a' : '#c93b54');
  rr(c, 102, 394, 10, 26, 4, D.has('snowmanscarf') ? '#2e8b9a' : '#c93b54');
  // lantern post + sled with cat + gift
  rr(c, 146, 420, 7, 66, 3, '#37415e');
  lantern(c, 150, 402, 0.92, D.has('postlamp') ? '#2e8b9a' : '#e2603a');
  poly(c, [[196, 512], [330, 512], [316, 528], [210, 528]], '#b5533c');
  line(c, [[200, 532], [334, 532]], '#7d8aa0', 5); line(c, [[334, 532], [348, 520]], '#7d8aa0', 5);
  cat(c, 248, 462, 0.98, '#f4f0e8', { scarf: '#c93b54', hat: '#2e6d7a', hatBand: '#fff', dark: 'rgba(90,90,110,.5)' });
  rr(c, 296, 472, 40, 36, 4, D.has('gift') ? '#7a5fb0' : '#2e8b9a');
  line(c, [[316, 472], [316, 508]], '#ffd873', 6); line(c, [[296, 490], [336, 490]], '#ffd873', 6);
  ell(c, 306, 466, 9, 6, '#ffd873', -0.5); ell(c, 326, 466, 9, 6, '#ffd873', 0.5);
  // footprints (the twin's extra pair is drawn after the frozen pond below,
  // which would otherwise paint over it)
  ell(c, 380, 516, 9, 5, 'rgba(140,170,210,.65)', 0.4); ell(c, 404, 528, 9, 5, 'rgba(140,170,210,.65)', 0.4);
  // icicles under the cabin eaves (background detail)
  for (let i = 0; i < 9; i++) {
    const ix = 172 + i * 26, il = 12 + (i % 3) * 7;
    tri(c, ix, 338, ix + 7, 338, ix + 3.5, 338 + il, 'rgba(210,235,255,.92)');
  }
  // a stack of snowballs ready for trouble (background detail)
  circ(c, 386, 496, 15, '#f7fbff'); circ(c, 414, 500, 12, '#f7fbff'); circ(c, 400, 478, 11, '#f7fbff');
  // a frozen pond catching the aurora (background detail)
  ell(c, 478, 522, 66, 20, '#a8cdea'); ell(c, 478, 520, 54, 15, '#c4e2f7');
  line(c, [[440, 518], [486, 524]], 'rgba(255,255,255,.8)', 2.4);
  line(c, [[470, 512], [512, 518]], 'rgba(120,230,190,.55)', 3);
  // the twin's extra footprints continue the trail onto the pond ice
  if (D.has('prints')) { ell(c, 430, 516, 9, 5, 'rgba(140,170,210,.65)', 0.4); ell(c, 454, 528, 9, 5, 'rgba(140,170,210,.65)', 0.4); }
  // falling snow
  for (let i = 0; i < 38; i++) circ(c, (i * 71 + 30) % 552, (i * 43 + 18) % 540, i % 4 ? 2 : 3.2, 'rgba(255,255,255,.85)');
}

/* ---------------- Scene 4 · Aquarium Day ---------------- */
function drawAqua(c, D) {
  c.fillStyle = grad(c, 0, 0, 0, 560, [[0, '#3fa8c9'], [0.45, '#1d6d96'], [1, '#0e3d63']]);
  c.fillRect(0, 0, 560, 560);
  // light rays
  for (const x of [70, 210, 360, 490]) poly(c, [[x, 0], [x + 54, 0], [x + 108, 420], [x + 26, 420]], 'rgba(200,240,255,.10)');
  // far-off fish silhouettes and drifting plankton (background detail)
  for (const [fx, fy, fs] of [[70, 210, 0.8], [492, 300, 0.7], [420, 170, 0.55], [120, 60, 0.6]])
    fish(c, fx, fy, fs, 'rgba(16,70,100,.45)', fx > 280 ? -1 : 1);
  for (let i = 0; i < 34; i++)
    circ(c, (i * 83 + 24) % 544, (i * 61 + 30) % 440, i % 4 ? 1.6 : 2.6, 'rgba(210,245,255,.4)');
  // sandy floor
  c.fillStyle = grad(c, 0, 470, 0, 560, [[0, '#e8d29a'], [1, '#c9a86a']]);
  c.beginPath(); c.moveTo(0, 492); c.quadraticCurveTo(150, 462, 300, 486); c.quadraticCurveTo(450, 508, 560, 482); c.lineTo(560, 560); c.lineTo(0, 560); c.closePath(); c.fill();
  for (const [x, y] of [[70, 522], [210, 536], [360, 524], [500, 538]]) ell(c, x, y, 26, 6, 'rgba(160,120,70,.35)');
  // seaweed
  const weed = (x, h, col) => {
    c.strokeStyle = col; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, 510); c.bezierCurveTo(x - 16, 510 - h * 0.4, x + 16, 510 - h * 0.7, x - 4, 510 - h); c.stroke();
    c.lineWidth = 6; c.beginPath(); c.moveTo(x + 14, 510); c.bezierCurveTo(x + 26, 510 - h * 0.3, x + 2, 510 - h * 0.55, x + 16, 510 - h * 0.78); c.stroke();
  };
  weed(36, 150, '#2e9e6b'); weed(524, 176, '#27875c'); weed(452, 104, '#35b57c');
  if (D.has('weedflower')) { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; circ(c, 32 + Math.cos(a) * 8, 352 + Math.sin(a) * 8, 6, '#f28bb4'); } circ(c, 32, 352, 4.6, '#ffd873'); }
  // coral left + right
  const coral = (x, y, s, col) => {
    c.strokeStyle = col; c.lineCap = 'round';
    for (const [dx, dy, w] of [[0, -64, 13], [-26, -44, 10], [26, -48, 10], [-40, -24, 8], [42, -26, 8]]) {
      c.lineWidth = w * s; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + dx * 0.4 * s, y + dy * 0.6 * s, x + dx * s, y + dy * s); c.stroke();
      circ(c, x + dx * s, y + dy * s, w * 0.55 * s, col);
    }
  };
  coral(86, 512, 1, D.has('coral') ? '#b07fe8' : '#f2789a');
  coral(486, 518, 0.85, '#f28c6a');
  // jellyfish
  const jelly = (x, y, s, col) => {
    c.fillStyle = col; c.beginPath(); c.arc(x, y, 26 * s, Math.PI, TAU); c.quadraticCurveTo(x + 13 * s, y + 10 * s, x, y + 6 * s); c.quadraticCurveTo(x - 13 * s, y + 10 * s, x - 26 * s, y); c.fill();
    c.strokeStyle = col; c.lineWidth = 3.4 * s; c.lineCap = 'round';
    for (const dx of [-16, -6, 5, 15]) { c.beginPath(); c.moveTo(x + dx * s, y + 8 * s); c.bezierCurveTo(x + (dx - 7) * s, y + 26 * s, x + (dx + 7) * s, y + 38 * s, x + dx * s, y + 54 * s); c.stroke(); }
    circ(c, x - 8 * s, y - 8 * s, 2.6 * s, '#17303a'); circ(c, x + 8 * s, y - 8 * s, 2.6 * s, '#17303a');
    c.strokeStyle = '#17303a'; c.lineWidth = 2 * s; c.beginPath(); c.arc(x, y - 2 * s, 6 * s, 0.2, Math.PI - 0.2); c.stroke();
  };
  jelly(452, 96, 1.05, D.has('jelly') ? '#7fd8f2' : '#f2a8d8');
  jelly(356, 64, 0.66, '#c9a8f2');
  // fish school
  fish(c, 238, 92, 0.95, '#f2c14e'); fish(c, 292, 122, 0.8, '#f28c6a'); fish(c, 196, 132, 0.75, '#7fd8f2');
  fish(c, 330, 84, 0.7, '#f2789a'); fish(c, 150, 92, 0.66, '#a8e88a');
  if (D.has('schoolfish')) fish(c, 262, 158, 0.9, '#f2c14e');
  if (D.has('fishcol')) fish(c, 292, 122, 0.8, '#3fae6a');
  // turtle
  ell(c, 392, 252, 58, 40, '#3f9e63');
  ell(c, 392, 246, 46, 31, '#57b57c');
  for (const [x, y, r] of [[368, 232, 11], [398, 226, 13], [422, 244, 10], [382, 258, 10], [410, 262, 9]])
    circ(c, x, y, r, D.has('turtle') && x === 398 ? '#f2c14e' : '#2e7d4f');
  circ(c, 458, 238, 17, '#7cc98f'); circ(c, 464, 234, 3, '#17303a');
  c.strokeStyle = '#2e7d4f'; c.lineWidth = 2.4; c.beginPath(); c.arc(462, 242, 7, 0.2, Math.PI * 0.8); c.stroke();
  ell(c, 352, 288, 20, 9, '#57b57c', 0.6); ell(c, 430, 290, 20, 9, '#57b57c', -0.6);
  ell(c, 344, 222, 17, 8, '#57b57c', -0.7);
  // octopus
  ell(c, 150, 392, 42, 38, '#b07fe8');
  for (let i = 0; i < 5; i++) {
    const x = 118 + i * 16;
    c.strokeStyle = '#b07fe8'; c.lineWidth = 11; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, 420); c.quadraticCurveTo(x - 8, 444, x + (i % 2 ? 12 : -12), 452); c.stroke();
    circ(c, x + (i % 2 ? 12 : -12), 452, 5, '#c9a0f2');
  }
  circ(c, 134, 388, 5, '#fff'); circ(c, 166, 388, 5, '#fff');
  circ(c, 134, 388, 2.8, '#241a33'); circ(c, 166, 388, 2.8, '#241a33');
  ell(c, 122, 404, 8, 5, 'rgba(242,139,180,.8)'); ell(c, 178, 404, 8, 5, 'rgba(242,139,180,.8)');
  c.strokeStyle = '#4a2d6e'; c.lineWidth = 2.6; c.beginPath(); c.arc(150, 400, 9, 0.2, Math.PI - 0.2); c.stroke();
  if (!D.has('octohat')) { poly(c, [[124, 362], [176, 362], [162, 330], [138, 330]], '#37415e'); rr(c, 118, 358, 64, 10, 4, '#f2c14e'); circ(c, 150, 344, 6, '#ffd873'); }
  else { star(c, 150, 348, 12, '#ffd873'); }
  // cat submarine
  ell(c, 268, 330, 96, 46, '#f2c14e');
  ell(c, 268, 344, 96, 32, '#e0a83a');
  tri(c, 178, 330, 140, 300, 140, 360, '#e07b39');
  rr(c, 248, 272, 44, 26, 8, '#e0a83a');
  line(c, [[270, 272], [270, 244]], '#8a6a4a', 6);
  if (!D.has('periscope')) { line(c, [[270, 244], [296, 244]], '#8a6a4a', 7); rr(c, 292, 234, 12, 18, 3, '#5a6a80'); }
  for (const x of [222, 268, 314]) { circ(c, x, 326, 19, '#bfe8f7'); c.strokeStyle = '#8a6a2a'; c.lineWidth = 5; c.beginPath(); c.arc(x, 326, 19, 0, TAU); c.stroke(); }
  // cat face in middle porthole
  circ(c, 268, 330, 15, '#f2a65a');
  tri(c, 256, 320, 258, 308, 264, 318, '#f2a65a'); tri(c, 280, 320, 278, 308, 272, 318, '#f2a65a');
  circ(c, 262, 328, 2.2, '#2c211c'); circ(c, 274, 328, 2.2, '#2c211c');
  tri(c, 266, 334, 270, 334, 268, 337, '#e56b8a');
  fish(c, 222, 326, 0.55, '#f2789a'); star(c, 314, 326, 9, '#f28c6a');
  circ(c, 356, 336, 9, D.has('sublight') ? '#5a6a80' : '#ffe28a');
  if (!D.has('sublight')) poly(c, [[362, 330], [452, 306], [452, 362], [362, 344]], 'rgba(255,226,140,.26)');
  for (let i = 0; i < 4; i++) circ(c, 206 + i * 40, 362, 3.4, '#8a6a2a');
  // treasure chest
  rr(c, 356, 452, 92, 52, 6, '#7a4a30');
  c.fillStyle = '#8a5a38'; c.beginPath(); c.arc(402, 454, 46, Math.PI, TAU); c.fill();
  rr(c, 356, 448, 92, 10, 3, '#5d3a26'); rr(c, 394, 412, 16, 92, 3, '#e8b64c');
  rr(c, 390, 452, 24, 26, 5, '#f2c14e'); circ(c, 402, 464, 5, '#7a4a10');
  if (!D.has('gems')) {
    circ(c, 368, 444, 8, '#e2483a'); circ(c, 388, 436, 7, '#3fae6a'); circ(c, 420, 438, 8, '#4a9ec9'); circ(c, 438, 446, 7, '#b07fe8');
    for (const [x, y] of [[362, 486], [448, 492], [402, 514]]) circ(c, x, y, 7, '#f2c14e');
  }
  // anchor + rope
  c.strokeStyle = '#4a5a6e'; c.lineWidth = 8; c.lineCap = 'round';
  line(c, [[96, 150], [96, 226]], '#4a5a6e', 8); line(c, [[70, 172], [122, 172]], '#4a5a6e', 7);
  c.beginPath(); c.arc(96, 202, 34, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
  tri(c, 58, 196, 78, 190, 70, 212, '#4a5a6e'); tri(c, 134, 196, 114, 190, 122, 212, '#4a5a6e');
  circ(c, 96, 140, 11, 'rgba(0,0,0,0)'); c.strokeStyle = '#4a5a6e'; c.lineWidth = 6; c.beginPath(); c.arc(96, 140, 11, 0, TAU); c.stroke();
  if (!D.has('rope')) {
    c.strokeStyle = '#d9b878'; c.lineWidth = 4.4;
    c.beginPath(); c.moveTo(96, 132); c.bezierCurveTo(70, 96, 130, 76, 104, 40); c.stroke();
  }
  // starfish + shell + pearl
  star(c, 262, 512, 20, D.has('starfish') ? '#b07fe8' : '#f28c6a', -Math.PI / 2 + 0.3);
  circ(c, 262, 512, 4.4, '#ffd9b8');
  c.fillStyle = '#f7c8d8'; c.beginPath(); c.arc(316, 528, 20, Math.PI, TAU); c.closePath(); c.fill();
  for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) line(c, [[316, 528], [316 + Math.sin(a) * 19, 528 - Math.cos(a) * 19]], '#e58bb0', 2.4);
  if (!D.has('pearl')) circ(c, 316, 514, 7, '#fff8ee');
  // bubbles
  const bubble = (x, y, r) => { c.strokeStyle = 'rgba(220,245,255,.85)'; c.lineWidth = 2.2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); circ(c, x - r * 0.35, y - r * 0.35, r * 0.22, 'rgba(255,255,255,.9)'); };
  for (const [x, y, r] of [[128, 300, 7], [142, 268, 5], [120, 240, 4], [330, 210, 6], [346, 182, 4.4], [500, 220, 6], [514, 192, 4], [66, 96, 5]])
    bubble(x, y, r);
  if (D.has('bubbles')) { bubble(196, 226, 11); bubble(214, 196, 8); bubble(188, 172, 6); }
  // small crab
  ell(c, 150, 522, 20, 13, '#e2603a');
  circ(c, 128, 508, 10, '#e2603a'); circ(c, 172, 508, 10, '#e2603a');
  circ(c, 143, 514, 3, '#2c211c'); circ(c, 157, 514, 3, '#2c211c');
  for (const m of [-1, 1]) for (let i = 0; i < 3; i++)
    line(c, [[150 + m * 18, 524 + i * 4], [150 + m * (34 + i * 4), 532 + i * 5]], '#c9503c', 3.6);
  // anemone, pebbles and a message bottle on the sand (background detail)
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.32;
    line(c, [[196, 500], [196 + Math.cos(a) * 20, 500 + Math.sin(a) * 20]], '#c97fe8', 4.4);
    circ(c, 196 + Math.cos(a) * 20, 500 + Math.sin(a) * 20, 3.4, '#e8b8f7');
  }
  for (const [px, py, pr] of [[96, 544, 10], [330, 548, 8], [470, 546, 11], [40, 520, 7]])
    ell(c, px, py, pr, pr * 0.55, '#b8a888');
  rr(c, 496, 478, 44, 17, 8, 'rgba(90,180,150,.75)');
  rr(c, 534, 482, 14, 9, 3, 'rgba(90,180,150,.75)');
  rr(c, 504, 483, 26, 7, 3, 'rgba(255,246,227,.85)');
}

/* ---------------- Scene 5 · Night Market ---------------- */
function drawMarket(c, D) {
  c.fillStyle = grad(c, 0, 0, 0, 560, [[0, '#171036'], [0.5, '#3a2358'], [0.74, '#6e3358'], [0.78, '#2c2145'], [1, '#1d1736']]);
  c.fillRect(0, 0, 560, 560);
  for (let i = 0; i < 52; i++) circ(c, (i * 89 + 14) % 548, (i * 47 + 8) % 190, i % 5 ? 1.5 : 2.4, 'rgba(255,244,210,.85)');
  // moon that becomes a star
  if (D.has('moonstar')) { star(c, 74, 74, 24, '#ffe9a8'); star(c, 104, 104, 9, '#fff3c8'); }
  else {
    circ(c, 74, 74, 27, '#f7efda'); circ(c, 61, 64, 23, '#241845');
    circ(c, 86, 88, 4, '#e3d5b4'); star(c, 112, 52, 7, '#ffe9a8');
  }
  // rooftops with lit windows behind the stalls
  for (const [bx, bw, bh] of [[0, 120, 150], [128, 104, 118], [330, 112, 136], [448, 112, 158]]) {
    rr(c, bx, 330 - bh, bw, bh + 110, 4, '#241a44');
    tri(c, bx - 6, 332 - bh, bx + bw + 6, 332 - bh, bx + bw / 2, 296 - bh, '#1a1236');
    for (let wy = 348 - bh; wy < 318; wy += 34)
      for (let wx = bx + 16; wx < bx + bw - 12; wx += 32)
        if ((wx * 7 + wy * 3) % 5) rr(c, wx, wy, 14, 18, 2, 'rgba(255,205,110,.75)');
  }
  // string lights sagging over the street; one bulb can turn cream
  const bulbs = [[20, 42], [64, 58], [108, 66], [152, 66], [196, 58], [240, 44],
    [320, 44], [364, 58], [408, 66], [452, 66], [496, 58], [540, 42]];
  c.strokeStyle = 'rgba(20,12,30,.85)'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(0, 34); c.quadraticCurveTo(140, 84, 280, 36); c.stroke();
  c.beginPath(); c.moveTo(280, 36); c.quadraticCurveTo(420, 84, 560, 34); c.stroke();
  const bulbCols = ['#ff8a5c', '#ffd873', '#f28bb4', '#7fd8f2', '#a8e88a', '#ffb36b'];
  bulbs.forEach(([bx, by], i) => {
    const col = bx === 196 && D.has('stringbulb') ? '#f4ecd2' : bulbCols[i % bulbCols.length];
    const g = c.createRadialGradient(bx, by + 8, 1, bx, by + 8, 17);
    g.addColorStop(0, 'rgba(255,214,130,.55)'); g.addColorStop(1, 'rgba(255,214,130,0)');
    c.fillStyle = g; c.beginPath(); c.arc(bx, by + 8, 17, 0, TAU); c.fill();
    line(c, [[bx, by], [bx, by + 5]], '#1a1236', 2.4);
    circ(c, bx, by + 10, 5.6, col); circ(c, bx - 1.8, by + 8, 1.7, 'rgba(255,255,255,.9)');
  });
  // fireflies drifting by the noodle stall; the twin gets a whole extra swarm
  for (const [fx, fy] of [[36, 150], [128, 128], [430, 140], [520, 176]])
    circ(c, fx, fy, 2.6, 'rgba(255,240,160,.9)');
  if (D.has('fireflies'))
    for (const [fx, fy] of [[138, 140], [156, 152], [146, 164], [164, 138], [132, 158]])
      circ(c, fx, fy, 3.4, '#fff0a0');
  // the great lantern over the middle stall; it can swap red for teal
  line(c, [[280, 36], [280, 72]], '#1a1236', 3);
  lantern(c, 280, 108, 1.55, D.has('biglantern') ? '#2e9e9a' : '#e2483a');
  // a cat balloon that only the twin brought along
  if (D.has('balloon')) {
    line(c, [[502, 148], [486, 196]], 'rgba(255,240,210,.8)', 1.8);
    circ(c, 502, 118, 27, '#f28bb4');
    tri(c, 484, 100, 488, 80, 498, 96, '#f28bb4'); tri(c, 520, 100, 516, 80, 506, 96, '#f28bb4');
    circ(c, 493, 114, 3, '#3a1d2e'); circ(c, 511, 114, 3, '#3a1d2e');
    tri(c, 499, 122, 505, 122, 502, 126, '#c93b54');
    ell(c, 486, 124, 6, 4, 'rgba(255,255,255,.55)'); ell(c, 518, 124, 6, 4, 'rgba(255,255,255,.55)');
  }
  // stall frames: posts, counters, scalloped awnings
  const stall = (cx, awnA, awnB) => {
    rr(c, cx - 76, 224, 9, 206, 3, '#5d3a26'); rr(c, cx + 67, 224, 9, 206, 3, '#5d3a26');
    rr(c, cx - 82, 352, 164, 78, 6, '#7a4a30');
    rr(c, cx - 88, 342, 176, 16, 5, '#96653a');
    for (let i = 0; i < 6; i++) line(c, [[cx - 70 + i * 28, 366], [cx - 70 + i * 28, 424]], 'rgba(50,28,16,.4)', 3);
    for (let i = 0; i < 8; i++) {
      const ax = cx - 88 + i * 22;
      poly(c, [[ax, 196], [ax + 22, 196], [ax + 26, 232], [ax - 4, 232]], i % 2 ? awnB : awnA);
      ell(c, ax + 11, 232, 11, 7, i % 2 ? awnB : awnA);
    }
    rr(c, cx - 90, 188, 180, 12, 5, '#5d3a26');
  };
  stall(96, D.has('awning') ? '#2e8b9a' : '#c93b54', '#f7e8c8');
  stall(280, '#e07b39', '#f7e8c8');
  stall(464, '#3f7d5a', '#f7e8c8');
  // middle stall banner: a moon sign that can become a star sign
  rr(c, 226, 152, 108, 40, 8, '#8a2f3e'); rr(c, 232, 158, 96, 28, 6, '#a83a4a');
  if (D.has('banner')) star(c, 256, 172, 11, '#ffd873');
  else { circ(c, 256, 172, 10, '#ffd873'); circ(c, 251, 168, 8.4, '#a83a4a'); }
  c.fillStyle = '#ffe9b8'; c.font = 'bold 21px "Trebuchet MS", sans-serif';
  c.fillText('夜市', 274, 180);
  // noodle stall: steaming pot, bowl, vendor cat
  cat(c, 140, 306, 0.58, '#8a8aa8', { hat: '#c93b54', hatBand: '#fff3e0' });
  rr(c, 52, 300, 66, 40, 8, '#5a6a80'); ell(c, 85, 300, 33, 9, '#7d8aa0'); ell(c, 85, 299, 27, 7, '#f2c14e');
  line(c, [[66, 298], [58, 276]], '#8a6a4a', 3.4); line(c, [[104, 298], [116, 278]], '#8a6a4a', 3.4);
  if (!D.has('steam')) {
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3.4; c.lineCap = 'round';
    for (const dx of [-16, 0, 16]) {
      c.beginPath(); c.moveTo(85 + dx, 288);
      c.quadraticCurveTo(77 + dx, 272, 87 + dx, 258); c.stroke();
    }
  }
  poly(c, [[64, 332], [128, 332], [114, 354], [78, 354]], '#2e8b9a');
  ell(c, 96, 332, 32, 8, '#f7e8c8'); ell(c, 96, 331, 25, 6, '#f2c14e');
  if (D.has('egg')) { ell(c, 96, 326, 11, 8, '#fff8ee'); circ(c, 96, 326, 4.6, '#f28c28'); }
  for (const sx of [40, 150]) { rr(c, sx, 404, 30, 10, 4, '#96653a'); rr(c, sx + 4, 414, 6, 22, 2, '#5d3a26'); rr(c, sx + 20, 414, 6, 22, 2, '#5d3a26'); }
  // lantern stall: a row of hanging lanterns, one of which can vanish
  cat(c, 280, 322, 0.56, '#f2a65a', { bow: '#e56b8a' });
  lantern(c, 224, 262, 0.92, '#e2603a');
  lantern(c, 280, 252, 1.0, '#f2c14e');
  if (!D.has('lanternrow')) lantern(c, 336, 262, 0.92, '#e56b8a');
  else line(c, [[336, 232], [336, 248]], '#3a2a22', 2.2);
  for (const [lx, lc] of [[238, '#7fd8f2'], [322, '#a8e88a']]) lantern(c, lx, 318, 0.66, lc);
  rr(c, 214, 380, 44, 30, 4, '#a9713f'); rr(c, 302, 380, 44, 30, 4, '#96653a');
  // toy-and-fruit stall: windmill, skewer grill, fruit crate
  line(c, [[470, 292], [470, 254]], '#8a6a4a', 4);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + 0.5;
    tri(c, 470, 254, 470 + Math.cos(a) * 30, 254 + Math.sin(a) * 30,
      470 + Math.cos(a + 0.62) * 30, 254 + Math.sin(a + 0.62) * 30,
      D.has('windmill') ? '#7fd8f2' : (i % 2 ? '#f2c14e' : '#e56b8a'));
  }
  circ(c, 470, 254, 6, '#8a2f3e');
  cat(c, 514, 312, 0.56, '#5a5a72', { scarf: '#3fae6a' });
  rr(c, 368, 326, 62, 26, 5, '#4a4a5e');
  const skewers = D.has('skewer') ? 5 : 3;
  for (let i = 0; i < skewers; i++) {
    const sx = 378 + i * 12;
    line(c, [[sx, 348], [sx + 6, 306]], '#d9b878', 2.6);
    circ(c, sx + 4, 318, 6, '#c9603c'); circ(c, sx + 5, 308, 5.4, '#e8a13c');
  }
  rr(c, 434, 332, 66, 34, 4, '#a9713f');
  line(c, [[434, 348], [500, 348]], '#7d5028', 3);
  const fruitCol = D.has('fruit') ? '#d93b3b' : '#f28c28';
  for (const [fx, fy] of [[448, 330], [467, 324], [486, 330], [457, 338], [477, 338]]) {
    circ(c, fx, fy, 10, fruitCol); ell(c, fx + 4, fy - 11, 6, 3.4, '#3fae6a', -0.5);
  }
  // menu board leaning between the stalls; a star can chalk itself on
  poly(c, [[172, 402], [220, 402], [214, 330], [178, 330]], '#37415e');
  poly(c, [[178, 396], [214, 396], [209, 336], [183, 336]], '#f3e6c8');
  for (let i = 0; i < 3; i++) line(c, [[186, 350 + i * 13], [206, 350 + i * 13]], '#8a6a4a', 3);
  if (D.has('menustar')) star(c, 196, 352, 9, '#e8a13c');
  // cobbled street
  c.fillStyle = '#241c42'; c.fillRect(0, 430, 560, 130);
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < 9; i++)
      ell(c, 34 + i * 62 + (row % 2) * 28, 452 + row * 30, 26, 9, 'rgba(120,105,180,.20)');
  // festival drum; the twin paints a star on its skin
  rr(c, 118, 428, 60, 48, 9, '#c93b54');
  ell(c, 148, 428, 30, 10, '#f7e8c8'); ell(c, 148, 476, 30, 9, '#8a2f3e');
  for (const dx of [-20, 0, 20]) circ(c, 148 + dx, 452, 3.4, '#ffd873');
  if (D.has('drum')) star(c, 148, 452, 12, '#ffd873');
  line(c, [[128, 428], [112, 404]], '#d9b878', 4.4); line(c, [[168, 428], [184, 404]], '#d9b878', 4.4);
  circ(c, 112, 404, 5, '#e2603a'); circ(c, 184, 404, 5, '#e2603a');
  // paper-fan stand; the fans can all turn teal
  rr(c, 488, 472, 48, 34, 4, '#96653a');
  for (let i = 0; i < 3; i++) {
    const fx = 498 + i * 14, fa = -0.5 + i * 0.5;
    c.fillStyle = D.has('fan') ? '#2e9e9a' : ['#e56b8a', '#f2c14e', '#7fd8f2'][i];
    c.beginPath(); c.moveTo(fx, 478);
    c.arc(fx, 478, 30, -Math.PI / 2 + fa - 0.55, -Math.PI / 2 + fa + 0.55);
    c.closePath(); c.fill();
  }
  // a puddle that may or may not hold a lantern's reflection
  ell(c, 424, 512, 58, 15, '#3a4a7a'); ell(c, 424, 510, 46, 11, '#4a5f96');
  if (!D.has('puddle')) {
    ell(c, 424, 510, 13, 7, 'rgba(255,150,90,.85)');
    line(c, [[402, 518], [446, 518]], 'rgba(255,205,130,.7)', 2.6);
  }
  // hero cat in the middle of the street, holding its lantern high
  lantern(c, 222, 452, 1.0, '#e2603a');
  line(c, [[222, 416], [246, 436]], '#3a2a22', 2.6);
  cat(c, 280, 452, 1.08, '#f4f0e8', {
    scarf: D.has('scarf') ? '#7a5fb0' : '#c93b54',
    hat: '#8a2f3e', hatBand: '#ffd873', dark: 'rgba(90,90,110,.5)',
  });
  // crates and a string of bunting across the foreground
  rr(c, 30, 486, 46, 40, 4, '#a9713f'); line(c, [[30, 506], [76, 506]], '#7d5028', 3);
  rr(c, 486, 512, 52, 34, 4, '#96653a'); line(c, [[486, 529], [538, 529]], '#7d5028', 3);
  c.strokeStyle = 'rgba(255,230,190,.6)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, 438); c.quadraticCurveTo(90, 466, 180, 440); c.stroke();
  const bunt = ['#e2603a', '#e8b64c', '#2e8b9a', '#e56b8a'];
  for (let i = 0; i < 4; i++) {
    const t = 0.14 + i * 0.24, fx = 180 * t, fy = 438 + 26 * Math.sin(t * Math.PI);
    tri(c, fx - 8, fy, fx + 8, fy, fx, fy + 15, bunt[i]);
  }
}

/* ---------------- Scene 6 · Rainy Rooftop ---------------- */
function drawRooftop(c, D) {
  c.fillStyle = grad(c, 0, 0, 0, 560, [[0, '#101a3a'], [0.42, '#1d3a5f'], [0.68, '#2e5a74'], [0.72, '#33415e'], [1, '#232c48']]);
  c.fillRect(0, 0, 560, 560);
  for (let i = 0; i < 26; i++) circ(c, (i * 113 + 20) % 544, (i * 41 + 12) % 150, i % 5 ? 1.3 : 2.1, 'rgba(255,244,210,.55)');
  // moon peeking through rain clouds; the twin leaves only a crescent
  const moonGlow = c.createRadialGradient(392, 62, 4, 392, 62, 66);
  moonGlow.addColorStop(0, 'rgba(244,236,210,.5)'); moonGlow.addColorStop(1, 'rgba(244,236,210,0)');
  c.fillStyle = moonGlow; c.beginPath(); c.arc(392, 62, 66, 0, TAU); c.fill();
  circ(c, 392, 62, 27, '#f4ecd2');
  if (D.has('moon')) circ(c, 378, 52, 24, '#16264a');
  else { circ(c, 382, 54, 5, '#e3d5b4'); circ(c, 402, 72, 4, '#e3d5b4'); circ(c, 396, 46, 3, '#e3d5b4'); }
  cloud(c, 118, 56, 1.15, 'rgba(52,72,110,.92)');
  cloud(c, 492, 44, 0.95, 'rgba(46,66,102,.92)');
  cloud(c, 268, 96, 0.8, 'rgba(58,80,120,.85)');
  // city skyline behind the parapet, windows lit against the rain
  for (const [bx, bw, bt] of [[-8, 92, 218], [92, 76, 252], [176, 96, 206], [282, 84, 240], [374, 92, 214], [472, 96, 182]]) {
    rr(c, bx, bt, bw, 402 - bt, 4, '#1b2748');
    rr(c, bx, bt, bw, 8, 3, '#141e3a');
    for (let wy = bt + 22; wy < 382; wy += 32)
      for (let wx = bx + 13; wx < bx + bw - 12; wx += 27)
        if ((wx * 5 + wy * 3) % 4) rr(c, wx, wy, 12, 16, 2, 'rgba(255,205,110,.72)');
        else rr(c, wx, wy, 12, 16, 2, 'rgba(120,160,210,.28)');
  }
  // neon sign on the tall building; it can swap pink for teal
  const neon = D.has('neon') ? '#2ee6c8' : '#ff6fae';
  const neonGlow = c.createRadialGradient(518, 198, 4, 518, 198, 64);
  neonGlow.addColorStop(0, D.has('neon') ? 'rgba(46,230,200,.4)' : 'rgba(255,111,174,.42)');
  neonGlow.addColorStop(1, 'rgba(255,111,174,0)');
  c.fillStyle = neonGlow; c.beginPath(); c.arc(518, 198, 64, 0, TAU); c.fill();
  rr(c, 500, 150, 36, 98, 9, '#1a1236');
  c.strokeStyle = neon; c.lineWidth = 3; c.beginPath(); c.roundRect(503, 153, 30, 92, 7); c.stroke();
  c.fillStyle = '#fff6fb'; c.font = 'bold 22px "Trebuchet MS", sans-serif'; c.textAlign = 'center';
  c.fillText('雨', 518, 188); c.fillText('夜', 518, 222); c.textAlign = 'left';
  // antenna on the stairwell shed, its beacon can turn green
  line(c, [[92, 262], [92, 140]], '#0f1830', 5);
  for (const [ay, aw] of [[158, 30], [182, 24], [206, 18]]) line(c, [[92 - aw, ay], [92 + aw, ay]], '#0f1830', 3.4);
  const beacon = D.has('antenna') ? '#3fe08a' : '#ff4d4d';
  const beaconGlow = c.createRadialGradient(92, 134, 1, 92, 134, 22);
  beaconGlow.addColorStop(0, D.has('antenna') ? 'rgba(63,224,138,.75)' : 'rgba(255,77,77,.75)');
  beaconGlow.addColorStop(1, 'rgba(255,77,77,0)');
  c.fillStyle = beaconGlow; c.beginPath(); c.arc(92, 134, 22, 0, TAU); c.fill();
  circ(c, 92, 134, 6.4, beacon); circ(c, 90, 132, 2, '#fff');
  // pigeons sheltering on a sagging wire; the twin brings a third
  c.strokeStyle = 'rgba(10,16,34,.9)'; c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(-10, 118); c.quadraticCurveTo(280, 152, 570, 92); c.stroke();
  const pigeon = (px, py, flip) => {
    ell(c, px, py, 17, 12, '#8a97b8', flip * 0.25);
    tri(c, px - flip * 14, py - 2, px - flip * 30, py + 8, px - flip * 12, py + 9, '#6a7898');
    circ(c, px + flip * 15, py - 10, 8.4, '#7d8cae');
    tri(c, px + flip * 22, py - 11, px + flip * 30, py - 8, px + flip * 22, py - 6, '#e8a13c');
    circ(c, px + flip * 17, py - 12, 1.9, '#141c30');
    ell(c, px - flip * 2, py - 2, 10, 6.4, '#a8b6d4', flip * 0.35);
    line(c, [[px - 4, py + 11], [px - 4, py + 17]], '#e07b39', 2.4);
    line(c, [[px + 5, py + 11], [px + 5, py + 17]], '#e07b39', 2.4);
  };
  pigeon(164, 116, 1); pigeon(240, 114, -1);
  if (D.has('pigeon')) pigeon(316, 108, 1);
  // clothesline from the shed to a pole, washing still out in the rain
  rr(c, 504, 212, 8, 196, 3, '#3a2c22');
  c.strokeStyle = 'rgba(240,230,210,.85)'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(168, 238); c.quadraticCurveTo(338, 272, 508, 218); c.stroke();
  // a shirt that can change colour
  const shirt = D.has('shirt') ? '#f2789a' : '#f2c14e';
  poly(c, [[178, 246], [214, 252], [228, 272], [212, 280], [212, 306], [182, 304], [182, 278], [166, 268]], shirt);
  line(c, [[182, 288], [212, 290]], 'rgba(255,255,255,.65)', 5);
  rr(c, 184, 240, 6, 12, 2, '#e8b64c'); rr(c, 204, 243, 6, 12, 2, '#e8b64c');
  // one sock always, its striped partner only on the twin
  const sock = (sx, sy, col) => {
    poly(c, [[sx, sy], [sx + 15, sy + 2], [sx + 15, sy + 30], [sx + 27, sy + 40], [sx + 24, sy + 52], [sx + 2, sy + 50], [sx, sy + 34]], col);
    line(c, [[sx + 1, sy + 10], [sx + 15, sy + 12]], '#e2483a', 4);
    line(c, [[sx + 1, sy + 20], [sx + 15, sy + 22]], '#2e8b9a', 4);
  };
  sock(288, 254, '#f4ecd2');
  if (D.has('sock')) sock(322, 250, '#f4ecd2');
  rr(c, 292, 248, 6, 12, 2, '#e8b64c');
  if (D.has('sock')) rr(c, 326, 244, 6, 12, 2, '#e8b64c');
  // a towel that can swap teal for coral
  rr(c, 384, 238, 54, 64, 4, D.has('towel') ? '#f28c6a' : '#2e9e9a');
  for (const ty of [254, 270, 286]) line(c, [[386, ty], [436, ty]], 'rgba(255,255,255,.6)', 4);
  rr(c, 390, 232, 6, 12, 2, '#e8b64c'); rr(c, 424, 230, 6, 12, 2, '#e8b64c');
  // stairwell shed with a lit window and a cat silhouette inside
  rr(c, 34, 262, 144, 172, 6, '#3d5a6e');
  for (let px = 52; px < 176; px += 24) line(c, [[px, 270], [px, 430]], 'rgba(16,30,44,.4)', 3);
  poly(c, [[24, 266], [188, 266], [164, 236], [48, 236]], '#2c4256');
  poly(c, [[24, 266], [188, 266], [180, 256], [32, 256]], '#466a82');
  const hutLit = !D.has('hutwin');
  rr(c, 54, 306, 52, 54, 6, hutLit ? '#ffd873' : '#22304e');
  c.strokeStyle = '#22304e'; c.lineWidth = 4; c.beginPath(); c.roundRect(54, 306, 52, 54, 6); c.stroke();
  line(c, [[80, 306], [80, 360]], '#22304e', 3.4);
  if (hutLit) {
    circ(c, 80, 344, 13, '#5a4632');
    tri(c, 69, 336, 71, 324, 77, 333, '#5a4632'); tri(c, 91, 336, 89, 324, 83, 333, '#5a4632');
    circ(c, 75, 343, 1.8, '#ffd873'); circ(c, 85, 343, 1.8, '#ffd873');
  }
  rr(c, 122, 314, 42, 120, 6, '#6e4630'); circ(c, 156, 378, 3.4, '#ffd873');
  rr(c, 130, 326, 26, 34, 4, 'rgba(255,205,110,.5)');
  // gutter downspout dripping into a bucket (background detail)
  line(c, [[182, 266], [182, 420]], '#2c4256', 7);
  line(c, [[182, 420], [182, 444]], 'rgba(170,220,255,.8)', 3);
  poly(c, [[164, 446], [200, 446], [194, 480], [170, 480]], '#7d8aa0');
  ell(c, 182, 446, 18, 5, '#a8d8f2');
  // rooftop parapet and wet floor tiles
  rr(c, 0, 392, 560, 30, 0, '#2c3854');
  for (let bx = 8; bx < 560; bx += 46) rr(c, bx, 398, 38, 8, 3, 'rgba(140,165,215,.22)');
  c.fillStyle = grad(c, 0, 420, 0, 560, [[0, '#3a4a6e'], [1, '#273354']]); c.fillRect(0, 420, 560, 140);
  for (let tx = -40; tx < 600; tx += 72) line(c, [[tx, 560], [tx + 56, 422]], 'rgba(16,24,48,.45)', 3);
  for (const ty of [452, 492, 528]) line(c, [[0, ty], [560, ty]], 'rgba(16,24,48,.4)', 3);
  ell(c, 280, 470, 240, 34, 'rgba(150,200,240,.10)');
  // satellite dish on the parapet; the twin paints a star on it
  line(c, [[486, 398], [486, 344]], '#22304e', 6);
  ell(c, 486, 322, 36, 30, '#c8d4e8', -0.5);
  ell(c, 486, 322, 28, 22, '#aebdd8', -0.5);
  line(c, [[486, 322], [512, 300]], '#5a6a80', 3.4); circ(c, 514, 298, 4.4, '#5a6a80');
  if (D.has('dish')) star(c, 478, 330, 13, '#e8a13c');
  // air-conditioning unit, its vent steam can vanish
  rr(c, 452, 408, 88, 72, 8, '#8a97ad'); rr(c, 460, 416, 72, 56, 6, '#6e7d94');
  circ(c, 496, 444, 24, '#54637c');
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + 0.4;
    ell(c, 496 + Math.cos(a) * 12, 444 + Math.sin(a) * 12, 11, 6, '#aebdd8', a);
  }
  circ(c, 496, 444, 6, '#3a4a62');
  if (!D.has('steam')) {
    c.strokeStyle = 'rgba(240,248,255,.8)'; c.lineWidth = 3.6; c.lineCap = 'round';
    for (const dx of [-18, 0, 18]) {
      c.beginPath(); c.moveTo(496 + dx, 402);
      c.bezierCurveTo(488 + dx, 392, 504 + dx, 384, 496 + dx, 370); c.stroke();
    }
  }
  // plant pot that can bloom in the rain
  poly(c, [[40, 486], [92, 486], [84, 530], [48, 530]], '#c9603c');
  rr(c, 36, 478, 60, 12, 4, '#a34a2e');
  for (const [dx, dy, r] of [[-18, -20, -0.7], [-6, -30, -0.3], [8, -32, 0.25], [20, -20, 0.7], [0, -16, 0]])
    ell(c, 66 + dx, 478 + dy, 8, 17, '#2e9e6b', r);
  if (D.has('flower')) {
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; circ(c, 66 + Math.cos(a) * 9, 440 + Math.sin(a) * 9, 6.6, '#f28bb4'); }
    circ(c, 66, 440, 5.4, '#ffd873');
  }
  // puddles with rain rings; a paper boat sails one, a frog guards the other
  const puddle = (px, py, rx) => {
    ell(c, px, py, rx, 17, '#4a6a9e'); ell(c, px, py - 2, rx - 12, 13, '#5d82b8');
    c.strokeStyle = 'rgba(200,230,255,.65)'; c.lineWidth = 2;
    for (const [ox, orx] of [[-rx * 0.45, 13], [rx * 0.3, 17], [rx * 0.62, 9]]) {
      c.beginPath(); c.ellipse(px + ox, py, orx, orx * 0.32, 0, 0, TAU); c.stroke();
    }
    ell(c, px - rx * 0.3, py - 4, 20, 4, 'rgba(255,205,130,.4)');
  };
  puddle(132, 518, 86); puddle(452, 526, 78);
  if (D.has('boat')) {
    poly(c, [[104, 512], [160, 512], [146, 524], [118, 524]], '#f7e8c8');
    tri(c, 132, 512, 132, 488, 152, 512, '#fff6e3');
    tri(c, 132, 512, 132, 494, 116, 512, '#f2c14e');
    line(c, [[132, 488], [132, 512]], '#c9b088', 2.2);
  }
  if (!D.has('frog')) {
    ell(c, 452, 514, 21, 14, '#3fae6a'); ell(c, 452, 520, 13, 8, '#c8f0c8');
    circ(c, 441, 500, 7, '#3fae6a'); circ(c, 463, 500, 7, '#3fae6a');
    circ(c, 441, 500, 3.4, '#fff'); circ(c, 463, 500, 3.4, '#fff');
    circ(c, 441, 501, 1.9, '#17301e'); circ(c, 463, 501, 1.9, '#17301e');
    c.strokeStyle = '#256d44'; c.lineWidth = 2.2;
    c.beginPath(); c.arc(452, 512, 9, 0.25, Math.PI - 0.25); c.stroke();
    ell(c, 432, 526, 10, 5, '#2e8b52'); ell(c, 472, 526, 10, 5, '#2e8b52');
  }
  // hero cat under a big umbrella, lantern in paw, scarf and rain hat on
  cat(c, 282, 452, 1.06, '#8a9bb8', {
    scarf: D.has('scarf') ? '#7a5fb0' : '#c93b54',
    hat: '#f2c14e', hatBand: '#c93b54',
  });
  lantern(c, 214, 470, 0.95, D.has('lantern') ? '#2e9e9a' : '#e2603a');
  line(c, [[214, 434], [244, 452]], '#3a2a22', 2.6);
  const canopyA = D.has('umbrella') ? '#2e9e9a' : '#e2603a';
  const ux = 256; // canopy offset so the shaft misses the cat's face
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i / 6) * Math.PI, a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    c.fillStyle = i % 2 ? '#f7e8c8' : canopyA;
    c.beginPath(); c.moveTo(ux, 400);
    c.arc(ux, 400, 108, a0, a1); c.closePath(); c.fill();
  }
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    circ(c, ux + Math.cos(a) * 108, 400 + Math.sin(a) * 108, 9, i % 2 ? canopyA : '#f7e8c8');
    line(c, [[ux, 400], [ux + Math.cos(a) * 108, 400 + Math.sin(a) * 108]], 'rgba(90,40,30,.35)', 2.2);
  }
  line(c, [[ux, 292], [ux, 282]], '#5a3d28', 4.4); circ(c, ux, 279, 5, '#e8b64c');
  line(c, [[ux, 400], [ux, 486]], '#5a3d28', 4.4);
  c.strokeStyle = '#5a3d28'; c.lineWidth = 4.4; c.lineCap = 'round';
  c.beginPath(); c.arc(ux - 10, 486, 10, 0, Math.PI); c.stroke();
  // rain boots waiting beside the cat; they can change colour
  const boot = (bx, col) => {
    rr(c, bx, 484, 18, 34, 5, col);
    rr(c, bx, 508, 32, 20, 8, col);
    rr(c, bx - 2, 478, 22, 10, 4, col);
    c.strokeStyle = 'rgba(60,35,20,.55)'; c.lineWidth = 2.2;
    c.beginPath(); c.roundRect(bx, 484, 18, 34, 5); c.stroke();
    c.beginPath(); c.roundRect(bx, 508, 32, 20, 8); c.stroke();
    line(c, [[bx + 3, 496], [bx + 15, 496]], 'rgba(255,255,255,.65)', 4);
    line(c, [[bx, 524], [bx + 32, 524]], 'rgba(60,35,20,.5)', 4);
  };
  const bootCol = D.has('boots') ? '#f2789a' : '#f2c14e';
  boot(362, bootCol); boot(396, bootCol);
  // wet paw prints trailing across the tiles; the twin adds a longer trail
  const paw = (px, py, s) => {
    ell(c, px, py, 6.4 * s, 4.8 * s, 'rgba(190,225,255,.5)', 0.4);
    for (const dx of [-6, 0, 6]) circ(c, px + dx * s, py - 7 * s, 2.3 * s, 'rgba(190,225,255,.5)');
  };
  paw(168, 542, 1); paw(198, 550, 1);
  if (D.has('pawprints')) { paw(228, 542, 1); paw(258, 550, 1); }
  // rain streaks over everything, same in both pictures
  c.strokeStyle = 'rgba(190,225,255,.34)'; c.lineWidth = 2; c.lineCap = 'round';
  for (let i = 0; i < 70; i++) {
    const rx = (i * 79 + 24) % 560, ry = (i * 61 + 16) % 540;
    line(c, [[rx, ry], [rx - 6, ry + 17]], 'rgba(190,225,255,.34)', 2);
  }
}

export const SCENES = [
  {
    id: 'harbor', name: 'Harbor Dawn', emoji: '⚓',
    blurb: 'A lighthouse, two boats and a cat who insists on holding the lantern.',
    draw: drawHarbor,
    diffs: [
      { id: 'sunmoon', x: 468, y: 84, r: 44, label: 'The sun turned into a moon' },
      { id: 'beam', x: 220, y: 182, r: 52, label: 'The lighthouse beam went out' },
      { id: 'stripe', x: 94, y: 272, r: 36, label: 'A lighthouse stripe changed colour' },
      { id: 'lamp', x: 95, y: 188, r: 26, label: 'The lamp room went dark' },
      { id: 'cloud', x: 238, y: 52, r: 40, label: 'An extra cloud drifted in' },
      { id: 'flag', x: 332, y: 205, r: 28, label: 'The sailboat flag vanished' },
      { id: 'patch', x: 357, y: 295, r: 30, label: 'The sail grew a pink patch' },
      { id: 'sail', x: 282, y: 292, r: 40, label: 'The front sail turned orange' },
      { id: 'hull', x: 329, y: 359, r: 44, label: 'The hull stripe changed colour' },
      { id: 'hutwin', x: 162, y: 376, r: 28, label: 'The hut window went dark' },
      { id: 'gull', x: 286, y: 176, r: 32, label: 'An extra gull joined the flock' },
      { id: 'buoy', x: 233, y: 436, r: 30, label: 'The buoy turned green' },
      { id: 'fish', x: 428, y: 452, r: 34, label: 'The jumping fish swam off' },
      { id: 'fisherhat', x: 494, y: 362, r: 30, label: 'The fisher cat changed hats' },
      { id: 'fruit', x: 88, y: 436, r: 32, label: 'The apples became oranges' },
      { id: 'scarf', x: 310, y: 466, r: 34, label: 'The dock cat swapped scarves' },
      { id: 'bucketfish', x: 512, y: 480, r: 28, label: 'The bucket fish escaped' },
    ],
  },
  {
    id: 'bookshop', name: 'Cozy Bookshop', emoji: '📚',
    blurb: 'Rainy-night reading, a lying clock and a kitten asleep on the rug.',
    draw: drawBookshop,
    diffs: [
      { id: 'winmoon', x: 128, y: 114, r: 34, label: 'The window moon became a star' },
      { id: 'flower', x: 80, y: 222, r: 28, label: 'The sill plant bloomed' },
      { id: 'lamp', x: 272, y: 112, r: 40, label: 'The hanging lamp changed colour' },
      { id: 'bunting', x: 308, y: 66, r: 28, label: 'A bunting flag turned cream' },
      { id: 'poster', x: 262, y: 246, r: 30, label: 'The poster smile became a star' },
      { id: 'clock', x: 262, y: 330, r: 38, label: 'The clock tells a different time' },
      { id: 'bookcol', x: 452, y: 112, r: 34, label: 'A book turned cream' },
      { id: 'bookgap', x: 509, y: 218, r: 34, label: 'A book left the shelf' },
      { id: 'globeflag', x: 500, y: 296, r: 28, label: 'The globe lost its flag' },
      { id: 'glasses', x: 214, y: 372, r: 32, label: 'The reading cat lost her glasses' },
      { id: 'cushion', x: 214, y: 437, r: 40, label: 'The cushion changed colour' },
      { id: 'bookstar', x: 232, y: 450, r: 26, label: 'A star appeared in the book' },
      { id: 'steam', x: 84, y: 382, r: 30, label: 'The teapot stopped steaming' },
      { id: 'rug', x: 140, y: 508, r: 44, label: 'The rug changed colour' },
    ],
  },
  {
    id: 'snow', name: 'Snowy Camp', emoji: '❄️',
    blurb: 'Aurora skies, a snowman with opinions and a cat on a sled.',
    draw: drawSnow,
    diffs: [
      { id: 'aurora', x: 300, y: 104, r: 52, label: 'A ribbon of aurora faded' },
      { id: 'moon', x: 78, y: 82, r: 40, label: 'The moon waned to a crescent' },
      { id: 'bigstar', x: 486, y: 66, r: 28, label: 'A bright star appeared' },
      { id: 'smoke', x: 356, y: 188, r: 36, label: 'The chimney smoke thinned' },
      { id: 'cabinwin', x: 332, y: 377, r: 34, label: 'A cabin window went dark' },
      { id: 'wreathbow', x: 275, y: 402, r: 26, label: 'The wreath lost its bow' },
      { id: 'bulb', x: 274, y: 372, r: 26, label: 'A string-light bulb turned cream' },
      { id: 'owl', x: 492, y: 268, r: 30, label: 'The owl fell asleep' },
      { id: 'pinesnow', x: 104, y: 356, r: 36, label: 'A pine shook off its snow' },
      { id: 'tent', x: 458, y: 424, r: 44, label: 'The tent changed colour' },
      { id: 'tentflag', x: 468, y: 374, r: 26, label: 'The tent flag vanished' },
      { id: 'snowmanscarf', x: 96, y: 400, r: 32, label: 'The snowman swapped scarves' },
      { id: 'postlamp', x: 150, y: 402, r: 30, label: 'The lantern post changed colour' },
      { id: 'gift', x: 316, y: 490, r: 34, label: 'The gift wrap changed colour' },
      { id: 'prints', x: 442, y: 522, r: 34, label: 'More footprints in the snow' },
    ],
  },
  {
    id: 'aqua', name: 'Aquarium Day', emoji: '🐠',
    blurb: 'A cat submarine, a polite octopus and treasure that comes and goes.',
    draw: drawAqua,
    diffs: [
      { id: 'jelly', x: 452, y: 96, r: 42, label: 'The jellyfish turned blue' },
      { id: 'schoolfish', x: 262, y: 158, r: 34, label: 'An extra fish joined the school' },
      { id: 'fishcol', x: 292, y: 122, r: 30, label: 'A fish turned green' },
      { id: 'rope', x: 104, y: 84, r: 40, label: 'The anchor rope vanished' },
      { id: 'turtle', x: 398, y: 232, r: 32, label: 'A turtle shell spot turned gold' },
      { id: 'periscope', x: 284, y: 242, r: 32, label: 'The periscope folded away' },
      { id: 'sublight', x: 396, y: 334, r: 44, label: 'The submarine headlamp went out' },
      { id: 'octohat', x: 150, y: 348, r: 36, label: 'The octopus swapped its hat for a star' },
      { id: 'coral', x: 86, y: 466, r: 44, label: 'The coral turned purple' },
      { id: 'weedflower', x: 32, y: 352, r: 28, label: 'The seaweed bloomed' },
      { id: 'gems', x: 402, y: 442, r: 44, label: 'The treasure gems vanished' },
      { id: 'starfish', x: 262, y: 512, r: 32, label: 'The starfish turned purple' },
      { id: 'pearl', x: 316, y: 518, r: 28, label: 'The shell lost its pearl' },
      { id: 'bubbles', x: 200, y: 198, r: 40, label: 'A trail of bubbles rose up' },
    ],
  },
  {
    id: 'market', name: 'Night Market', emoji: '🏮',
    blurb: 'Noodles, lanterns and a windmill — the night market is lying to you.',
    draw: drawMarket,
    diffs: [
      { id: 'moonstar', x: 74, y: 74, r: 36, label: 'The moon became a star' },
      { id: 'stringbulb', x: 196, y: 68, r: 26, label: 'A string-light bulb turned cream' },
      { id: 'biglantern', x: 280, y: 108, r: 42, label: 'The great lantern turned teal' },
      { id: 'balloon', x: 502, y: 118, r: 36, label: 'A cat balloon floated in' },
      { id: 'fireflies', x: 150, y: 150, r: 30, label: 'A swarm of fireflies arrived' },
      { id: 'banner', x: 256, y: 172, r: 28, label: 'The banner moon became a star' },
      { id: 'awning', x: 96, y: 212, r: 42, label: 'The noodle awning turned teal' },
      { id: 'steam', x: 85, y: 272, r: 32, label: 'The noodle steam vanished' },
      { id: 'egg', x: 96, y: 328, r: 30, label: 'An egg appeared in the bowl' },
      { id: 'lanternrow', x: 336, y: 262, r: 32, label: 'A hanging lantern vanished' },
      { id: 'windmill', x: 470, y: 254, r: 34, label: 'The windmill turned blue' },
      { id: 'skewer', x: 398, y: 322, r: 32, label: 'Extra skewers hit the grill' },
      { id: 'fruit', x: 467, y: 330, r: 36, label: 'The oranges became apples' },
      { id: 'menustar', x: 196, y: 352, r: 30, label: 'A star chalked itself on the menu' },
      { id: 'drum', x: 148, y: 452, r: 38, label: 'A star was painted on the drum' },
      { id: 'scarf', x: 280, y: 464, r: 38, label: 'The market cat swapped scarves' },
      { id: 'fan', x: 512, y: 458, r: 36, label: 'The paper fans turned teal' },
      { id: 'puddle', x: 424, y: 510, r: 38, label: 'The puddle lost its lantern reflection' },
    ],
  },
  {
    id: 'rooftop', name: 'Rainy Rooftop', emoji: '🌧️',
    blurb: 'Rain over the city, washing on the line and a cat who brought an umbrella.',
    draw: drawRooftop,
    diffs: [
      { id: 'moon', x: 392, y: 62, r: 36, label: 'The moon waned to a crescent' },
      { id: 'antenna', x: 92, y: 134, r: 26, label: 'The antenna beacon turned green' },
      { id: 'pigeon', x: 316, y: 108, r: 32, label: 'A third pigeon joined the wire' },
      { id: 'neon', x: 518, y: 198, r: 36, label: 'The neon sign turned teal' },
      { id: 'shirt', x: 196, y: 278, r: 36, label: 'The shirt on the line changed colour' },
      { id: 'sock', x: 334, y: 274, r: 30, label: 'The sock found its striped partner' },
      { id: 'towel', x: 411, y: 270, r: 38, label: 'The towel swapped teal for coral' },
      { id: 'hutwin', x: 80, y: 332, r: 36, label: 'The shed window went dark' },
      { id: 'dish', x: 486, y: 322, r: 38, label: 'A star was painted on the dish' },
      { id: 'steam', x: 496, y: 386, r: 32, label: 'The vent steam vanished' },
      { id: 'flower', x: 66, y: 448, r: 32, label: 'The plant bloomed in the rain' },
      { id: 'umbrella', x: 256, y: 348, r: 52, label: 'The umbrella turned teal' },
      { id: 'lantern', x: 214, y: 470, r: 32, label: 'The lantern turned teal' },
      { id: 'scarf', x: 282, y: 466, r: 34, label: 'The rooftop cat swapped scarves' },
      { id: 'boots', x: 392, y: 504, r: 36, label: 'The rain boots turned pink' },
      { id: 'boat', x: 132, y: 506, r: 36, label: 'A paper boat sailed into the puddle' },
      { id: 'frog', x: 452, y: 510, r: 34, label: 'The puddle frog hopped away' },
      { id: 'pawprints', x: 242, y: 544, r: 32, label: 'More wet paw prints crossed the tiles' },
    ],
  },
];
