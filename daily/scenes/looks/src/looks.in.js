/* ==========================================================================
   LOOKS for ?view=bar: Glass city, XP hill, XP windows, White pearl.
   A look is drawn over the bar that window.js already runs. Nothing here talks to a light, a list or a
   player: it reads what the bar has worked out and presses the bar's own (hidden) controls.
   Built from src/looks.in.js by src/build.py. Pictures are drawn in code by src/*.html.
   The panels are always dark (NI). The picture follows the real time of day (LATE = night), turned down by day so it never glares.
   Previews: ?view=bar&look=glass|hill|windows|pearl &lt=day|night|bright &ls=0|1 (snow) &lc=event|fact|lesson|question|answer|hours|rain
   ========================================================================== */
(function(){
"use strict";
const DIR = "/daily/scenes/looks/", P_ = new URLSearchParams(location.search);
let X, q, LOOK, NI = true, LATE = false, SNOW = false, DK = false, MODE = "clear", root, ui;
const esc = s => X.escH(s), txt = s => { const e = q(s); return e ? e.textContent.trim() : ""; };

/* ---------------------------------------------------------------- shared art (lifted from the mock-ups) */
/*LIFT lib gloss star mic bulb note cover P fishy*/
/*LIFT aero rr drift cap shift*/
const plus = s => `<svg width=${s} height=${s} viewBox="0 0 40 40"><path d="M20 6V34M6 20H34" stroke="currentColor" stroke-width=7 stroke-linecap=round /></svg>`;
const info = s => `<svg width=${s} height=${s} viewBox="0 0 34 34"><circle cx=17 cy=17 r=15 fill="#1c74e0" stroke="#0a3f90" stroke-width=2 /><path d="M17 15v10M17 9v.5" stroke="#fff" stroke-width=5 stroke-linecap=round /></svg>`;
P.play = "M8 4.5v15l12-7.5z";
const btn = (act, c, s, inner, x = "") => `<div class="gel o ${c}" data-a="${act}" role=button style="width:${s}px;height:${s}px;${x}">${inner}</div>`;
const trio = (a, b) => btn("prev", "blu", a, ic("prev", a * .42)) + btn("play", "blu", b, `<span data-w=pp data-s=${b * .42}></span>`) + btn("next", "blu", a, ic("next", a * .42));
/* an equaliser that only moves while music does */
const eq = (n, h, w = 11) => `<div class=eq style="height:${h}px">${[...Array(n)].map((_, i) => `<i style="width:${w}px;animation-duration:${(.7 + (i * 37 % 10) / 14).toFixed(2)}s;animation-delay:-${(i * 53 % 17) / 10}s"></i>`).join("")}</div>`;

/* The sky outside, as a wet glossy picture. */
function wxIcon(s){
  const c = String(((X.ST().wx || {}).cond) || "").toLowerCase().replace(/[ _]/g, "");
  const fam = /light|thunder/.test(c) ? "storm" : /snow|sleet|hail/.test(c) ? "snow" : /rain|pour|drizz|shower/.test(c) ? "rain" : /fog|mist|haz/.test(c) ? "fog" : /wind/.test(c) ? "wind" : /part/.test(c) ? "part" : /cloud|overcast/.test(c) ? "cloud" : "clear";
  const grey = /storm|rain/.test(fam), body = fam === "clear" || fam === "part" || fam === "wind";
  const big = fam === "clear", up = /storm|rain|snow/.test(fam) ? -16 : 0;
  const moon = `<circle cx=46 cy=42 r=50 fill="#9fe9ff" opacity=.16 /><circle cx=46 cy=42 r=40 fill="#bff3ff" opacity=.16 /><path d="M58 13a31 31 0 1 0 19 43A27 27 0 0 1 58 13z" fill="#fff3c0" stroke="#d9b64e" stroke-width=1.5 /><path d="M50 16a28 28 0 0 0-30 22q10-14 24-15z" fill="#fff" opacity=.8 />`;
  const sol = `<circle cx=46 cy=44 r=52 fill="url(#lks2)"/><circle cx=46 cy=44 r=31 fill="url(#lks1)" stroke="#d96c00" stroke-width=1.5 /><ellipse cx=42 cy=29 rx=20 ry=11 fill="#fff" opacity=.75 />`;
  const cl = (x, y, k, d) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M36 104a20 20 0 0 1 2-40 26 26 0 0 1 49-5 23 23 0 0 1 4 45z" fill="url(#${d ? "lkc3" : "lkc1"})" stroke="${d ? "#3d566e" : "#5c9cc8"}" stroke-width=2 /><path d="M42 70a22 20 0 0 1 42-7 18 17 0 0 1 17 10c-16-6-40-6-66 6a14 14 0 0 1 7-9z" fill="url(#lkc2)"/></g>`;
  const drop = (x, y) => `<path d="M${x} ${y}q9 13 0 18q-9-5 0-18z" fill="#58c8ff" stroke="#0a66b4" stroke-width=1.5 />`, fl = (x, y) => `<g transform="translate(${x} ${y})" stroke="#0a5aa8" stroke-width=5 stroke-linecap=round><path id=f d="M0-8V8M-7-4L7 4M-7 4L7-4"/><path d="M0-8V8M-7-4L7 4M-7 4L7-4" stroke="#fff" stroke-width=2.6 /></g>`;
  let o = "";
  if(body) o += `<g transform="${big ? "translate(8 8) scale(1.15)" : ""}">${LATE ? moon : sol}</g>`;
  if(fam === "cloud" || fam === "fog") o += cl(20, -14, .78, true);
  if(!big) o += cl(0, up, 1, grey);
  if(fam === "rain") o += drop(44, 92) + drop(64, 98) + drop(84, 92);
  if(fam === "snow") o += fl(44, 104) + fl(65, 110) + fl(86, 104);
  if(fam === "storm") o += `<path d="M68 76L48 104h14l-6 16 24-26H66l8-18z" fill="#ffe23a" stroke="#c47e00" stroke-width=2 stroke-linejoin=round />`;
  if(fam === "fog") o += `<path d="M22 92h76M30 106h70" stroke="#fff" stroke-width=7 stroke-linecap=round opacity=.95 />`;
  if(fam === "wind") o += `<path d="M14 84h60a11 11 0 1 0-11-11M22 100h66a10 10 0 1 1-10 10" fill=none stroke="#fff" stroke-width=6 stroke-linecap=round />`;
  return `<svg width=${s} height=${s} viewBox="0 0 120 120" style="overflow:visible"><defs><radialGradient id=lks1 cx=.38 cy=.28 r=.8><stop offset=0 stop-color="#fffde0"/><stop offset=.35 stop-color="#ffe04a"/><stop offset=.75 stop-color="#ff9d0a"/><stop offset=1 stop-color="#e06a00"/></radialGradient><radialGradient id=lks2><stop offset=.5 stop-color="#fff3a0" stop-opacity=.85 /><stop offset=1 stop-color="#ffe45a" stop-opacity=0 /></radialGradient><linearGradient id=lkc1 x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="#fff"/><stop offset=.55 stop-color="#e3f3fc"/><stop offset=1 stop-color="#86bbdf"/></linearGradient><linearGradient id=lkc3 x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="#dfe9f2"/><stop offset=.55 stop-color="#9fb4c8"/><stop offset=1 stop-color="#5f7b94"/></linearGradient><linearGradient id=lkc2 x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="#fff"/><stop offset=1 stop-color="#fff" stop-opacity=0 /></linearGradient></defs>${o}</svg>`;
}
/* The glass marble beside a headline: what kind of story it is. */
function marble(kind, s){
  const k = String(kind).toLowerCase();
  const sky = /sky|moon|meteor|star|morning|night|season|forecast/.test(k);
  const inner = k === "fact" ? `<g transform="translate(33 30) scale(1.55)"><path d="M24 3a15 15 0 0 0-8.500 27c2 2 3 4 3 6h11c0-2 1-4 3-6A15 15 0 0 0 24 3z" fill="#ffe65a" stroke="#fff" stroke-width=2 /><rect x=18 y=37 width=12 height=7 rx=3 fill="#dfeaf4"/></g>`
    : /hol|trad|party|weird|year/.test(k) ? [[70, 62, 30, "#ffe65a"], [40, 92, 17, "#7dffcf"], [102, 94, 20, "#ff9ad5"]].map(([x, y, r, c]) => [...Array(12)].map((_, i) => { const a = i * Math.PI / 6; return `<path d="M${x + Math.cos(a) * r * .35} ${y + Math.sin(a) * r * .35}L${x + Math.cos(a) * r} ${y + Math.sin(a) * r}" stroke="${c}" stroke-width=3.5 stroke-linecap=round />`; }).join("")).join("")
    : sky ? `${[[30,60],[52,44],[100,96],[112,70],[36,96],[84,112],[88,58],[20,82]].map(([x, y], i) => `<circle cx=${x} cy=${y} r=${1.2 + i % 3 * .7} fill="#fff"/>`).join("")}<path d="M46 98L122 26L128 33Z" fill="url(#lkm2)"/><circle cx=47 cy=97 r=20 fill="url(#lkm3)"/><path d="M92 112L118 86L121 90Z" fill="url(#lkm2)" opacity=.8 /><path d="M0 140V122Q40 104 74 118T140 112V140Z" fill="#063a34"/>`
    : /game|anime|out|play/.test(k) ? `<path d="M52 42L104 72L52 102Z" fill="#fff" stroke="#bdf3ff" stroke-width=5 stroke-linejoin=round />`
    : /rain|weather/.test(k) ? `<path d="M70 30C78 50 98 64 98 84A28 27 0 0 1 42 84C42 64 62 50 70 30z" fill="#9fe2ff" stroke="#fff" stroke-width=4 /><path d="M54 86a16 16 0 0 0 12 15" fill=none stroke="#fff" stroke-width=5 stroke-linecap=round />`
    : `<circle cx=70 cy=74 r=34 fill="#f2fbff" stroke="#fff" stroke-width=5 /><path d="M70 52V75L86 84" fill=none stroke="#0a58b4" stroke-width=7 stroke-linecap=round stroke-linejoin=round />`;
  return `<svg width=${s} height=${s} viewBox="0 0 140 140"><defs><radialGradient id=lkm1 cx=.5 cy=1.05 r=1.1><stop offset=0 stop-color="#35e0c8"/><stop offset=.4 stop-color="#1466c8"/><stop offset=1 stop-color="#0a1250"/></radialGradient><linearGradient id=lkm2 x1=1 y1=0 x2=0 y2=1><stop offset=0 stop-color="#fff" stop-opacity=0 /><stop offset=1 stop-color="#fff"/></linearGradient><radialGradient id=lkm3><stop offset=0 stop-color="#fff"/><stop offset=.3 stop-color="#bff6ff"/><stop offset=1 stop-color="#5fdcff" stop-opacity=0 /></radialGradient><linearGradient id=lkm4 x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="#fff" stop-opacity=.85 /><stop offset=1 stop-color="#fff" stop-opacity=.05 /></linearGradient><clipPath id=lkm5><circle cx=70 cy=70 r=65 /></clipPath></defs><circle cx=70 cy=70 r=69 fill="#00305c" opacity=.6 /><circle cx=70 cy=70 r=65 fill="url(#lkm1)"/><g clip-path="url(#lkm5)">${inner}</g><ellipse cx=70 cy=32 rx=46 ry=23 fill="url(#lkm4)"/><circle cx=70 cy=70 r=65 fill=none stroke="#fff" stroke-width=3.500 /></svg>`;
}

/* ---------------------------------------------------------------- lesson pictures (see learn.js) */
const INK = () => DK ? "#ffffff" : "#07375e", LINE = () => DK ? "#8fe2ff" : "#0a77c8", HOT = () => DK ? "#ffcf5a" : "#e87a00";
function lines2(t){ if(t.length <= 9 || !t.includes(" ")) return [t]; const w = t.split(" "); let b = 1, best = 1e9; for(let i = 1; i < w.length; i++){ const m = Math.max(w.slice(0, i).join(" ").length, w.slice(i).join(" ").length); if(m < best){ best = m; b = i; } } return [w.slice(0, b).join(" "), w.slice(b).join(" ")]; }
const PAL = [["#1b8df0", "#0453b8"], ["#17b9d8", "#00708c"], ["#4fb81a", "#2a7a08"], ["#f08a1a", "#a84a00"]];
function gbox(x, y, w, h, t, c, f){
  const L = lines2(t), lh = f * 1.02, [a, b] = PAL[c % 4];
  return `<rect x=${x} y=${y} width=${w} height=${h} rx=14 fill="${a}" stroke="#fff" stroke-width=2.5 /><rect x=${x} y=${y} width=${w} height=${h} rx=14 fill="url(#lkgB)"/>` + L.map((s, i) => `<text x=${x + w / 2} y=${y + h / 2 + f * .35 + (i - (L.length - 1) / 2) * lh} text-anchor=middle font-size=${f} font-weight=700 fill="#fff" style="paint-order:stroke;stroke:${b};stroke-width:3.5px">${esc(s)}</text>`).join("");
}
function pic(spec, W = 494){
  const i = spec.indexOf(":"), kind = spec.slice(0, i), body = spec.slice(i + 1);
  const svg = (h, s) => `<svg class=pic width=${W} height=${h} viewBox="0 0 ${W} ${h}" style="overflow:visible"><defs><linearGradient id=lkgB x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="#fff" stop-opacity=.66 /><stop offset=.44 stop-color="#fff" stop-opacity=.10 /><stop offset=.5 stop-color="#fff" stop-opacity=0 /><stop offset=1 stop-color="#fff" stop-opacity=.30 /></linearGradient></defs>${s}</svg>`;
  const dot = (d, n, k) => `<circle r=7 fill="${HOT()}" stroke="#fff" stroke-width=2 opacity=0><animateMotion dur="${n * 1.1 + 1.6}s" repeatCount=indefinite calcMode=linear keyPoints="0;0;1;1" keyTimes="0;${k / (n + 1.2)};${(k + .9) / (n + 1.2)};1" path="${d}"/><animate attributeName=opacity dur="${n * 1.1 + 1.6}s" repeatCount=indefinite calcMode=discrete values="0;1;0" keyTimes="0;${Math.max(.001, k / (n + 1.2))};${(k + .9) / (n + 1.2)}"/></circle>`;
  if(kind === "flow"){
    const N = body.split(/>(?!=)/).map(p => { const m = /^\|(.+?)\|(.*)$/.exec(p); return m ? {l: m[1], t: m[2]} : {l: "", t: p}; }), n = N.length;
    let f = 27, lf = 22, w, g;
    for(;; f--){
      lf = Math.max(20, f - 4);
      w = N.map(b => Math.max(58, Math.max(...lines2(b.t).map(s => s.length)) * f * .56 + 24)); g = N.slice(1).map(b => b.l ? Math.max(42, b.l.length * lf * .53 + 12) : 42);
      const sum = w.concat(g).reduce((a, b) => a + b, 0);
      if(sum <= W || f <= 17){ const ex = Math.max(0, W - sum); if(g.length) g = g.map(v => v + ex * .5 / g.length); w = w.map(v => v + ex * .5 / n); break; }
    }
    let x = 1, s = "", H = 104, y = 24, bh = 72, cy = y + bh / 2 + 6;
    N.forEach((b, k) => {
      if(k){ const a = x + 4, e = x + g[k - 1] - 6; s += `<path d="M${a} ${cy}H${e - 8}" stroke="${LINE()}" stroke-width=4.5 /><path d="M${e} ${cy}l-16-9v18z" fill="${LINE()}"/>` + (b.l ? `<text x=${(a + e) / 2} y=${cy - 14} text-anchor=middle font-size=${lf} font-weight=700 fill="${INK()}">${esc(b.l)}</text>` : "") + dot(`M${a} ${cy}H${e}`, n - 1, k - 1); x += g[k - 1]; }
      s += gbox(x, y, w[k], bh, b.t, k, f); x += w[k];
    });
    return svg(H, s);
  }
  if(kind === "hub"){
    const [a, b, c] = body.split(">"), R = (c || "").split(",").filter(Boolean), nx = R.length || 1, H = R.length > 2 ? 168 : 124, f = 25;
    const wA = Math.max(84, Math.max(...lines2(a).map(s => s.length)) * f * .56 + 24), wB = Math.max(92, Math.max(...lines2(b).map(s => s.length)) * f * .56 + 24), wC = R.length ? Math.max(110, Math.max(...R.map(s => s.length)) * 23 * .56 + 26) : 0;
    const gap = (W - wA - wB - wC - 2) / (R.length ? 2 : 1), xB = 1 + wA + gap, xC = xB + wB + gap, cy = H / 2, d1 = `M${wA + 5} ${cy}H${xB - 6}`;
    let s = `<path d="M${wA + 5} ${cy}H${xB - 14}" stroke="${LINE()}" stroke-width=4.5 /><path d="M${xB - 5} ${cy}l-16-9v18z" fill="${LINE()}"/>` + dot(d1, 4, 0);
    const rh = R.length > 2 ? 48 : 54, rg = (H - rh * nx - 4) / Math.max(1, nx - 1);
    R.forEach((t, k) => { const y = nx > 1 ? 2 + k * (rh + rg) : cy - rh / 2, m = y + rh / 2, x0 = xB + wB + 4, x1 = xC - 6, d = `M${x0} ${cy}C${x0 + gap * .5} ${cy} ${x1 - gap * .5} ${m} ${x1} ${m}`; s += `<path d="${d}" fill=none stroke="${LINE()}" stroke-width=4 />` + dot(d, 4, 1 + k) + gboxOne(xC, y, wC, rh, t, 2, 23); });
    return svg(H, s + gbox(1, cy - 40, wA, 80, a, 0, f) + gbox(xB, cy - 40, wB, 80, b, 1, f));
  }
  if(kind === "vs") return `<div class="f pic" style="width:${W}px;gap:14px;align-items:stretch">${body.split(";").map((p, k) => { const j = p.indexOf("="); return `<div style="flex:1;border-radius:16px;padding:10px 14px 12px;color:#fff;border:2.5px solid #fff;background:linear-gradient(180deg,rgba(255,255,255,.52),rgba(255,255,255,.06) 46%,rgba(255,255,255,0) 50%),${k ? "#c96a08" : "#0f74d4"};text-shadow:0 2px 3px rgba(0,20,60,.7)"><div style="font-size:28px;font-weight:700;line-height:1.1">${esc(p.slice(0, j))}</div><div style="font-size:25px;font-weight:600;line-height:1.18;margin-top:4px">${esc(p.slice(j + 1))}</div></div>`; }).join("")}</div>`;
  // bars
  const B = body.split(";").map(p => p.split("=")), rh = Math.min(42, 156 / B.length), wide = s => [...s].reduce((n, c) => n + (/[%mwMW@]/.test(c) ? 21 : /[.,:il |]/.test(c) ? 7.5 : 14.2), 16), lab = Math.max(...B.map(b => wide(b[0]))), vw = Math.max(...B.map(b => wide(b[1]))), mw = W - lab - vw - 8;
  return svg(rh * B.length, B.map((b, k) => { const w = Math.max(14, mw * b[2] / 100), y = k * rh + 4, h = rh - 10; return `<text x=${lab - 12} y=${y + h / 2 + 8.5} text-anchor=end font-size=24 font-weight=700 fill="${INK()}">${esc(b[0])}</text><rect x=${lab} y=${y} width=${w} height=${h} rx=9 fill="${PAL[k === B.length - 1 || +b[2] === 100 ? 3 : 0][0]}" stroke="#fff" stroke-width=2 /><rect x=${lab} y=${y} width=${w} height=${h} rx=9 fill="url(#lkgB)"/><text x=${lab + w + 10} y=${y + h / 2 + 8.5} font-size=24 font-weight=700 fill="${INK()}">${esc(b[1])}</text>`; }).join(""));
}
const gboxOne = (x, y, w, h, t, c, f) => `<rect x=${x} y=${y} width=${w} height=${h} rx=12 fill="${PAL[c][0]}" stroke="#fff" stroke-width=2.5 /><rect x=${x} y=${y} width=${w} height=${h} rx=12 fill="url(#lkgB)"/><text x=${x + w / 2} y=${y + h / 2 + f * .35} text-anchor=middle font-size=${f} font-weight=700 fill="#fff" style="paint-order:stroke;stroke:${PAL[c][1]};stroke-width:3.5px">${esc(t)}</text>`;

/* ---------------------------------------------------------------- what the corner says */
const START = new Date(2026, 11, 31), GAPS = [1, 3, 7, 21, 60], DAY = 864e5;
let asDay = 0;
const dayNo = () => asDay || Math.max(1, Math.round((new Date().setHours(0, 0, 0, 0) - START) / DAY) + 1);
const mem = { get(){ try { return JSON.parse(localStorage.getItem("look-learn") || "{}"); } catch { return {}; } }, set(o){ try { localStorage.setItem("look-learn", JSON.stringify(o)); } catch {} } };
/* The evening question: anything you marked that is due, then lessons met 1, 3, 7, 21 or 60 days ago, then today's. */
function pickReview(){
  const n = dayNo(), m = mem.get(), due = Object.keys(m).map(Number).filter(k => k <= n && m[k].due <= n).sort((a, b) => m[a].due - m[b].due);
  if(due.length) return due[0];
  for(const g of GAPS) if(n - g >= 1 && !m[n - g]) return n - g;
  return m[n] ? 0 : n;
}
const C = { at: 0, i: 0, hold: 0, flip: false, extra: null, extraT: 0, key: "", rev: 0, revDay: 0 };
function rainDue(){ const c = X.ST().cast; return !!(c && (/starting|stopping|thunder|alert/.test(c.kind || "") || (Array.isArray(c.minutes) && c.minutes.some(b => b.mm >= .1)))); }
function slide(id){
  const n = dayNo(), LS = window.LOOK_LESSONS, FS = window.LOOK_FACTS;
  if(id === "rain"){ const c = X.ST().cast || {}; return {id, m: "rain", k: "Weather", r: "Now", t: c.headline || "", d: c.detail || "", x: `<div class=chart>${X.chart(c, DK ? "#9fe6ff" : "#0a77c8")}</div>`}; }
  if(id === "hours"){ const f = food(), hl = txt("#w-hl"), sun = (/Sunset.*/.exec(hl) || [""])[0]; return {id, m: "hours", k: "Next hours", r: sun, t: "", d: "", x: `<div class="f hrs big">${hours()}</div><div class=more>${[txt("#w-next"), f && `${f.kcal} of ${f.goal} kcal${f.burn ? `, ${f.burn} burned` : ""}`, f && f.wt && `${f.wt} this week`].filter(Boolean).map(s => `<div>${esc(s)}</div>`).join("")}</div>`}; }
  if(id === "fact"){ const f = FS[(n - 1) % FS.length]; return {id, m: "fact", k: "Fun fact", r: "Today", t: f[0], d: f[1]}; }
  if(id === "lesson"){
    if((new Date().getHours() >= 16 || /question|answer/.test(P_.get("lc") || "")) && P_.get("lc") !== "lesson"){
      if(C.revDay !== n){ C.revDay = n; C.rev = pickReview(); C.flip = P_.get("lc") === "answer"; }
      if(C.rev){ const l = LS[(C.rev - 1) % LS.length], r = C.rev === n ? "Today's lesson" : `From day ${C.rev}`;
        return C.flip ? {id, key: "a" + C.rev, learn: 1, k: "System design", r, t: l[4], d: l[1], x: "", btns: 1, big: 1} : {id, key: "q" + C.rev, learn: 1, k: "System design", r, t: l[3], d: "", x: "", hint: 1, big: 1}; }
    }
    const l = LS[(n - 1) % LS.length]; return {id, learn: 1, k: "System design", r: `${(n - 1) % LS.length + 1} of ${LS.length}`, t: l[0], d: l[1], x: pic(l[2], LOOK === "glass" ? 500 : 506)};
  }
  const nye = q("#w-nye").innerHTML, k = txt("#w-kind") || "Today", t = txt("#w-title");
  return {id: "event", m: k + t, k, r: /today|tonight|this week|now/i.test(k) ? "" : "Today", t, d: nye ? "" : txt("#w-detail"), x: nye ? `<div class="f nye" data-w=nye>${nye}</div>` : ""};
}
function order(){ return (rainDue() ? ["rain"] : []).concat(["event", "fact", "lesson"]); }
const STAY = {rain: 60, event: 150, fact: 45, lesson: 75, hours: 25};
function corner(force){
  const now = Date.now(), d = new Date(), pin = P_.get("lc"), L = order();
  const late = d.getMonth() === 11 && d.getDate() === 31 && d.getHours() === 23 || d.getMonth() === 0 && d.getDate() === 1 && d.getHours() === 0;   // midnight belongs to the countdown
  let id;
  if(pin) id = /question|answer/.test(pin) ? "lesson" : pin;
  else if(C.extra && now < C.extraT) id = C.extra;
  else {
    C.extra = null;
    if(!C.at) C.at = now;
    if(L[0] === "rain" && !C.rained){ C.i = 0; C.at = now; } C.rained = L[0] === "rain";
    C.i %= L.length;
    if(now - C.at > Math.max(STAY[L[C.i]] * 1000, C.hold) ){ C.i = (C.i + 1) % L.length; C.at = now; C.hold = 0; C.flip = false; }
    id = late ? "event" : L[C.i];
  }
  const s = slide(id), key = [s.id, s.key, s.t, s.d, s.r, s.id === "event" ? !!s.x : s.x].join("|");
  if(s.id === "event" && s.x){ const e = ui.querySelector("[data-w=nye]"); if(e && e.innerHTML !== q("#w-nye").innerHTML) e.innerHTML = q("#w-nye").innerHTML; }
  if(key === C.key && !force) return;
  const box = ui.querySelector("[data-w=corner]"), old = box.firstElementChild, first = !C.key || force; C.key = key;
  const e = document.createElement("div"); e.className = "slide"; e.dataset.a = "corner"; box.append(e); LK[LOOK].card(e, s);
  if(first){ box.querySelectorAll(".slide").forEach(z => z !== e && z.remove()); return; }
  e.classList.add("in"); if(old){ old.classList.remove("in"); old.classList.add("out"); setTimeout(() => old.remove(), 600); }
}
function cornerTap(){
  const s = slide(C.extra || order()[C.i % order().length]);
  if(C.extra){ C.extra = null; return corner(); }
  if(s.hint){ C.flip = true; C.hold = 90000; C.at = Date.now(); return corner(); }
  C.i = (C.i + 1) % order().length; C.at = Date.now(); C.hold = 0; C.flip = false; corner();
}
function learned(ok){
  const m = mem.get(), n = dayNo(), r = m[C.rev] || {g: 0}; r.g = ok ? Math.min(GAPS.length - 1, (r.g || 0) + 1) : 0; r.due = n + GAPS[ok ? r.g : 0]; m[C.rev] = r; mem.set(m);
  C.revDay = 0; C.flip = false; C.i = 0; C.at = Date.now(); C.hold = 0; corner();
}
/* body of a card, shared by the four looks: picture, big line, small line */
const cardBody = (s, t, d) => `${s.x && s.learn ? `<div style="margin:6px 0 4px">${s.x}</div>` : ""}${s.t ? `<div class=ct1 style="font-size:${s.big ? t - 8 : s.learn ? t - 5 : t}px">${esc(s.t)}</div>` : ""}${s.d ? `<div class=ct2 style="font-size:${d}px">${esc(s.d)}</div>` : ""}${s.x && !s.learn ? s.x : ""}${s.hint ? `<div class="f ct3">${bulb(40)}Think, then tap to see</div>` : ""}${s.btns ? `<div class="f" style="gap:14px;margin-top:14px"><div class="gel aqu" data-a=again role=button style="flex:1;height:66px;border-radius:33px;font-size:27px">Again tomorrow</div><div class="gel grn" data-a=gotit role=button style="flex:1;height:66px;border-radius:33px;font-size:27px">Got it</div></div>` : ""}`;

/* ---------------------------------------------------------------- facts the looks print */
function food(){ const b = q("#w-food"); if(!b || b.hidden) return null; const m = /([\d,]+)\s*\/\s*([\d,]+)\s*kcal/.exec(b.textContent); if(!m) return null; const n = s => +s.replace(/,/g, ""), br = /([\d,]+) burned/.exec(b.textContent), w = b.querySelector(".wt"); return {kcal: m[1], goal: m[2], pct: Math.min(100, n(m[1]) / n(m[2]) * 100), short: b.classList.contains("short"), burn: br && br[1] !== "0" ? br[1] : "", wt: w ? w.textContent.trim() : ""}; }
const hours = () => [...document.querySelectorAll("#w-hr > div")].map(d => `<div class="${d.className}"><span>${d.children[0].textContent.replace(/([AP])$/, " $1M")}</span><b>${d.children[1].textContent.replace("☂ ", "")}</b></div>`).join("");
const date = () => { const d = new Date(); return ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()] + " " + ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][d.getMonth()] + " " + d.getDate(); };
function vals(){
  const hl = txt("#w-hl"), m = /H (-?\d+)° · L (-?\d+)°/.exec(hl), f = food();
  return {temp: txt("#w-temp"), cond: txt("#w-cond"), hi: m ? m[1] + "°" : "–", lo: m ? m[2] + "°" : "–", time: X.hm(new Date()), date: date(), kcal: f ? f.kcal + " kcal" : "", dk: date() + (f ? " · " + f.kcal + " kcal" : ""), foodt: f ? `${f.kcal} of ${f.goal}` : "", count: txt("#w-todo .n")};
}

/* ---------------------------------------------------------------- the four looks */
const blur = (x, y) => `background:url(${pictures().blur}) ${-x}px ${-y}px/2560px 720px`;
let gi = 0;
/* A sheet of curved glass. The view through it is a blurred copy of the picture, so nothing is re-blurred each frame. */
const G = (x, y, w, h, r, inner, t) => {
  const d = rr(w, h, r, t), k = "lkg" + gi++, L = 70, path = d.replace(/[MHVAQZ][^MHVAQZ]*/g, s => shift(s, L));
  return `<div class=a style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><svg class=a style="left:${-L}px;top:-30px;overflow:visible" width=${w + L} height=${h}><path transform="translate(${L} 30)" d="${d}" fill="#001c3c" opacity="${NI ? .55 : .34}" style="filter:blur(13px)"/></svg>
 <div class=a style="left:${-L}px;top:0;width:${w + L}px;height:${h}px;clip-path:path('${path}')"><div class=a style="inset:0;${blur(x - L, y)};filter:${NI ? `saturate(.9) brightness(${LATE ? .42 : .26})` : "saturate(1.6) brightness(.94)"}"></div><div class=a style="inset:0;background:${NI ? "linear-gradient(180deg,rgba(20,44,66,.46),rgba(5,14,30,.70) 45%,rgba(6,24,42,.62))" : "linear-gradient(180deg,rgba(40,150,232,.56),rgba(0,98,198,.70) 45%,rgba(0,128,216,.62))"}"></div></div>
 <svg class=a style="left:0;top:0;overflow:visible" width=${w} height=${h}><defs><clipPath id=${k}><path d="${d}"/></clipPath><linearGradient id=${k}a x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="#fff" stop-opacity="${NI ? .17 : .66}"/><stop offset=1 stop-color="#fff" stop-opacity="${NI ? .02 : .07}"/></linearGradient><radialGradient id=${k}b cx=.5 cy=1 r=.75 gradientTransform="translate(0 .62) scale(1 .38)"><stop offset=0 stop-color="${NI ? "#2fa79a" : "#c8ff7a"}" stop-opacity="${NI ? .34 : .75}"/><stop offset=.5 stop-color="#37d9ff" stop-opacity="${NI ? .10 : .34}"/><stop offset=1 stop-color="#37d9ff" stop-opacity=0 /></radialGradient><linearGradient id=${k}c x1=0 y1=0 x2=1 y2=1><stop offset=0 stop-color="#fff"/><stop offset=.35 stop-color="#dffaff" stop-opacity=.75 /><stop offset=.65 stop-color="#8fe9ff" stop-opacity=.65 /><stop offset=1 stop-color="#fff"/></linearGradient></defs>
 <g clip-path="url(#${k})"><rect width=${w} height=${h} fill="url(#${k}b)"/><path d="M${w * .50} 0L${w * .30} ${h}H${w * .44}L${w * .64} 0ZM${w * .69} 0L${w * .49} ${h}H${w * .53}L${w * .73} 0Z" fill="#fff" opacity=.075 /><path d="M0 0H${w}V26C${w * .72} 78 ${w * .30} 40 0 ${Math.min(108, h * .34)}Z" fill="url(#${k}a)"/></g>
 <path d="${d}" fill=none stroke="${NI ? "#001226" : "#003a74"}" stroke-opacity=.75 stroke-width=4.500 /><path d="${d}" fill=none stroke="url(#${k}c)" stroke-opacity="${NI ? .36 : 1}" stroke-width=2.600 /></svg><div class=a style="inset:0">${inner}</div>${w < 500 ? cap(16, 3, w - 118, 19, 77) : t > 180 && !/marb/.test(inner) ? cap(20, 3, w - 40, 17, 31) : cap(118, 3, w - 142, 17, 31)}</div>`;
};
const ask = (w, h, f, m, c = "grn") => `<div class="gel ${c} ask" data-a=ask role=button style="width:${w}px;height:${h}px;border-radius:${h / 2 + 2}px;font-size:${f}px">${mic(m)}<span data-w=askt>Ask</span></div>`;
const V = k => `<span data-f=${k}></span>`, wx = s => `<span data-w=wx data-s=${s}></span>`;
const lcdHours = () => { const h = hours(); return h ? `<div class="f hrs">${h}</div>` : `<div class="f hrs" style="justify-content:center"><b style="font-size:28px">Nothing playing</b></div>`; };
const LK = {};

LK.glass = {
  dark: () => true, world: "city",
  ui(){
    const wave = "M0 52C220 26 520 56 760 50C890 46 912 6 1030 4H1410C1528 6 1552 46 1680 50C1950 58 2250 24 2560 40V170H0Z", edge = wave.replace("V170H0Z", "");
    return `
<div class=a data-a=wx style="left:36px;top:20px;width:330px;height:330px;border-radius:50%;box-shadow:0 22px 44px rgba(0,30,70,.48),0 0 0 2px rgba(0,50,100,.55)"><canvas id=lk-lens width=330 height=330 style="border-radius:50%;filter:blur(1.4px) saturate(1.25)"></canvas>
 <div class=a style="inset:0;border-radius:50%;background:radial-gradient(circle at 50% 56%,${NI ? "rgba(9,30,54,1),rgba(5,18,38,1) 50%,rgba(6,30,54,.75) 60%,rgba(4,30,50,.35) 70%" : "rgba(30,146,232,1),rgba(6,104,206,1) 50%,rgba(10,130,214,.55) 60%,rgba(0,140,210,0) 70%"});box-shadow:${NI ? "inset 0 0 0 3px rgba(190,215,235,.42),inset 0 0 34px rgba(90,160,190,.35)" : "inset 0 0 0 3px rgba(255,255,255,.92),inset 0 0 34px rgba(200,250,255,.85)"}"></div>
 <div class="a iri" style="inset:4px;border-radius:50%;opacity:${NI ? .22 : .60};background:conic-gradient(from 210deg,transparent,#ff7ad1 24deg,#ffd76a 44deg,#7dffb0 62deg,#58c8ff 80deg,transparent 104deg,transparent 180deg,#9d8bff 204deg,#6ff 226deg,#d8ff7a 246deg,transparent 270deg);-webkit-mask:radial-gradient(circle,transparent 66%,#000 68.500%);mask:radial-gradient(circle,transparent 66%,#000 68.500%)"></div>
 <span class=a style="left:9%;right:9%;top:9%;bottom:3.500%;border-radius:50%;background:radial-gradient(ellipse 60% 34% at 50% 100%,${NI ? "rgba(70,170,160,.42)" : "rgba(215,255,170,.95)"},rgba(90,235,255,${NI ? .12 : .40}) 55%,transparent)"></span><span class=a style="left:15%;right:15%;top:2.500%;height:34%;border-radius:50%;background:linear-gradient(180deg,rgba(255,255,255,${NI ? .26 : .92}),rgba(255,255,255,${NI ? .02 : .05}))"></span>
 <div class=a style="left:102px;top:24px">${wx(126)}</div><div class="a ts" data-fit=250 style="left:0;right:0;top:140px;text-align:center;font-size:122px;font-weight:600;line-height:1;letter-spacing:-.04em;text-indent:.24em">${V("temp")}</div><div class="a ts" data-fit=230 style="left:0;right:0;top:250px;text-align:center;font-size:33px;font-weight:700;white-space:nowrap">${V("cond")}</div>${cap(62, 5, 206, 21, 53, 165)}</div>
${[["High", "hi", 372, 26, 124], ["Low", "lo", 398, 160, 108]].map(([a, b, x, y, s]) => `<div class="gel o ${a === "High" ? "org" : "aqu"}" data-a=wx style="position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px;line-height:1;flex-direction:column;gap:3px"><span style="font-size:23px">${a}</span><span style="font-size:${s * .35}px">${V(b)}</span></div>${cap(x + s * .17, y + s * .02, s * .66, 12, s * 3, s * .5)}`).join("")}
<div data-w=corner></div>
${G(2086, 24, 440, 532, 34, `<div class="f ts" style="height:92px;padding:0 14px 0 24px;gap:14px;font-weight:700;font-size:35px">To do<span style="font-size:25px">${V("count")}</span>${btn("add", "grn", 76, plus(40), "margin-left:auto")}</div><div class=todo data-w=todo style="height:426px;--h:85px;padding:0 8px 0 18px;margin-right:9px"></div>`)}
<div class=a style="left:0;top:550px;width:2560px;height:170px;clip-path:path('${wave}');${blur(0, 550)};filter:${NI ? `saturate(.9) brightness(${LATE ? .36 : .24})` : "saturate(1.7) brightness(.80)"}"></div>
<svg class=a style="left:0;top:550px;overflow:visible" width=2560 height=170><defs><clipPath id=lkwk><path d="${wave}"/></clipPath><linearGradient id=lkw1 x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="${NI ? "#33566c" : "#b8f3ff"}" stop-opacity=.62 /><stop offset=.52 stop-color="${NI ? "#0c2238" : "#0a72c4"}" stop-opacity=.62 /><stop offset=1 stop-color="${NI ? "#040c18" : "#003f92"}" stop-opacity=.90 /></linearGradient><linearGradient id=lkw2><stop offset=0 stop-color="#b6ff3a" stop-opacity=0 /><stop offset=.25 stop-color="#b6ff3a" stop-opacity=.75 /><stop offset=.6 stop-color="#2dffd0" stop-opacity=.65 /><stop offset=1 stop-color="#2dffd0" stop-opacity=0 /></linearGradient><linearGradient id=lkw3><stop offset=0 stop-color="#38e8ff" stop-opacity=.65 /><stop offset=.5 stop-color="#5fb4ff" stop-opacity=.15 /><stop offset=.8 stop-color="#c4ff4a" stop-opacity=.65 /><stop offset=1 stop-color="#38e8ff" stop-opacity=.3 /></linearGradient><linearGradient id=lkw4 x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="#fff" stop-opacity=.75 /><stop offset=1 stop-color="#fff" stop-opacity=.04 /></linearGradient></defs>
 <path d="${edge}" fill=none stroke="#001c3c" stroke-opacity=.5 stroke-width=16 style="filter:blur(9px)"/><g clip-path="url(#lkwk)"><path d="${wave}" fill="url(#lkw1)"/><path d="M0 128C420 40 860 176 1300 104S2140 60 2560 132V152C2140 84 1740 134 1300 134S420 92 0 156Z" fill="url(#lkw2)" opacity="${NI ? .22 : 1}"/><path d="M0 84C500 150 820 70 1280 128S2120 168 2560 74V96C2120 190 1700 156 1280 146S500 172 0 110Z" fill="url(#lkw3)" opacity="${NI ? .22 : 1}"/><path d="M0 0H2560V62C2050 98 1800 74 1560 78S980 40 700 82S220 66 0 88Z" fill="url(#lkw4)" opacity="${NI ? .20 : 1}"/></g><path d="${edge}" fill=none stroke="${NI ? "#001226" : "#00407c"}" stroke-width=6 stroke-opacity=.6 /><path d="${edge}" fill=none stroke="#fff" stroke-opacity="${NI ? .38 : 1}" stroke-width=3.500 /></svg>${cap(200, 596, 560, 13, 19) + cap(1690, 601, 420, 15, 23) + cap(2150, 593, 380, 14, 29)}
<div class="gel o blu" data-a=menu role=button style="position:absolute;left:30px;top:558px;width:150px;height:150px;box-shadow:${NI ? "inset 0 0 0 3px rgba(190,215,235,.34),inset 0 -6px 22px rgba(70,150,190,.55),0 0 0 3px #04101f,0 0 34px 4px rgba(60,130,170,.30)" : "inset 0 0 0 3px rgba(255,255,255,.75),inset 0 -6px 22px #7ff0ff,0 0 0 3px #04448e,0 0 44px 10px rgba(120,235,255,.75)"}">${star(84)}</div>
<div class="a f" data-w=player style="left:200px;top:616px;height:96px;gap:13px;width:720px"></div>
<div class="a f" data-w=themes style="left:932px;top:568px;gap:14px;width:576px;justify-content:center"></div>
<div class="a f" style="left:1546px;right:34px;top:614px;height:98px;gap:20px"><div class="gel aqu" data-a=all role=button style="width:104px;height:84px;border-radius:30px;font-size:29px">All</div><div class="f sp bsl" data-w=slider style="gap:14px;--t:82px;--tr:30px;font-size:31px"></div>${ask(206, 94, 39, 50)}<div class=ts data-a=wx style="text-align:right;line-height:1.06;white-space:nowrap"><span style="font-size:52px;font-weight:700;letter-spacing:-.02em">${V("time")}</span><br><span style="font-size:25px;font-weight:600">${V("dk")}</span></div></div>`;
  },
  tile(t, i, n, on){ const w = Math.min(134, Math.floor((576 - 14 * (n - 1)) / n)); return `<div data-a=theme data-t="${esc(t.id)}" role=button style="flex:none;width:${w}px;text-align:center"><div class=tile style="position:relative;height:108px;border-radius:24px;overflow:hidden;box-shadow:0 0 0 3.500px var(--ring),0 0 0 5.500px ${on ? "#ff9a1e" : "rgba(0,60,120,.6)"},${on ? "0 0 30px 8px rgba(255,160,40,.85)" : "0 8px 16px rgba(0,30,80,.45)"}"><div style="filter:${NI ? "none" : "brightness(1.35) saturate(1.2)"}">${art(t, w, 108)}</div><span class=a style="left:4%;right:4%;top:3%;height:36%;border-radius:22px 22px 50% 50%/22px 22px 30% 30%;background:linear-gradient(180deg,rgba(255,255,255,${NI ? .24 : .72}),rgba(255,255,255,${NI ? .02 : .08}))"></span></div><div class="ts el" style="font-weight:700;font-size:${w < 110 ? 20 : 24}px;margin-top:9px;line-height:1">${esc(t.nm)}</div></div>`; },
  row: it => `<span class=ck style="width:58px;height:58px;background:radial-gradient(ellipse 72% 42% at 50% 23%,rgba(255,255,255,${NI ? .34 : .95}),rgba(255,255,255,${NI ? .03 : .12}) 96%,transparent),radial-gradient(circle at 50% 96%,${NI ? "#4f97a8,#1d4c66 52%,#0b2336" : "#dcfffa,#3cb6ea 50%,#0a66b4"});box-shadow:inset 0 0 0 2px rgba(225,240,255,${NI ? .42 : .9}),0 0 0 2px rgba(0,20,50,.65),0 4px 9px rgba(0,30,70,.4)">${it}</span>`, rowStyle: "font-size:29px;--line:rgba(255,255,255,.34)", rowTs: "ts",
  player: (on, m) => on ? `${cov(88, 12)}<div class="lcd f" data-a=vol style="width:296px;height:90px;padding:0 14px;gap:8px;overflow:hidden">${m.vol ? vol() : `<div class=sp style="line-height:1.22;min-width:0"><div class=el style="font-weight:700;font-size:26px">${esc(m.t)}</div><div class=el style="font-size:23px">${esc(m.by)}</div></div>${eq(5, 56, 9)}`}</div>${trio(80, 94)}` : `<div class="lcd f" data-a=wx style="width:690px;height:92px;padding:0 20px">${lcdHours()}</div>`,
  card(e, s){
    const probe = s.learn ? `<div class="f ts" style="padding:12px 26px 0;font-weight:700;font-size:27px">${esc(s.k)}<span style="margin-left:auto">${esc(s.r)}</span></div><div class=ts style="padding:2px 26px 20px 28px">${cardBody(s, 47, 29)}</div>`
      : `<div class=a data-marb style="left:-34px;top:-44px;filter:drop-shadow(0 8px 14px rgba(0,30,70,.5))">${marble(s.m, 150)}</div><div class=ts style="padding:14px 26px 22px 32px"><div class=f style="padding-left:96px;font-weight:700;font-size:26px">${esc(s.k)}<span style="margin-left:auto">${esc(s.r)}</span></div><div class=first>${cardBody(s, 46, 31)}</div></div>`;
    const w = 568, x = 1476; e.innerHTML = `<div class=a style="left:${x}px;top:0;width:${w}px;visibility:hidden">${probe}</div>`; fitCard(e);
    const h = Math.max(190, Math.ceil(e.firstChild.offsetHeight)), y = 548 - h, inner = e.firstChild.innerHTML; e.innerHTML = G(x, y, w, h, 34, inner, h - 70); }
};

const XPBAR = () => NI ? "linear-gradient(180deg,#56657f 0,#2a3850 6%,#172136 14%,#131b2d 82%,#0a0f1b 100%)" : "linear-gradient(180deg,#86b8ff 0,#3a86f2 6%,#245edb 14%,#245edb 82%,#1941a5 100%)";
LK.hill = {
  dark: () => NI, world: "hill",
  ui: () => `
<div class=a style="left:-120px;top:-120px;width:1000px;height:540px;background:radial-gradient(ellipse 50% 50%,${NI ? "rgba(0,16,60,.45)" : "rgba(0,64,160,.62)"},transparent)"></div><div class="a f ts" data-a=wx style="left:52px;top:26px;gap:14px;color:#fff">${wx(180)}<div style="font-size:150px;font-weight:600;line-height:1;letter-spacing:-.05em;filter:drop-shadow(0 3px 4px rgba(0,30,90,.6))">${V("temp")}</div><div style="font-size:32px;font-weight:700;line-height:1.3;white-space:nowrap;text-shadow:0 2px 3px #00224e,0 0 8px #0a3a80">${V("cond")}<br>H ${V("hi")} &nbsp; L ${V("lo")}</div></div>
<div class="a f" data-w=themes style="left:60px;top:234px;gap:26px"></div>
<div data-w=player></div>
<div class="a nt" style="left:2106px;top:26px;width:400px;height:520px;transform:rotate(1.2deg);padding:0 8px 0 22px"><div class=a style="left:140px;top:-14px;width:120px;height:32px;background:rgba(255,255,255,${NI ? .16 : .62});transform:rotate(-2deg);box-shadow:0 2px 4px rgba(0,0,0,.18)"></div><div class=f style="height:88px;padding-right:14px;font:700 48px Caveat">To do<span style="font-size:34px;margin-left:14px;color:${NI ? "#dcc78a" : "#8a6a00"}">${V("count")}</span>${btn("add", "grn", 66, plus(34), "margin-left:auto")}</div><div class=todo data-w=todo style="height:422px;--h:84px;padding-right:8px"></div></div>
<div data-w=corner></div>
<div class="a f" style="left:0;right:0;bottom:0;height:96px;gap:18px;background:${XPBAR()};box-shadow:0 -8px 20px rgba(0,30,80,.3)"><div class="f start" data-a=menu role=button style="width:232px;height:96px;border-radius:0 26px 26px 0;gap:14px;justify-content:center;font:italic 700 46px Hind;background:${NI ? "linear-gradient(180deg,#6f9a69 0,#33632f 9%,#254d23 50%,#1b3d1b 88%,#112911)" : "linear-gradient(180deg,#a3e29a 0,#4fb548 9%,#3c9c38 50%,#2f8a2c 88%,#1f6a1e)"};text-shadow:2px 3px 3px rgba(0,40,0,.7);box-shadow:inset -8px 0 14px rgba(0,50,0,.45),4px 0 8px rgba(0,20,60,.5)">${star(50)}start</div><div class=f data-a=all role=button style="height:72px;padding:0 26px;border-radius:8px;font-weight:700;font-size:28px;background:${NI ? "linear-gradient(180deg,#4d6080,#2b3a55 12%,#26344d)" : "linear-gradient(180deg,#7db2ff,#3c81f3 12%,#3a7bea)"};box-shadow:inset 0 0 0 1px rgba(255,255,255,.3)">All themes</div><div class="f sp" data-w=slider style="gap:22px;padding:0 24px;--t:70px;--tr:26px;font-size:31px"></div>${ask(200, 76, 36, 46)}<div class=f data-a=wx style="height:96px;padding:0 34px;background:${NI ? "linear-gradient(180deg,#5f7f93 0,#1d3c50 7%,#16303f 50%,#0f222e)" : "linear-gradient(180deg,#9be0ff 0,#1aa6ee 7%,#0f8ee9 50%,#0b77c9)"};box-shadow:inset 3px 0 5px rgba(0,40,100,.5)"><div class=ts style="text-align:right;line-height:1.1;white-space:nowrap"><b style="font-size:42px">${V("time")}</b><br><span style="font-size:24px;font-weight:600">${V("dk")}</span></div></div></div>`,
  tile: (t, i, n, on) => `<div data-a=theme data-t="${esc(t.id)}" role=button style="width:${n > 4 ? 104 : 122}px"><div class=tile style="position:relative;width:${n > 4 ? 96 : 108}px;height:92px;margin:auto;border-radius:12px;overflow:hidden;box-shadow:0 0 0 4px ${on ? "#ffb52e" : "var(--ring)"},0 8px 16px rgba(0,30,80,.45)">${art(t, 108, 92)}</div><div class=dl style="margin-top:10px;white-space:nowrap;font-size:${t.nm.length > 9 ? 22 : 25}px">${esc(t.nm)}</div></div>`,
  row: it => `<span style="width:46px;height:46px;flex:none;display:grid;place-items:center;border:3.5px solid ${NI ? "#dcc78a" : "#8a6a00"};border-radius:9px;background:${NI ? "rgba(0,10,50,.35)" : "rgba(255,255,255,.5)"}">${it}</span>`, rowStyle: () => `font:700 38px Caveat;gap:16px;--line:${NI ? "rgba(160,205,255,.30)" : "rgba(150,120,0,.28)"}`, rowTs: "",
  player: (on, m) => `<div class=a style="left:56px;top:${on ? 404 : 440}px;width:600px;height:${on ? 190 : 130}px;border-radius:${on ? "95px 95px 60px 60px" : "65px"};padding:12px;background:${NI ? "linear-gradient(180deg,#56657c,#2c384c 30%,#161e2e 55%,#2f3d54)" : "linear-gradient(180deg,#f8fbff,#8fb2de 30%,#3f6fb8 55%,#a9c8ee)"};box-shadow:inset 0 0 0 2px ${NI ? "rgba(200,220,245,.30)" : "#fff"},0 0 0 2px ${NI ? "#070c16" : "#1d3f7a"},0 16px 30px rgba(0,30,80,.4)">${on ? `<div class="lcd f" data-a=vol style="height:84px;border-radius:72px 72px 14px 14px;padding:0 56px;gap:18px;overflow:hidden">${m.vol ? vol() : `<div class=sp style="line-height:1.15;min-width:0"><div class=el style="font-weight:700;font-size:27px">${esc(m.t)}</div><div class=el style="font-size:22px">${esc(m.by)}</div></div>${eq(8, 48, 11)}`}</div><div class=f style="justify-content:center;gap:16px;margin-top:3px">${trio(68, 80)}</div>` : `<div class="lcd f" data-a=wx style="height:106px;border-radius:53px;padding:0 40px">${lcdHours()}</div>`}</div>`,
  card(e, s){ const bg = NI ? "#121b30" : "#fff8c8", ln = NI ? "#5d7596" : "#6a6030"; e.innerHTML = `<div class=a style="left:1470px;bottom:124px;width:580px;border-radius:20px;padding:16px 24px 18px;color:${NI ? "#fff" : "#1a1a10"};background:${NI ? "linear-gradient(180deg,#202d49,#121b30)" : "linear-gradient(180deg,#fffff4,#fff8c8)"};box-shadow:0 0 0 2.5px ${ln},0 14px 30px rgba(0,30,70,.4)"><div class=f style="font-weight:700;font-size:25px;gap:10px">${info(34)}${esc(s.k)}<span style="margin-left:auto">${esc(s.r)}</span></div>${cardBody(s, 45, 28)}<svg class=a style="left:470px;top:100%;overflow:visible" width=70 height=36><path d="M0 0L52 34L44 0" fill="${bg}" stroke="${ln}" stroke-width=2.5 /><path d="M1 -1H43" stroke="${bg}" stroke-width=5 /></svg></div>`; fitCard(e); }
};

LK.windows = {
  dark: () => NI, world: "city",
  ui: () => `
<div class="a wn" style="left:36px;top:28px;width:470px"><div class=cp><span data-w=wx data-s=38></span>Weather</div><div class="ct f" data-a=wx style="padding:10px 18px;gap:14px">${wx(108)}<div style="font-size:100px;font-weight:500;line-height:1.1;letter-spacing:-.04em">${V("temp")}</div><div style="font-size:23px;font-weight:600;line-height:1.35;min-width:0"><div class=cnd style="font-weight:700;font-size:29px;line-height:1.1">${V("cond")}</div>H ${V("hi")}<br>L ${V("lo")}</div></div></div>
<div data-w=player></div>
<div class=a data-w=themes style="left:548px;top:34px;gap:18px;display:grid;grid-template-columns:130px 130px"></div>
<div data-w=corner></div>
<div class="a wn" style="left:2080px;top:28px;width:446px;height:566px"><div class=cp>${note(36)}To do<span style="font-size:22px;font-weight:600">${V("count")}</span></div><div class=ct style="height:502px;padding:2px 6px 0 16px"><div class=todo data-w=todo style="height:420px;--h:84px;padding-right:8px"></div><div class="gel blu" data-a=add role=button style="height:62px;border-radius:14px;font-size:26px;margin:9px 10px 0 0">+ Add</div></div></div>
<div class=a style="left:0;right:0;bottom:0;height:102px;background:${NI ? "linear-gradient(180deg,#5d6b7d 0,#2b3747 5%,#19222f 46%,#090d14 50%,#121a26 88%,#26394b 100%)" : "linear-gradient(180deg,#d4f3ff 0,#59b9ff 5%,#1b80ee 46%,#0450c4 50%,#0f78e2 88%,#5fd6ff 100%)"};box-shadow:0 -2px 0 ${NI ? "#04070c" : "#06357c"},0 -10px 24px rgba(0,30,80,.35)"></div>
<div class="a f" style="left:0;right:0;bottom:0;height:102px;gap:18px"><div class="gel grn" data-a=menu role=button style="width:252px;height:102px;border-radius:0 52px 52px 0;font:italic 700 42px Hind;gap:14px">${star(54)}<span>home</span></div><div class="gel aqu" data-a=all role=button style="height:76px;padding:0 28px;border-radius:18px;font-size:27px">All themes</div><div class="f sp" data-w=slider style="gap:22px;padding:0 20px;--t:72px;--tr:26px;font-size:30px"></div>${ask(206, 80, 35, 46, "org")}<div class=f data-a=wx style="height:102px;padding:0 34px 0 28px;gap:20px;background:${NI ? "linear-gradient(180deg,#5c7886 0,#24414f 6%,#172e3a 46%,#0c1c25 50%,#1a3541 100%)" : "linear-gradient(180deg,#e2fbff 0,#58d8ff 6%,#16a6ee 46%,#0584d6 50%,#23bdf2 100%)"};box-shadow:inset 3px 0 5px rgba(0,50,110,.45)">${fishy}<div class=ts style="text-align:right;line-height:1.1;white-space:nowrap"><b style="font-size:42px">${V("time")}</b><br><span style="font-weight:600;font-size:23px">${V("dk")}</span></div></div></div>`,
  tile: (t, i, n, on) => `<div class=col data-a=theme data-t="${esc(t.id)}" role=button style="align-items:center;gap:8px"><div class=tile style="position:relative;width:104px;height:104px;border-radius:26px;overflow:hidden;box-shadow:0 0 0 3px var(--ring),0 0 0 ${on ? "7px #ff9a1e" : "5px rgba(0,80,150,.6)"},0 10px 20px rgba(0,30,80,.5)">${art(t, 104, 104)}${gloss(24)}</div><span class="ts el" style="font-weight:700;font-size:${t.nm.length > 9 ? 21 : 23}px;padding:1px ${t.nm.length > 9 ? 8 : 12}px;border-radius:8px;max-width:146px;background:${NI ? "rgba(6,14,26,.66)" : "rgba(4,80,170,.72)"}">${esc(t.nm)}</span></div>`,
  row: it => `<span class=ck style="border-radius:10px">${it}</span>`, rowStyle: () => `font-size:26px;gap:16px;--line:${NI ? "rgba(150,220,255,.3)" : "#b9d0e2"}`, rowTs: "",
  player: (on, m) => `<div class="a wn" style="left:36px;top:256px;width:470px;border-radius:14px 14px 60px 60px;padding-bottom:16px"><div class=cp>${star(32)}${on || !hours() ? "Star Player" : "Next hours"}</div>${on ? `<div class="lcd f" data-a=vol style="margin:4px 8px;padding:14px 16px;gap:16px;height:134px">${m.vol ? vol() : `${cov(104, 8)}<div class=sp style="min-width:0"><div class=el style="font-weight:700;font-size:25px">${esc(m.t)}</div><div class=el style="font-size:21px">${esc(m.by)}</div><div style="margin-top:6px">${eq(13, 42, 11)}</div></div>`}</div><div class=f style="justify-content:center;gap:18px;margin-top:12px">${trio(76, 92)}</div>` : `<div class="lcd f" data-a=wx style="margin:4px 8px;padding:0 16px;height:128px;border-radius:14px 14px 50px 50px">${lcdHours()}</div>`}</div>`,
  card(e, s){ const bg = NI ? "#101823" : "#fff6b4", ln = NI ? "#5f7c92" : "#7a6a18"; e.innerHTML = `<div class=a style="left:1490px;bottom:138px;width:552px;border-radius:20px;padding:16px 22px 18px;color:${NI ? "#fff" : "#1d1a05"};background:${NI ? "linear-gradient(180deg,#233245,#101823)" : "linear-gradient(180deg,#fffff2,#fff6b4)"};box-shadow:0 0 0 2.5px ${ln},inset 0 0 0 2px ${NI ? "rgba(220,235,250,.10)" : "#fff"},0 14px 34px rgba(0,30,70,.45)"><div class=f style="gap:10px;font-weight:700;font-size:23px">${fishy}${esc(s.k)}<span style="margin-left:auto">${esc(s.r)}</span></div>${cardBody(s, 44, 26)}<svg class=a style="left:410px;top:100%;overflow:visible" width=70 height=44><path d="M0 1L56 44L46 1" fill="${bg}" stroke="${ln}" stroke-width=2.500 /><path d="M1 0H45" stroke="${bg}" stroke-width=5 /></svg></div>`; fitCard(e); }
};

const phd = (i, t, x = "") => `<div class="hdr f" style="height:66px;padding:0 18px;gap:12px;font-weight:700;font-size:28px;border-radius:26px 26px 0 0;text-shadow:0 2px 3px rgba(0,50,110,.6)">${i}<span>${t}</span>${x}</div>`;
LK.pearl = {
  dark: () => NI, world: "city",
  ui: () => `
<div class="a pearl" style="left:44px;top:32px;width:520px;border-radius:32px;padding:8px"><div data-a=wx style="position:relative;height:196px;border-radius:26px;overflow:hidden;background:${NI ? "radial-gradient(ellipse 70% 60% at 20% 110%,rgba(40,120,110,.55),transparent),linear-gradient(180deg,#0b1830,#14384c)" : SNOW ? "radial-gradient(ellipse 80% 50% at 80% 112%,#fff,transparent),radial-gradient(ellipse 70% 46% at 10% 112%,#d8eeff,transparent),linear-gradient(180deg,#0a7fe6,#8fe2ff)" : "radial-gradient(ellipse 80% 50% at 80% 112%,#a4ec3c,transparent),radial-gradient(ellipse 70% 46% at 10% 112%,#5fcc22,transparent),linear-gradient(180deg,#0a7fe6,#8fe2ff)"};box-shadow:inset 0 0 0 2px rgba(225,240,255,${NI ? .20 : .7});color:#fff"><span class=a style="left:-10%;right:30%;top:-70%;height:130%;border-radius:50%;background:linear-gradient(180deg,rgba(255,255,255,${NI ? .16 : .65}),rgba(255,255,255,${NI ? .03 : .12}))"></span><div class=a style="left:18px;top:20px">${wx(150)}</div><div class="a ts" style="left:184px;top:14px;font-size:132px;font-weight:500;line-height:1;letter-spacing:-.04em">${V("temp")}</div><div class="a ts" style="left:190px;top:138px;font-size:29px;font-weight:700;white-space:nowrap">${V("cond")}</div><div class="a ts" style="right:22px;top:40px;text-align:right;font-weight:700;font-size:27px;line-height:1.5">H ${V("hi")}<br>L ${V("lo")}</div></div><div class=f data-w=food style="height:54px;padding:0 16px;gap:14px;font-weight:700;font-size:22px"></div></div>
<div data-w=corner></div>
<div class="a pearl" style="left:2084px;top:32px;width:440px;height:514px;border-radius:32px;padding:8px">${phd(note(40), "To do", `<span style="font-size:22px">${V("count")}</span>${btn("add", "grn", 56, plus(28), "margin-left:auto")}`)}<div class=todo data-w=todo style="height:430px;--h:86px;padding:0 8px 0 16px"></div></div>
<svg class=a style="left:0;top:540px;filter:drop-shadow(0 -8px 18px rgba(0,50,100,.35))" width=2560 height=180 viewBox="0 0 2560 180"><defs><linearGradient id=lkpb x1=0 y1=0 x2=0 y2=1>${NI ? '<stop offset=0 stop-color="#5b6b7b"/><stop offset=.12 stop-color="#2d3946"/><stop offset=.6 stop-color="#151c26"/><stop offset=1 stop-color="#0a0f16"/>' : '<stop offset=0 stop-color="#fff"/><stop offset=.45 stop-color="#eef5fa"/><stop offset=1 stop-color="#bdd1e0"/>'}</linearGradient></defs><path d="M0 60H960C1090 60 1110 14 1280 14S1470 60 1600 60H2560V180H0z" fill="url(#lkpb)"/><path d="M0 60H960C1090 60 1110 14 1280 14S1470 60 1600 60H2560" fill=none stroke="#fff" stroke-opacity="${NI ? .34 : 1}" stroke-width=4 /><path d="M0 68H962C1094 68 1112 22 1280 22S1466 68 1598 68H2560" fill=none stroke="${NI ? "#2b7f9c" : "#27c4f5"}" stroke-width=5 style="filter:drop-shadow(0 0 7px ${NI ? "rgba(50,140,170,.5)" : "#3fe0ff"})"/></svg>
<div class="a f" style="left:36px;width:950px;bottom:8px;height:98px;gap:16px">${btn("menu", "blu", 92, star(52))}<div class="f sp" data-w=player style="gap:16px;height:98px"></div></div>
<div class="a f" data-w=themes style="left:1000px;width:560px;bottom:8px;height:140px;gap:14px;justify-content:center"></div>
<div class="a f" style="left:1596px;right:36px;bottom:8px;height:98px;gap:18px;color:${NI ? "#dfe9f0" : "#174a70"}"><div class="gel aqu" data-a=all role=button style="width:100px;height:78px;border-radius:28px;font-size:27px">All</div><div class="f sp" data-w=slider style="gap:12px;--t:70px;--tr:26px;font-size:28px"></div>${ask(186, 88, 34, 46)}<div data-a=wx style="text-align:right;line-height:1.1;white-space:nowrap"><b style="font-size:40px">${V("time")}</b><br><span style="font-weight:600;font-size:23px">${V("date")}</span></div></div>`,
  tile(t, i, n, on){ const w = Math.min(124, Math.floor((560 - 14 * (n - 1)) / n)), h = i === 0 || i === n - 1 ? 118 : 132; return `<div class=tile data-a=theme data-t="${esc(t.id)}" role=button style="position:relative;width:${w}px;height:${h}px;border-radius:26px;overflow:hidden;box-shadow:0 0 0 4px var(--ring),0 0 0 ${on ? "8px #ff9a1e" : NI ? "6px #1d4254" : "6px #37b9ee"},0 8px 16px rgba(0,50,100,.4);flex:none">${art(t, w, h)}<span class="a el" style="left:0;right:0;bottom:0;height:36px;line-height:37px;text-align:center;font-weight:700;font-size:21px;color:#fff;background:${NI ? "rgba(6,14,24,.80)" : "rgba(0,55,110,.78)"}">${esc(t.nm)}</span>${gloss(24)}</div>`; },
  row: it => `<span class=ck>${it}</span>`, rowStyle: () => `font-size:26px;--line:${NI ? "rgba(150,240,255,.25)" : "#c9dbe8"}`, rowTs: "",
  player: (on, m) => on ? `${cov(84, 12)}<div class=sp data-a=vol style="color:${NI ? "#dfe9f0" : "#174a70"};line-height:1.2;min-width:0">${m.vol ? vol() : `<div class=el style="font-weight:700;font-size:25px">${esc(m.t)}</div><div class=el style="font-size:21px">${esc(m.by)}</div>`}</div>${trio(74, 88)}<div class="lcd f" data-a=vol style="padding:12px 16px;height:80px">${eq(8, 56, 11)}</div>` : `<div class="lcd f" data-a=wx style="flex:1;padding:0 24px;height:84px">${lcdHours()}</div>`,
  card(e, s){ e.innerHTML = `<div class="a pearl" style="left:1496px;bottom:176px;width:552px;border-radius:32px;padding:8px">${phd(s.learn ? star(36) : s.id === "fact" ? bulb(40) : star(36), esc(s.k), `<span style="margin-left:auto;font-size:22px">${esc(s.r)}</span>`)}<div style="padding:12px 15px 16px">${cardBody(s, 44, 26)}</div><svg class=a style="left:404px;top:calc(100% - 4px);overflow:visible" width=70 height=40><path d="M0 2Q34 12 60 40Q58 16 52 2z" fill="${NI ? "#1e2834" : "#f7fbfe"}" stroke="${NI ? "#04080e" : "#a9c4d8"}" stroke-width=2 /><path d="M-1 0H54" stroke="${NI ? "#1e2834" : "#f7fbfe"}" stroke-width=5 /></svg></div>`; fitCard(e); }
};
/* Long headlines step down in size until they sit in two lines. */
function fitCard(e){ const t = e.querySelector(".ct1"); if(!t) return; let f = parseFloat(t.style.fontSize); const min = t.textContent.length > 70 ? 30 : 34; while(f > min && t.offsetHeight > f * 1.12 * 2 + 4) t.style.fontSize = (f -= 2) + "px"; }
function art(t, w, h){ const s = (window.themeArt && window.themeArt(t.id, t.nm)) || ""; return `<div class=th style="width:${w}px;height:${h}px">${s}</div>`; }
let COV = "";
const cov = (s, r) => COV ? `<div class=cov style="flex:none;width:${s}px;height:${s}px;border-radius:${r}px;box-shadow:0 0 0 2.5px var(--ring),0 6px 14px rgba(0,30,70,.5);background:${esc(COV)} center/cover"></div>` : cover(s, r);
const vol = () => { const v = q("#media-vol"); return `<div class=f style="width:100%;gap:14px;justify-content:center;font-size:30px;font-weight:700">${btn("vdn", "aqu", 64, `<span style="font-size:44px;line-height:1">−</span>`)}<span style="min-width:92px;text-align:center">${v && !v.dataset.unknown ? v.value + "%" : "–"}</span>${btn("vup", "aqu", 64, plus(30))}</div>`; };

/* ---------------------------------------------------------------- keeping it current */
const pictures = () => { const w = LK[LOOK].world, t = LATE ? "night" : "day", k = `${w}-${t}${SNOW ? "-snow" : ""}`; const u = n => `${DIR}${n}.webp?${X.v}`; return {land: u(k), blur: u(k + "-blur"), sky: u(`${w}-sky-${t}`), fish: u(`fish-${t}`)}; };
const put = (sel, html) => ui.querySelectorAll(sel).forEach(e => { if(e._h !== html){ e._h = html; e.innerHTML = html; } });
let favNow = "", volT = 0, down = false;
function paint(){
  const v = vals();
  for(const k in v) ui.querySelectorAll(`[data-f=${k}]`).forEach(e => { if(e.textContent !== v[k]){ e.textContent = v[k]; const p = e.closest("[data-fit]"); if(p){ p.style.transform = ""; const w = e.getBoundingClientRect().width / scale(), m = +p.dataset.fit; if(w > m) p.style.transform = `scale(${m / w})`; } } });
  ui.querySelectorAll("[data-w=wx]").forEach(e => { const k = ((X.ST().wx || {}).cond) + LATE; if(e._k !== k){ e._k = k; e.innerHTML = wxIcon(+e.dataset.s); } });
  const f = food(); put("[data-w=food]", f ? `Food<div style="position:relative;flex:1;height:22px;border-radius:12px;background:${NI ? "linear-gradient(180deg,#081520,#14293a)" : "linear-gradient(180deg,#0a4f86,#1d8fce)"};box-shadow:inset 0 4px 7px rgba(0,20,50,.6)"><span class=a style="left:3px;top:3px;bottom:3px;width:calc(${f.pct}% - 6px);border-radius:9px;background:linear-gradient(180deg,rgba(255,255,255,${NI ? .2 : .85}),rgba(255,255,255,${NI ? .03 : .1}) 46%,transparent 50%),linear-gradient(90deg,${NI ? "#a87424,#c9a647" : "#ffb52e,#ffe45a"})"></span></div><span style="${f.short ? `color:${NI ? "#ffb04a" : "#d24e00"}` : ""}">${f.kcal} of ${f.goal}</span>` : esc(txt("#w-next")));
  root.classList.toggle("short", !!(f && f.short));
  // themes
  const favs = [...document.querySelectorAll("#quick .qb")].map(b => ({id: b.dataset.t, nm: (b.querySelector(".nm2") || b).textContent.trim(), on: /\b(on|active|now)\b/.test(b.className)})).slice(0, 6), fk = JSON.stringify(favs) + !!window.themeArt;
  if(fk !== favNow){ favNow = fk; put("[data-w=themes]", favs.map((t, i) => LK[LOOK].tile(t, i, favs.length, t.on)).join("")); }
  // player
  const pl = q("#w-player"), on = !!(pl && !pl.hidden), playing = on && q("#media-w").classList.contains("playing");
  if(on){ const m = /url\(.*\)/.exec(pl.style.getPropertyValue("--art-full") || pl.style.getPropertyValue("--art") || ""); COV = pl.classList.contains("has-art") && m ? m[0] : ""; }
  put("[data-w=player]", LK[LOOK].player(on, {t: txt("#media-title"), by: txt("#media-by") || txt("#media-src"), vol: Date.now() < volT}));
  root.classList.toggle("playing", playing);
  ui.querySelectorAll("[data-w=pp]").forEach(e => { if(e._p !== playing){ e._p = playing; e.innerHTML = ic(playing ? "pause" : "play", +e.dataset.s); } });
  const askOn = q("#w-ask").classList.contains("rec"); root.classList.toggle("rec", askOn); put("[data-w=askt]", askOn ? "Listening" : "Ask");
  corner();
}
const scale = () => root.getBoundingClientRect().width / 2560 || 1;
/* The list is the bar's own list, redrawn. Tapping a row taps the real one, so Undo and reminders behave the same. */
const TICK = '<svg width=32 height=32 viewBox="0 0 24 24" fill=none stroke="#1f9a12" stroke-width=4.5 stroke-linecap=round stroke-linejoin=round><path d="M4 12.5l5.500 5.500L20 6"/></svg>';
function paintTodo(){
  if(down) return;
  const more = q("#w-todo [data-more]"); if(more) return more.click();                // always the whole list: this one scrolls
  const box = ui.querySelector("[data-w=todo]"), L = LK[LOOK], st = typeof L.rowStyle === "function" ? L.rowStyle() : L.rowStyle;
  const rows = [...document.querySelectorAll("#w-todo .r")].map(r => { const d = r.classList.contains("done"), dt = r.querySelector(".dt"), un = r.querySelector(".undo");
    return `<div class="tr_ f ${L.rowTs} ${d ? "done" : ""}" data-a=todo data-id="${esc(r.dataset.id)}" role=button style="${st}">${L.row(d ? TICK : "")}<span class="tx2 sp">${esc(r.querySelector(".tx").textContent)}</span>${un ? `<span class=un>Undo</span>` : dt ? `<span class="dt ${dt.className.replace("dt", "").trim()}">${esc(dt.textContent)}</span>` : ""}</div>`; }).join("");
  const html = rows || `<div class="tr_ f ${L.rowTs}" style="${st}">${esc(txt("#w-todo .none") || "Nothing to do")}</div>`, noteT = txt("#w-todo .note");
  const full = html + (noteT ? `<div class=nt2>${esc(noteT)}</div>` : "");
  if(box._h !== full){ const y = box.scrollTop; box._h = full; box.innerHTML = full; box.scrollTop = y; }
}

/* ---------------------------------------------------------------- pressing things */
function act(e){
  e.stopPropagation();
  const pop = q("#w-pop"), t = e.target.closest("[data-a]"), a = t && t.dataset.a, menu = root.querySelector(".menu");
  if(!pop.hidden && a !== "theme"){ q("#w-pop-x").click(); if(a === "all") return; }
  if(menu && a !== "look" && a !== "full"){ menu.remove(); if(a === "menu" || !a) return; }
  if(!a) return;
  const press = s => { const b = q(s); if(b && !b.disabled) b.click(); };
  if(a === "ask") press("#w-ask");
  else if(a === "all") press("#w-alltheme");
  else if(a === "theme"){ const b = document.querySelector(`#quick .qb[data-t="${CSS.escape(t.dataset.t)}"]`); if(b) b.click(); t.classList.add("hit"); setTimeout(() => t.classList.remove("hit"), 900); }
  else if(a === "prev" || a === "play" || a === "next") press("#media-" + a);
  else if(a === "vol"){ volT = Date.now() + 7000; paint(); setTimeout(paint, 7100); }
  else if(a === "vup" || a === "vdn"){ const v = q("#media-vol"); if(!v || v.disabled) return; v.value = Math.max(0, Math.min(100, +v.value + (a === "vup" ? 4 : -4))); v.dispatchEvent(new Event("input")); clearTimeout(act.t); act.t = setTimeout(() => v.dispatchEvent(new Event("change")), 400); volT = Date.now() + 7000; paint(); }
  else if(a === "add"){ X.WS.openCon(); const p = q("#mini-prompt"), con = q("#mini-console"); if(con) con.classList.add("typing"); if(p) p.focus(); }
  else if(a === "todo"){ const r = document.querySelector(`#w-todo .r[data-id="${CSS.escape(t.dataset.id)}"]`); if(r) r.click(); setTimeout(paintTodo, 0); }
  else if(a === "wx"){ C.extra = C.extra === "hours" ? null : "hours"; C.extraT = Date.now() + 25000; corner(); }
  else if(a === "corner") cornerTap();
  else if(a === "again" || a === "gotit") learned(a === "gotit");
  else if(a === "menu") openMenu();
  else if(a === "look") X.setLook(t.dataset.look);
  else if(a === "full") q("#w-menu").click();
}
function openMenu(){
  const cur = X.lookSaved(), m = document.createElement("div"); m.className = "menu a";
  m.innerHTML = `<div class=mh>Looks</div><div class=mg>${X.LOOKS.map(l => `<div data-a=look data-look="${l.id}" role=button class="${cur === l.id ? "on" : ""}"><img src="${DIR}thumb-${l.id}.webp?${X.v}" alt=""><span>${l.name}</span></div>`).join("")}</div><div class="f mf"><div class="gel ${cur === "daily" ? "org" : "aqu"}" data-a=look data-look=daily role=button>A new look each day</div><div class="gel blu" data-a=full role=button>Full controls</div></div>`;
  ui.append(m);
}

/* ---------------------------------------------------------------- the living picture */
const A = { sp: {}, t0: 0, last: 0, fl: [], bub: [], air: [], fish: [], gl: [], puff: [], g: null, on: 0 };
const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
const rnd = (a = 0, b = 1) => a + Math.random() * (b - a);
function soft(r, stops){ const c = document.createElement("canvas"); c.width = c.height = r * 2; const g = c.getContext("2d"), k = g.createRadialGradient(r, r, 0, r, r, r); stops.forEach(([o, s]) => k.addColorStop(o, s)); g.fillStyle = k; g.fillRect(0, 0, r * 2, r * 2); return c; }
function crystal(s){ const c = document.createElement("canvas"); c.width = c.height = s * 2.4; const g = c.getContext("2d"); g.translate(s * 1.2, s * 1.2); g.lineCap = "round"; for(const [col, w] of [["rgba(20,110,190,.55)", .15], ["#fff", .085]]){ g.strokeStyle = col; g.lineWidth = s * w; for(let k = 0; k < 6; k++){ g.save(); g.rotate(k * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s); for(const [p, l] of [[.42, .30], [.68, .22]]){ g.moveTo(0, -s * p); g.lineTo(-s * l * .8, -s * (p + l * .62)); g.moveTo(0, -s * p); g.lineTo(s * l * .8, -s * (p + l * .62)); } g.stroke(); g.restore(); } } return c; }
/* a glass bubble bends the picture behind it: the view inside is upside down and squeezed */
function bubble(r, base, x, y){
  const c = document.createElement("canvas"), m = r + 2; c.width = c.height = m * 2; const g = c.getContext("2d");
  g.save(); g.beginPath(); g.arc(m, m, r, 0, 7); g.clip();
  if(base){ g.save(); g.globalAlpha = .55; g.translate(m, m); g.scale(-1, -1); const k = 2.1; g.drawImage(base, Math.max(0, x - r * k), Math.max(0, y - r * k), 2 * r * k, 2 * r * k, -r, -r, 2 * r, 2 * r); g.restore(); }
  let z = g.createRadialGradient(m, m, r * .5, m, m, r); z.addColorStop(0, "rgba(255,255,255,0)"); z.addColorStop(.72, "rgba(170,240,255,.16)"); z.addColorStop(.93, "rgba(225,252,255,.60)"); z.addColorStop(1, "rgba(255,255,255,.95)"); g.fillStyle = z; g.fillRect(0, 0, 2 * m, 2 * m);
  z = g.createRadialGradient(m + r * .3, m + r * .62, 0, m + r * .3, m + r * .62, r * .55); z.addColorStop(0, "rgba(255,255,255,.60)"); z.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = z; g.fillRect(0, 0, 2 * m, 2 * m); g.restore();
  g.fillStyle = "rgba(255,255,255,.93)"; g.beginPath(); g.ellipse(m - r * .36, m - r * .46, r * .30, r * .16, -.65, 0, 7); g.fill(); g.beginPath(); g.arc(m - r * .6, m - r * .12, r * .065, 0, 7); g.fill(); return c;
}
/* far fish sink into the blue and soften */
function tint(im, s, far){ const w = im.width * s, h = im.height * s, c = document.createElement("canvas"); c.width = Math.ceil(w) + 8; c.height = Math.ceil(h) + 8; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; if(far > .3) g.filter = `blur(${(far * 2.2).toFixed(1)}px)`; g.drawImage(im, 4, 4, w, h); g.filter = "none"; if(far){ g.globalCompositeOperation = "source-atop"; g.fillStyle = `rgba(${LATE ? "4,96,140" : "60,185,232"},${far})`; g.fillRect(0, 0, c.width, c.height); } return c; }
async function scene(){
  const p = pictures(), city = LK[LOOK].world === "city", my = A.on = Math.random();
  const [land, sky, sheet] = await Promise.all([img(p.land), img(p.sky), city ? img(p.fish) : null, img(p.blur)]);
  if(my !== A.on) return;
  const sk = root.querySelector(".sky"), ld = root.querySelector(".land"); sk.style.backgroundImage = `url(${p.sky})`; sk.style.height = sky.height + "px"; ld.src = p.land;
  const base = document.createElement("canvas"); base.width = 2560; base.height = 720; const b = base.getContext("2d"); b.drawImage(sky, -160, 0); b.drawImage(land, 0, 0);
  const lens = document.getElementById("lk-lens"); if(lens) lensView(lens, base);
  A.city = city; A.fish = []; A.air = []; A.bub = []; A.fl = []; A.gl = []; A.puff = []; A.birds = []; A.fly = [];
  A.flake = soft(16, [[0, "rgba(255,255,255,1)"], [.45, "rgba(255,255,255,.8)"], [1, "rgba(235,248,255,0)"]]);
  if(city){
    const F = window.LOOK_FISH, cut = k => { const [x, y, w, h] = F[k], c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(sheet, x, y, w, h, 0, 0, w, h); return c; }, S = F.scale, f = [0, 1, 2, 3, 4].map(cut);
    const add = (x, y, s, k, dir, rot, far, o) => A.fish.push(Object.assign({x, y, dir, rot, im: tint(f[k], s / S, far), ph: rnd(0, 6.3), wag: rnd(2.2, 3.4) * (s < .1 ? 2.2 : 1), a: 0, T: 90}, o));
    for(let i = 0; i < 15; i++){ const t = i / 15; add(t * 380 - 190 + rnd(-22, 22), 474 + 26 * Math.sin(i * 1.3) + rnd(-14, 14), rnd(.050, .075), 4, 1, rnd(-.12, .1), .58, {school: 1}); }
    for(let i = 0; i < 8; i++) add(i * 27 - 100 + rnd(-10, 10), 462 + rnd(-14, 18), rnd(.045, .062), 1, -1, rnd(-.1, .1), .40, {school: 2});
    add(1150, 512, .15, 3, -1, .10, .10, {a: 90, T: 64}); add(330, 540, .20, 2, 1, -.08, .03, {a: 170, T: 110}); add(455, 494, .165, 2, -1, -.05, .06, {a: 150, T: 86});
    add(640, 522, .29, 1, 1, -.06, 0, {a: 190, T: 130}); add(880, 521, .31, 0, 1, .02, 0, {a: 200, T: 150}); add(1345, 520, .235, 3, 1, -.05, 0, {a: 0});
    if(!SNOW) for(const [x, y, r] of [[1512, 150, 62], [1608, 88, 27], [1428, 86, 18], [1665, 192, 36], [748, 168, 44], [682, 96, 20], [826, 92, 15], [1392, 238, 23], [1880, 74, 40], [1968, 156, 20], [1760, 60, 14]]) A.air.push({x, y, r, im: bubble(r, base, x, y), ph: rnd(0, 6.3), k: rnd(.10, .22)});
    A.bsp = [4, 7, 11, 18].map(r => bubble(r)); for(let i = 0; i < 46; i++) A.bub.push({x: rnd(20, 2540), y: rnd(446, 620), k: Math.random() < .12 ? 3 : Math.floor(rnd(0, 3)), ph: rnd(0, 6.3)});
    for(let i = 0; i < 26; i++) A.gl.push({x: rnd(0, 2560), y: rnd(380, 420), ph: rnd(0, 6.3), v: rnd(.5, 1.4), w: rnd(14, 46)});
  } else if(!SNOW){
    if(LATE) for(let i = 0; i < 26; i++) A.fly.push({x: rnd(560, 2040), y: rnd(430, 610), ph: rnd(0, 6.3), v: rnd(.3, .8)});
    else for(let i = 0; i < 6; i++) A.birds.push({x: rnd(-300, 2500), y: rnd(60, 190), s: rnd(6, 12), v: rnd(20, 34), ph: rnd(0, 6.3)});
  }
  A.smoke = soft(32, LATE ? [[0, "rgba(150,190,235,.34)"], [1, "rgba(150,190,235,0)"]] : [[0, "rgba(255,255,255,.55)"], [1, "rgba(255,255,255,0)"]]); A.ember = soft(14, [[0, "rgba(255,240,150,1)"], [.3, "rgba(230,255,90,.7)"], [1, "rgba(160,255,60,0)"]]);
  if(SNOW){ for(let i = 0; i < 430; i++){ const z = Math.random(); A.fl.push(flake({z}, true)); } A.cr = [16, 24, 32].map(crystal); for(let i = 0; i < 9; i++) A.fl.push({c: i % 3, x: rnd(0, 2560), y: rnd(0, 420), v: rnd(9, 20), ph: rnd(0, 6.3), sw: rnd(.15, .4), a: .9, am: 14, r: rnd(-.2, .2)}); }
  document.documentElement.dataset.skybubbles = A.air.length;      // none while it snows; the test reads this
  document.documentElement.dataset.lookready = LOOK;
}
function flake(p, any){ const z = p.z; return Object.assign(p, {x: rnd(-40, 2600), y: any ? rnd(-20, A.city ? 424 : 700) : rnd(-40, -8), s: 1.6 + 8 * z * z * z, v: 20 + 62 * z * z, a: z > .8 ? .62 : .88, ph: rnd(0, 6.3), sw: rnd(.3, .9), am: 8 + 22 * z, end: A.city ? 418 + 8 * Math.random() : rnd(430, 730)}); }
function lensView(o, b){ const x = o.getContext("2d"), R = 330; x.clearRect(0, 0, R, R); x.save(); x.translate(R / 2, R / 2); x.scale(-1, -1);
  for(let r = R / 2; r > 2; r -= 3){ const k = 1 + 1.5 * Math.pow(r / (R / 2), 3); x.save(); x.beginPath(); x.arc(0, 0, r, 0, 7); x.clip(); const w = R * 1.55 * k, h = Math.min(720, w); x.drawImage(b, Math.max(0, 520 - w / 2), Math.max(0, 360 - h / 2), w, h, -R / 2, -R / 2, R, R); x.restore(); } x.restore(); }
/* A fish swims: its picture is drawn in upright strips, and the strips near the tail sway most. */
function drawFish(g, f, T){
  const ph = T * 6.283 / f.T + f.ph, S = f.school === 1 ? [345 + 210 * Math.sin(T / 47), Math.cos(T / 47)] : f.school === 2 ? [1270 + 170 * Math.sin(T / 39 + 2), Math.cos(T / 39 + 2)] : null;
  let x = S ? S[0] + f.x * Math.sign(1) : f.x + f.a * Math.sin(ph), v = S ? S[1] : f.a ? Math.cos(ph) : f.dir, turn = Math.max(-1, Math.min(1, v * 7)); if(Math.abs(turn) < .14) turn = turn < 0 ? -.14 : .14;
  const y = f.y + 5 * Math.sin(T * .7 + f.ph) + (f.a ? 9 * Math.sin(T * .23 + f.ph) : 0), im = f.im, w = im.width, h = im.height, n = w > 60 ? 22 : 7, sw = w / n, amp = h * .045;
  g.save(); g.translate(x, y); g.scale(turn, 1); g.rotate(f.rot + .03 * Math.sin(T * .5 + f.ph));
  for(let i = 0; i < n; i++){ const u = 1 - (i + .5) / n, dy = amp * u * u * 2.2 * Math.sin(T * f.wag + u * 3.2 + f.ph); g.drawImage(im, i * sw, 0, sw, h, -w * .56 + i * sw, -h * .52 + dy, sw + .6, h); }
  g.restore();
}
function frame(now){
  if(dead) return;
  requestAnimationFrame(frame);
  if(document.hidden || now - A.last < 31) return;                 // about 30 pictures a second is plenty for this
  const dt = Math.min(.1, (now - A.last) / 1000), T = now / 1000; A.last = now;
  const g = A.g; g.clearRect(0, 0, 2560, 720); if(!A.flake) return;
  if(A.city){
    for(const f of A.fish) drawFish(g, f, T);
    for(const b of A.bub){ const im = A.bsp[b.k]; b.y -= (16 + b.k * 9) * dt; if(b.y < 440){ b.y = rnd(610, 640); b.x = rnd(20, 2540); } g.globalAlpha = Math.min(1, (b.y - 440) / 14); g.drawImage(im, b.x + 5 * Math.sin(T * 1.6 + b.ph) - im.width / 2, b.y - im.height / 2); }
    for(const s of A.gl){ const a = Math.max(0, Math.sin(T * s.v + s.ph)); if(a < .05) continue; g.globalAlpha = a * (LATE ? .30 : .55); g.drawImage(A.flake, s.x - s.w / 2, s.y - 2, s.w, 4); }
    g.globalAlpha = 1; for(const b of A.air) g.drawImage(b.im, b.x + 9 * Math.sin(T * b.k + b.ph) - b.im.width / 2, b.y + 12 * Math.sin(T * b.k * 1.3 + b.ph * 2) - b.im.height / 2);
  } else {
    if(Math.random() < dt * 1.5) A.puff.push({t: 0, x: 1172, w: rnd(-5, 5)});
    A.puff = A.puff.filter(p => (p.t += dt / 9) < 1); for(const p of A.puff){ const s = 16 + 84 * p.t; g.globalAlpha = Math.min(1, p.t * 9) * (1 - p.t); g.drawImage(A.smoke, p.x + p.w + 118 * p.t * p.t + 7 * Math.sin(p.t * 8 + p.w) - s / 2, 362 - 168 * p.t - s / 2, s, s); }
    g.strokeStyle = "rgba(20,50,90,.75)"; g.lineCap = "round"; g.globalAlpha = 1;
    for(const b of A.birds){ b.x += b.v * dt; if(b.x > 2620){ b.x = -60; b.y = rnd(60, 190); } const glide = Math.sin(T * .4 + b.ph) > .2, w = glide ? .25 : Math.sin(T * 7 + b.ph) * .7, y = b.y + 8 * Math.sin(T * .3 + b.ph); g.lineWidth = b.s * .22; g.beginPath(); g.moveTo(b.x - b.s, y - b.s * w); g.quadraticCurveTo(b.x - b.s * .4, y - b.s * (.35 + w * .3), b.x, y); g.quadraticCurveTo(b.x + b.s * .4, y - b.s * (.35 + w * .3), b.x + b.s, y - b.s * w); g.stroke(); }
    for(const f of A.fly){ const a = Math.max(0, Math.sin(T * f.v + f.ph)); g.globalAlpha = a; g.drawImage(A.ember, f.x + 40 * Math.sin(T * .17 + f.ph) - 14, f.y + 22 * Math.sin(T * .23 + f.ph * 2) - 14); }
  }
  for(const p of A.fl){
    p.y += p.v * dt; const x = p.x + p.am * Math.sin(T * p.sw + p.ph);
    if(p.c !== undefined){ if(p.y > (A.city ? 400 : 560)){ p.y = -40; p.x = rnd(0, 2560); } const im = A.cr[p.c]; g.globalAlpha = p.a * Math.min(1, ((A.city ? 400 : 560) - p.y) / 50); g.save(); g.translate(x, p.y); g.rotate(T * p.r + p.ph); g.drawImage(im, -im.width / 2, -im.height / 2); g.restore(); continue; }
    if(p.y > p.end){ flake(p); continue; }
    const r = p.s * 1.5; g.globalAlpha = p.a * Math.min(1, (p.end - p.y) / 24); g.drawImage(A.flake, x - r, p.y - r, r * 2, r * 2);
  }
  g.globalAlpha = 1;
}

/* ---------------------------------------------------------------- snow days
   December to mid March: Monday, Thursday, Friday and Saturday, the whole holiday week, and any day it snows outside. */
function snowDay(){
  if(P_.has("ls")) return P_.get("ls") === "1";
  const d = new Date(), m = d.getMonth(), day = d.getDate(), key = X.dateKey(d), c = String((X.ST().wx || {}).cond || "");
  if(/snow/i.test(c)){ try { localStorage.setItem("look-snowed", key); } catch {} return true; }
  try { if(localStorage.getItem("look-snowed") === key) return true; } catch {}
  if(m === 11 && day >= 20 || m === 0 && day <= 2) return true;
  return (m === 11 || m <= 1 || m === 2 && day <= 15) && [1, 4, 5, 6].includes(d.getDay());
}
function look(){
  if(dead) return;
  const ni = P_.get("lt") !== "bright", late = P_.has("lt") ? P_.get("lt") === "night" : X.ST().mood === "night", sn = snowDay(), md = X.WS.mode;
  root.dataset.sky = md;
  if(ui.dataset.for === `${ni}${late}${sn}`) return;
  LATE = late; NI = ni; SNOW = sn; DK = LK[LOOK].dark(); ui.dataset.for = `${ni}${late}${sn}`;
  root.className = `${LOOK} ${NI ? "night" : "day"} ${SNOW ? "snow" : "green"}${LATE ? " late" : ""}`;
  const s = q("#q-master"), v = q("#q-master-v"); q("#w-dock .w-master").append(s, v);        // the one real slider, lifted out while the glass is recut
  gi = 0; ui.innerHTML = LK[LOOK].ui(); ui.querySelector("[data-w=slider]").append(s, v);
  if(LOOK !== "glass" && !ui.querySelector("[data-w=slider] svg")) ui.querySelector("[data-w=slider]").insertAdjacentHTML("afterbegin", bulb(56));
  favNow = ""; C.key = ""; paint(); paintTodo(); tries = 0; pictureOrRetry();
}
/* A picture that does not arrive (the server restarting, a blip) is asked for again. Only if none ever came does the original bar return. */
let tries = 0, drawn = false, dead = false;
function pictureOrRetry(){
  const want = ui.dataset.for;
  scene().then(() => { drawn = true; }).catch(e => {
    console.warn("look picture missing, trying again", String(e));
    if(!drawn && ++tries > 3) return giveUp();
    setTimeout(() => { if(!dead && ui.dataset.for === want) pictureOrRetry(); }, drawn ? 30000 : 1500);
  });
}
/* Hand everything back: the slider and the weather canvas go home, the original bar shows again. */
function giveUp(){
  if(dead) return; dead = true;
  q("#w-dock .w-master").append(q("#q-master"), q("#q-master-v")); X.fail();
}
window.startLook = async function(id, ctx){
  X = ctx; q = X.q; LOOK = id;
  const css = document.createElement("style"); css.textContent = window.LOOK_CSS; document.head.append(css);
  const f = document.createElement("link"); f.rel = "stylesheet"; f.href = "https://fonts.googleapis.com/css2?family=Hind:wght@400;500;600;700&family=Caveat:wght@700&display=swap"; document.head.append(f);
  await Promise.all([new Promise((ok, no) => { const s = document.createElement("script"); s.src = DIR + "learn.js?" + X.v; s.onload = ok; s.onerror = () => no(new Error("learn.js")); document.head.append(s); })]);
  const font = document.fonts ? Promise.all(["500", "600", "700"].map(w => document.fonts.load(w + " 30px Hind")).concat(document.fonts.load("700 30px Caveat"))).catch(() => {}) : 0;
  for(let i = 0; i < 30 && !X.ST().wx; i++) await new Promise(r => setTimeout(r, 100));          // day or night is not known in the first moments
  await Promise.race([font, new Promise(r => setTimeout(r, 2500))]);                              // cards are sized by their words, so the letters come first
  root = document.createElement("div"); root.id = "lk"; root.innerHTML = `<div class=sky></div><img class=land alt=""><div class=shade></div><canvas class=life width=2560 height=720></canvas><div class=air></div><div class=ui></div>`;
  ui = root.querySelector(".ui"); A.g = root.querySelector(".life").getContext("2d");
  q("#wl-box").after(root); root.querySelector(".air").append(q("#wl-fx"));                        // rain, storms and midnight fireworks fall in front of the picture
  document.documentElement.classList.add("lk");
  const size = () => { const w = q("#win-stage").clientWidth, k = w / 2560; root.style.transform = k === 1 ? "" : `translateY(${(720 - 720 * k) / 2}px) scale(${k})`; }; size(); addEventListener("resize", size);
  root.addEventListener("click", act);
  root.addEventListener("pointerdown", () => { down = true; }); for(const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { down = false; });
  const beat = () => { if(dead) return; try { look(); paint(); paintTodo(); } catch(e){ if(!beat.said){ beat.said = 1; console.error("look", e); } } };
  look(); setInterval(beat, 1000);
  new MutationObserver(() => { if(!dead) paintTodo(); }).observe(q("#w-todo"), {childList: true, subtree: true, attributes: true, attributeFilter: ["class"]});
  window.startLook.show = (day, kind) => { asDay = day; P_.set("lc", kind); C.revDay = 0; C.key = ""; corner(true); return ui.querySelector(".slide"); };   // for tests/looks_test.py
  if(P_.has("lm")) openMenu();
  requestAnimationFrame(frame);
};
})();
