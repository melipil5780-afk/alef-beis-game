/* Inside the home, for real: the table with its white cloth, the seforim on the shelf, and the mitzvah.
 * Or outside at the front door, for a mezuzah, the menorah and mishloach manos.
 *
 * It reads the page and nothing else, like rail.js: where the thing he brings is (.deed), what it is, and
 * whether it has been done yet (.done). train.js is the game.
 */
import { M, chain, rgb, mix, clamp, dice } from "./stage.js";
import { things as solids, parts, mezuzah, middle, GOLD, METAL } from "./things.js";
import { room, WOOD } from "./room.js";
import { atDoor } from "./deeds.js";

const WHITE = [.98, .97, .94];
const ease = t => t * t * (3 - 2 * t);

export function home(S){
  let st; const { mine, bookcase, pane, walls } = room(() => st), thing = solids(() => st), build = parts(() => st), since = new WeakMap();
  /* how long ago it was done, in seconds, or -1 */
  const ago = el => { if(!el.classList.contains("done")){ since.delete(el); return -1; } if(!since.has(el)) since.set(el, performance.now()); return st.calm ? 9 : (performance.now() - since.get(el)) / 1000; };

  return function frame(s, world){
    st = s; const { W, H } = st, wide = W > H, el = world.querySelector(".deed"), what = el ? el.dataset.thing : "candles", door = atDoor(what), T = el ? ago(el) : -1, q = clamp(T / .75, 0, 1), e = T < 0 ? 0 : ease(q), shine = T < 0 ? 0 : clamp((T - .4) / 1.1, 0, 1);
    st.F = Math.hypot(W, H) * 1.05; st.cx = W * .5 + (st.calm ? 0 : Math.sin(st.t * .23) * W * .015); st.cy = H * (wide ? .26 : .30); const G = H * 1.06, zAt = y => st.F * ((G - st.cy) / (y - st.cy) - 1), zW = zAt(H * (wide ? .70 : .60)), k = st.k(zW), X = x => st.wx(W * x, zW), Y = y => st.wy(H * y, zW);
    st.stars = 0; st.orb = [-999, -999, 1, 0]; st.sun = [-.42, -.74, .20 - .72]; st.fogAt = [0, 1e6]; st.unit = Math.min(W, H) * .30; st.soft = 1.5;
    /* it gets brighter the moment it is done: every mitzvah lights up the world */
    const up = (a, b) => mix(rgb(a), rgb(b), shine); st.sky = door ? ["#6fc0ea", "#c4e8f7", "#eaf6f3"].map(rgb) : ["#f3e2c0", "#f3e2c0", "#f3e2c0"].map(rgb); st.fog = [1, 1, 1, 1]; st.sunC = mix(door ? [1.02, .92, .78] : [.80, .70, .56], [1.22, 1.06, .80], shine); st.skyC = mix(door ? [.46, .54, .62] : [.46, .44, .46], [.60, .60, .58], shine); st.gndC = mix([.32, .29, .26], [.46, .40, .30], shine);
    st.look = { c: [st.cx, G - H * .2, zW * .55], w: W * k * .72, h: H * k * .72, d: st.F * 5 }; st.ground = { a: rgb("#80c763"), b: rgb("#5fae4e"), track: [-1e6, 1, 0, 0], roll: 0, sea: 0 };
    const all = build(M.at()), r = el ? st.rect(el) : { cx: W / 2, b: H * .5, w: W * .4, h: W * .4 };

    if(door) outside(); else inside();
    /* light going out from it, and little sparks */
    if(T >= 0 && !st.calm && T < 4){ const z = zAt(H * (wide ? .80 : .72)) - 6, K = st.k(z), a = clamp(1 - T / 4, 0, 1); for(let i = 0; i < 22; i++){ const an = i * 2.4, v = .55 + (i * 7 % 5) * .13, d = r.w * (.30 + v * ease(clamp(T / 1.6, 0, 1)) * .9) * K; st.puff(st.wx(r.cx, z) + Math.cos(an) * d, st.wy(r.y == null ? r.b - r.h / 2 : r.cy, z) + Math.sin(an) * d * .8 + T * T * 4, z, r.w * (.020 + (i % 3) * .010) * K, i % 3 ? [1, .88, .46] : [1, .97, .80], a, 3); } }
    for(const g of world.querySelectorAll(".guest")){ const f = g.querySelector(".friend"); if(!f) continue; const b = Math.min(H * 1.01, g.offsetTop + g.offsetHeight * .97); st.friend(f, zAt(b), { on: G }); }

    function inside(){
      if(wide){ pane(X(.17), Y(.33), zW, W * .125 * k, H * .30 * k); bookcase(X(.845), Y(.55), zW, W * .21 * k, 3); } else { pane(X(.255), Y(.235), zW, W * .215 * k, H * .150 * k); bookcase(X(.765), Y(.335), zW, W * .345 * k, 3); }
      { const z = zAt(H * (wide ? .91 : .875)); walls({ G, zW, k, y1: Y(wide ? .60 : .47), rug: { x: st.wx(W / 2, z), z, a: Math.min(W * .52, H * .62) * st.k(z), d: Math.max(20, (zAt(H * (wide ? .80 : .785)) - zAt(H * .99)) / 2) } }); }
      /* the table, right under what stands on it */
      const zT = zAt(H * (wide ? .84 : .735)), K = st.k(zT), top = st.wy(r.b, zT), w = Math.min(W * (wide ? .46 : .90), r.w * 2.1) * K, d = w * .42, x = st.wx(r.cx, zT), tall = G - top, on = build(M.at(x, top, zT));
      for(const a of [-1, 1]) for(const b of [-1, 1]) on("soft", M.at(a * w * .42, tall / 2, b * d * .36, w * .05, tall, w * .05), WOOD, { kind: 3, gloss: .15 }); const LINEN = [.90, .885, .85]; on("sharp", M.at(0, w * .125, 0, w * .985, w * .24, d * .98), mix(LINEN, [0, 0, 0], .06), { gloss: .04 }); on("soft", M.at(0, w * .006, 0, w * 1.015, w * .020, d * 1.04), LINEN, { gloss: .10 }); mine("fall", chain(M.at(x, top, zT), M.at(0, w * .004, -d * .505, w * 1.012, w * .305, w * .30)), LINEN, { gloss: .10 });
      /* a gold thread along it, following the folds, and the tassels */
      for(let i = 0; i < 108; i++){ const u = (i + .5) / 108, c = .5 + .5 * Math.cos(u * 6.28318 * 9), v = .80, at = -d * .505 - c * .16 * v ** 1.3 * w * .30 - 1.2; on("dot", M.at((u - .5) * 1.04 * w, w * .305 * v * (1 - .055 * c), at, w * .0056, w * .0050, w * .003), GOLD, METAL); if(i % 3 === 1) on("dot", M.at((u - .5) * 1.045 * w, w * .305 * (1 - .055 * c) + w * .008, -d * .505 - c * .16 * w * .30, w * .006, w * .013, w * .005), [.95, .93, .88], { gloss: .1, cast: false }); }
      st.touch(x, G - 2, zT, w * .60, .40);
      const size = r.w * K, [over, fit] = middle(what), lit = what === "candles", hang = lit ? 0 : (1 - (q < 1 ? q * q : 1)) * r.h * .30 * K, land = !lit && T >= .75 ? Math.exp(-(T - .75) * 7) * Math.cos((T - .75) * 20) * .06 : 0, y = top - 2 - hang + (T < 0 && !lit && !st.calm ? Math.sin(st.t * 2.2) * r.h * .02 * K : 0);
      if(T < 0) st.puff(x, top - r.h * .42 * K - hang, zT + size * .35, size * (.80 + .05 * Math.sin(st.t * 3)), [1, .95, .68], .75, 3); else if(shine > 0) st.puff(x, top - r.h * .5 * K, zT + size * .3, size * 1.5, [1, .92, .60], .75 * shine, 3);
      thing(what, chain(M.at(x + over * size, y, zT), M.at(0, 0, 0, size * fit * (1 + land), size * fit * (1 - land), size * fit)), { out: lit && T < .15, two: what === "challah" ? 1 : 0 });
    }

    function outside(){
      /* the front of the house, the step, and the door with its post on the right */
      const wall = rgb("#b5563d"); all("sharp", M.at(st.cx, G - H * k * 1.1, zW + 30, W * k * 1.7, H * k * 2.4, 40), wall, { kind: 20, a: Math.round(W * k * 1.7 / (st.unit * .42)), b: Math.round(H * k * 2.4 / (st.unit * .20)), gloss: .03, cast: false }); all("sharp", M.at(st.cx, G - H * k * .02, zW - 2, W * k * 1.7, H * k * .06, 30), rgb("#ded3bd"), { gloss: .05, cast: false });
      st.put(st.mesh("visit-walk", () => { const g = []; for(const t of [[[-1, 0, 0], [1, 0, 0], [1, 0, 1]], [[-1, 0, 0], [1, 0, 1], [-1, 0, 1]]]) for(const p of t) g.push(...p, 0, -1, 0); return g; }), M.at(st.cx, G, -st.F * .6, W * k * 1.6, 1, zW + st.F * .62), rgb("#d9d3c4"), { kind: 14, gloss: .02, cast: false });
      const zD = zW - W * .02, tall = H * (wide ? .60 : .455) * st.k(zD), x = st.wx(W * (wide ? .56 : .56), zD), D = chain(M.at(x, G - 3, zD), M.at(0, 0, 0, tall)); thing("door", D, { bare: 1 });
      const on = build(D), post = [.325, -.719, -.078]; /* round it: a lantern on each side, tubs of flowers, a mat, and the squares of the walk */
      const n = 6, span = W * k * 1.3; for(let i = 0; i <= n; i++) all("sharp", M.at(st.cx + (i / n - .5) * span, G - .6, zW * .45, W * .004, 1, zW * 1.1), rgb("#bdb5a2"), { gloss: 0, cast: false }); for(const f of [.22, .62]) all("sharp", M.at(st.cx, G - .6, zW * f, span * 1.4, 1, W * .004), rgb("#bdb5a2"), { gloss: 0, cast: false });
      on("soft", M.at(0, -.012, -.36, .50, .022, .20), rgb("#8a6a45"), { gloss: .02 }); on("soft", M.at(0, -.020, -.36, .43, .020, .145), rgb("#a88559"), { gloss: .02 });
      for(const a of [-1, 1]){ const lx = a * .545, ly = -.80; on("soft", M.at(lx, ly, .0, .055, .13, .03), GOLD, METAL); on("rod", chain(M.at(lx, ly - .03, 0), M.rx(Math.PI / 2), M.at(0, 0, 0, .018, .09, .018)), GOLD, METAL); on("soft", M.at(lx, ly, -.10, .080, .125, .080), rgb("#fff0b8"), { gloss: .6, glow: .55 + shine * .4 }); on("soft", M.at(lx, ly - .075, -.10, .105, .026, .105), GOLD, METAL); on("ball", M.at(lx, ly - .098, -.10, .020), GOLD, METAL); on("soft", M.at(lx, ly + .070, -.10, .095, .020, .095), GOLD, METAL); st.puff(...[lx, ly, -.10].map((v, i) => i === 0 ? x + v * tall : i === 1 ? G - 3 + v * tall : zD + v * tall - 2), tall * (.16 + shine * .08), [1, .90, .55], .45 + shine * .3, 3);
        const px = a * .66; on("rod", M.at(px, 0, -.14, .25, .035, .25), rgb("#f3ead8"), { gloss: .2 }); on("rod", M.at(px, -.03, -.14, .21, .13, .21), rgb("#4f86c6"), { gloss: .45 }); on("rod", M.at(px, -.135, -.14, .245, .035, .245), rgb("#6d9bdc"), { gloss: .45 });
        for(let i = 0; i < 6; i++) on("bush", M.at(px + Math.cos(i * 1.047) * .070, -.225 - (i % 2) * .045, -.14 + Math.sin(i * 1.047) * .06, .078), rgb(i % 2 ? "#4f9a48" : "#62ad55"), { kind: 5 }); const r = dice(a + 5); for(let i = 0; i < 18; i++){ const an = i * 2.4, d = .035 + r() * .085, y = -.245 - r() * .085; on("ball", M.at(px + Math.cos(an) * d * 1.1, y, -.215 - r() * .02, .030 + r() * .008, .030, .018), [rgb("#ff8fb8"), rgb("#ffe07a"), rgb("#ffffff"), rgb("#b69cf0")][i % 4], { gloss: .15, cast: false }); } }
      if(what !== "mezuzah") mezuzah(on, ...post, 1);
      /* where it is offered, and where it goes */
      const zi = zD - tall * .28, K = st.k(zi), size = r.w * K, a = [st.wx(r.cx, zi), st.wy(r.b, zi), zi], bob = T < 0 && !st.calm ? Math.sin(st.t * 2.2) * size * .03 : 0;
      if(T < 0) st.puff(a[0], a[1] - size * .45, zi + size * .4, size * (.72 + .05 * Math.sin(st.t * 3)), [1, .95, .68], .85, 3);
      if(what === "mezuzah"){
        const p = [x + post[0] * tall, G - 3 + post[1] * tall, zD + post[2] * tall], big = tall * 1.55, m = q < 1 ? Math.sin(q * 3.14) * tall * .10 : 0, at = i => a[i] + (p[i] - a[i]) * e; if(T < 0){ const c = build(chain(M.at(a[0], a[1] - size * .46 + bob, zi), M.at(0, 0, 0, size * 4.4))); mezuzah(c, 0, 0, 0, 1); } else { const s = size * 4.4 + (tall - size * 4.4) * e, c = build(chain(M.at(at(0), a[1] - size * .46 + (p[1] - a[1] + size * .46) * e - m, at(2) - (1 - e) * 4), M.at(0, 0, 0, s))); mezuzah(c, 0, 0, 0, 1 + (T < 1.4 && T > .7 ? Math.sin((T - .7) * 4.5) * .25 : 0)); if(shine > 0) st.puff(p[0], p[1], p[2] - 4, tall * .16 * (1 + .1 * Math.sin(st.t * 3)), [1, .92, .55], .9 * shine, 3); }
      } else {
        /* in the doorway, on the left: across from the mezuzah. The menorah stands low, as it should: on a stool */
        const left = what === "menorah" ? -.26 : -.05, zs = zD - tall * .20, sx = x + left * tall, sh = tall * .12, c = build(M.at(sx, G - 3, zs)), sz = tall * (what === "menorah" ? .52 : .50); c("soft", M.at(0, -sh, 0, tall * .46, tall * .035, tall * .24), WOOD, { kind: 3, a: 1, b: 1.2, gloss: .2 }); for(const i of [-1, 1]) for(const j of [-1, 1]) c("soft", M.at(i * tall * .19, -sh / 2, j * tall * .08, tall * .03, sh, tall * .03), WOOD, { kind: 3, gloss: .15 });
        const p = [sx, G - 3 - sh - tall * .017, zs], at = i => a[i] + (p[i] - a[i]) * e, s = size + (sz - size) * e, [over, fit] = middle(what); thing(what, chain(M.at(at(0) + over * s, at(1) + bob - (q > 0 && q < 1 ? Math.sin(q * 3.14) * tall * .08 : 0), at(2)), M.at(0, 0, 0, s * fit)), { lit: T > .85 ? +el.dataset.lit || 1 : 0 }); if(shine > 0) st.puff(p[0], p[1] - sz * .4, zs + sz * .2, sz * .95, [1, .92, .60], .7 * shine, 3);
      }
    }
  };
}
