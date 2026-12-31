/* The street, for real: brick houses with a letter in every window, and the Mitzvah Tank on the road.
 *
 * Like the train (rail.js) it reads the page and nothing else: where the houses are, which door is
 * open, which window is lit, where the tank has got to. tank.js is the game, and works without this.
 */
import { M, chain, shape, rgb, mix, dice, clamp } from "./stage.js";
import { kit } from "./land.js";
import { things as solids, parts, mezuzah, pictured, GOLD, SILVER, METAL, middle } from "./things.js";

const WHITE = [.97, .97, .94], STONE = rgb("#ded3bd"), INK = rgb("#30343c"), H2 = Math.PI / 2;
/* what time it is, or what time of year: every street has its own */
export const HOURS = {
  morning: { sky: ["#6fc0ea", "#c4e8f7", "#f3f6ec"], ground: ["#86c46a", "#5fa64d"], tree: ["#4f9f45", "#6fbb52"], road: "#7d838c", walk: "#d9d3c4", sunC: [1.12, 1.02, .84], skyC: [.47, .57, .68], gndC: [.36, .36, .30], orb: "#ffe27a" },
  gold:    { sky: ["#7fb6dc", "#ffdfae", "#ffe9c9"], ground: ["#cdb258", "#ad923f"], tree: ["#e0662e", "#f0a030"], road: "#82796f", walk: "#e0cfae", sunC: [1.22, .94, .64], skyC: [.48, .50, .56], gndC: [.40, .32, .22], orb: "#ffd27a" },
  snow:    { sky: ["#93c6e6", "#dcedf7", "#f4f9fc"], ground: ["#eef5fa", "#d6e4ee"], tree: ["#e6f0f6", "#d5e4ee"], road: "#98a3ad", walk: "#eef4f8", sunC: [.90, .86, .78], skyC: [.50, .58, .70], gndC: [.52, .56, .62], orb: "#fff3cf", snow: 1 },
  evening: { sky: ["#2c3f86", "#7a78c4", "#f0a9a0"], ground: ["#4c8f72", "#356d5b"], tree: ["#33735f", "#418a6c"], road: "#525a73", walk: "#a8a4b4", sunC: [.72, .66, .84], skyC: [.44, .46, .72], gndC: [.28, .26, .34], orb: "#fff3cf", night: 1 }
};
/* the houses are all brick and no two next to each other the same */
const BRICK = ["#b5563d", "#c9824f", "#93463c", "#cfa777", "#a8604c", "#bb7159"].map(rgb), DOOR = ["#2f6fb8", "#2f8f5b", "#8a3b8f", "#c9502f", "#1f7f8c", "#b8862a"].map(rgb), TILE = ["#6f7f96", "#a5483a", "#5b6f5d"].map(rgb);
export const TALL = 1.78;                 /* a house, for its width */

