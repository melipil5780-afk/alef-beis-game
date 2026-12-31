/* The town: every letter with every nekudah, on a hill in the evening.
 *
 * There is a street for the names of the letters and one for each nekudah, and in every street a window for
 * each letter. When the tank has been there the light goes on, and what is lit never goes out. So he can see
 * how far he has come and what is left, and no number has to say it. At the end of a street stands something
 * from Yiddishkeit, which shines when the whole street does. The last one is 770.
 *
 * What is drawn here comes from rows.js: which streets are open, which windows are lit. Without 3D the same
 * page is there, flat.
 */
import { M, chain, rgb, mix, dice, clamp, real } from "./stage.js";
import { kit } from "./land.js";
import { things as solids, parts, GOLD, METAL, middle, TABLED, laid } from "./things.js";
import { ALEF_BEIS, NEKUDOS } from "./letters.js";
import { nekudah, photo, sign } from "./art.js";
import * as R from "./rows.js";
import * as S from "./sfx.js";
import * as V from "./voice.js";
import { CLIPS } from "./clips.js";
import { TANK } from "./tank.js";

export const ENDS = { names: "siddur", kometz: "candles", patach: "challah", tzeirei: "mezuzah", segol: "pushka", sheva: "kiddush", cholam: "menorah", chirik: "shofar", kubutz: "torah", shuruk: "770" };
const WALLS = ["#b5563d", "#c9824f", "#93463c", "#cfa777", "#a8604c", "#7f6f8f", "#5f7f93"], ROOF = ["#56657d", "#8f4438", "#4d6153"], IN = 3;      /* windows in a house */
const called = id => id === R.NAMES ? "The letters" : NEKUDOS.find(n => n.id === id).name.replace(/ \(.*/, "");
const count = row => Math.ceil(R.lettersOf(row).length / IN);

export function makeTown(app){
  const world = app.$("#town"); let life = 0, down = () => {}, streets = [], dark = new Set(), rv = null, bright = new Map(), now = "", busy = false, party = 0;
  const litNow = (row, c) => R.isLit(app.state.town, R.at(row, c)) && !dark.has(R.at(row, c));
  const flat = row => { const all = R.lettersOf(row), n = count(row), k = [...row].reduce((a, c) => a + c.charCodeAt(0), 0);
    return `<svg class="homes" viewBox="0 0 ${n * 30} 40" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: n }, (_, i) => { const x = (n - 1 - i) * 30; return `<path d="M${x} 16h30L${x + 15} 2z" fill="${ROOF[(i + k) % 3]}"/><rect x="${x + 1}" y="15" width="28" height="25" fill="${WALLS[(i * 3 + k) % WALLS.length]}"/>` + all.slice(i * IN, i * IN + IN).map((c, j) => `<rect data-c="${c}" class="${litNow(row, c) ? "on" : ""}" x="${x + 21 - j * 8.500}" y="20" width="6" height="10" rx="1"/>` + (R.isOwn(app.state.town, R.at(row, c)) ? `<circle cx="${x + 24 - j * 8.500}" cy="32" r="1.900" fill="#ff8fb8"/>` : "")).join(""); }).join("")}</svg>`; };

  function build(came){
    world.innerHTML = ""; const s = app.state, open = R.openRows(s), can = R.recorded(s), W = world.clientWidth, H = world.clientHeight, two = W > H * 1.1, C = two ? 2 : 1, N = R.ROWS.length / C, top = H * (two ? .13 : .085), foot = H * (two ? .86 : .885), h = (foot - top) / N, pad = Math.max(6, W * .012), w = (W - pad * (C + 1)) / C; now = R.current(s);
    streets = R.ROWS.map((row, i) => {
      const b = document.createElement("button"), col = Math.floor(i / N), up = i % N, on = open.includes(row); b.type = "button"; b.className = "street" + (on ? "" : " later") + (row === now ? " now" : "") + (R.whole(s.town, row) ? " whole" : ""); b.dataset.row = row; b.disabled = !on;
      b.setAttribute("aria-label", `${called(row)}: ${R.litOf(s.town, row)} of ${R.lettersOf(row).length}` + (on ? "" : can.includes(row) ? ", not open yet" : ", not recorded yet")); b.style.cssText = `width:${w}px;height:${h}px;left:${W - pad - w - col * (w + pad)}px;top:${foot - (up + 1) * h}px;--h:${h}px`;      /* the first five on the right */
      b.innerHTML = `<span class="end">${photo(ENDS[row])}</span>${flat(row)}<span class="what">${row === R.NAMES ? sign("א") : nekudah(row)}</span>`; b.addEventListener("click", () => go(row, b)); world.append(b); return { row, el: b, col, up, on };
    });
    rv = document.createElement("span"); rv.className = "rv"; rv.innerHTML = TANK; world.append(rv); stand(came && came.row && open.includes(came.row) ? came.row : now);
    const g = document.createElement("button"); g.type = "button"; g.className = "gate"; g.setAttribute("aria-label", "The park: bubbles, honey, the siddur and the Mitzvah Tank"); g.innerHTML = photo("fruittree") + "<b>Park</b>"; g.addEventListener("click", () => { if(!busy || party) app.park(); }); world.append(g);
  }
  function stand(row){ const s = streets.find(x => x.row === row), h = s.el.offsetHeight, w = Math.min(h * 1.25, s.el.offsetWidth * .185); rv.style.width = w + "px"; rv.style.left = s.el.offsetLeft + s.el.offsetWidth * .888 - w + "px"; rv.style.top = s.el.offsetTop + h - w * .60 + "px"; rv.dataset.row = row; }
  /* off to a street. While the whole town dances he may go when he likes */
  function go(row, el){ if(busy && !party) return; busy = true; S.honk(); V.hush(); rv._hop = performance.now(); stand(row); const me = life, r = el.getBoundingClientRect(); setTimeout(() => { busy = false; if(me === life && app.current === "town") app.trip(row, r); }, app.reduced ? 60 : 420); }

  /* the windows he has just been to light up one after another */
  async function shine(came, me){
    busy = true; let i = 0; await V.wait(app.reduced ? 100 : 650);
    for(const c of came.fresh || []){ if(me !== life) return; dark.delete(c); const row = R.rowOf(c), s = streets.find(x => x.row === row), w = s && s.el.querySelector(`[data-c="${c[0]}"]`); if(w) w.classList.add("on"); bright.set(c, performance.now()); S.glow(i++); await V.wait(app.reduced ? 40 : 330); }
    for(const row of came.finished || []){ if(me !== life) return; const s = streets.find(x => x.row === row); s.el.classList.add("whole"); s._won = performance.now(); S.sparkle(); S.caught(3); await V.next(() => me === life, V.has("tank-street")); await V.wait(app.reduced ? 100 : 900); }
    if((came.finished || []).length && R.ROWS.every(r => R.whole(app.state.town, r))) await everything(me);
    if(me !== life) return; busy = false; if(came.row !== now){ stand(now); S.motor(); }
    /* the one to go on with is a new street: what it is called */
    if(came.row !== now && now !== R.NAMES && !V.talking()) V.next(() => me === life && app.current === "town", V.nekClip(now));
  }

  /* The last window of all: he has read every letter with every nekudah. The streets light up once more, from the first
     to the last, and then the whole town dances, and sparks go up from it into the sky */
  async function everything(me){
    const light = s => { const t = performance.now(); s._won = t; for(const c of R.lettersOf(s.row)) bright.set(R.at(s.row, c), t); s.el.classList.remove("won"); void s.el.offsetWidth; s.el.classList.add("won"); };
    for(const [i, s] of streets.entries()){ if(me !== life) return; light(s); S.glow(i); await V.wait(app.reduced ? 40 : 230); }
    if(me !== life) return; party = performance.now(); if(V.has("tank-mitzvah")) V.next(() => me === life, "tank-mitzvah");
    for(let i = 0; i < 4; i++){ await V.wait(app.reduced ? 40 : i ? 1000 : 350); if(me !== life) return; streets.forEach(light); rv._hop = performance.now(); if(i % 2) S.sparkle(); else S.caught(i + 2); }
    await V.wait(app.reduced ? 100 : 1400);
  }

  function enter(came){
    const me = ++life; busy = false; party = 0; dark = new Set(came && came.fresh || []); bright = new Map(); app.show("town"); seen = world.clientWidth + "x" + world.clientHeight; build(came); V.ready(...CLIPS.tank, ...CLIPS.pushka, V.nekClip(now)); down(); down = real(app, "town", world, scene()); if(came && ((came.fresh || []).length || (came.finished || []).length)) shine(came, me);
  }

  /* he turns the tablet round */
  let turned = 0, seen = "";
  window.addEventListener("resize", () => { if(app.current !== "town") return; clearTimeout(turned); turned = setTimeout(() => { if(app.current === "town" && seen !== world.clientWidth + "x" + world.clientHeight) enter(); }, 250); });

  /* ---------- the same, for real ---------- */
  function scene(){
    let st, seen = "", trees = []; const thing = solids(() => st), make = parts(() => st), { rail, m, GROW } = kit(() => st), LIT = rgb("#ffd869"), DARK = rgb("#26345e");
    const zOf = s => st.F * (.04 + s.up * .115);
    function row(s){
      const r = st.rect(s.el), z = zOf(s), k = st.k(z), G = st.wy(r.b - r.h * .10, z), x0 = st.wx(r.x, z), w = r.w * k, h = r.h * k, n = count(s.row), all = R.lettersOf(s.row), won = s.el.classList.contains("whole"), seed = R.ROWS.indexOf(s.row), next = st.F * .115;
      /* the terrace it stands on: a wall in front, grass on top */
      const wall = s.on ? mix(rgb("#8d86a6"), rgb("#c9b8a0"), .35) : rgb("#5d6590"); st.put(m("soft"), M.at(x0 + w / 2, G + h * .62, z + next * .42, w * 1.02, h * 1.24, next * 1.25), wall, { kind: 20, a: 60, b: 9, gloss: .03 }); st.put(m("soft"), M.at(x0 + w / 2, G + h * .012, z + next * .42, w * 1.03, h * .055, next * 1.28), rgb(s.on ? "#4f9271" : "#3e6f74"), { kind: 5, gloss: .03 });
      const left = x0 + w * .130, wide = w * .565, hw = wide / n, hh = h * .47, zh = z + next * .30, d = Math.min(next * .5, hw * .9);
      for(let i = 0; i < n; i++){
        const x = left + (n - .5 - i) * hw, C = rgb(WALLS[(i * 3 + seed) % WALLS.length]), c = s.on ? C : mix(C, rgb("#4a5688"), .62), tall = hh * (1 + ((i * 7 + seed * 3) % 5) * .035), lit = all.slice(i * IN, i * IN + IN);
        st.put(m("box"), M.at(x, G - tall / 2, zh, hw * .94, tall, d), c, { gloss: .03 }); st.put(rail("gable"), M.at(x, G - tall, zh, hw * .52, h * .20, d * .60), s.on ? rgb(ROOF[(i + seed) % 3]) : mix(rgb(ROOF[(i + seed) % 3]), rgb("#4a5688"), .6), { gloss: .08 });
        lit.forEach((ch, j) => { const c1 = R.at(s.row, ch), on = litNow(s.row, ch), t0 = bright.get(c1), flash = t0 ? clamp(1 - (performance.now() - t0) / 900, 0, 1) : 0, X = x + hw * (.29 - j * .29), Y = G - tall * .56; st.put(m("box"), M.at(X, Y, zh - d * .5, hw * .20 * (1 + flash * .5), tall * .46 * (1 + flash * .5), hw * .06), on ? LIT : s.on ? DARK : mix(DARK, rgb("#3f4c80"), .5), on ? { glow: .95, gloss: .2, cast: false } : { gloss: .7, cast: false }); if(on) st.puff(X, Y, zh - d * .6, hw * (.30 + flash * .9), [1, .84, .40], .34 + flash * .6, 3); if(R.isOwn(app.state.town, c1)) for(const e of [-1, 0, 1]) st.put(m("dot"), M.at(X + e * hw * .075, Y + tall * .29 + (e ? 0 : -hw * .02), zh - d * .56, hw * .055), rgb(["#ff8fb8", "#ffffff", "#ff6f91"][e + 1]), { gloss: .1, glow: .25, cast: false }); });
      }
      /* what stands at the end of it */
      const ze = z + next * .18, px = r.x + r.w * .064, X = st.wx(px, ze), sz = Math.min(r.h * .84, r.w * .125) * st.k(ze), [over, size] = middle(ENDS[s.row]), pop = s._won ? clamp((performance.now() - s._won) / 900, 0, 1) : 1, turn = won && !st.calm ? Math.sin(st.t * .9 + seed) * .30 : 0, big = sz * (ENDS[s.row] === "770" ? 1.05 : 1) * (1 + Math.sin(pop * 3.14) * .3); if(won) st.puff(st.wx(px, z + next * .3), G - sz * .5, z + next * .3, sz * 1.0, [1, .92, .55], .85, 3);
      const high = TABLED.has(ENDS[s.row]) || ENDS[s.row] === "pushka" ? .26 * sz : 0, b_ = high ? big * .80 : big; if(high) laid(make(M.at(X, G, ze)), ENDS[s.row], high, .40 * sz, !won);
      thing(ENDS[s.row], chain(M.at(X, G - high, ze), M.ry(turn), M.at(over * b_, 0, 0, b_ * size)), { lit: won, cast: false, dim: !won });
      if(s.el.classList.contains("now") && !st.calm) for(const e of [.32, .58, .84]) st.puff(x0 + w * e, G + h * .02, z - next * .1, h * .62, [1, .90, .50], .14 + .08 * Math.sin(st.t * 3), 3);
    }
    return {
      size(s){ st = s; },
      frame(s){
        st = s; const { W, H } = st, two = W > H * 1.1; st.F = Math.hypot(W, H) * 1.5; st.cx = W / 2; st.cy = -H * .10; st.skyline = H * .55; st.sky = ["#26357c", "#6a66b6", "#d99aa6"].map(rgb); st.stars = 1; st.sunC = [.74, .70, .80]; st.skyC = [.46, .48, .70]; st.gndC = [.30, .28, .36]; st.sun = [-.42, -.70, -.58]; st.fog = [...rgb("#7d7ac0"), 1]; st.fogAt = [.10 / st.F, st.F * .9]; st.unit = W * .10; st.soft = 1.2; st.orb = [W * (two ? .50 : .16), H * .050, Math.min(W, H) * .030, 0]; st.orbC = rgb("#fff3cf");
        st.look = { c: [st.cx, st.wy(H * .5, st.F * .3), st.F * .3], w: W * 1.5, h: H * 1.7, d: st.F * 2.4 };
        /* the park at the bottom of the hill */
        const key = W + "x" + H; if(seen !== key){ seen = key; const r = dice(5); trees = Array.from({ length: two ? 13 : 8 }, (_, i) => ({ what: i % 4 === 3 && i < 11 ? "tree" : "bush",      /* no tree on the right of a wide screen: it grew up in front of the wheels of the tank */ X: (i + .5 + (r() - .5) * .5) / (two ? 13 : 8), n: r(), r: r(), c: i, k: .8 + r() * .4 })); }
        const zf = -st.F * .02, y = st.wy(H * (two ? .955 : .965), zf); st.put(m("soft"), M.at(st.cx, y + H * .10, zf + st.F * .03, W * 1.4, H * .20, st.F * .16), rgb("#4c8f63"), { kind: 5, gloss: .03 });
        for(const t of trees){ const x = st.wx(W * t.X, zf); if(t.X < (two ? .16 : .30)) continue; const s = H * (two ? .070 : .046) * t.k; GROW[t.what === "tree" ? "tree" : "bush"]({ ...t, x, z: zf, s: t.what === "tree" ? s * 1.5 : s * 1.6, col: rgb(t.c % 2 ? "#3f8a63" : "#357a58") }, y, st.F * 9); }
        for(const s of streets) row(s);
        if(rv){ const s = streets.find(x => x.row === rv.dataset.row), r = st.rect(rv), z = zOf(s) - st.F * .035, k = st.k(z), u = r.w * k / 2.02, hop = rv._hop && !st.calm ? clamp((performance.now() - rv._hop) / 420, 0, 1) : 1, idle = st.calm ? 0 : Math.abs(Math.sin(st.t * 2.4)) * .05; thing("tank", chain(M.at(st.wx(r.cx, z), st.wy(r.b, z) - (hop < 1 ? Math.sin(hop * 3.14) * .3 : idle) * u, z), M.at(0, 0, 0, u)), {}); }
        /* sparks, rising from all over it. Each has its own place and its own moment */
        const t = party && !st.calm ? (performance.now() - party) / 1000 : 99; if(t < 15) for(let i = 0; i < 90; i++){ const d = k => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v); }, age = (t - d(1) * 10) / 4.6; if(age <= 0 || age >= 1) continue; const z = -st.F * .01, k = st.k(z); st.puff(st.wx(W * (.03 + .94 * d(2)) + Math.sin(age * 7 + i) * W * .014, z), st.wy(H * (.16 + .74 * d(3)) - age * H * .34, z), z, Math.min(W, H) * (.018 + .022 * d(4)) * k, i % 3 ? [1, .88, .46] : [1, .70, .80], Math.sin(age * 3.14) * .95, 3); }
        const g = world.querySelector(".gate"); if(g){ const r = st.rect(g), z = zf - st.F * .02, k = st.k(z), s = r.w * k; thing("fruittree", M.at(st.wx(r.cx, z), y, z, Math.min(s * .95, H * .145 * k)), { cast: false });      /* on a phone on its side it stood in front of the kiddush cup */ }
      }
    };
  }
  return { enter, leave(){ life++; party = 0; down(); down = () => {}; }, freeze(){}, thaw(){}, look: () => ({ now, busy, party: !!party, lit: streets.map(s => [s.row, s.el.querySelectorAll(".on").length]) }), again(){ if(app.current === "town") enter(); } };
}
