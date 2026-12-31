/* The Mitzvah Tank: the game for five and six.
 *
 * He puts a coin in the pushka, for that is how a trip begins, and chooses what to bring: Shabbos candles, a
 * mezuzah, a siddur, or whatever the time of year brings. Then he drives down the street, from right to left
 * as we read. A letter lives in every house. He finds the right one, the tank drives up, the door opens, and
 * the light goes on in the window: ki ner mitzvah.
 *
 * Every trip is six houses and is asked four ways (rows.js says which):
 *   find    "Patach Gimmel, ga": he looks for it in the windows
 *   hear    only "ga"
 *   bells   the shutters are closed and it is written on the card. He reads it, listens to who says what at the
 *           doors, and picks the one who says what he read. Then the shutters open, and there it is
 *   every   a rule: everybody with that nekudah
 *
 * What counts as an answer is in ask.js, the same as in the meadow, and where it is written down in rows.js.
 * Nobody loses, there is no clock and no score. A house he gets wrong only says who lives there.
 */
import * as V from "./voice.js";
import { CLIPS } from "./clips.js";
import * as S from "./sfx.js";
import * as R from "./rows.js";
import * as L from "./learn.js";
import * as Year from "./year.js";
import { makeAsk } from "./ask.js";
import { friend, jiggle, sign, nekudah, photo, HUES } from "./art.js";
import { follow } from "./tell.js";
import { real } from "./stage.js";
import { street, HOURS, TALL } from "./street.js";

/* what a Mitzvah Tank brings, any day; and what of the time of year can be brought to somebody's door */
const ALWAYS = ["candles", "mezuzah", "siddur", "pushka", "challah"], SEASON = ["matzah", "menorah", "mishloach", "lulav", "esrog", "shofar", "apple", "kiddush", "challah", "candles", "torah"];
export const TOLD = { candles: "Shabbos candles", mezuzah: "A mezuzah", siddur: "A siddur", pushka: "A pushka", challah: "Challah" };
export function choices(season, last, rnd = Math.random){
  const now = season ? season.things.filter(t => SEASON.includes(t) && t !== "torah") : [], rest = L.shuffle(ALWAYS.filter(t => !now.includes(t) && t !== last), rnd), out = [now.find(t => t !== last) || now[0], ...rest].filter(Boolean).slice(0, 3);
  return L.shuffle(out, rnd);
}
const WHEN = ["morning", "gold", "morning", "snow", "evening"];
export const hourOf = row => WHEN[Math.max(0, R.ROWS.indexOf(row)) % WHEN.length];

/* the flat pictures, for when there is no 3D */
const WALL = ["#b5563d", "#c9824f", "#93463c", "#cfa777", "#a8604c", "#bb7159"], DOOR = ["#2f6fb8", "#2f8f5b", "#8a3b8f", "#c9502f", "#1f7f8c", "#b8862a"];
const front = n => { const c = WALL[n % 6], d = DOOR[(n * 5 + 1) % 6], bricks = Array.from({ length: 22 }, (_, i) => `<rect x="${4 + (i * 37) % 84}" y="${36 + (i * 53) % 132}" width="9" height="4" rx="1" fill="#fff" opacity=".13"/>`).join("");
  return `<svg class="front" viewBox="0 0 100 178" aria-hidden="true"><path d="${["M2 32h96L50 4z", "M8 32V18h12V8h12v10h36V8h12v10h12v14z", "M10 32V22h13v-9h13V4h28v9h13v9h13v10z"][n % 3]}" fill="${n % 3 ? c : "#6f7f96"}"/><rect x="1" y="30" width="98" height="146" fill="${c}"/>${bricks}<rect x="0" y="27" width="100" height="7" rx="2" fill="#ded3bd"/><rect x="0" y="111" width="100" height="3.500" fill="#ded3bd"/>
    <rect x="12" y="34" width="76" height="76" rx="4" fill="#fff"/><rect class="glass" x="16" y="38" width="68" height="68" rx="2"/><rect x="8" y="106" width="84" height="6" rx="2" fill="#fff"/>
    <rect x="54" y="117" width="35" height="58" rx="2" fill="#fff"/><rect class="dark" x="58" y="121" width="27" height="54"/><g class="leaf"><rect x="58" y="121" width="27" height="54" fill="${d}"/><circle cx="81" cy="150" r="2" fill="#f0bf3e"/></g><rect x="86" y="128" width="3.600" height="13" rx="1.800" fill="#c9cdd3" transform="rotate(-12 88 134)"/>
    <circle class="ding" cx="49" cy="146" r="4.500" fill="#f0bf3e"/><circle cx="49" cy="146" r="2" fill="#e8503f"/><rect x="5" y="119" width="37" height="41" rx="2" fill="#fff"/><rect class="glass" x="8" y="122" width="31" height="35"/><rect x="52" y="174" width="40" height="4" fill="#ded3bd"/><ellipse cx="22" cy="172" rx="17" ry="7" fill="#4f9a48"/>
    <g class="shutters"><rect x="16" y="38" width="33.500" height="68" fill="${d}"/><rect x="50.500" y="38" width="33.500" height="68" fill="${d}"/>${[0, 1, 2, 3, 4].map(i => `<rect x="20" y="${43 + i * 12.500}" width="25" height="6" rx="2" fill="#fff" opacity=".22"/><rect x="55" y="${43 + i * 12.500}" width="25" height="6" rx="2" fill="#fff" opacity=".22"/>`).join("")}</g></svg>`; };
