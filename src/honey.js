/* Honey letters.
 *
 * On a child's first day of learning Alef-Beis the letters are covered in honey, so that
 * they will always be sweet to him, and sweets come down on him from above. This is that.
 *
 * A letter is asleep on the rug of the cheder. A honey spoon goes ahead of his finger, and wherever he
 * goes over the letter, honey runs into it. When it is full the letter wakes up, she says who
 * it is, and it rains sweets, which he catches in a bowl.
 *
 * Going over a letter with a finger teaches its shape. It asks for no care: a finger beside
 * the letter fills the nearest part of it, dabs work as well as lines, and nothing is ever
 * wrong. The spoon starts at the top on the right, where the writing starts, and always waits
 * at the nearest empty place.
 *
 * The very first alef begins the way the Alter Rebbe told the one who was to teach his little son: a point above, a point
 * below, and a line in between make an alef (Hayom Yom, 8 Adar I). The spoon puts a drop above and a drop below and draws
 * the line, and the rest is his. Then she says "Alef", and he may say it after her, as he would in cheder.
 */
import * as V from "./voice.js";
import * as S from "./sfx.js";
import * as L from "./learn.js";
import { friend, jiggle, picture, wordFor, GLYPH, ink } from "./art.js";
import { tell } from "./tell.js";
import { KOMETZ, takes, withNek } from "./letters.js";
import { real, stageNow } from "./stage.js";
import { apiary } from "./glade.js";

const FULL_AT = .86,          /* the last few drops run in by themselves */
      REACH = 17,             /* how far beside the letter still counts, in letter units */
      ROUND = 3,              /* letters before the last big shower. On his very first day it is the letters he begins with, one after the other */
      HUES = [205, 328, 145, 268, 4],      /* never gold: the honey has to show */
      ABOVE = [66, 54], BELOW = [29, 102], LINE = [[28, 50], [72, 106]];      /* the three that make an alef, in letter units */
export const SWEETS = ["#ef4f6b", "#3d9fe0", "#49b85c", "#a45fe0", "#ff8a2a", "#ffc928"];

const BOWL = `<svg viewBox="0 0 120 74"><path d="M4 8h112q-4 60-56 62Q8 68 4 8z" fill="#6cb7ea" stroke="#3f8cc4" stroke-width="4"/><rect x="0" y="2" width="120" height="12" rx="6" fill="#fff"/></svg>`;
const sweet = c => `<svg viewBox="0 0 100 60"><path d="M30 30L4 10v40zM70 30L96 10v40z" fill="${c}" opacity=".75"/><circle cx="50" cy="30" r="25" fill="${c}"/><ellipse cx="42" cy="21" rx="8" ry="6" fill="#fff" opacity=".7"/></svg>`;

