/* The living layer over the world picture: fish, coral, glass bubbles, sun flare, glow. All drawn in code. */
function life(cv, base, night, art, snow){
  let g = cv.getContext("2d"), W = 2560, H = 720; cv.width = W; cv.height = H;
  let sd = 11; const R = (a = 0, b = 1) => { sd = (sd * 16807) % 2147483647; return a + (sd / 2147483647) * (b - a); };
  g.drawImage(base, 0, 0, W, H);
  // bloom: bright things glow into the air
  g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha = night ? .34 : .16; g.filter = `blur(${night ? 16 : 26}px) brightness(${night ? .95 : .9}) contrast(${night ? 2.1 : 1.3})`; g.drawImage(base, 0, 0, W, H); g.restore();

  // a glass bubble bends the picture behind it: the view inside is upside down and squeezed
  function bubble(x, y, r, a = 1){
    g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.save(); g.clip();
    if(r > 15){ g.globalAlpha = .55 * a; g.translate(x, y); g.scale(-1, -1); const k = 2.1; g.drawImage(base, Math.max(0, (x - r * k)) * base.width / W, Math.max(0, y - r * k) * base.height / H, 2 * r * k * base.width / W, 2 * r * k * base.height / H, -r, -r, 2 * r, 2 * r); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; }
    let q = g.createRadialGradient(x, y, r * .50, x, y, r); q.addColorStop(0, "rgba(255,255,255,0)"); q.addColorStop(.72, `rgba(170,240,255,${.16 * a})`); q.addColorStop(.93, `rgba(225,252,255,${.60 * a})`); q.addColorStop(1, `rgba(255,255,255,${.95 * a})`); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    q = g.createRadialGradient(x + r * .30, y + r * .62, 0, x + r * .30, y + r * .62, r * .55); q.addColorStop(0, `rgba(255,255,255,${.60 * a})`); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
    g.fillStyle = `rgba(255,255,255,${.93 * a})`; g.beginPath(); g.ellipse(x - r * .36, y - r * .46, r * .30, r * .16, -.65, 0, 7); g.fill(); g.beginPath(); g.arc(x - r * .60, y - r * .12, r * .065, 0, 7); g.fill(); g.restore();
  }
  // reef and fish are lit 3D pictures (sea.html); far ones sink into the blue and soften
  const sheet = document.createElement("canvas"), o = sheet.getContext("2d");
  g.drawImage(art.reef, 0, 390);
  function fish(x, y, s, k, dir, rot = 0, far = 0){
    const im = art["f" + k], w = im.width * s, h = im.height * s; sheet.width = Math.ceil(w) + 8; sheet.height = Math.ceil(h) + 8;
    o.imageSmoothingQuality = "high"; o.drawImage(im, 4, 4, w, h);
    if(far){ o.globalCompositeOperation = "source-atop"; o.fillStyle = `rgba(${night ? "4,96,140" : "60,185,232"},${far})`; o.fillRect(0, 0, sheet.width, sheet.height); }
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(dir, 1); if(far > .3) g.filter = `blur(${(far * 2.2).toFixed(1)}px)`; g.drawImage(sheet, -w * .56 - 4, -h * .52 - 4); g.restore();
  }
  for(let i = 0; i < 0; i++){ const t = i / 17; fish(150 + t * 380 + R(-22, 22), 474 + 26 * Math.sin(i * 1.3) + R(-14, 14), R(.050, .075), 4, 1, R(-.12, .1), .58); }
  for(let i = 0; i < 0; i++) fish(1170 + i * 27 + R(-10, 10), 462 + R(-14, 18), R(.045, .062), 1, -1, R(-.1, .1), .40);
  // bubbles, some still under water and some already in the air
  for(let i = 0; i < 0; i++){ const x = R(20, 2540), y = R(446, 610); bubble(x, y, 2 + 7 * R() * R(), .85); }
  if(false){ // big soft flakes near, fine powder far, none under water
    g.save(); g.beginPath(); g.rect(0, 0, W, 424); g.clip();
    for(let i = 0; i < 620; i++){ const z = R(), x = R(0, W), y = R(0, 430), r = 1 + 6.5 * z * z * z, a = z > .8 ? .62 : .88; const q = g.createRadialGradient(x, y, 0, x, y, r * 1.5); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(.45, `rgba(255,255,255,${a * .8})`); q.addColorStop(1, "rgba(235,248,255,0)"); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, r * 1.5, r * 1.7, .3, 0, 7); g.fill(); }
    const crystal = (x, y, s, rot, a) => { g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = a; g.lineCap = "round"; for(const [c, w] of [["rgba(20,110,190,.55)", .15], ["#fff", .085]]){ g.strokeStyle = c; g.lineWidth = s * w; for(let k = 0; k < 6; k++){ g.save(); g.rotate(k * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s); for(const [p, l] of [[.42, .30], [.68, .22]]){ g.moveTo(0, -s * p); g.lineTo(-s * l * .8, -s * (p + l * .62)); g.moveTo(0, -s * p); g.lineTo(s * l * .8, -s * (p + l * .62)); } g.stroke(); g.restore(); } } g.restore(); };
    for(const [x, y, s, t, a] of [[596, 62, 30, .2, .95], [712, 262, 19, .5, .85], [862, 74, 22, .1, .9], [930, 330, 15, .4, .8], [1360, 52, 24, .35, .9], [1318, 150, 14, .1, .8], [1742, 126, 27, .25, .95], [1990, 236, 20, .5, .9], [2040, 60, 16, .2, .85], [560, 350, 14, 0, .75]]) crystal(x, y, s, t, a);
    g.restore(); }
  // spray caught just above the water line
  for(let i = 0; i < 70; i++){ const x = R(0, 2560), y = 424 - 26 * R() * R(), r = R(1.2, 4.2); const q = g.createRadialGradient(x - r * .3, y - r * .4, 0, x, y, r); q.addColorStop(0, "rgba(255,255,255,.95)"); q.addColorStop(.6, night ? "rgba(120,240,240,.45)" : "rgba(190,240,255,.55)"); q.addColorStop(1, "rgba(255,255,255,.12)"); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  if(!night){ // sun flare
    g.save(); g.globalCompositeOperation = "screen"; const sx = 794, sy = -150; let q = g.createRadialGradient(sx, sy, 0, sx, sy, 780); q.addColorStop(0, "rgba(255,255,240,.95)"); q.addColorStop(.35, "rgba(255,250,215,.38)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, W, H);
    for(const [t, r, c, a] of [[.32, 34, "150,255,190", .34], [.50, 78, "120,215,255", .20], [.58, 22, "255,230,140", .42], [.80, 52, "190,160,255", .22], [1.05, 118, "140,255,215", .15], [1.16, 30, "255,255,255", .30]]){ const x = sx + (1700 - sx) * t, y = sy + (520 - sy) * t; q = g.createRadialGradient(x, y, r * .2, x, y, r); q.addColorStop(0, `rgba(${c},${a * .55})`); q.addColorStop(.86, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore(); }
  else { g.save(); g.globalCompositeOperation = "screen"; for(let i = 0; i < 70; i++){ const x = R(560, 2080), y = R(300, 410), r = R(3, 12), c = R() > .5 ? "120,255,220" : "255,214,120"; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},.55)`); q.addColorStop(.8, `rgba(${c},.20)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore(); }
}

async function lifeArt(night){ const a = {}, n = night ? "n" : "d"; await Promise.all(["reef", "f0", "f1", "f2", "f3", "f4"].map(k => new Promise(r => { const i = new Image; i.onload = r; i.src = (window.LIFE||"life/") + k + n + ".png"; a[k] = i; }))); return a; }
