/* Blast off: a letter goes nowhere until it has its nekudah.
 *
 * Two or three letters stand on their pads, and he is holding a golden kometz. She asks for
 * one of them. He gives it the kometz, by dragging it there or just by touching the letter,
 * and it lights up underneath: "Kometz Beis, bo", and up it goes, through the clouds and out
 * among the stars. That is how reading is taught here: the nekudah, the letter, and the two
 * of them together.
 *
 * Given to another letter, that one says who it is and the kometz bounces back to him. What
 * counts as an answer is in ask.js, the same as in the bubbles and the train.
 */
import * as V from "./voice.js";
import * as S from "./sfx.js";
import * as L from "./learn.js";
import { makeAsk } from "./ask.js";
import { friend, jiggle, picture, wordFor, point, HUES } from "./art.js";
import { follow } from "./tell.js";
import { real } from "./stage.js";
import { launchpad } from "./glade.js";

const FLIGHTS = 4;            /* in a round. The last time they are all up there together */
const KOMETZ = `<svg viewBox="0 0 100 80"><g fill="#ffc928" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke"><path d="M12 10h76a7 7 0 0 1 7 7v6a7 7 0 0 1-7 7H60v32a7 7 0 0 1-7 7h-6a7 7 0 0 1-7-7V30H12a7 7 0 0 1-7-7v-6a7 7 0 0 1 7-7z"/></g></svg>`;