export const TANK = `<svg class="van" viewBox="0 0 202 116" aria-hidden="true"><rect x="30" y="4" width="12" height="9" fill="#30343c"/><path d="M44 2 62-6v18L44 8z" fill="#ffc928"/><rect x="146" y="5" width="36" height="9" rx="3" fill="#dfe5ec"/><path d="M6 96V70q0-14 14-16l14-4V26q0-14 14-14h134q16 0 16 16v68z" fill="#f4f7fb"/><path d="M22 52 36 24q2-4 6-4h20v32z" fill="#8fd0ee"/><rect x="4" y="78" width="194" height="8" fill="#1f6fd0"/><rect x="4" y="73" width="194" height="2.500" fill="#ffc928"/><rect x="92" y="20" width="90" height="50" rx="6" fill="#1f6fd0"/><rect x="95" y="23" width="84" height="44" rx="4" fill="#fff"/><text x="137" y="55" text-anchor="middle" font-size="27" font-weight="800" fill="#1f6fd0" font-family="'Baloo 2','Arial Hebrew',Arial,sans-serif">מצוה</text><rect x="4" y="92" width="194" height="7" rx="3" fill="#30343c"/>${[38, 157, 181].map(x => `<g class="tyre"><circle cx="${x}" cy="100" r="15" fill="#2b2e34"/><circle cx="${x}" cy="100" r="8" fill="#e6e9ee"/><path d="M${x} 94v12M${x - 6} 100h12" stroke="#8b9099" stroke-width="2.500"/></g>`).join("")}<circle cx="6" cy="70" r="4.500" fill="#fff3c4"/></svg>`;
const DUCK = `<svg viewBox="0 0 60 50" aria-hidden="true"><ellipse cx="33" cy="32" rx="19" ry="12" fill="#ffd23a"/><circle cx="17" cy="18" r="10" fill="#ffd23a"/><path d="M8 18 0 21l8 3z" fill="#f2822b"/><circle cx="14" cy="16" r="2" fill="#30343c"/><path d="M27 43v5M37 43v5" stroke="#f2822b" stroke-width="3"/></svg>`;

