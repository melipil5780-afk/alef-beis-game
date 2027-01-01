/* The siddur: a letter goes nowhere until it has its nekudah.
 *
 * Two or three letters stand there, each on an open siddur, and he is holding a kometz. She asks for
 * one of them. He gives it the kometz, by dragging it there or just by touching the letter,
 * and it lights up underneath: "Kometz Beis, bo", and up it goes, through the clouds and out
 * among the stars. That is how reading is taught here: the nekudah, the letter, and the two
 * of them together.
 *
 * How she asks goes by where he is with that letter, as in the bubbles and on the tank: by its name, and once he is learning
 * it with its kometz, "Kometz Beis, bo". Then he has to make that himself, out of the kometz in his hand and the right letter.
 * (Until 1 January 2027 she always asked by its name here. So on that step nothing he did counted, and a child who only ever
 * wanted the siddur never knew one letter: node tools/pretend.mjs likes.)
 *
 * Given to another letter, that one says who it is and the kometz bounces back to him. If she had asked for "Kometz Beis, bo"
 * it stays there as long as it takes her to read what he has made, "Kometz Gimmel, go", and then it falls off. What
 * counts as an answer is in ask.js, the same as in the bubbles and the train.
 *
 * The very first time, the kometz says who it is, by itself, before it goes to any letter. And only letters he already
 * finds by ear are here (joins() in learn.js), once he knows several (several(), there too): the letter by itself, the nekudah by itself, and then the two.
 *
 * Once he has another nekudah the question turns round now and then. One letter stands there, and
 * two or three nekudos are his to give: "Patach Beis, ba". With the wrong one under it the letter
 * reads something else, which he hears, and it doesn't go up. So he finds out what every reader
 * has to know: the letter is only half of it.
 */
import * as V from "./voice.js";
import * as S from "./sfx.js";
import * as L from "./learn.js";
import { makeAsk } from "./ask.js";
import { friend, jiggle, picture, wordFor, point, nekudah, under as below, HUES } from "./art.js";
import { bare, nekOf, withNek, KOMETZ as KOMETZ_ } from "./letters.js";
import { follow, yourTurn } from "./tell.js";
import { real } from "./stage.js";
import { siddurim } from "./glade.js";

const FLIGHTS = 4;            /* in a round. The last time they are all up there together */
const KOMETZ = `<svg viewBox="0 0 100 80"><g fill="#3b2a86" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke"><path d="M12 10h76a7 7 0 0 1 7 7v6a7 7 0 0 1-7 7H60v32a7 7 0 0 1-7 7h-6a7 7 0 0 1-7-7V30H12a7 7 0 0 1-7-7v-6a7 7 0 0 1 7-7z"/></g></svg>`;