export function makeBlast(app){
  const world = app.$("#blast");
  let life = 0, phase = "", pads = [], nek = null, target = null, last = null, round = 0, sound = false, asks = 0, idle = 0, raf = 0, held = null, been = [], fair = false;
  const q = makeAsk(app, V.mayStop), sky = { up: 0, want: 0, from: 0, t0: 0, ms: 1 };      /* up: 0 on the grass, 1 among the stars */
  const home = { x: 0, y: 0 };

  /* how high we are. Everything on the ground slides away below */
  function rise(to, ms){ sky.from = sky.up; sky.want = to; sky.t0 = performance.now(); sky.ms = app.reduced ? 1 : ms; }
  function step(){
    raf = requestAnimationFrame(step); const t = Math.min(1, (performance.now() - sky.t0) / sky.ms), e = t * t * (3 - 2 * t); sky.up = sky.from + (sky.want - sky.from) * e;
    world.style.setProperty("--up", sky.up.toFixed(4)); const D = sky.up * world.clientHeight * 1.15;
    for(const p of pads) if(!p.flying) p.el.style.translate = `0 ${D}px`;
  }

  function build(letters){
    for(const e of world.querySelectorAll(".pad,.nek,.treat,.star")) e.remove(); been = been.slice(-3);
    const W = world.clientWidth, H = world.clientHeight, lying = W > H, n = letters.length, w = Math.min(W / n * .92, H * (lying ? .47 : .30), 260), gap = Math.min(W / n, w * 1.35);
    pads = letters.map((ch, i) => {
      const el = document.createElement("button"), hue = HUES.filter(h => h !== 28)[(round * 2 + i * 2 + 1) % 5]; el.type = "button"; el.className = "pad"; el.dataset.i = i; el.setAttribute("aria-label", "Letter " + ch); el.innerHTML = friend(ch, hue);
      const x = W / 2 - (i - (n - 1) / 2) * gap;                  /* the first one on the right */
      el.style.cssText = `width:${w}px;height:${w * 1.3}px;left:${x - w / 2}px;top:${H * (lying ? .90 : .82) - w * 1.3}px;animation-delay:${i * .12}s`;
      const p = { ch, el, hue, x, w, y: H * (lying ? .90 : .82) - w * .65, flying: false };
      el.addEventListener("pointerdown", e => { e.preventDefault(); give(p); }); world.appendChild(el); return p;
    });
    nek = document.createElement("button"); nek.type = "button"; nek.className = "nek"; nek.setAttribute("aria-label", "A kometz"); nek.innerHTML = KOMETZ;
    const s = Math.max(84, Math.min(W * .27, H * .20, 170)); home.x = W / 2; home.y = H * (lying ? .24 : .27); home.s = s;
    nek.style.cssText = `width:${s}px;height:${s * .8}px;left:${home.x - s / 2}px;top:${home.y - s * .4}px`;
    nek.addEventListener("pointerdown", grab); world.appendChild(nek);
  }

  async function next(){
    const me = life, s = app.state; phase = "land"; q.stop(); target = null;
    const it = L.question(s, last); target = it.ch; sound = it.sound; fair = it.group.length > 1;
    build(L.inOrder(it.group)); rise(0, sky.up > .1 ? 900 : 1);
    if(!app.reduced) nek.animate([{ transform: "translateY(-60vh) rotate(-30deg)" }, { transform: "translateY(0) rotate(8deg)", offset: .7 }, { transform: "none" }], { duration: 900, easing: "ease-out" });
    await V.wait(app.reduced ? 100 : 850); if(me !== life) return;
    phase = "ask"; S.boing();
    /* she asks by name: the kometz is what he is about to give it */
    q.start(target, false, fair && !(sound && !L.bySound(s, target)), it.group.length); askFor(); nudge();
  }
  async function askFor(){
    const me = life, ch = target, mine = ++asks, still = () => me === life && phase === "ask" && ch === target && mine === asks;
    await V.done(); if(!still()) return;
    const owed = q.held(c => pads.some(p => p.ch === c)); if(owed){ jiggle(pads.find(p => p.ch === owed).el.firstChild, app.reduced); await V.say(V.letterClip(owed)); await V.wait(300); if(!still()) return; }
    const ok = await V.question(ch, false, q.asking(still), () => { if(still() && q.shown()) hint(); });
    if(!ok && still()){ await V.wait(1300); if(still() && !V.talking() && !document.hidden) askFor(); }
  }
  const hint = () => { const p = pads.find(p => p.ch === target); if(p){ p.el.classList.add("called"); jiggle(p.el.firstChild, app.reduced); } };
  function nudge(n = 0){
    clearTimeout(idle); if(n > 5) return; const me = life;
    idle = setTimeout(() => { if(me !== life || phase !== "ask" || document.hidden || held) return nudge(n);
      /* the kometz wants to go: it flies over them and back */
      if(!app.reduced && nek) nek.animate([{ transform: "none" }, { transform: `translate(${pads[0].x - home.x}px,${(pads[0].y - home.y) * .45}px) rotate(-12deg)`, offset: .3 }, { transform: `translate(${pads[pads.length - 1].x - home.x}px,${(pads[0].y - home.y) * .45}px) rotate(12deg)`, offset: .7 }, { transform: "none" }], { duration: 1700, easing: "ease-in-out" });
      if(n > 2){ q.helped = true; hint(); } if(n % 2 && !V.talking()) askFor(); nudge(n + 1); }, 4800);
  }

  /* ---------- the kometz in his hand ---------- */
  function grab(e){
    e.preventDefault(); e.stopPropagation(); if(phase !== "ask" || held) return; S.drop();
    held = { id: e.pointerId, x: e.clientX, y: e.clientY }; nek.classList.add("held"); nek.getAnimations().forEach(a => a.cancel()); try { world.setPointerCapture(e.pointerId); } catch {}
  }
  const over = e => { const r = world.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = null, d = 1e9; for(const p of pads){ const k = Math.hypot(p.x - x, (p.y - y) * .8); if(k < d){ d = k; best = p; } } return best && d < best.w * .82 ? best : null; };
  world.addEventListener("pointermove", e => { if(!held || e.pointerId !== held.id) return; nek.style.translate = `${e.clientX - held.x}px ${e.clientY - held.y}px`; const p = over(e); for(const x of pads) x.el.classList.toggle("near", x === p); });
  const drop = e => { if(!held || e.pointerId !== held.id) return; const p = e.type === "pointerup" && over(e), moved = Math.hypot(e.clientX - held.x, e.clientY - held.y); held = null; nek && nek.classList.remove("held"); for(const x of pads) x.el.classList.remove("near"); if(p) give(p); else { back(); if(moved < 12 && phase === "ask") nudge(); } };
  world.addEventListener("pointerup", drop); world.addEventListener("pointercancel", drop);
  function back(){ if(!nek) return; const was = nek.style.translate; nek.style.translate = ""; if(!app.reduced && was) nek.animate([{ translate: was }, { translate: "0 0" }], { duration: 420, easing: "cubic-bezier(.3,1.5,.5,1)" }); }

  /* to this one */
  async function give(p){
    if(p.flying) return jiggle(p.el.firstChild, app.reduced);
    if(phase !== "ask"){ jiggle(p.el.firstChild, app.reduced); if(!V.label(p.ch)) S.drop(); return; }
    const me = life, how = q.tap(p.ch); nudge();
    if(how === "early"){ back(); jiggle(p.el.firstChild, app.reduced); if(!q.heard && !V.talking()) askFor(); return; }
    if(how !== "right"){
      back(); S.boing(); jiggle(p.el.firstChild, app.reduced); if(q.helped) hint(); const mine = ++asks;
      await V.say(V.letterClip(p.ch)); await V.wait(500); await V.done(); if(me === life && phase === "ask" && mine === asks && !document.hidden) askFor(); return;
    }
    launch(p);
  }

  /* ---------- up ---------- */
  async function launch(p){
    const me = life, s = app.state, here = () => me === life; phase = "go"; clearTimeout(idle); last = p.ch; s.round++; app.save(); for(const x of pads) x.el.classList.remove("called");
    V.hush();
    /* the kometz goes under it, and it is one with the letter from then on */
    const nx = p.x - home.x, ny = p.y + p.w * .62 - home.y;
    if(!app.reduced) await nek.animate([{ translate: nek.style.translate || "0 0" }, { translate: `${nx}px ${ny}px`, scale: ".42" }], { duration: 300, easing: "ease-in", fill: "forwards" }).finished.catch(() => {});
    if(!here()) return; nek.remove(); nek = null;
    point(p.el.firstChild, p.ch, true); p.el.classList.add("lit"); S.clunk(); S.sparkle(); p.t0 = performance.now(); jiggle(p.el.firstChild, app.reduced);
    /* it lifts off its pad and trembles there, on its flames, while she reads it */
    const ready_ = app.reduced ? null : p.el.animate([{ transform: "none" }, { transform: "translateY(-9%) rotate(-3deg)", offset: .35 }, { transform: "translateY(-7%) rotate(3deg)", offset: .5 }, { transform: "translateY(-11%) rotate(-3deg)", offset: .65 }, { transform: "translateY(-9%) rotate(3deg)", offset: .8 }, { transform: "translateY(-12%) rotate(0deg)" }], { duration: 1500, delay: 260, easing: "ease-in-out", fill: "both" });
    const told = V.say(() => { follow(p.el.firstChild, p.ch, { reduced: app.reduced }); }, V.kometzClip(p.ch) || V.letterClip(p.ch));
    await Promise.all([told, V.wait(app.reduced ? 300 : 900)]); if(!here()) return;

    /* and away. We go up with it */
    p.flying = true; ready_ && ready_.cancel(); p.el.classList.add("off"); S.blast(); rise(1, 2300);
    const W = world.clientWidth, H = world.clientHeight, dx = W / 2 - p.x, dy = H * (W > H ? .50 : .46) - p.y, k = Math.min(1.5, W * .62 / p.w, H * .56 / (p.w * 1.3));
    const fly = app.reduced ? null : p.el.animate([{ transform: "translateY(-12%)" }, { transform: "translateY(-4%) scale(1.08,.9)", offset: .07 }, { transform: `translate(${dx * .3}px,${dy - H * .26}px) scale(${(1 + k) / 2}) rotate(-5deg)`, offset: .5, easing: "ease-in-out" }, { transform: `translate(${dx}px,${dy}px) scale(${k})` }], { duration: 2300, easing: "ease-in", fill: "forwards" });
    if(fly) await fly.finished.catch(() => {}); else p.el.style.transform = `translate(${dx}px,${dy}px) scale(${k})`;
    if(!here()) return; p.el.classList.remove("off"); p.el.classList.add("afloat");
    const cheer = V.cheer(s.praise, q.how, q.need()), words = s.sayWord ? V.wordLines(p.ch, L.card(s.hist, p.ch).box < L.APART) : [];
    const show = () => { if(!here()) return; const pic = picture(wordFor(p.ch)); if(!pic) return; const e = document.createElement("i"), z = Math.min(W * .34, H * .30, 200); e.className = "treat"; e.innerHTML = pic; e.style.cssText = `width:${z}px;height:${z}px;font-size:${z * .84}px;left:${W > H ? W * .5 + p.w * k * .62 : W * .5 - z / 2}px;top:${W > H ? H * .16 : Math.max(8, H * .46 - p.w * k * .65 - z * .95)}px`; world.appendChild(e); S.light(); };
    await V.say(V.letterClip(p.ch), show, ...words, cheer); await V.wait(1100); if(!here()) return;
    been.push({ ch: p.ch, hue: p.hue });

    if(++round >= FLIGHTS){ await together(me, p); if(here()) app.roundOver("blast"); return; }
    /* it stays among the stars, and we come down for the next one */
    S.hop(); world.querySelectorAll(".treat").forEach(e => e.remove());
    if(!app.reduced) await p.el.animate([{ transform: `translate(${dx}px,${dy}px) scale(${k})` }, { transform: `translate(${dx + W * .2}px,${dy - H}px) scale(.2) rotate(40deg)` }], { duration: 700, easing: "ease-in", fill: "forwards" }).finished.catch(() => {});
    if(!here()) return; p.el.remove(); pads = pads.filter(x => x !== p); next();
  }
  /* everybody who went up tonight is still there */
  async function together(me, p){
    const W = world.clientWidth, H = world.clientHeight, all = L.apart([...new Map(been.map(b => [b.ch, b])).values()].map(b => b.ch)).map(c => been.find(b => b.ch === c)); world.querySelectorAll(".treat").forEach(e => e.remove()); p.el.remove(); pads = pads.filter(x => x !== p);
    const w = Math.min(W * .34, H * .34, 190); all.forEach((b, i) => { const e = document.createElement("i"), a = i / all.length * 6.283 - 1.2; e.className = "star afloat"; e.innerHTML = friend(b.ch, b.hue); e.style.cssText = `width:${w}px;height:${w * 1.3}px;left:${W / 2 + Math.cos(a) * W * .25 - w / 2}px;top:${H * .5 + Math.sin(a) * H * .24 - w * .65}px;animation-delay:${-i * .6}s`; world.appendChild(e); if(!app.reduced) e.animate([{ scale: "0", rotate: "-90deg" }, { scale: "1.15", rotate: "8deg", offset: .75 }, { scale: "1", rotate: "0deg" }], { duration: 620, delay: i * 130, easing: "ease-out", fill: "backwards" }); });
    S.sparkle(); V.next(() => me === life, V.has("react-lookatthat")); await V.wait(app.reduced ? 900 : 3000);
  }

  world.addEventListener("pointerdown", e => { if(e.target.closest("button")) return; e.preventDefault(); S.drop(); sky.twinkle = { x: e.clientX - world.getBoundingClientRect().left, y: e.clientY - world.getBoundingClientRect().top, t: performance.now() }; if(phase !== "ask") V.reactIfQuiet("pop"); });
  let rt = 0, seen = "";
  window.addEventListener("resize", () => { if(app.current !== "blast") return; clearTimeout(rt); rt = setTimeout(() => { if(app.current === "blast" && seen !== world.clientWidth + "x" + world.clientHeight){ seen = world.clientWidth + "x" + world.clientHeight; life++; held = null; sky.up = sky.want = 0; next(); } }, 250); });

  const solid = launchpad(world, sky); let down = () => {};
  return {
    enter(){ life++; round = 0; been = []; held = null; sky.up = sky.want = sky.from = 0; app.show("blast"); seen = world.clientWidth + "x" + world.clientHeight; next(); cancelAnimationFrame(raf); raf = requestAnimationFrame(step); down(); down = real(app, "blast", world, solid); },
    freeze(){ V.hush(); clearTimeout(idle); held = null; },
    thaw(){ if(phase === "ask"){ askFor(); nudge(); } },
    leave(){ down(); life++; cancelAnimationFrame(raf); clearTimeout(idle); V.hush(); held = null; nek = null; pads = []; world.innerHTML = ""; }
  };
}