export function makeHoney(app){
  const world = app.$("#honey");
  world.innerHTML = `<div class="spot"></div><i class="bowl">${BOWL}</i><i class="spoon"><img src="art/things/spoon.webp" alt="" draggable="false"></i>`;
  const spot = world.querySelector(".spot"), spoon = world.querySelector(".spoon"), bowl = world.querySelector(".bowl");

  let life = 0, ch = null, last = null, full = false, box = null, seen = "", hue = 0, turns = 0, round = 0;
  let cv = null, g = null, mask = null, pts = [], left = 0, drops = 0, dirty = 0;
  let hello = false, many = ROUND, voice = null, idle = 0, raf = 0, prev = 0, notes = 0, gloopAt = 0;
  let sweets = [], got = 0, floor = 0, raining = false, asked = false, showing = 0, corner = { w: 76, h: 70 };      /* asked: to say one himself, once a round */
  const fingers = new Map(), fly = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, lean: 0, w: 60 };

  /* ---------- the next letter ---------- */
  function next(same = null){
    const me = life, W = world.clientWidth, H = world.clientHeight, s = app.state;
    full = false; raining = false; fingers.clear(); notes = 0; seen = W + "x" + H;
    spot.getAnimations().forEach(a => a.cancel());
    ch = same || hello && s.set.find(c => !L.card(s.hist, c).seen) || L.pick(s.hist, s.set, s.round, last) || s.set[0]; last = ch.length > 1 ? ch[0] : ch;
    /* once there is another nekudah, every other letter he knows has one under it, and gets honey on that as well */
    if(!same && (s.neks || []).length && s.sounds !== false && !L.tired(s) && turns % 2 && L.ready(s).includes(ch)){ const id = L.turnOf(s, turns >> 1); if(takes(ch, id)) ch = withNek(ch, id); }
    hue = HUES[turns++ % HUES.length];

    const lying = W > H, w = Math.min(W * (lying ? .46 : .88), H * (lying ? .92 : .66) / 1.3, 560), h = w * 1.3;
    floor = H * .93;
    box = { x: (W - w) / 2, y: H * (lying ? .955 : .845) - h, w, h };
    spot.className = "spot"; spot.style.cssText = `left:${box.x}px;top:${box.y}px;width:${w}px;height:${h}px`;
    spot.innerHTML = friend(ch, hue) + "<canvas></canvas>"; spot.firstChild.classList.add("asleep");
    cv = spot.querySelector("canvas"); g = cv.getContext("2d"); fill();
    start(); [fly.tx, fly.ty] = on(fly.at); if(!prev){ fly.x = W * 1.1; fly.y = H * .2; }
    if(!app.reduced) spot.animate([{ transform: `translateY(${-H}px) scale(.9,1.1)` }, { transform: "translateY(0) scale(1.12,.86)", offset: .62 }, { transform: "translateY(-4%) scale(.97,1.04)", offset: .82 }, { transform: "none" }], { duration: 760, easing: "ease-in" });
    setTimeout(() => { if(me === life) S.plop(1); }, app.reduced ? 0 : 470);

    voice = V.dragVoice(V.nameClip(ch), 760, 2300);
    V.keep(700);
    const first = ch === "א" && !s.alef && L.card(s.hist, ch).box < L.KNOWN;
    V.wait(app.reduced ? 0 : 620).then(() => V.next(() => me === life && !full, V.nameClip(ch))).then(() => first && make(me));
    wait(first ? 9000 : 3600);
  }
  /* the top on the right, or what is still empty there */
  function start(){ const free = pts.filter(p => !p.on); fly.at = free.reduce((a, b) => b.x * .7 - b.y > a.x * .7 - a.y ? b : a, free[0]) || pts[0]; }

  /* ---------- the first alef ---------- */
  /* One drop above, one below, and the line. She says each as the spoon does it, if she has recorded them; without that she says who it is once
     more when it is done. Nothing waits for it: with his finger on the letter it is his, and he sees it another time */
  async function make(me){
    const s = app.state, my = ++showing, still = () => me === life && my === showing && !full && !fingers.size, to = (p, ms) => { fly.at = { x: p[0], y: p[1] }; return V.wait(ms); };
    if(!still()) return; if(pts.some(p => p.on)) return wait(3000);      /* he has begun already */
    clearTimeout(idle);
    for(const [p, clip] of [[ABOVE, "alef-above"], [BELOW, "alef-below"]]){
      await to(p, 520); if(!still()) return;
      S.gloop(); pour([p], 7.5); await Promise.all([V.say(V.has(clip)), V.wait(620)]); if(!still()) return;
    }
    await to(LINE[0], 520); if(!still()) return;
    const said = V.say(V.has("alef-line")), N = 18, along = i => LINE[0].map((a, k) => a + (LINE[1][k] - a) * Math.min(1, Math.max(0, i) / N)); S.gloop();
    for(let i = 0; i <= N + 2; i++){ const p = along(i); fly.at = { x: p[0], y: p[1] }; pour([along(i - 2)], 3.4); await V.wait(60); if(!still()) return; }      /* the honey comes out where the spoon is, a little behind where it is going */
    await said; if(!still()) return;
    jiggle(spot.firstChild, app.reduced); await V.say(V.has("alef-makes") || V.nameClip(ch));
    if(me !== life) return; s.alef = true; app.save();
    if(still()){ start(); wait(2400); }
  }

  /* ---------- the honey ---------- */
  /* the shape honey may run in, and the places in it that count */
  function fill(){
    const dpr = Math.min(2, window.devicePixelRatio || 1), draw = (c, fat) => { const q = c.getContext("2d", { willReadFrequently: true }), k = c.width / GLYPH.w; q.setTransform(k, 0, 0, k, 0, 0); q.fillStyle = q.strokeStyle = "#f9ab1c"; ink(q, ch, true, fat); return q; };
    cv.width = Math.round(box.w * dpr); cv.height = Math.round(box.h * dpr); dirty++;
    mask = document.createElement("canvas"); mask.width = cv.width; mask.height = cv.height; draw(mask, 3.5);
    const o = document.createElement("canvas"); o.width = GLYPH.w; o.height = GLYPH.h; const d = draw(o).getImageData(0, 0, GLYPH.w, GLYPH.h).data;
    pts = []; for(let y = 2; y < GLYPH.h; y += 4) for(let x = 2; x < GLYPH.w; x += 4) if(d[(y * GLYPH.w + x) * 4 + 3] > 120) pts.push({ x, y, on: false });
    left = pts.length;
  }
  const on = p => [box.x + p.x / GLYPH.w * box.w, box.y + p.y / GLYPH.h * box.h];

  function pour(spots, r){
    const k = cv.width / GLYPH.w; g.setTransform(k, 0, 0, k, 0, 0); g.globalCompositeOperation = "source-over"; g.fillStyle = "#f9ab1c";
    for(const [x, y] of spots){
      g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill();
      for(const p of pts) if(!p.on && Math.hypot(p.x - x, p.y - y) < r){ p.on = true; left--; if(++notes % 7 === 0) S.tick(notes / 7 | 0); }
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "destination-in"; g.drawImage(mask, 0, 0); dirty++;
  }
  /* where he is, on the letter: a finger beside it means the nearest part of it */
  function nearest(x, y){
    let best = null, d = 1e9; for(const p of pts){ const e = Math.hypot(p.x - x, p.y - y); if(e < d){ d = e; best = p; } }
    return d < 5 ? [x, y] : d < REACH ? [best.x, best.y] : null;
  }
  function stroke(e, f, tap){
    const r = world.getBoundingClientRect(), X = e.clientX - r.left - world.clientLeft, Y = e.clientY - r.top - world.clientTop;
    if(full || !box) return;
    const x = (X - box.x) / box.w * GLYPH.w, y = (Y - box.y) / box.h * GLYPH.h, n = tap ? 1 : Math.max(1, Math.ceil(Math.hypot(x - f.x, y - f.y) / 5)), way = [];
    for(let i = 1; i <= n; i++){ const p = tap ? nearest(x, y) : nearest(f.x + (x - f.x) * i / n, f.y + (y - f.y) * i / n); if(p) way.push(p); }
    f.x = x; f.y = y; f.X = X; f.Y = Y;
    if(way.length){ pour(way, tap ? 12.5 : 11); if(performance.now() - drops > 240){ drops = performance.now(); drip(way[way.length - 1]); } }
    lead(x, y);
    const share = 1 - left / Math.max(1, pts.length);
    if(share > .4) spot.firstChild.classList.remove("asleep");
    if(share >= FULL_AT) sweeten();
  }
  function drip(p){
    if(app.reduced) return; const [x, y] = on({ x: p[0], y: p[1] }), e = document.createElement("i"), s = box.w * (.022 + Math.random() * .02);
    e.className = "drip"; e.style.cssText = `width:${s}px;height:${s * 1.3}px;left:${x - s / 2}px;top:${y}px;--fall:${Math.max(30, Math.min(box.h * .3, floor - y))}px`; world.appendChild(e); setTimeout(() => e.remove(), 900);
  }

  /* ---------- the spoon ---------- */
  /* on to the nearest place with no honey in it, but far enough ahead of his finger to be followed */
  function lead(x, y){
    let best = null, d = 1e9;
    for(const p of pts){ if(p.on) continue; const e = Math.hypot(p.x - x, p.y - y), c = e < 13 ? 60 - e : e; if(c < d){ d = c; best = p; } }
    if(best) fly.at = best;
  }
  function step(t){
    raf = requestAnimationFrame(step); const dt = prev ? Math.min(.05, (t - prev) / 1000) : .016; prev = t;
    if(!box) return;
    const W = world.clientWidth, wob = app.reduced ? 0 : 1, far = box.w * .085;
    if(cv && !world.classList.contains("real")) cv.style.transform = getComputedStyle(spot.firstChild).transform;      /* plain drawings: the honey lies over the letter, and leans and hops with it */
    if(full){ const a = t / 420; fly.tx = box.x + box.w / 2 + Math.cos(a) * box.w * .38 * wob; fly.ty = box.y + box.h * .30 + Math.sin(a * 1.7) * box.h * .14 * wob; }
    else if(fly.at){ const [x, y] = on(fly.at); fly.tx = x + Math.sin(t / 420) * 4 * wob; fly.ty = y - far * .5 + Math.sin(t / 260) * 4 * wob; }
    const k = app.reduced ? 1 : Math.min(1, dt * 7); const dx = (fly.tx - fly.x) * k, dy = (fly.ty - fly.y) * k; fly.x += dx; fly.y += dy;
    fly.lean = (fly.lean || 0) + (Math.max(-1, Math.min(1, dx / 9)) - (fly.lean || 0)) * .15;
    const w = Math.max(54, Math.min(W * .17, box.w * .25)); fly.w = w; spoon.style.width = w * 2.1 + "px"; spoon.style.transform = `translate(${fly.x - w * 1.05}px,${fly.y - w * 1.93}px) rotate(${.5 + fly.lean * .22}rad)`;      /* it stands on its honey end, and that is the end that leads */
    rain(dt);
  }

  /* ---------- full ---------- */
  async function sweeten(){
    const me = life, s = app.state; full = true; clearTimeout(idle); voice && voice.stop();
    const f = spot.firstChild; f.classList.remove("asleep");
    /* the rest runs in, from the top down */
    const rest = pts.filter(p => !p.on).sort((a, b) => a.y - b.y); for(let i = 0; i < rest.length; i += Math.ceil(rest.length / 6)){ pour(rest.slice(i, i + Math.ceil(rest.length / 6)).map(p => [p.x, p.y]), 11); await V.wait(app.reduced ? 0 : 35); if(me !== life) return; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.drawImage(mask, 0, 0); dirty++;
    spot.classList.add("full"); S.sparkle(); jiggle(f, app.reduced);

    L.touched(s.hist, ch).last = s.round; L.played(s); s.round++; app.save();
    const show = () => { if(me === life && ch.length < 2 && !spot.querySelector(".pic")) spot.insertAdjacentHTML("beforeend", picture(wordFor(ch))); };
    await V.done();
    if(me !== life) return;
    /* its word this time, or how it reads with its kometz. The first time ever it is only who it is, which he may say after her, and its word. The honey stays on it, so the one with
       the kometz is another just like it, up where the picture goes */
    const reads = !hello && L.hears(s, ch), twin = () => { const e = document.createElement("i"); e.className = "twin"; e.innerHTML = friend(ch + KOMETZ, hue); spot.appendChild(e); return e.firstChild; };
    await tell(f, ch, { word: s.sayWord && !reads, kometz: reads, yours: s.sayIt && (hello ? round < 2 : (reads || ch.length > 1) && !asked && (asked = true)), reduced: app.reduced, here: () => me === life, onWord: show, onRead: twin });
    if(me !== life) return; if(!s.sayWord && !reads) show();
    /* and only now the sweets. They used to come down while she was still telling him who it is,
       and an extra that pulls his eyes away just then takes from the learning (Hirsh-Pasek and
       others, 2015). This way they are what comes of it. */
    shower(round === many - 1 ? 26 : 14); V.say(V.has(["react-wow", "react-lookatthat", "react-ooh"][round % 3]));
    /* his to catch. When they are all in the bowl, or he has had enough of it, on we go */
    for(const t = performance.now(); me === life && performance.now() - t < 8000 && sweets.some(x => !x.got) && (performance.now() - t < 4200 || performance.now() - (app.caughtAt || 0) < 3500);) await V.wait(120);
    if(me !== life) return;
    for(const x of sweets) if(!x.got) take(x, true);
    await V.wait(520); if(me !== life) return;
    if(++round >= many){ await finale(me); if(me === life) app.roundOver("honey"); return; }
    if(!app.reduced){ S.drop(); await spot.animate([{ transform: "none" }, { transform: "scale(1.1,.86)", offset: .25 }, { transform: `translateY(${-world.clientHeight}px) scale(.9,1.12)` }], { duration: 560, easing: "ease-in", fill: "forwards" }).finished.catch(() => {}); if(me !== life) return; }
    next();
  }
  async function finale(me){
    shower(30); S.sparkle(); for(let i = 0; i < 3; i++) setTimeout(() => { if(me === life && spot.firstChild) jiggle(spot.firstChild, app.reduced); }, i * 560);
    await V.wait(app.reduced ? 600 : 2100);
  }

  /* ---------- sweets ---------- */
  function shower(n){
    raining = true; S.patter(); const W = world.clientWidth, r = Math.max(24, Math.min(W * .062, 38));
    if(sweets.length > 40) return; corner = app.corner();
    /* they come to lie in rows, one beside the other, and leave the bowl free */
    const room = W - bowl.offsetWidth - W * .05, row = Math.max(4, Math.min(n, Math.floor(room / (r * 2.15)))), start = sweets.length;
    for(let i = 0; i < n; i++){
      const el = document.createElement("button"), at = (start + i) % row, deep = Math.floor((start + i) / row) % 3, c = Math.floor(Math.random() * SWEETS.length); el.type = "button"; el.className = "sweet"; el.setAttribute("aria-label", "A sweet"); el.innerHTML = sweet(SWEETS[c]); el.dataset.c = c; el.style.width = r * 2.4 + "px"; el.style.height = r * 2 + "px";
      const x = { el, c, r, x: 0, to: Math.max(r, r * .4 + (((at * 3 + deep) % row) + .5 + (deep % 2 ? .28 : 0)) * room / row + (Math.random() - .5) * r * .4), deep, y: -r - Math.random() * world.clientHeight * (app.reduced ? 0 : .9), vx: (Math.random() - .5) * 16, vy: 120 + Math.random() * 160, a: Math.random() * 6, va: (Math.random() - .5) * 7, low: floor - deep * r * 1.35 + (Math.random() - .5) * r * .3, got: false };
      x.x = Math.max(x.to, corner.w + r * 1.4);      /* never down past the way home: he would tap that instead */
      if(app.reduced){ x.y = x.low; x.x = x.to; } el.sweet = x; el.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); take(x); });
      el.style.transform = `translate(${x.x - x.r * 1.2}px,${x.y - x.r}px)`;      /* or it is in the corner, on the way home, until it first moves */
      world.appendChild(el); sweets.push(x);
    }
  }
  function rain(dt){
    const W = world.clientWidth;
    for(const x of sweets){
      if(x.got){ x.q = Math.min(1, x.q + dt * 2.6); const e = x.q, b = bowl.getBoundingClientRect(), o = world.getBoundingClientRect(), bx = b.left - o.left + b.width / 2, by = b.top - o.top + b.height * .2; x.x = x.x0 + (bx - x.x0) * e; x.y = x.y0 + (by - x.y0) * e - Math.sin(e * Math.PI) * world.clientHeight * .16; if(e >= 1){ x.el.remove(); x.dead = true; } }
      else { x.vy += 900 * dt; x.x += x.vx * dt; if(x.y > corner.h + x.r * 1.4 && x.to != null){ const d = x.to - x.x, m = 520 * dt; x.x += Math.max(-m, Math.min(m, d)); if(Math.abs(d) < 1) x.to = null; } x.y += x.vy * dt; x.a += x.va * dt; if(x.y > x.low){ x.y = x.low; x.vy *= -.42; x.vx *= .6; x.va *= .45; if(Math.abs(x.vy) < 46){ x.vy = 0; x.vx = 0; x.va = 0; } } if(x.x < x.r || x.x > W - x.r) x.vx *= -1; x.x = Math.max(x.r, Math.min(W - x.r, x.x)); }
      x.el.style.transform = `translate(${x.x - x.r * 1.2}px,${x.y - x.r}px) rotate(${x.a}rad)`;
    }
    if(sweets.some(x => x.dead)) sweets = sweets.filter(x => !x.dead);
  }
  function take(x, quiet){
    if(x.got) return; x.got = true; x.q = 0; x.x0 = x.x; x.y0 = x.y; got++; x.el.style.pointerEvents = "none"; if(!quiet){ app.caughtAt = performance.now(); S.caught(got); }
    setTimeout(() => { if(bowl.firstChild) jiggle(bowl.firstChild, app.reduced); }, 380);
  }

  /* ---------- his finger ---------- */
  world.addEventListener("pointerdown", e => {
    if(e.target.closest("button") || !box) return;
    e.preventDefault(); clearTimeout(idle); try { world.setPointerCapture(e.pointerId); } catch {}
    const f = { x: 0, y: 0, leads: !fingers.size };
    if(full){ jiggle(spot.firstChild, app.reduced); V.reactIfQuiet("tickle"); return; }
    if(f.leads && voice) voice.start(e.clientX, e.clientY);
    fingers.set(e.pointerId, f); stroke(e, f, true);
    if(performance.now() - gloopAt > 1600){ gloopAt = performance.now(); S.gloop(); }
  });
  world.addEventListener("pointermove", e => { const f = fingers.get(e.pointerId); if(!f) return; if(!full && f.leads && voice) voice.move(e.clientX, e.clientY); stroke(e, f, false); });
  const up = e => { if(!fingers.delete(e.pointerId) || fingers.size) return; voice && voice.stop(); if(!full) wait(4500); };
  world.addEventListener("pointerup", up); world.addEventListener("pointercancel", up);

  /* He waits: the spoon goes along a little of the letter, and leaves honey behind it */
  let shows = 0;
  function wait(ms){
    clearTimeout(idle); const me = life;
    idle = setTimeout(async () => {
      if(me !== life || full || document.hidden || fingers.size) return; if(++shows > 5) return;
      S.gloop(); jiggle(spot.firstChild, app.reduced);
      let p = fly.at; for(let i = 0; i < 7 && p && me === life && !full && !fingers.size; i++){ pour([[p.x, p.y]], 10); lead(p.x, p.y); p = fly.at; await V.wait(150); }
      if(me === life && !full && !fingers.size){ if(shows % 2) V.next(() => me === life && !full, V.nameClip(ch)); wait(7000); }
    }, ms);
  }

  let rt = 0;
  window.addEventListener("resize", () => { if(app.current !== "honey") return; clearTimeout(rt); rt = setTimeout(() => { if(app.current === "honey" && seen !== world.clientWidth + "x" + world.clientHeight){ const same = full ? null : ch; life++; clear(); if(!same) last = null; next(same); }      /* turned round before it was full: the same letter */ }, 250); });
  function clear(){ for(const x of sweets) x.el.remove(); sweets = []; world.querySelectorAll(".drip").forEach(e => e.remove()); }

  let sent = -1, was = null, skin = null;
  const solid = apiary(world, { honey(c){ if(c !== was || sent !== dirty){ was = c; sent = dirty; skin = stageNow().honeyFrom(c); } return skin; }, got: () => got, sweets: () => sweets, spoon: fly });
  let down = () => {};
  return {
    enter(){ life++; hello = L.newborn(app.state); many = hello ? Math.min(ROUND, app.state.set.length) : ROUND; asked = false; round = 0; got = 0; shows = 0; last = null; prev = 0; app.show("honey"); next(); cancelAnimationFrame(raf); raf = requestAnimationFrame(step); down(); down = real(app, "honey", world, solid); },
    freeze(){ V.hush(); fingers.clear(); clearTimeout(idle); showing++; },
    thaw(){ prev = 0; if(!full) wait(2400); },
    leave(){ down(); life++; cancelAnimationFrame(raf); clearTimeout(idle); fingers.clear(); voice && voice.stop(); V.hush(); clear(); spot.innerHTML = ""; box = null; }
  };
}