export function makeBlast(app){
  const world = app.$("#blast");
  let life = 0, phase = "", pads = [], neks = [], many = false /* several nekudos, one letter */, target = null, last = null, round = 0, sound = false, asks = 0, idle = 0, raf = 0, held = null, been = [], fair = false;
  const q = makeAsk(app, V.mayStop), sky = { up: 0, want: 0, from: 0, t0: 0, ms: 1 };      /* up: 0 on the grass, 1 among the stars */
  const nekAt = e => neks.find(n => n.el === e);

  /* how high we are. Everything on the ground slides away below */
  function rise(to, ms){ sky.from = sky.up; sky.want = to; sky.t0 = performance.now(); sky.ms = app.reduced ? 1 : ms; }
  function step(){
    raf = requestAnimationFrame(step); const t = Math.min(1, (performance.now() - sky.t0) / sky.ms), e = t * t * (3 - 2 * t); sky.up = sky.from + (sky.want - sky.from) * e;
    world.style.setProperty("--up", sky.up.toFixed(4)); const D = sky.up * world.clientHeight * 1.15;
    for(const p of pads){ p.stand.style.translate = `0 ${D}px`; if(!p.flying) p.el.style.translate = `0 ${D}px`; }
  }

  /* `signs`: the nekudos he has to give. One of them is the kometz, for whichever letter she asks for */
  function build(letters, signs = ["kometz"]){
    many = signs.length > 1;
    for(const e of world.querySelectorAll(".pad,.nek,.treat,.star,.shtender")) e.remove(); been = been.slice(-3);
    const W = world.clientWidth, H = world.clientHeight, lying = W > H, n = letters.length, free = W - app.edges().side * 2, w = Math.min(free / n * .92, H * (lying ? many ? .37 : .42 : .29), 260), gap = Math.min(free / n, w * 1.35);
    pads = letters.map((ch, i) => {
      const el = document.createElement("button"), hue = HUES.filter(h => h !== 28)[(round * 2 + i * 2 + 1) % 5]; el.type = "button"; el.className = "pad"; el.dataset.i = i; el.setAttribute("aria-label", "Letter " + ch); el.innerHTML = friend(ch, hue);
      const x = W / 2 - (i - (n - 1) / 2) * gap;                  /* the first one on the right */
      el.style.cssText = `width:${w}px;height:${w * 1.3}px;left:${x - w / 2}px;top:${H * (lying ? .82 : .81) - w * 1.3}px;animation-delay:${i * .12}s`;
      const stand = document.createElement("i"); stand.className = "shtender"; stand.style.cssText = `width:${w * 1.23}px;left:${x - w * .615}px;top:${H * (lying ? .82 : .81) - w * .30}px`; world.appendChild(stand);      /* the shtender with its siddur, for when there is no 3D: that one is drawn in glade.js */
      const p = { ch, el, stand, hue, x, w, y: H * (lying ? .82 : .81) - w * .65, flying: false };
      el.addEventListener("pointerdown", e => { e.preventDefault(); give(p); }); world.appendChild(el); return p;
    });
    const s = many ? Math.max(96, Math.min(W * .88 / signs.length, H * (lying ? .31 : .27), 230)) : Math.max(84, Math.min(W * .27, H * .20, 170)), hi = many ? s : s * .8, k = signs.length, room = Math.min(W * .94 / k, s * 1.12);
    neks = signs.map((id, i) => {
      const el = document.createElement("button"), x = W / 2 - (i - (k - 1) / 2) * room, y = H * (lying ? many ? .22 : .24 : .27); el.type = "button"; el.className = many ? "nek" : "nek one"; el.dataset.nek = id; el.setAttribute("aria-label", "Nekudah " + id); el.innerHTML = many ? nekudah(id) : KOMETZ;
      el.style.cssText = `width:${s}px;height:${hi}px;left:${x - s / 2}px;top:${y - hi / 2}px`; el.addEventListener("pointerdown", grab); world.appendChild(el); return { id, el, x, y, s };
    });
  }

  async function next(){
    const me = life, s = app.state; phase = "land"; q.stop(); target = null; world.classList.remove("meet");
    /* the five that end a word are never given a nekudah here: he would be shown what he shouldn't learn */
    const it = L.question(s, last, L.joins(s) || L.withNekudos(s.set), Math.random, true), read = it.ch.length > 1; if(world.clientWidth < 380) it.group = it.group.slice(0, 3);      /* four across a small phone are too small for his finger */ target = it.ch; sound = it.sound; fair = it.group.length > 1;
    if(read) build([bare(target)], L.NEK.filter(id => it.group.some(c => nekOf(c) === id))); else build(L.inOrder(it.group)); rise(0, sky.up > .1 ? 900 : 1);
    if(!app.reduced) neks.forEach((n, i) => n.el.animate([{ transform: "translateY(-60vh) rotate(-30deg)" }, { transform: "translateY(0) rotate(8deg)", offset: .7 }, { transform: "none" }], { duration: 900, delay: i * 110, easing: "ease-out", fill: "backwards" }));
    await V.wait(app.reduced ? 100 : 850); if(me !== life) return;
    if(!read && !s.kometz){ await meet(me); if(me !== life) return; }
    phase = "ask"; S.boing();
    q.start(target, sound, fair, it.group.length); askFor(); nudge();
  }
  /* "Kometz." The very first time it comes down big, to the middle, and the letters look up at it. She says who it is, and he may say
     it too, and then it is his to give. If she couldn't be heard, because somebody had put the tablet down, it comes again next time */
  async function meet(me){
    const s = app.state, here = () => me === life, k = neks[0], H = world.clientHeight, name = V.nekClip("kometz"); if(!name) return; phase = "meet"; world.classList.add("meet"); for(const p of pads) p.el.firstChild.dataset.lit = "mark";      /* in the simple pictures the letters go pale instead */
    const lying = world.clientWidth > H, at = { translate: `0 ${lying ? 0 : H * .13}px`, scale: lying ? "1.45" : "1.7" }, big = app.reduced ? null : k.el.animate([{ translate: "0 0", scale: "1" }, at], { duration: 460, easing: "cubic-bezier(.3,1.5,.5,1)", fill: "forwards" }); if(!big) Object.assign(k.el.style, at);
    await V.wait(app.reduced ? 100 : 420); await V.say(() => { S.sparkle(); jiggle(k.el, app.reduced); }, name); await V.done(); await V.wait(350); if(!here()) return;
    if(s.sayIt) await yourTurn(k.el, { here, reduced: app.reduced }); if(!here()) return;
    jiggle(k.el, app.reduced); const heard = await V.say(name); await V.done(); if(!here()) return;
    if(heard){ s.kometz = true; app.save(); } world.classList.remove("meet"); for(const p of pads) delete p.el.firstChild.dataset.lit;
    if(big){ big.cancel(); await k.el.animate([at, { translate: "0 0", scale: "1" }], { duration: 420, easing: "ease-in-out" }).finished.catch(() => {}); } else k.el.style.translate = k.el.style.scale = "";
    await V.wait(250);
  }
  async function askFor(){
    const me = life, ch = target, mine = ++asks, still = () => me === life && phase === "ask" && ch === target && mine === asks;
    await V.done(); if(!still()) return;
    const owed = q.held(c => many || pads.some(p => p.ch === c)); if(owed){ jiggle(pads.find(p => many || p.ch === owed).el.firstChild, app.reduced); await V.say(V.nameClip(owed)); await V.wait(300); if(!still()) return; }
    const ok = await V.question(ch, q.sound, q.asking(still), () => { if(still() && q.shown()) hint(); });
    if(!ok && still()){ await V.wait(1300); if(still() && !V.talking() && !document.hidden) askFor(); }
  }
    /* the one she wants lights up. With several nekudos it is one of those, and the letter shows him what it looks like with it */
  const hint = () => {
    if(many){ const n = neks.find(n => n.id === nekOf(target)), p = pads[0]; if(!n) return; n.el.classList.add("called"); jiggle(n.el.firstChild, app.reduced); if(p && !p.flying && L.card(app.state.hist, target).box < L.EAR){ const f = p.el.firstChild, me = life; point(f, target, true); setTimeout(() => { if(me === life && phase === "ask") point(f, p.ch, false); }, 1500); } return; }
    const p = pads.find(p => p.ch === target); if(p){ p.el.classList.add("called"); jiggle(p.el.firstChild, app.reduced); }
  };
  function nudge(n = 0){
    clearTimeout(idle); if(n > 5) return; const me = life;
    idle = setTimeout(() => { if(me !== life || phase !== "ask" || document.hidden || held) return nudge(n);
      /* the kometz wants to go: it flies over them and back */
      const h = neks[0]; if(many) neks.forEach((n, i) => setTimeout(() => { if(me === life && n.el.isConnected) jiggle(n.el.firstChild, app.reduced); }, i * 260));
      else if(!app.reduced && h) h.el.animate([{ transform: "none" }, { transform: `translate(${pads[0].x - h.x}px,${(pads[0].y - h.y) * .45}px) rotate(-12deg)`, offset: .3 }, { transform: `translate(${pads[pads.length - 1].x - h.x}px,${(pads[0].y - h.y) * .45}px) rotate(12deg)`, offset: .7 }, { transform: "none" }], { duration: 1700, easing: "ease-in-out" });
      if(n > 2){ q.helped = true; hint(); } if(n % 2 && !V.talking()) askFor(); nudge(n + 1); }, 4800);
  }

  /* ---------- the nekudah in his hand ---------- */
  function grab(e){
    e.preventDefault(); e.stopPropagation(); if(phase === "meet"){ S.hop(); jiggle(e.currentTarget, app.reduced); } if(phase !== "ask" || held) return; S.drop();
    const n = nekAt(e.currentTarget); held = { id: e.pointerId, x: e.clientX, y: e.clientY, n }; n.el.classList.add("held"); n.el.getAnimations().forEach(a => a.cancel()); try { world.setPointerCapture(e.pointerId); } catch {}
  }
  const over = e => { const r = world.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = null, d = 1e9; for(const p of pads){ const k = Math.hypot(p.x - x, (p.y - y) * .8); if(k < d){ d = k; best = p; } } return best && d < best.w * .82 ? best : null; };
  world.addEventListener("pointermove", e => { if(!held || e.pointerId !== held.id) return; held.n.el.style.translate = `${e.clientX - held.x}px ${e.clientY - held.y}px`; const p = over(e); for(const x of pads) x.el.classList.toggle("near", x === p); });
  const drop = e => { if(!held || e.pointerId !== held.id) return; const p = e.type === "pointerup" && over(e), moved = Math.hypot(e.clientX - held.x, e.clientY - held.y), n = held.n; held = null; n.el.classList.remove("held"); for(const x of pads) x.el.classList.remove("near"); if(p) give(p, n); else if(many && moved < 12 && e.type === "pointerup" && phase === "ask") give(pads[0], n);      /* only touched: it goes there by itself */ else { back(n); if(moved < 12 && phase === "ask") nudge(); } };
  world.addEventListener("pointerup", drop); world.addEventListener("pointercancel", drop);
  function back(n = neks[0]){ if(!n) return; const was = n.el.style.translate; n.el.style.translate = ""; if(!app.reduced && was) n.el.animate([{ translate: was }, { translate: "0 0" }], { duration: 420, easing: "cubic-bezier(.3,1.5,.5,1)" }); }
  /* where it belongs on the letter: under it, or for a cholam and a shuruk beside it */
  const under = (p, n) => ({ x: p.x + p.w * ({ cholam: -.30, shuruk: -.34 }[n.id] || 0) - n.x, y: p.y + p.w * ({ cholam: -.42, shuruk: .10 }[n.id] || .62) - n.y });
  function goes(p, n){ const d = under(p, n), a = app.reduced ? null : n.el.animate([{ translate: n.el.style.translate || "0 0" }, { translate: `${d.x}px ${d.y}px`, scale: ".42" }], { duration: 300, easing: "ease-in", fill: "forwards" }); return a ? a.finished.then(() => a, () => a) : Promise.resolve(null); }

  /* to this one */
  async function give(p, n = null){
    if(p.flying) return jiggle(p.el.firstChild, app.reduced);
    if(many && !n){ jiggle(p.el.firstChild, app.reduced); if(!V.label(p.ch)) S.drop(); return; }      /* the letter itself: it says who it is, and waits */
    if(many) return offer(p, n);
    if(phase !== "ask"){ jiggle(p.el.firstChild, app.reduced); if(!V.label(p.ch)) S.drop(); return; }
    const me = life, how = q.tap(p.ch); nudge();
    if(how === "early"){ back(); jiggle(p.el.firstChild, app.reduced); if(!q.heard && !V.talking()) askFor(); return; }
    if(how === "wrong" && q.sound && neks[0]) return makes(p, neks[0], p.ch + KOMETZ_);
    if(how !== "right"){
      back(); S.boing(); jiggle(p.el.firstChild, app.reduced); const mine = ++asks;
      await V.say(V.letterClip(p.ch)); await V.wait(500); await V.done(); if(me === life && phase === "ask" && mine === asks && !document.hidden) askFor(); return;
    }
    launch(p, neks[0]);
  }
  /* what hangs under it has to clear the pad, and at once: this is when he is to look at it */
  const wears = (p, c) => { const up = below(c) ? 5 : 0; p.el.style.transform = up ? `translateY(${-up}%)` : ""; return up; };
  /* One of several nekudos, for the one letter there is. Whichever it is goes under it, and it reads that way:
     only with the one she asked for does it go up */
  async function offer(p, n){
    const c = withNek(p.ch, n.id); if(phase !== "ask"){ back(n); jiggle(n.el.firstChild, app.reduced); return; }
    const me = life, how = q.tap(c); nudge();
    if(how === "early" || how === "told"){ back(n); jiggle(n.el.firstChild, app.reduced); if(how === "told"){ const mine = ++asks; await V.say(V.nekClip(n.id)); await V.wait(400); await V.done(); if(me === life && phase === "ask" && mine === asks && !document.hidden) askFor(); } else if(!q.heard && !V.talking()) askFor(); return; }
    return how === "right" ? launch(p, n) : makes(p, n, c);
  }
  /* The wrong one. It goes there all the same, and he sees and hears what he has made */
  async function makes(p, n, c){
    const me = life; phase = "try"; const mine = ++asks, f = p.el.firstChild, still = () => me === life && phase === "try" && mine === asks; for(const x of neks) x.el.classList.remove("called");
    const a = await goes(p, n); if(!still()) return; n.el.style.visibility = "hidden"; point(f, c, true); wears(p, c); S.boing(); jiggle(f, app.reduced);
    await V.say(() => { follow(f, c, { reduced: app.reduced }); }, ...V.spoken(c)); await V.wait(350); if(!still()) return;
    /* and it falls off again */
    point(f, p.ch, false); wears(p, p.ch); S.bonk(); n.el.style.visibility = ""; if(a){ a.cancel(); const d = under(p, n); n.el.style.translate = `${d.x}px ${d.y}px`; } back(n);
    await V.wait(300); if(!still()) return; phase = "ask"; nudge(); if(!document.hidden) askFor();
  }

  /* ---------- up ---------- */
  async function launch(p, n){
    const me = life, s = app.state, here = () => me === life; phase = "go"; clearTimeout(idle); last = target; const lit = many ? target : p.ch + KOMETZ_, says = many ? V.spoken(target) : [V.kometzClip(p.ch) || V.letterClip(p.ch)]; if(!many) L.told(s, p.ch); s.round++; app.save(); for(const x of pads) x.el.classList.remove("called");
    V.hush(); V.keep(900);          /* the others only wobble now: one he touched began to say its name and was cut off */
    /* the kometz goes under it, and it is one with the letter from then on */
    await goes(p, n); if(!here()) return;
    n.el.remove(); for(const x of neks) if(x !== n && !app.reduced) x.el.animate([{ transform: "none" }, { transform: "translateY(-70vh)" }], { duration: 420, easing: "ease-in", fill: "forwards" }).finished.then(() => x.el.remove(), () => x.el.remove()); else x.el.remove(); neks = [];
    point(p.el.firstChild, lit, true); p.el.classList.add("lit"); S.clunk(); S.sparkle(); p.t0 = performance.now(); jiggle(p.el.firstChild, app.reduced);
    /* it lifts off its siddur and trembles there, in the light, while she reads it */
    const up = wears(p, lit), at = (y, r) => `translateY(${-up - y}%) rotate(${r}deg)`;
    const ready_ = app.reduced ? null : p.el.animate([{ transform: at(0, 0) }, { transform: at(9, -3), offset: .35 }, { transform: at(7, 3), offset: .5 }, { transform: at(11, -3), offset: .65 }, { transform: at(9, 3), offset: .8 }, { transform: at(12, 0) }], { duration: 1500, delay: 260, easing: "ease-in-out", fill: "both" });
    const told = V.say(() => { follow(p.el.firstChild, lit, { reduced: app.reduced }); }, ...says);
    await Promise.all([told, V.wait(app.reduced ? 300 : 900)]); if(!here()) return;

    /* and away. We go up with it */
    p.flying = true; ready_ && ready_.cancel(); p.el.classList.add("off"); S.rising(); rise(1, 2300);
    const W = world.clientWidth, H = world.clientHeight, dx = W / 2 - p.x, dy = H * (W > H ? .50 : .46) - p.y, k = Math.min(1.5, W * .62 / p.w, H * .56 / (p.w * 1.3));
    const fly = app.reduced ? null : p.el.animate([{ transform: at(12, 0) }, { transform: at(4, 0) + " scale(1.08,.9)", offset: .07 }, { transform: `translate(${dx * .3}px,${dy - H * .26}px) scale(${(1 + k) / 2}) rotate(-5deg)`, offset: .5, easing: "ease-in-out" }, { transform: `translate(${dx}px,${dy}px) scale(${k})` }], { duration: 2300, easing: "ease-in", fill: "forwards" });
    if(fly) await fly.finished.catch(() => {}); else p.el.style.transform = `translate(${dx}px,${dy}px) scale(${k})`;
    if(!here()) return; p.el.classList.remove("off"); p.el.classList.add("afloat");
    const cheer = V.cheer(s.praise, q.how, q.need()), words = s.sayWord && !many ? V.wordLines(p.ch, L.card(s.hist, p.ch).box < L.APART) : [];
    const show = () => { if(!here() || many) return; const pic = picture(wordFor(p.ch)); if(!pic) return; const e = document.createElement("i"), z = Math.min(W * .34, H * .30, 200); e.className = "treat"; e.innerHTML = pic; e.style.cssText = `width:${z}px;height:${z}px;font-size:${z * .84}px;left:${W > H ? W * .5 + p.w * k * .62 : W * .5 - z / 2}px;top:${W > H ? H * .16 : Math.max(8, H * .46 - p.w * k * .65 - z * .95)}px`; world.appendChild(e); S.light(); };
    await V.say(many ? V.readClip(target) : V.letterClip(p.ch), show, ...words, cheer); await V.wait(1100); if(!here()) return;
    been.push({ ch: last.length > 1 ? last : p.ch, hue: p.hue });

    if(++round >= FLIGHTS){ await together(me, p); if(here()) app.roundOver("blast"); return; }
    /* it stays among the stars, and we come down for the next one */
    S.hop(); world.querySelectorAll(".treat").forEach(e => e.remove());
    if(!app.reduced) await p.el.animate([{ transform: `translate(${dx}px,${dy}px) scale(${k})` }, { transform: `translate(${dx + W * .2}px,${dy - H}px) scale(.2) rotate(40deg)` }], { duration: 700, easing: "ease-in", fill: "forwards" }).finished.catch(() => {});
    if(!here()) return; p.el.remove(); pads = pads.filter(x => x !== p); next();
  }
  /* everybody who went up tonight is still there */
  async function together(me, p){
    const W = world.clientWidth, H = world.clientHeight, all = L.apart([...new Map(been.map(b => [b.ch, b])).values()].map(b => b.ch)).map(c => been.find(b => b.ch === c)); world.querySelectorAll(".treat").forEach(e => e.remove()); p.el.remove(); pads = pads.filter(x => x !== p);
    const w = Math.min(W * .34, H * .27, 190); all.forEach((b, i) => { const e = document.createElement("i"), a = i / all.length * 6.283 - 1.2; e.className = "star afloat"; e.innerHTML = friend(b.ch, b.hue); e.style.cssText = `width:${w}px;height:${w * 1.3}px;left:${W / 2 + Math.cos(a) * W * .25 - w / 2}px;top:${H * .575 + Math.sin(a) * H * .20 - w * .65}px;animation-delay:${-i * .6}s`; world.appendChild(e); if(!app.reduced) e.animate([{ scale: "0", rotate: "-90deg" }, { scale: "1.15", rotate: "8deg", offset: .75 }, { scale: "1", rotate: "0deg" }], { duration: 620, delay: i * 130, easing: "ease-out", fill: "backwards" }); });
    S.sparkle(); V.next(() => me === life, V.has("react-lookatthat")); await V.wait(app.reduced ? 900 : 3000);
  }

  world.addEventListener("pointerdown", e => { if(e.target.closest("button")) return; e.preventDefault(); S.drop(); sky.twinkle = { x: e.clientX - world.getBoundingClientRect().left, y: e.clientY - world.getBoundingClientRect().top, t: performance.now() }; if(phase !== "ask") V.reactIfQuiet("pop"); });
  let rt = 0, seen = "";
  window.addEventListener("resize", () => { if(app.current !== "blast") return; clearTimeout(rt); rt = setTimeout(() => { if(app.current === "blast" && seen !== world.clientWidth + "x" + world.clientHeight){ seen = world.clientWidth + "x" + world.clientHeight; life++; held = null; sky.up = sky.want = 0; next(); } }, 250); });

  const solid = siddurim(world, sky); let down = () => {};
  return {
    enter(){ life++; round = 0; been = []; held = null; sky.up = sky.want = sky.from = 0; app.show("blast"); seen = world.clientWidth + "x" + world.clientHeight; next(); cancelAnimationFrame(raf); raf = requestAnimationFrame(step); down(); down = real(app, "blast", world, solid); },
    freeze(){ V.hush(); clearTimeout(idle); held = null; },
    thaw(){ if(phase === "ask"){ askFor(); nudge(); } },
    leave(){ down(); life++; cancelAnimationFrame(raf); clearTimeout(idle); V.hush(); held = null; neks = []; pads = []; world.innerHTML = ""; }
  };
}
