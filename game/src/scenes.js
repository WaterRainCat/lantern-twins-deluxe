// Lantern Twins Deluxe — four hand-drawn canvas scenes.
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
  // footprints
  ell(c, 380, 516, 9, 5, 'rgba(140,170,210,.65)', 0.4); ell(c, 404, 528, 9, 5, 'rgba(140,170,210,.65)', 0.4);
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
];