export function makeTank(app){
  const world = app.$("#tank"); let luck = Math.random; const rnd = () => luck();
  let life = 0, phase = "", row = R.NAMES, stops = [], at = 0, now = null, homes = [], rv = null, gift = "candles", asks = 0, idle = 0, nudges = 0, down = () => {}, fresh = [], got = null, made = 0, sound = false, left = 0, rung = new Set(), offers = null, seen = "", turned = 0;
  /* the answers go in the chart of the town */
  const S_ = () => app.state, T_ = () => app.state.town;
  const book = {
    isNew: c => R.cell(T_(), c)[0] < 2, knows: c => R.isOwn(T_(), c), step: c => R.cell(T_(), c)[0], show: c => R.form(T_()) === "hard",
    helped: c => { got = R.answer(S_(), c, true, null, true); }, answer: (c, ok, n, tapped) => { got = R.answer(S_(), c, ok, tapped, false, homes.map(h => h.c), now.kind); if(got.lit) fresh.push(c); },
    need: c => R.cell(T_(), c)[0] < 2 || R.form(T_()) === "hard" ? 0 : R.cell(T_(), c)[0] >= R.KNOWN ? 2 : 1
  };
  const q = makeAsk(app, V.mayStop, book), calm = () => app.reduced, lying = () => world.clientWidth > world.clientHeight;
  const make = (tag, cls, html = "", label = "") => { const e = document.createElement(tag); if(tag === "button") e.type = "button"; e.className = cls; e.innerHTML = html; if(label) e.setAttribute("aria-label", label); world.appendChild(e); return e; };
  const hop = el => { el._hop = performance.now(); if(!world.classList.contains("real")) jiggle(el.firstElementChild, calm()); };
  const pause = ms => V.wait(calm() ? Math.min(ms, 250) : ms);
  /* She reads it to him, the whole of it ("Patach Beis, ba"), and each part lights up as she comes to it. A letter without
     a nekudah she calls by its name. `follow` is only the lights: it was here by itself once, and the new ones went by in silence */
  const read = (svg, c) => c.length > 1 ? V.say(() => { follow(svg, c, { reduced: calm() }); }, ...V.spoken(c)) : (jiggle(svg, calm()), V.say(V.nameClip(c)));

  /* ---------- where everything is ---------- */
  function plan(){
    const W = world.clientWidth, H = world.clientHeight, wide = lying(), n = 3 + (wide && R.form(T_()) === "easy" ? 1 : 0), w = Math.min(W * (wide ? .80 : .985) / n, H * (wide ? .325 : .255), 290);
    return { W, H, wide, n, w, h: w * TALL, foot: H * (wide ? .665 : .605), tw: Math.min(W * .72, w * (wide ? 1.75 : 2.05)), low: H * (wide ? .985 : .95) };
  }
  function park(x, ms, out){ const p = plan(), half = p.tw / 2, edge = half * (p.wide ? 1.03 : .86), X = out ? x : Math.max(edge, Math.min(p.W - edge, x)); rv.style.transition = ms && !calm() ? `left ${ms}ms cubic-bezier(.45,.05,.3,1)` : "none"; rv.style.left = X - half + "px"; }
  function size(){ const p = plan(); rv.style.width = p.tw + "px"; rv.style.height = p.tw * .575 + "px"; rv.style.top = p.low - p.tw * .575 + "px"; }

  /* ---------- the beginning: a coin, and what to bring ---------- */
  function enter(which){
    row = which && R.openRows(S_()).includes(which) ? which : R.current(S_()); app.show("tank"); world.dataset.hour = hourOf(row);
    fresh = []; at = 0; stops = R.trip(S_(), row, rnd); const id = R.rule(S_(), row, rnd); if(id) stops.splice(3, 0, { kind: "every", id });
    offers = choices(Year.season(new Date()), T_().brought, rnd);
    /* all she will say on this trip, before it is wanted: an iPhone refuses a recording that is only on its way */
    V.ready(...CLIPS.pushka, ...CLIPS.tank, V.has("grow-self"), ...offers.map(t => V.has("word-" + t)), V.nekClip(row), ...stops.map(x => x.id && V.nekClip(x.id))); V.readyFor(stops.map(x => x.c));
    lay(0); down(); down = real(app, "tank", world, street(world));
  }
  /* All of it at the size the screen has now, from wherever he is: 0 the coin, 1 what to bring, 2 the new ones, 3 at the houses, 4 the end */
  async function lay(from){
    const me = ++life; clear(); q.stop(); clearTimeout(idle); seen = world.clientWidth + "x" + world.clientHeight;
    rv = make("button", "rv", TANK, "Say it again"); if(T_().done.length) rv.dataset.flag = ["#ff8a2a", "#e8418d", "#49b85c", "#a45fe0"][T_().done.length % 4]; rv.addEventListener("pointerdown", e => { e.preventDefault(); honk(); }); size(); const p = plan(); park(p.W * (from === 2 ? .5 : from > 3 ? .84 : 1.2));
    if(from > 3) return finish(me);
    if(from < 1){ phase = "coin"; await coin(me); if(me !== life) return; } if(from < 2){ await bring(me); if(me !== life) return; } if(from < 3){ await load(me); if(me !== life) return; } stop(me);
  }
  /* he turns the tablet round: the same place on the same trip, and the same question */
  window.addEventListener("resize", () => { if(app.current !== "tank") return; clearTimeout(turned); turned = setTimeout(() => {
    if(app.current !== "tank" || phase === "done" || seen === world.clientWidth + "x" + world.clientHeight) return; if(phase === "ask") now.helped = q.helped;
    lay(phase === "coin" ? 0 : phase === "coin in" || phase === "bring" ? 1 : phase === "taken" || phase === "load" ? 2 : phase === "go" && ++at >= stops.length ? 4 : 3);
  }, 250); });
  /* one tap, and in it goes. Every tenth time it is full */
  function coin(me){
    const p = plan(), s = Math.min(p.W * .40, p.H * .36, 260), pk = make("button", "pushka", photo("pushka"), "Pushka"), c = make("button", "coin", "", "A coin"), cx = p.W * (p.wide ? .46 : .44), foot = p.H * (p.wide ? .80 : .70), k = s * .40;
    pk.style.cssText = `width:${s}px;height:${s}px;left:${cx - s / 2}px;top:${foot - s}px`; c.style.cssText = `width:${k}px;height:${k}px;left:${cx + s * .62}px;top:${foot - s * .98}px`; c.classList.add("wait");
    V.wait(350).then(() => me === life && phase === "coin" && V.has("pushka-start") && V.next(() => me === life && phase === "coin", "pushka-start"));
    return new Promise(done => {
      const give = async e => {
        e.preventDefault(); if(phase !== "coin") return; phase = "coin in"; clearTimeout(idle); c.classList.remove("wait"); S.hop(); T_().coins++; const full = T_().coins % 10 === 0;
        const a = calm() || !c.animate ? null : c.animate([{ translate: "0 0" }, { translate: `${-s * .42}px ${-s * .42}px`, offset: .45, easing: "ease-in" }, { translate: `${-s * .62 - k / 2}px ${s * .02}px` }], { duration: 620, easing: "ease-out", fill: "forwards" }); await V.wait(a ? 600 : 60); if(me !== life) return;
        c.remove(); S.coin(); hop(pk); if(full) for(let i = 1; i < 5; i++) setTimeout(() => me === life && S.coin(), i * 130);
        await V.next(() => me === life, V.has(full ? "pushka-full" : "pushka-in")); await pause(full ? 900 : 520); if(me !== life) return; pk.classList.add("gone"); setTimeout(() => pk.remove(), 260); done();
      };
      for(const b of [pk, c]) b.addEventListener("pointerdown", give); const poke = () => { idle = setTimeout(() => { if(me !== life || phase !== "coin") return; c.classList.remove("wait"); void c.offsetWidth; c.classList.add("wait"); S.tick(3); poke(); }, 5200); }; poke();
    });
  }
  /* three things. The one he takes goes in every house on this trip */
  function bring(me){
    const p = plan(), three = offers, s = Math.min(p.W * .30, p.H * (p.wide ? .40 : .24), 230), gap = Math.min(p.W * .325, s * 1.2); phase = "bring"; park(p.W * .5, 1100); S.motor(); if(V.has("tank-bring")) V.next(() => me === life && phase === "bring", "tank-bring");
    return new Promise(done => {
      const all = three.map((t, i) => { const b = make("button", "choice", photo(t), Year.CALLED[t] || TOLD[t] || t); b.dataset.gives = t; b.style.cssText = `width:${s}px;height:${s}px;left:${p.W / 2 - (i - 1) * gap - s / 2}px;top:${p.H * (p.wide ? .30 : .40) - s / 2}px;animation-delay:${i * .12}s`;
        b.addEventListener("pointerdown", async e => {
          e.preventDefault(); if(phase !== "bring") return; phase = "taken"; clearTimeout(idle); gift = t; T_().brought = t; S.toy(t); if(V.has("word-" + t)) V.say("word-" + t); for(const o of all) if(o !== b) o.classList.add("gone");
          const r = b.getBoundingClientRect(), v = rv.getBoundingClientRect(), dx = v.left + v.width * .62 - r.left - r.width / 2, dy = v.top + v.height * .30 - r.top - r.height / 2;
          if(!calm() && b.animate) b.animate([{ translate: "0 0", scale: 1 }, { translate: `${dx * .5}px ${Math.min(0, dy) - p.H * .10}px`, scale: 1.05, offset: .45 }, { translate: `${dx}px ${dy}px`, scale: .12 }], { duration: 760, easing: "ease-in-out", fill: "forwards" }); else b.classList.add("gone");
          await pause(740); if(me !== life) return; for(const o of all) o.remove(); hop(rv); S.clunk(); await pause(420); if(me === life) done();
        }); return b; });
      const poke = () => { idle = setTimeout(() => { if(me !== life || phase !== "bring") return; all.forEach((b, i) => setTimeout(() => { if(me === life && phase === "bring"){ jiggle(b.firstElementChild, calm()); S.tick(i); } }, i * 220)); poke(); }, 5600); }; poke();
    });
  }
  /* the new ones: she reads each to him, and it goes along. When he is called away in the middle of one, she waits, and
     begins that one again */
  async function load(me){
    await V.done(); if(me !== life) return;      /* she may still be saying what he chose */
    const told = async say => { let left; do { while(document.hidden && me === life) await V.wait(300); if(me !== life) return; left = false; const away = () => { left = left || document.hidden; }; document.addEventListener("visibilitychange", away); await say(); document.removeEventListener("visibilitychange", away); } while(left && me === life); };
    const news = R.news(S_(), stops), show = html => { phase = "load"; const p = plan(), s = Math.min(p.W * .52, p.H * (p.wide ? .50 : .36), 330), el = make("div", "slip big", html); el.style.cssText = `width:${s}px;height:${s * 1.16}px;left:${p.W / 2 - s / 2}px;top:${p.H * (p.wide ? .34 : .40) - s * .58}px`; S.sparkle(); return el; };
    /* the first time in this street: the nekudah it is called after, by itself, and what it is called */
    if(row !== R.NAMES && !R.litOf(T_(), row)){ const el = show(nekudah(row)); await pause(420); if(me !== life) return; jiggle(el.firstElementChild, calm()); await told(() => V.say(V.nekClip(row))); await pause(700); if(me !== life) return; el.classList.add("gone"); await pause(240); if(me !== life) return; el.remove(); }
    for(const c of news){
      const el = show(friend(c, HUES[made++ % HUES.length])); await pause(380); if(me !== life) return;
      await told(() => read(el.firstElementChild, c)); if(me !== life) return; R.meet(S_(), c); await pause(320); if(me !== life) return; const r = el.getBoundingClientRect(), v = rv.getBoundingClientRect();
      if(!calm() && el.animate) el.animate([{ translate: "0 0", scale: 1 }, { translate: `${v.left + v.width * .62 - r.left - r.width / 2}px ${v.top + v.height * .35 - r.top - r.height / 2}px`, scale: .10 }], { duration: 520, easing: "ease-in", fill: "forwards" }); await pause(500); if(me !== life) return; el.remove(); hop(rv); S.clunk(); await pause(200);
    }
    app.save();
  }

  /* ---------- a stop ---------- */
  async function stop(me){
    now = stops[at]; phase = "roll"; q.stop(); clearTimeout(idle); const p = plan(), n = Math.min(p.n, now.kind === "every" ? p.n : R.many(S_())), again = !!now.who, who = now.who = again && now.who.length <= p.n ? now.who : now.kind === "every" ? R.crowd(S_(), now.id, p.n, rnd) : L.shuffle(R.group(S_(), now.c, now.kind, n, rnd), rnd);
    V.readyFor(who); const names = R.rowOf(now.c || who[0]) === R.NAMES; sound = names || now.kind === "every" ? false : now.kind === "find" ? true : V.ONLY;
    if(at && !again && rnd() < .16 && !calm()) await ducks(me); if(me !== life) return;
    const old = world.querySelector(".terrace"), card = now.kind === "bells" || now.kind === "every", r = make("div", "terrace"), cw = Math.min(p.H * (p.wide ? .37 : .165), p.W * .34, 230); if(p.wide && card){ p.w = Math.min(p.w, (p.W * .975 - cw * 1.2) / who.length); p.h = p.w * TALL; } const wide = who.length * p.w, x = p.wide && card ? Math.max(p.W * .012, (p.W - wide - cw * 1.25) / 2) : (p.W - wide) / 2;
    r.style.cssText = `width:${wide}px;height:${p.h}px;left:${x}px;top:${p.foot - p.h}px`; world.insertBefore(r, rv); for(const s of world.querySelectorAll(".slip")) s.classList.add("gone"), setTimeout(() => s.remove(), 250);
    homes = who.map((c, i) => {
      const el = document.createElement("button"), k = made++; el.type = "button"; el.className = "house" + (now.kind === "bells" ? " closed" : ""); el.dataset.n = k; el.dataset.gift = gift; el.setAttribute("aria-label", now.kind === "bells" ? "A door" : "House of " + c); el.style.cssText = `width:${p.w}px;height:${p.h}px;right:${i * p.w}px`;      /* the first one on the right */
      el.innerHTML = front(k) + `<span class="pane">${friend(c, HUES[k * 5 % HUES.length])}</span><span class="got">${photo(gift)}</span>`; r.appendChild(el); const h = { c, el, svg: el.querySelector(".friend"), lit: false }; el.addEventListener("pointerdown", e => { e.preventDefault(); tap(h); }); return h;
    });
    left = now.kind === "every" ? homes.filter(h => R.rowOf(h.c) === now.id).length : 1;
    /* the street goes by: the old houses out on the right, the new ones in on the left */
    const far = p.W * 1.12, ms = calm() ? 0 : old ? 1500 : 1300; r.style.translate = `${-far}px 0`; void r.offsetWidth; const go = `translate ${ms}ms cubic-bezier(.45,.05,.3,1)`; r.style.transition = go; r.style.translate = "0 0"; if(old){ old.style.transition = go; old.style.translate = `${far}px 0`; setTimeout(() => old.remove(), ms + 60); }
    park(p.W * (p.wide ? .84 : .80), Math.max(1, ms)); S.motor(); await V.wait(ms + 80); if(me !== life) return;
    if(card){ const el = make("button", "slip", now.kind === "every" ? nekudah(now.id) : sign(now.c), "What is written"); el.style.cssText = p.wide ? `width:${cw}px;height:${cw * 1.12}px;left:${Math.min(p.W - cw - 10, x + wide + cw * .13)}px;top:${p.H * .40 - cw * .56}px` : `width:${cw}px;height:${cw * 1.12}px;left:${p.W * .27 - cw / 2}px;top:${p.foot + p.H * .012}px`; el.addEventListener("pointerdown", e => { e.preventDefault(); if(phase === "ask" && !V.talking()) ask(); }); S.clunk(); await pause(420); if(me !== life) return; }
    await V.done(); if(me !== life) return;      /* she finishes first: the question from before he turned the tablet round, or "What shall we bring?" when he was quick */
    phase = "ask"; nudges = 0; rung = new Set(); if(now.kind !== "every"){ q.start(now.c, sound, true, homes.length); q.helped = !!now.helped; } ask();
  }
  const ring = h => { h.el._bell = h.el._hop = performance.now(); h.el.classList.remove("ding"); void h.el.offsetWidth; h.el.classList.add("ding"); S.bell(homes.indexOf(h)); };
  /* and who is there? Only when it has been said does a tap on that door mean anything more */
  async function knock(h, still){ ring(h); await V.wait(400); if(!still()) return; await V.say(V.nameClip(h.c)); if(still()) rung.add(h); }
  const right = () => homes.find(h => h.c === q.ch);
  function hint(on = true){ for(const h of homes) h.el.classList.toggle("called", on && !h.lit && (now.kind === "every" ? R.rowOf(h.c) === now.id : h.c === q.ch)); }

  async function ask(){
    const me = life, mine = ++asks, still = () => me === life && mine === asks && phase === "ask"; clearTimeout(idle);
    const owed = now.kind !== "every" && q.held(c => homes.some(h => h.c === c)); if(owed){ hop(homes.find(h => h.c === owed).el); await V.say(V.nameClip(owed)); await V.wait(300); if(!still()) return; }
    if(now.kind === "every"){ const s = world.querySelector(".slip"); if(s) jiggle(s.firstElementChild, calm()); await V.say(V.has("tank-every"), V.nekClip(now.id)); if(still() && nudges > 1) hint(); return still() && nudge(); }
    if(now.kind === "bells"){
      /* First the card, then who is at home behind every door. He may ring them himself: the first tap on a door
         rings the bell, and the next one says "this is it". When he needs help it is the right one that rings */
      const s = world.querySelector(".slip"); if(s && (!rung.size || nudges)) jiggle(s.firstElementChild, calm()); if(!rung.size){ S.tick(4); if(!nudges && V.has("tank-bells")) await V.say("tank-bells"); await V.wait(500); if(!still()) return; }
      const quiet = homes.filter(h => !rung.has(h)); for(const h of q.helped ? [right()] : quiet.length ? quiet : homes){ await V.done(); if(!still()) return; if(q.helped) hint(); await knock(h, still); await V.wait(280); if(!still()) return; }
      return nudge();
    }
    await V.question(now.c, sound, q.asking(still), () => { if(still() && q.shown()) hint(); }); if(still()) nudge();
  }
  /* he has gone quiet: she asks again, and the third time he is shown */
  function nudge(){ const me = life, mine = asks; clearTimeout(idle); idle = setTimeout(() => { if(me !== life || mine !== asks || phase !== "ask") return; if(++nudges > 6) return; if(nudges >= 2 && now.kind !== "every") q.helped = true; ask(); }, 7500); }

  async function tap(h){
    if(phase === "go" || phase === "roll" || phase === "done"){ hop(h.el); if(!V.talking() && !h.el.classList.contains("closed")) V.label(h.c); return; }
    if(phase !== "ask") return; nudges = Math.min(nudges, 1); if(now.kind === "every") return one(h);
    const me = life; clearTimeout(idle);
    if(now.kind === "bells"){
      if(!rung.has(h)){ const mine = ++asks, still = () => me === life && mine === asks && phase === "ask"; V.hush(); await knock(h, still); await V.wait(320); if(still()) ask(); return; }
      q.asking(() => true)();      /* he has heard it: this is his answer */
    }
    const how = q.tap(h.c);
    if(how === "idle") return; if(how === "early"){ hop(h.el); if(!q.heard && !V.talking()) ask(); return; }
    if(how === "right") return yes(h, me);
    const mine = ++asks, still = () => me === life && mine === asks && phase === "ask"; if(how === "wrong") S.bonk(); if(now.kind === "bells") ring(h); else hop(h.el); if(now.kind === "bells") await V.wait(380); if(!still()) return;
    await V.say(...(how === "wrong" && now.kind !== "bells" ? V.called(h.c, sound === V.ONLY && R.rowOf(h.c) !== R.NAMES ? V.ONLY : R.rowOf(h.c) !== R.NAMES) : [V.nameClip(h.c)])); await V.wait(480); await V.done(); if(still()) ask();
  }
  /* there it is. The tank drives up, the door opens, and the light goes on */
  async function yes(h, me){
    phase = "go"; asks++; hint(false); const s = S_(), p = plan(), r = h.el.getBoundingClientRect(), w = world.getBoundingClientRect(), x = r.left - w.left + r.width / 2, all = R.rowOf(h.c) !== R.NAMES; V.hush(); S.honk(); hop(h.el); h.lit = true;
    const card = world.querySelector(".slip"); if(card) card.classList.add("yes"); const talk = all ? now.kind === "find" ? V.say(V.nameClip(h.c)) : (async () => { if(now.kind === "bells"){ await V.wait(calm() ? 0 : 750); h.el.classList.remove("closed"); S.clunk(); } if(me === life) await read(h.svg, h.c); })() : (async () => { if(now.kind === "bells"){ await V.wait(calm() ? 0 : 750); h.el.classList.remove("closed"); S.clunk(); } if(me === life) await V.say(V.nameClip(h.c)); })();
    park(x, 850); S.motor(); await V.wait(calm() ? 60 : 840); if(me !== life) return; h.el.classList.add("open"); h.el.setAttribute("aria-label", "House of " + h.c); await deliver(h, me); if(me !== life) return; h.el.classList.add("lit"); S.glow(at); await Promise.all([talk, pause(700)]); if(me !== life) return;
    /* he read the card and nobody helped him: that is worth saying, now and then */
    const alone = now.kind === "bells" && q.how && q.how !== "helped" && q.how !== "now" && rnd() < .5 && V.has("grow-self"), cheer = alone || V.cheer(s.praise, q.how, q.need()); if(cheer) await V.say(cheer); await pause(cheer ? 250 : 420); if(me !== life) return; after(me);
  }
  async function deliver(h, me){
    if(calm() || !h.el.animate) return; const p = plan(), g = make("span", "gift", photo(gift)), s = p.w * .46, v = rv.getBoundingClientRect(), w = world.getBoundingClientRect(), r = h.el.getBoundingClientRect(), x0 = v.left - w.left + v.width * .5, y0 = v.top - w.top + v.height * .25, x1 = r.left - w.left + r.width * .715, y1 = r.top - w.top + r.height * .86;
    g.style.cssText = `width:${s}px;height:${s}px;left:${x0 - s / 2}px;top:${y0 - s / 2}px`; g.animate([{ translate: "0 0", scale: .3 }, { translate: `${(x1 - x0) * .4}px ${Math.min(y1 - y0, 0) - p.H * .09}px`, scale: 1, offset: .5 }, { translate: `${x1 - x0}px ${y1 - y0}px`, scale: .5 }], { duration: 640, easing: "ease-in-out", fill: "forwards" }); S.hop(); await V.wait(620); g.remove(); if(me === life) h.el.classList.remove("open");
  }
  /* a rule: every house he touches says what it says, and those that belong light up */
  async function one(h){
    if(h.lit){ hop(h.el); if(V.mayStop()) V.label(h.c); return; } const me = life, ok = R.rowOf(h.c) === now.id, mine = ++asks; hop(h.el); if(V.mayStop()) V.hush();
    if(!ok){ S.bonk(); await V.done(); if(me !== life || mine !== asks) return; await V.say(V.nameClip(h.c)); if(me === life && mine === asks && phase === "ask") { hint(); await V.wait(900); if(me === life && phase === "ask") hint(false); nudge(); } return; }
    h.lit = true; left--; h.el.classList.add("lit", "open"); h.el.classList.remove("called"); S.glow(homes.filter(x => x.lit).length); setTimeout(() => h.el.classList.remove("open"), 700); const last = !left; if(last){ phase = "go"; hint(false); S.honk(); } const talk = V.say(V.nameClip(h.c)); await talk; if(me !== life) return;
    if(!last){ if(mine === asks) nudge(); return; } const c = world.querySelector(".slip"); if(c) c.classList.add("yes"); await V.next(() => me === life, V.cheer(S_().praise, "up", 1)); await pause(420); if(me === life) after(me);
  }
  function after(me){ app.save(); if(++at < stops.length) return stop(me); finish(me); }

  /* a family of ducks wants to cross. The horn says: go ahead! They stand before the tank, all four of them in sight: on
     a phone it doesn't come all the way in. It used to stop in front of them, and nobody could see what it was waiting for */
  function ducks(me){
    phase = "ducks"; const p = plan(), s = Math.min(p.W * .15, p.H * .15, 90), long = s * 3.46, half = p.tw / 2, nose = Math.max(p.W - half * (p.wide ? 2.03 : 1.86), long + p.W * .09), first = nose - long - p.W * .03, all = [1, .62, .62, .62].map((k, i) => { const d = make("button", "duck", DUCK, "A duck"), x = first + (i ? s * .55 : 0) + i * s * .72; d.style.cssText = `width:${s * k * 1.2}px;height:${s * k}px;left:${x}px;top:${p.low - s * k - p.H * .012}px;z-index:4`; d.style.translate = `${p.W - first + s}px 0`; d.addEventListener("pointerdown", e => { e.preventDefault(); hop(d); S.quack(); }); return d; });
    park(p.W * 1.4, 1); const walk = (to, ms) => all.forEach((d, i) => { d.style.transition = `translate ${ms}ms linear ${i * 60}ms`; d.style.translate = `${to}px 0`; }); void all[0].offsetWidth; walk(0, 1700); S.quack();
    return new Promise(done => { let gone = false; const go = async () => { if(gone || me !== life) return; gone = true; clearTimeout(idle); walk(-nose - s, 1500); for(let i = 0; i < 4; i++) setTimeout(() => me === life && S.quack(), i * 260); await V.wait(1500); all.forEach(d => d.remove()); if(me === life) done(); };
      setTimeout(() => { if(me === life && !gone){ park(nose + half, 800, true); S.motor(); } }, 1300); setTimeout(() => { if(me === life && !gone) hop(rv); }, 3400); waitHonk = go; idle = setTimeout(go, 7000); });
  }
  let waitHonk = null;
  function honk(){ S.honk(); hop(rv); if(phase === "ducks" && waitHonk){ const f = waitHonk; waitHonk = null; return f(); } if(phase === "ask" && !V.talking()) ask(); }

  async function finish(me){
    phase = "done"; q.stop(); clearTimeout(idle); const p = plan(), finished = R.arrive(S_()); app.save(); for(const h of homes) hop(h.el); S.honk(); park(-p.W, 1500); rv.style.left = -p.tw * 1.3 + "px"; S.motor(); const all = finished.length && R.ROWS.every(r => R.whole(T_(), r));      /* the whole town: she says it there, where he sees it */
    await V.next(() => me === life, all ? null : V.has("tank-mitzvah") || V.cheer(S_().praise, "up", 1)); await pause(900); if(me === life) app.tripOver({ row, fresh, finished });
  }
  function clear(){ for(const e of world.querySelectorAll(".terrace,.rv,.pushka,.coin,.choice,.gift,.slip,.duck")) e.remove(); homes = []; }

  return {
    enter,
    leave(){ life++; phase = ""; clearTimeout(idle); q.stop(); down(); down = () => {}; clear(); },
    freeze(){ asks++; clearTimeout(idle); },
    thaw(){ if(phase === "ask") ask(); },
    /* for the tests */
    look: () => ({ phase, at, now, row, stops, homes: homes.map(h => h.c), left, gift }), luck(f){ luck = f || Math.random; }
  };
}