export function street(world, tell = {}){
  let st, G = 0, HZ = 0, roll = 0, was = null, tank = null, spin = 0, bob = 0, seen = "", far = [];
  const thing = solids(() => st), build = parts(() => st), { rail, m, GROW, duck } = kit(() => st), since = new WeakMap();
  const zAt = y => st.F * Math.max(.004, (G - st.cy) / (Math.max(y, st.cy + 2) - st.cy) - 1);
  const wrap = (x, w) => ((x % w) + w) % w - w / 2;
  /* things that go from one state to another: how far along is it? */
  const ease = (el, key, on, sec) => { let o = since.get(el); if(!o) since.set(el, o = {}); const want = on ? 1 : 0; if(o[key] == null) o[key] = want; o[key] = st.calm ? want : clamp(o[key] + Math.sign(want - o[key]) * st.dt / sec, 0, 1); const t = o[key]; return t * t * (3 - 2 * t); };

  function plant(){
    const r = dice(23), W = st.W; far = []; const wide = (W * 1.4 + 900) * 4;
    for(let i = 0; i < 26; i++) far.push({ what: i % 3 ? "tree" : "block", at: i / 26 + r() * .02, z: st.F * (i % 3 ? 2.5 + r() * 1.5 : 4.4 + r() * 1.2), s: r(), n: r(), c: i, r: r(), wide });
  }
  /* one house. Its width is 1; the front is at 0 and looks at us */
  function house(el, P){
    const r = st.rect(el); if(r.x > st.W + r.w || r.b < 1 || r.x + r.w < -r.w) return; const z = zAt(r.b), k = st.k(z), u = r.w * k, x = st.wx(r.cx, z), n = +el.dataset.n || 0, lit = ease(el, "lit", el.classList.contains("lit"), .5), open = ease(el, "open", el.classList.contains("open"), .45), shut = 1 - ease(el, "shut", !el.classList.contains("closed"), .5);
    const o = since.get(el), hop = el._hop && !st.calm ? clamp((performance.now() - el._hop) / 460, 0, 1) : 1, up = hop < 1 ? Math.sin(hop * 3.14) * .05 : 0, on = build(chain(M.at(x, G - up * u, z), M.at(0, 0, 0, u, u * (1 + (hop < 1 ? Math.sin(hop * 12.5) * .025 * (1 - hop) : 0)), u)));
    const C = BRICK[n % BRICK.length], D = DOOR[(n * 5 + 1) % DOOR.length], R = TILE[n % TILE.length], glow = lit * .85, GL = mix(rgb(P.night ? "#33466f" : "#5d86a6"), rgb("#ffd66b"), lit), S = { gloss: .08 };
    on("sharp", M.at(0, -.73, .34, .985, 1.46, .68), C, { kind: 20, a: 11, b: 25, gloss: .03 }); on("soft", M.at(0, -.025, .30, 1.0, .07, .66), STONE, S); on("sharp", M.at(0, -.648, -.012, .99, .030, .05), STONE, S);
    /* the top of it */
    const kind = n % 3; on("soft", M.at(0, -1.475, .28, 1.02, .085, .78), STONE, S);
    if(kind === 0){ on("gable", M.at(0, -1.51, .34, .96, .25, .66), C, { kind: 20, a: 11, b: 5, gloss: .03 }); for(const e of [-1, 1]) on("sharp", chain(M.at(e * .248, -1.645, .32), M.rz(e * .482), M.at(0, 0, 0, .60, .035, .74)), P.snow ? WHITE : R, { kind: P.snow ? 0 : 7, b: 7, gloss: .1 }); }
    else if(kind === 1){ on("sharp", M.at(0, -1.545, .30, .90, .09, .60), C, { kind: 20, a: 11, b: 2, gloss: .03 }); on("soft", M.at(0, -1.60, .30, .94, .035, .64), P.snow ? WHITE : STONE, S); for(const e of [-.30, .26]) on("sharp", M.at(e, -1.68, .42, .13, .16, .13), mix(C, [0, 0, 0], .15), { gloss: .03 }); }
    else for(const [w, h] of [[.80, .09], [.54, .17], [.28, .25]]){ on("sharp", M.at(0, -1.51 - h / 2, .10, w, h, .30), C, { kind: 20, a: w * 11, b: 4, gloss: .03 }); on("soft", M.at(0, -1.515 - h, .10, w + .03, .030, .33), P.snow ? WHITE : STONE, S); }
    /* the window somebody lives in, and the ledge in front of it */
    on("soft", M.at(0, -1.065, -.018, .76, .76, .06), WHITE, S); on("sharp", M.at(0, -1.065, -.044, .67, .67, .02), GL, { gloss: .7 * (1 - lit), glow }); if(lit < .5) for(const [w, h] of [[.022, .67], [.67, .022]]) on("sharp", M.at(0, -1.065, -.052, w, h, .012), WHITE, S); on("soft", M.at(0, -.690, -.115, .84, .05, .24), WHITE, S);
    for(const e of [-1, 1]) for(let i = 0; i < 2; i++) on("ball", M.at(e * (.375 - i * .060), -.735 - (i % 2) * .012, -.170, .034), [rgb("#ff8fb8"), rgb("#ffe07a"), rgb("#ffffff")][(n + i) % 3], { gloss: .1, cast: false });
    if(shut > .01) for(const e of [-1, 1]){ const T = chain(M.at(e * .345, -1.065, -.075), M.ry(e * (1 - shut) * -1.95), M.at(e * -.170, 0, 0)); on("sharp", chain(T, M.at(0, 0, 0, .336, .66, .028)), D, { gloss: .2 }); for(let i = 0; i < 6; i++) on("soft", chain(T, M.at(0, -.265 + i * .106, -.018, .27, .062, .020)), mix(D, [1, 1, 1], .18), { gloss: .25 }); }
    /* the door, on its hinges, and the light behind it */
    on("soft", M.at(.215, -.335, -.012, .35, .58, .06), WHITE, S); on("sharp", M.at(.215, -.325, -.036, .275, .52, .02), mix(rgb("#3a2f2a"), rgb("#ffd66b"), Math.max(open, lit * .2)), { glow: open * .8 });
    const T = chain(M.at(.078, -.325, -.050), M.ry(open * 1.75)); on("sharp", chain(T, M.at(.1375, 0, 0, .275, .52, .026)), D, { gloss: .35 }); for(const y of [-.12, .11]) on("soft", chain(T, M.at(.1375, y, -.016, .185, .17, .016)), mix(D, [1, 1, 1], .16), { gloss: .35 }); on("ball", chain(T, M.at(.235, .02, -.030, .017)), GOLD, METAL);
    if(!(el.dataset.gift === "mezuzah" && lit < .5)) mezuzah(on, .365, -.430, -.055, .80);
    /* the bell */
    const ding = el._bell && !st.calm ? clamp((performance.now() - el._bell) / 700, 0, 1) : 1; on("disc", chain(M.at(-.010, -.335, -.012), M.rx(H2), M.at(0, 0, 0, .046, .035, .046)), GOLD, METAL); on("ball", M.at(-.010, -.335, -.050 + (ding < .3 ? .012 : 0), .024), rgb("#e8503f"), { gloss: .8, glow: ding < 1 ? .5 : 0 });
    /* the small window, and what he brought them standing in it */
    on("soft", M.at(-.265, -.375, -.012, .37, .41, .06), WHITE, S); on("sharp", M.at(-.265, -.375, -.036, .30, .34, .02), GL, { gloss: .7 * (1 - lit), glow }); on("soft", M.at(-.265, -.170, -.085, .40, .035, .17), WHITE, S);
    if(el.dataset.gift && lit > .3){ const [over, size] = middle(el.dataset.gift), s = .29 * u * lit; thing(el.dataset.gift, chain(M.at(x, G - up * u, z), M.at(-.265 * u + over * s, -.187 * u, -.110 * u, s * size)), { cast: false }); }
    for(let i = 0; i < 3; i++) on("soft", M.at(.215, -.012 - i * .024, -.24 + i * .06, .44 - i * .02, .028, .16), STONE, S); on("bush", M.at(-.27, -.055, -.115, .17, .085, .085), rgb(P.snow ? "#e6f0f6" : "#4f9a48"), { kind: 5 });
    st.touch(x, G - 2, z - .16 * u, u * .52, .30);
    /* lit: light on the stones in front, and all round the window */
    if(lit > .02){ st.puff(x, G - 1.06 * u, z - .06 * u, u * .78, [1, .86, .42], .42 * lit, 3); st.puff(x - .26 * u, G - .37 * u, z - .06 * u, u * .40, [1, .86, .42], .34 * lit, 3); }
    if(el.classList.contains("called")){ const q = .75 + .25 * Math.sin(st.t * 5); for(const y of [-1.10, -.92]) st.puff(x, G + y * u, z - .10 * u, u * .72, [1, .95, .45], .95 * q, 3); }
    if(ding < 1) for(const e of [-1, 1]) st.puff(x - .010 * u + e * ding * .10 * u, G - .335 * u - ding * .05 * u, z - .10 * u, u * .05 * (1 - ding), [1, .9, .4], .9, 3);
    const svg = el.querySelector(".friend"); if(svg && shut < .5) st.friend(svg, z - .155 * u, { on: G - .715 * u });
  }

  function road(P, yH){
    const z0 = zAt(yH), zK = zAt(yH + st.H * (st.W > st.H ? .055 : .045)), wide = st.W * st.k(z0) * 1.6 + 400, sheet = (y, a, b, c, o) => st.put(rail("ground"), M.at(st.cx, y, a, wide, 1, b - a), c, { gloss: .02, cast: false, ...o });
    sheet(G - .6, zK, z0 + st.F * .4, rgb(P.walk), { kind: 14 }); sheet(G - .4, -st.F * .5, zK, rgb(P.road), { kind: 14 }); const h = st.unit * .055; st.put(m("box"), M.at(st.cx, G - h / 2, zK, wide * 2, h, h * 1.8), mix(rgb(P.walk), [1, 1, 1], .25), { gloss: .04 });
    const g = st.unit * .62, n = Math.ceil(wide / g) + 1; for(let i = 0; i < Math.min(70, n * 2); i++) st.put(m("box"), M.at(st.cx + wrap(i * g - roll, Math.min(70, n * 2) * g), G - .9, (zK + z0) / 2, st.unit * .012, .6, z0 - zK), mix(rgb(P.walk), [0, 0, 0], .16), { gloss: 0, cast: false });
    const mid = zAt(st.H * (st.W > st.H ? .995 : .985)), d = st.unit * 1.5, N = Math.min(40, Math.ceil(wide / d) * 2); for(let i = 0; i < N; i++) st.put(m("box"), M.at(st.cx + wrap(i * d - roll, N * d), G - .9, mid, d * .46, .8, st.unit * .085), [1, .96, .80], { gloss: 0, cast: false });
  }

  return {
    size(s){ st = s; seen = ""; },
    frame(s, dt){
      st = s; const P = HOURS[world.dataset.hour] || HOURS.morning, { W, H } = st, wide = W > H, first = world.querySelector(".house");
      st.F = Math.hypot(W, H) * .78; st.cx = W * .5; st.cy = H * (wide ? .30 : .335); G = H * 1.05; HZ = st.cy; if(seen !== W + "x" + H){ seen = W + "x" + H; plant(); }
      const yH = first ? st.rect(first).b : H * (wide ? .665 : .605), z = zAt(yH), k = st.k(z); if(first) st.unit = first.offsetWidth * k;
      st.sky = P.sky.map(rgb); st.stars = P.night ? 1 : 0; st.sunC = P.sunC; st.skyC = P.skyC; st.gndC = P.gndC; st.sun = [-.46, -.74, -.52]; st.fog = [...rgb(P.sky[2]), 1]; st.fogAt = [.13 / st.F, z + st.F * .8]; st.soft = 1.3;
      st.orb = wide ? [W * .90, H * .13, Math.min(W, H) * .055, 0] : [W * .82, H * .125, W * .060, 0]; st.orbC = rgb(P.orb); st.look = { c: [st.cx, G - st.unit * .6, z * .62], w: W * k * .62, h: st.F * 1.7, d: st.F * 4 }; st.ground = { a: rgb(P.ground[0]), b: rgb(P.ground[1]), track: [0, 1, 0, 0], roll, sea: 0 };
      /* the street goes by as the newest row of houses does */
      const row = [...world.querySelectorAll(".terrace")].pop(); if(row){ const at = st.rect(row).x * k; if(was && was.row === row && Math.abs(at - was.at) < W * k){ roll -= at - was.at; spin += (at - was.at) / (st.unit * .2); } was = { row, at }; }
      st.put(rail("ground"), M.at(st.cx, G, -st.F * .6, st.F * 60, 1, st.F * 60), [1, 1, 1], { kind: 1, gloss: .02, cast: false }); road(P, yH);
      for(const o of far){ const x = st.cx + wrap(o.at * o.wide - roll, o.wide), s = st.unit * (1.5 + o.s * .8); if(o.what === "tree"){ GROW.tree({ ...o, x, s, col: rgb(P.tree[o.c % 2]) }, G, st.F * 9); continue; }
        const w = s * (.8 + o.n * .5), h = s * (.75 + o.r * .7), c = mix(BRICK[o.c % BRICK.length], rgb(P.sky[2]), .22); st.put(m("box"), M.at(x, G - h / 2, o.z, w, h, w * .6), c, { gloss: .02 }); if(o.c % 2) st.put(rail("gable"), M.at(x, G - h, o.z, w * .52, w * .36, w * .32), mix(TILE[o.c % 3], rgb(P.sky[2]), .2)); for(let i = 0; i < 6; i++) st.put(m("box"), M.at(x + (i % 3 - 1) * w * .28, G - h * (.35 + (i / 3 | 0) * .36), o.z - w * .305, w * .14, h * .15, 3), P.night || i % 4 === 0 ? rgb("#ffdf8a") : rgb("#b9d3e2"), { glow: P.night ? .7 : 0, gloss: .4 }); }
      for(const el of world.querySelectorAll(".house")) house(el, P);
      /* a tree and a lamp where the houses end */
      for(const r of world.querySelectorAll(".terrace")){ const q = st.rect(r), T = { n: .4, c: 1, r: .5, col: rgb(P.tree[1]), s: st.unit * 1.5 }; if(q.x > W * 1.2 || q.x + q.w < -W * .2) continue; for(const [x, e] of [[q.x, -1], [q.x + q.w, 1]]){ const X = st.wx(x, z) + e * st.unit * .62; GROW.tree({ ...T, x: X, z: z + st.unit * .1 }, G, st.F * 9); GROW.bush({ ...T, x: X + e * st.unit * .9, z, s: st.unit * 1.3, n: .9 }, G); } }

      const rv = world.querySelector(".rv"); if(rv){
        const r = st.rect(rv), zt = zAt(r.b), u = r.w * st.k(zt) / 2.02, x = st.wx(r.cx, zt); if(tank != null) spin += (tank - x) / (u * .15); const moved = tank == null ? 0 : Math.abs(tank - x) + (was ? 0 : 0); tank = x; bob = bob * .9 + Math.min(1, moved / (u * .02)) * .1;
        const shake = st.calm ? 0 : Math.sin(st.t * 21) * .010 * bob, hop = rv._hop && !st.calm ? clamp((performance.now() - rv._hop) / 520, 0, 1) : 1, up = hop < 1 ? Math.sin(hop * 3.14) * .07 : 0;
        thing("tank", chain(M.at(x, G - (up + Math.abs(shake)) * u, zt), M.rz(shake * .5 - (hop < 1 ? Math.sin(hop * 6.28) * .03 : 0)), M.at(0, 0, 0, u)), { turn: spin, flag: rv.dataset.flag ? rgb(rv.dataset.flag) : null }); st.touch(x, G - 2, zt, u * 1.02, .42);
      }
      const pk = world.querySelector(".pushka"); if(pk){ const r = st.rect(pk), zp = zAt(r.b), s = r.h * st.k(zp), hop = pk._hop && !st.calm ? clamp((performance.now() - pk._hop) / 500, 0, 1) : 1; thing("pushka", chain(M.at(st.wx(r.cx, zp), G - (hop < 1 ? Math.sin(hop * 3.14) * .10 * s : 0), zp), M.at(0, 0, 0, s * (1 + (hop < 1 ? Math.sin(hop * 9) * .05 : 0)), s, s)), { coin: 1 }); st.touch(st.wx(r.cx, zp), G - 2, zp, s * .5, .45); }
      for(const c of world.querySelectorAll(".coin")){ const r = st.rect(c), zc = zAt(H * .80), s = r.w * st.k(zc); if(r.w > 2) build(chain(M.at(st.wx(r.cx, zc), st.wy(r.cy, zc), zc), M.ry(st.calm ? .5 : st.t * 2.6), M.rx(H2)))("coin", M.at(0, 0, 0, s * .5), GOLD, METAL); st.puff(st.wx(r.cx, zc), st.wy(r.cy, zc), zc + 2, s * .9, [1, .95, .55], .6, 3); }
      for(const p of world.querySelectorAll(".choice .pic,.gift .pic")){ const z = st.F * .10; pictured(st, thing, p, z, true); }
      for(const d of world.querySelectorAll(".duck")){ const r = st.rect(d), zd = zAt(r.b), s = r.h * st.k(zd) * .9, w = st.calm ? 0 : Math.sin(st.t * 12 + r.w) * .05, hop = d._hop && !st.calm ? clamp((performance.now() - d._hop) / 420, 0, 1) : 1; duck(st.wx(r.cx, zd), G - (hop < 1 ? Math.sin(hop * 3.14) * s * .5 : 0), zd, s, w + 3.4); }
      for(const c of [[.16, .11, 1], [.62, .07, .7]]){ const z = st.F * 5, k = W * .15 * c[2] * st.k(z) * (wide ? .7 : 1.2), x = st.wx(W * c[0], z) + (st.calm ? 0 : Math.sin(st.t * .05 + c[0] * 9) * k * .5), y = st.wy(H * c[1], z); for(const [a, b, q] of [[-.36, .06, .20], [-.13, -.10, .28], [.14, -.03, .24], [.36, .08, .17], [.02, .10, .24]]) st.put(rail("cloud"), M.at(x + a * k, y + b * k, z + q * k * .3, q * k, q * k * .82, q * k * .8), P.night ? [.62, .60, .86] : [1, 1, 1], { gloss: 0, glow: .34, cast: false }); }
      /* it snows behind the houses and over the road, but never in front of a window: a flake beside a letter is one dot too many */
      const homes = world.querySelector(".terrace"), low = homes ? homes.offsetTop + homes.offsetHeight : 0;
      if(P.snow && !st.calm) for(let i = 0; i < 60; i++){ const q = dice(i + 3), z = st.F * (.05 + q() * 2.4), k = st.k(z), wide = W * k * 1.1, x = q(), down = (q() + st.t * (.07 + q() * .04)) % 1; if(z < zAt(low) + st.unit && down * H < low) continue; st.puff(st.cx + wrap(x * wide - roll * .3 + Math.sin(st.t * .9 + i) * 20 * k, wide), st.wy(0, z) + down * H * k, z, (1.6 + q() * 2.2) * Math.sqrt(k) * 1.4, [1, 1, 1], .95, 2); }
      if(tell.frame) tell.frame(st);
    }
  };
}
