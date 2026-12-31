/* The little ones' Mitzvah Tank, for real, on its road: brick houses with a mezuzah on every door, and the country behind them.
 * Or the Mitzvah Train, when it is that one's turn (data-ride), on its rails through open country, with the Beis Hamikdash
 * shining on its mountain, nearer after every mitzvah (data-near).
 *
 * It reads the page and nothing else: where the seats are, who is waiting on the sidewalk, whether it is
 * night. See stage.js for how. `ride` is the only thing the game tells it: how fast the road is going by.
 * The tank itself is in van.js, the train in loco.js, the home at the end of the trip in visit.js, and where the train is going in
 * yerushalayim.js. (The seats are called wagons and the cab the engine, whichever of the two it is.)
 */
import { M, chain, shape, rgb, mix, dice, clamp, hsl } from "./stage.js";
import { van } from "./van.js";
import { train as loco } from "./loco.js";
import { home } from "./visit.js";
import { yerushalayim } from "./yerushalayim.js";
import { brick, HOURS } from "./brick.js";
import { things as solids, parts, pictured } from "./things.js";
import { sits, stands, BOARD, onBoard } from "./art.js";
import { wayside, WATER } from "./wayside.js";

/* the same five places as style.css, with some weather, and what the houses are like there (brick.js) */
const DAY = { sunC: [1.12, 1.02, .84], skyC: [.47, .57, .68], gndC: [.33, .36, .24] };
const HOUR = { meadow: "morning", eretz: "eretz", autumn: "gold", night: "evening", snow: "snow" };
const PLACE = {
  meadow:  { sky: ["#6fc0ea", "#c4e8f7", "#eaf6f3"], hill: ["#8fcb74", "#74b968"], ground: ["#78bb5e", "#559f47"], tree: ["#4f9f45", "#6fbb52"], bloom: ["#ffffff", "#ffb3cd", "#ffe07a"], ...DAY },
  eretz:   { sky: HOURS.eretz.sky, hill: ["#c3bd86", "#aeb077"], ground: HOURS.eretz.ground, tree: HOURS.eretz.tree, bloom: ["#e8433c", "#ffffff", "#ffd34d"], sunC: HOURS.eretz.sunC, skyC: HOURS.eretz.skyC, gndC: HOURS.eretz.gndC },
  autumn:  { sky: ["#8fc7e2", "#f6e6c6", "#fdf0d8"], hill: ["#dcaf5c", "#cf9548"], ground: ["#cdb258", "#ad923f"], tree: ["#e0662e", "#f0a030"], bush: ["#8c9a45", "#a9a14a"] /* round and orange they would be pumpkins */, bloom: ["#ffe9b0", "#e07a3a", "#fff3d2"], sunC: [1.18, .96, .68], skyC: [.48, .52, .58], gndC: [.38, .32, .20] },
  night:   { sky: ["#22377c", "#5470bd", "#8fa3dc"], hill: ["#4a6ea6", "#40629a"], ground: ["#3f8574", "#2f6a60"], tree: ["#2f6d64", "#3a7f70"], bloom: ["#cfe4ff", "#c9b8f2", "#ffffff"], sunC: [.62, .72, 1.0], skyC: [.46, .52, .80], gndC: [.22, .28, .36], night: 1 },
  snow:    { sky: ["#93c6e6", "#dcedf7", "#f4f9fc"], hill: ["#e4f0f8", "#d3e4f0"], ground: ["#e9f2f9", "#cfdfec"], tree: ["#4f9583", "#5fa592"], bloom: ["#c6def0", "#d8e8f5", "#ffffff"], sunC: [.86, .82, .74], skyC: [.48, .57, .70], gndC: [.52, .57, .64], snow: 1 }
};
const DARK = rgb("#3b352e"), BRASS = rgb("#f3cd62"), WOOD = rgb("#8a6440"), STONE = rgb("#c3b8a4"), WHITE = [.97, .97, .96], IRON = rgb("#8b8f96"), LAMP = rgb("#34504a"), CREAM = rgb("#fff8ea"), INK = rgb("#26283a");

/* ---------- the parts ---------- */
const H2 = Math.PI / 2;
const lumpy = (seed, k = .16) => p => { const n = Math.sin(p[0] * 3.1 + seed) * Math.sin(p[1] * 3.7 + seed * 2) * Math.sin(p[2] * 3.3 + seed * 3) + .5 * Math.sin(p[0] * 6.3 + seed * 5) * Math.sin(p[1] * 5.9 + p[2] * 6.1); return p.map(v => v * (1 + n * k)); };
export const MAKE = {
  /* The rounded corner of a pavement: its kerb, which goes on from the straight one without a step (so it has the same section as a block of
     .040 by .055, whatever `k` the corner is round by), and the round stone in it */
  bend: (k = .60) => { const w = .0275 / k, h = .020 / k, i = .0044 / k, j = .0032 / k, P = [[w - i, -h], [w, j - h], [w, h - j], [w - i, h], [i - w, h], [-w, h - j], [-w, j - h], [i - w, -h]], N = 16, out = [];
    P.forEach(([r0, y0], e) => { const [r1, y1] = P[(e + 1) % 8], l = Math.hypot(r1 - r0, y1 - y0), nr = (y1 - y0) / l, ny = (r0 - r1) / l, at = (r, y, n) => { const a = n / N * H2; out.push((1 + r) * Math.cos(a), y, (1 + r) * Math.sin(a), nr * Math.cos(a), ny, nr * Math.sin(a)); }; for(let n = 0; n < N; n++){ at(r0, y0, n); at(r1, y1, n); at(r1, y1, n + 1); at(r0, y0, n); at(r1, y1, n + 1); at(r0, y0, n + 1); } }); return out; },
  slabs: () => Array.from({ length: 40 }, (_, i) => [[0, 0], [Math.cos(i * .15708), Math.sin(i * .15708)], [Math.cos((i + 1) * .15708), Math.sin((i + 1) * .15708)]].flatMap(([x, z]) => [x, 0, z, 0, -1, 0])).flat(),
  /* a street lamp, without the light in it. As high as 1 */
  lamp: () => shape.spin([[.062, 0], [.062, -.030], [.040, -.050], [.034, -.13], [.020, -.16], [.015, -.60], [.013, -.80], [.026, -.815], [.026, -.835], [.040, -.850], [0, -.850]], 12, .6), hat: () => shape.spin([[.066, -.945], [.030, -.985], [.012, -1], [0, -1]], 12, .6),
  ball: () => shape.ball(12), dot: () => shape.ball(4), lump: () => shape.ball(10, lumpy(1)), cloud: () => shape.ball(9, lumpy(4, .08)),
  block: () => shape.box(1, 1, 1, .08, 1, false), soft: () => shape.box(1, 1, 1, .26, 1, false),
  trunk: () => shape.spin([[.62, 0], [.40, -.16], [.33, -.6], [.27, -1]], 10),
  cone: () => shape.spin([[0, 0], [.92, 0], [1, -.05], [.55, -.52], [.06, -.98], [0, -1]], 16, .5),
  tyre: () => shape.spin([[.68, -.16], [.95, -.16], [1, -.11], [1, .11], [.95, .16], [.68, .16], [.68, -.16]], 32, .7),
  disc: () => shape.spin([[0, -.10], [.2, -.10], [.26, -.05], [.70, -.07], [.70, .07], [0, .07]], 28, .8),
  pane: () => shape.box(1, 1, 1, .16),
  daisy: () => shape.join([0, 1, 2, 3, 4, 5].map(i => [shape.ball(3), chain(M.ry(i * 1.0472), M.at(.60, 0, 0, .46, .13, .30))])),
  petals: () => shape.join(Array.from({ length: 13 }, (_, i) => [shape.ball(4), chain(M.rz(i * 6.28318 / 13), M.at(.74, 0, 0, .34, .15, .07))])),
  tuft: () => shape.join([[0, -.25], [.9, .3], [2.2, -.42], [3.6, .22], [4.9, .38]].map(([a, k]) => [shape.spin([[.09, 0], [.06, -.5], [0, -1]], 4, -1), chain(M.ry(a), M.at(.16, 0, 0), M.rz(k), M.at(0, 0, 0, 1, .7 + Math.abs(k), 1))])),
  gable: () => shape.raw([[[-1, 0, -1], [1, 0, -1], [0, -1, -1]], [[1, 0, 1], [-1, 0, 1], [0, -1, 1]], [[-1, 0, 1], [-1, 0, -1], [0, -1, -1]], [[-1, 0, 1], [0, -1, -1], [0, -1, 1]], [[1, 0, -1], [1, 0, 1], [0, -1, 1]], [[1, 0, -1], [0, -1, 1], [0, -1, -1]]]),
  egg: () => shape.ball(12, p => [p[0] * (1 - p[1] * .14), p[1] * 1.18, p[2] * (1 - p[1] * .14)]),
  string: () => shape.tube([0, 1, 2, 3, 4, 5, 6].map(i => [Math.sin(i * 1.1) * .12, i / 6, 0]), .022, 6),
  ground: () => { const g = []; const X = [-1, 1], Z = [0, 1]; for(const t of [[[X[0], 0, Z[0]], [X[1], 0, Z[0]], [X[1], 0, Z[1]]], [[X[0], 0, Z[0]], [X[1], 0, Z[1]], [X[0], 0, Z[1]]]]) for(const p of t) g.push(...p, 0, -1, 0); return g; }
};
export function railway(world, ride){
  const thing = solids(() => st);
  let st, u = 100, kr = 3, zr = 0, G = 0, roll = 0, things = [], made = "", foot = 0, tall = 0, seenAt = new WeakMap();
  const m = n => st.mesh("rail-" + n, MAKE[n]);
  const wrap = (x, p) => { x = x % p; return (x < 0 ? x + p : x) - p / 2; };

  /* ---------- what stands beside the road ---------- */
  /* How far things reach from the side of the tank, in seats. Towards us: the pavement of a stop, and the road itself where there is no stop.
     Away from us: the line down the middle, the end of the road, and the sidewalk over there. The rails need less */
  const NEAR = .42, EDGE = 1.30, MIDDLE = .92, FAR = 1.62, WALK = 2.02, PLATFORM = .13, STONES = .30;
  const zAt = y => st.F * ((G - st.cy) / (Math.max(y, st.cy + 2) - st.cy) - 1), low = () => (foot || st.H * .9) + st.H * .040;      /* where the sidewalk on this side ends */
  /* Right in front of us flowers go by, below the letters' feet and whatever nekudah hangs there. Each has its own
     dice: when the next letters are another size, the flowers don't jump about */
  const PLANTED = [["#ffc928", "#7a4a22"], ["#ff7fa8", "#ffd84d"], ["#ffffff", "#ffc928"], ["#a78bfa", "#ffe07a"], ["#ff9d5c", "#7a4a22"]], WILD = [["#e8433a", "#2c2430"], ["#ffffff", "#ffc928"], ["#e8433a", "#2c2430"], ["#ffd23f", "#8a5a24"], ["#f58ab0", "#ffd84d"]];      /* and in Eretz Yisroel, kalaniyos */
  function front(add, c, kinds){
    if(!c.snow) for(let i = 0, n = st.W > st.H ? 22 : 13; i < n; i++){ const r = dice(700 + i * 7), y = st.H * (1.012 + (i % 3) * .012), z = zAt(y), h = Math.max(st.H * .03, Math.min(st.H * .115, (y - (foot || st.H * .9)) * .88)) * (i % 3 === 1 ? .72 : 1), [col, eye] = kinds[i * 3 % 5]; add("tall", z, h * st.k(z), { col, eye, at: (i + r() * .55) / n }); }
    else for(let i = 0; i < 9; i++){ const r = dice(700 + i * 7), y = st.H * (1.0 + (i % 3) * .015), z = zAt(y); add("bloom", z, st.H * .030 * st.k(z), { col: c.bloom[i % 3], at: (i + r() * .7) / 9 }); }
  }
  /* Only for the picture behind the simple menu (tools/cards.mjs): on the way, with no stop in it */
  const open_ = () => "bare" in world.dataset, side = wayside(() => st);
  const lay = place => side.lay({ place, train: byRail(), q: u * kr, edge: zr - u * kr * (byRail() ? STONES : EDGE), ground: G });
  function plant(place){
    const r = dice(77 + Object.keys(PLACE).indexOf(place) * 31), c = PLACE[place], q = u * kr, F = st.F; things = [];
    const add = (what, z, size, more = {}) => { const wide = st.W * st.k(z) * 1.05 + size * 5; things.push({ what, z, size, wide, at: r(), r: r(), n: r(), ...more }); };
    const spread = (n, what, near, far, size, more = () => ({})) => { for(let i = 0; i < n; i++){ add(what, zr + F * (near + (far - near) * r()), q * size * (.8 + r() * .45), more(i)); things[things.length - 1].at = (i + r() * .7) / n; } };
    spread(5, "hill", 4.6, 6.4, 5.2, () => ({ col: c.hill[0] })); spread(5, "hill", 2.8, 3.8, 3.1, () => ({ col: c.hill[1] }));
    if(byRail()) return country(add, spread, c, place, q);
    /* The houses, in twos, and trees behind and between them. They stand back behind a bit of grass, so far that their doors are
       higher than the side of the tank: a mezuzah nobody can see is no use to him */
    const base = st.H * .52 - u * .57, z = zAt(base), wide = Math.min(u * 1.45, (base - st.H * .075) / 1.75), size = wide * st.k(z), n = clamp(Math.round(st.W * 1.45 / wide / 1.55), 4, 14); for(let i = 0; i < n; i++) add("house", z, size, { no: i + Object.keys(PLACE).indexOf(place), at: (i + (i % 2 ? -.10 : .10)) / n });
    /* the hills are behind the houses, always: moved back as far as they need, and as much bigger, so that they look the same */
    for(const t of things) if(t.what === "hill" && t.z < z + size * 1.6){ const far = z + size * 1.6 + (t.r * .2) * F, k = st.k(far) / st.k(t.z); t.z = far; t.size *= k; t.wide = st.W * st.k(far) * 1.05 + t.size * 5; }
    if(c.snow) spread(10, "winter", 1.5, 3, st.W > st.H ? 1.15 : 1.4); else spread(place === "autumn" ? 11 : 9, "tree", 1.5, 2.9, st.W > st.H ? 1.15 : 1.4, i => ({ col: c.tree[i % 2] }));
    for(const t of things) if((t.what === "tree" || t.what === "winter") && t.z < z + size * .7 + t.size * .56){ t.z = z + size * .7 + t.size * .56; t.wide = st.W * st.k(t.z) * 1.05 + t.size * 5; }
    if(!c.snow) for(let i = 0; i < n; i++) add("bush", z + size * .04, size * .15, { col: c.tree[i % 2], at: (i + .5) / n, wide: st.W * st.k(z) * 1.05 + size * 5 });
    front(add, c, PLANTED); lay(place);
    made = place + st.W + "x" + st.H + "/" + Math.round(foot);
  }

  /* Beside the rails: low trees, bushes and a little house here and there, with its mezuzah too. Nothing in front of the
     Beis Hamikdash for long, and the hills lower than it is */
  function country(add, spread, c, place, q){
    for(const t of things) if(t.what === "hill"){ t.low = 1; t.z = Math.max(t.z, zr + st.F * 3.6); }
    const wide = st.W > st.H, y = st.H * .52 - u * .30, z = zAt(y), size = Math.min(u * .80, st.H * .17) * st.k(z), n = clamp(Math.round(st.W * 1.5 / u / 2.6), 2, 6);
    for(let i = 0; i < n; i++) add("cottage", z, size, { no: i, at: (i + .3) / n });
    spread(wide ? 10 : 8, c.snow ? "winter" : "tree", .8, 1.35, wide ? .56 : .64, i => ({ col: c.tree[i % 2] }));
    if(!c.snow) for(let i = 0; i < 12; i++) add("bush", zr + q * (1.2 + (i % 3) * .35), q * .20, { col: c.tree[i % 2], at: (i + .5) / 12 });
    /* flowers between the rails and him: only behind the letters who wait, so none is ever in front of one */
    if(!c.snow) for(let i = 0; i < 14; i++) add("bloom", zr + q * (.72 + (i % 4) * .14), q * .10, { col: c.bloom[i % 3], at: (i + .5) / 14 });
    front(add, c, WILD); lay(place);
    made = "train" + place + st.W + "x" + st.H + "/" + Math.round(foot);
  }
  const byRail = () => world.dataset.ride === "train";

  const DRAW = {
    cottage(o, x, P){ solids(() => st)("house", chain(M.at(x, G, o.z), M.ry(-.16), M.at(0, 0, 0, o.size))); st.touch(x, G - 2, o.z, o.size * .60, .28); },
    hill(o, x, P){ if(o.low){ st.put(m("ball"), M.at(x, G + o.size * .20, o.z, o.size * 1.35, o.size * (.30 + o.r * .10), o.size * .7), rgb(o.col), { gloss: .02, cast: false }); return; } st.put(m("ball"), M.at(x, G + o.size * .16, o.z, o.size * 1.25, o.size * (.42 + o.r * .20), o.size * .7), rgb(o.col), { gloss: .02, cast: false }); },
    tree(o, x){
      const s = o.size, c = rgb(o.col), b = mix(c, [1, 1, .5], .10 * o.r); st.put(m("trunk"), M.at(x, G, o.z, s * .16, s * .62, s * .16), WOOD, { gloss: .04 });
      st.put(m("lump"), chain(M.at(x, G - s * .92, o.z), M.ry(o.n * 6), M.at(0, 0, 0, s * .44, s * .42, s * .44)), b, { kind: 5, gloss: .05 });
      st.put(m("lump"), chain(M.at(x - s * .26, G - s * .72, o.z - s * .08), M.ry(o.r * 6), M.at(0, 0, 0, s * .29)), c, { kind: 5, gloss: .05 });
      st.put(m("lump"), chain(M.at(x + s * .27, G - s * .76, o.z), M.ry(o.r * 9), M.at(0, 0, 0, s * .30)), c, { kind: 5, gloss: .05 });
    },
    bush(o, x){ const s = o.size, c = rgb(o.col); for(const [a, b, k] of [[-.55, .30, .52], [.05, .42, .66], [.62, .28, .48]]) st.put(m("lump"), M.at(x + a * s, G - b * s, o.z, k * s), c, { kind: 5, gloss: .05 }); },
    /* a round tree with snow lying on it. Pointed ones with snow on belong to somebody else's holiday */
    winter(o, x){
      const s = o.size, c = rgb(o.n > .5 ? "#4f9583" : "#5fa592"); st.put(m("trunk"), M.at(x, G, o.z, s * .16, s * .62, s * .16), WOOD, { gloss: .04 });
      for(const [a, y, z, k] of [[0, .92, 0, .44], [-.26, .72, -.08, .29], [.27, .76, 0, .30]]){ st.put(m("lump"), chain(M.at(x + a * s, G - y * s, o.z + z * s), M.ry((o.n + a) * 6), M.at(0, 0, 0, s * k)), c, { kind: 5, gloss: .05 }); st.put(m("lump"), chain(M.at(x + a * s, G - (y + k * .46) * s, o.z + (z - .05) * s), M.ry((o.r + a) * 6), M.at(0, 0, 0, s * k * .84, s * k * .62, s * k * .84)), WHITE, { gloss: .1 }); }
    },
    /* the brick houses of the bigger children's street, with the mezuzah on the door */
    house(o, x, P){ const s = o.size, on = parts(() => st)(chain(M.at(x, G, o.z), M.at(0, 0, 0, s))); brick(on, { n: o.no, P: HOURS[HOUR[world.dataset.place]] || HOURS.morning, lit: P.night ? .8 : 0, fine: 1 }); st.touch(x, G - 2, o.z - .16 * s, s * .52, .28); },
    tuft(o, x){ st.put(m("tuft"), chain(M.at(x, G, o.z), M.ry(o.n * 6), M.at(0, 0, 0, o.size)), mix(rgb("#559f47"), rgb("#78bb5e"), o.r), { gloss: .05, cast: false }); },
    bloom(o, x, P){
      const s = o.size; if(P.snow){ st.put(m("lump"), M.at(x, G + s * .3, o.z, s * 2.4, s * .9, s * 1.6), WHITE, { gloss: .08 }); return; }
      st.put(m("daisy"), chain(M.at(x, G - s * .8, o.z), M.rx(.75), M.ry(o.n * 6), M.at(0, 0, 0, s)), rgb(o.col), { gloss: .05, cast: false }); st.put(m("dot"), M.at(x, G - s * .88, o.z - s * .08, s * .30), BRASS, { gloss: .1, cast: false });
    },
    tall(o, x, P){
      const h = o.size, k = h * .30, t = chain(M.at(x, G, o.z), M.rz((o.n - .5) * .16 + (st.dt ? Math.sin(st.t * 1.1 + o.r * 9) * .05 : 0))), g = rgb(P.night ? "#2f7a58" : "#4c9a40"), c = P.night ? mix(rgb(o.col), rgb("#8fa3dc"), .35) : rgb(o.col); st.put(m("soft"), chain(t, M.at(0, -h * .38, 0, k * .20, h * .76, k * .20)), g, { gloss: .1 });
      for(const e of [-1, 1]) st.put(m("ball"), chain(t, M.at(e * k * .52, -h * (.32 + e * .07), 0), M.rz(e * -.55), M.at(0, 0, 0, k * .58, k * .19, k * .28)), g, { gloss: .1 });
      const d = chain(t, M.at(0, -h * .76, -k * .2), M.rx(-.22)); st.put(m("petals"), chain(d, M.at(0, 0, k * .12), M.rz(.24), M.at(0, 0, 0, k * 1.02)), mix(c, [0, 0, 0], .13), { gloss: .12 }); st.put(m("petals"), chain(d, M.at(0, 0, 0, k * .92)), c, { gloss: .15 }); st.put(m("ball"), chain(d, M.at(0, 0, -k * .08, k * .42, k * .42, k * .20)), rgb(o.eye), { kind: 5, gloss: .12 });
    }
  };

  /* ---------- the Mitzvah Tank ---------- */
  const tank = van(() => st), inHome = home(), MID = .27;      /* from its side to its middle, in seats */
  const paint = el => { const f = el._paint || (el._paint = [...el.querySelectorAll("[data-paint]")].map(e => e.getAttribute("fill"))[0] || "#dd5347"); return rgb(f); };

  /* One seat: a painted board with its letter on the side of the tank, and the edge above it in the same colour */
  function wagon(el){
    const r = st.rect(el); if(r.x > st.W * 1.3 || r.x + r.w < -st.W * .4) return;
    const sx = r.w / 100 * kr, sy = r.h / 62 * kr, X = st.wx(r.x, zr), Y = st.wy(r.y, zr), zc = zr + MID * u * kr, want = el.classList.contains("wanted"), c = want ? mix(paint(el), [1, .88, .30], .06) : paint(el), p = (x, y, z, w, h, d) => M.at(X + x * sx, Y + y * sy, zc + z * sx, w * sx, h * sy, d * sx);
    const lit = want ? .30 + .16 * Math.sin(st.t * 5) : 0;      /* the light is round it and on its rim. The board itself keeps its colour, or its white letter can't be read just when he needs it */
    if(want) for(const [y, q] of [[-34, 58], [-70, 58]]) st.puff(X + 50 * sx, Y + y * sx, zc + 18 * sx, q * sx, [1, .90, .40], .80, 3);      /* a light goes on inside */
    st.put(st.mesh("van-rim"), chain(M.at(X + 50 * sx, G, zc - 28.5 * sx), M.at(0, 0, 0, sx, sx, sx * 1.15)), want ? mix(c, [1, .86, .25], .75 + .25 * Math.sin(st.t * 5)) : mix(c, [1, 1, 1], .12), { gloss: .7, glow: lit, cast: false });
    st.put(m("pane"), p(50, 25.6, -27.6, 88, 33, 3), WHITE, { gloss: .5 }); st.put(m("pane"), p(50, 25.6, -28.6, 83, 29, 3), c, { gloss: .55, glow: lit * .2 });
    const ch = el.dataset.ch, b = BOARD;
    if(ch.length > 1){      /* its board hangs in front of all that. See wagonSvg in train.js */
      st.put(m("pane"), p(b.x, b.y, -31, b.w + 3, b.h + 3, 3), mix(c, [0, 0, 0], .34), { gloss: .4 }); st.put(m("pane"), p(b.x, b.y, -33, b.w - 1.5, b.h - 1.5, 3.4), CREAM, { gloss: .2, glow: .16 + lit * .3 });
      st.board(ch, X + b.x * sx, Y + b.y * sy, zc - 35.4 * sx, sx, sy, sits(ch, onBoard(ch)), INK, 5);
    } else st.stamp(ch, X + 50 * sx, Y + 25.8 * sy, zc - 31.5 * sx, .39 * sx, WHITE, 6);
    if(want) for(let i = 0; i < 7; i++){ const a = st.t * 1.1 + i * .9; st.puff(X + (50 + Math.cos(a) * 58) * sx, Y + (18 + Math.sin(a * 1.3) * 34) * sy, zc - 38 * sx, (8 + 4 * Math.sin(st.t * 4 + i)) * sx, [1, .97, .7], 1, 3); }
    const f = el.querySelector(".seat .friend"); if(f) st.friend(f, zc - 10 * sx);
  }

  /* ---------- the Mitzvah Train ---------- */
  const rails = loco(() => st), there = yerushalayim(() => st), HALF = .23;      /* from the front of a wagon to its middle, in wagons */
  function truck(el, turn, last){
    const r = st.rect(el); if(r.x > st.W * 1.3 || r.x + r.w < -st.W * .4) return;
    const sx = r.w / 100 * kr, sy = r.h / 62 * kr, X = st.wx(r.x, zr), Y = st.wy(r.y, zr), zc = zr + HALF * u * kr, want = el.classList.contains("wanted"), c = want ? mix(paint(el), [1, .88, .30], .06) : paint(el), ch = el.dataset.ch, nek = ch.length > 1, b = BOARD;
    const lit = want ? .30 + .16 * Math.sin(st.t * 5) : 0;      /* the light is round it and on its rim, as on the tank */
    if(want) for(const [x, q] of [[22, 46], [50, 56], [78, 46]]) st.puff(X + x * sx, Y + 14 * sy, zc + 26 * sx, q * sx, [1, .93, .45], .85, 3);
    rails.wagon(M.at(X + 50 * sx, Y + 61 * sy, zc, sx, sy, sx), { turn: turn / sx, paint: c, rim: want ? mix(c, [1, .86, .25], .75 + .25 * Math.sin(st.t * 5)) : null, glow: lit, wide: nek ? b.wheel : 25, last });
    if(nek){ const at = (z, w, h, deep) => M.at(X + b.x * sx, Y + b.y * sy, zc + z * sx, w * sx, h * sy, deep * sx);      /* its board hangs in front of all that */
      st.put(m("pane"), at(-29.5, b.w + 3, b.h + 3, 3), mix(c, [0, 0, 0], .34), { gloss: .4 }); st.put(m("pane"), at(-31.5, b.w - 1.5, b.h - 1.5, 3.4), CREAM, { gloss: .2, glow: .16 + lit * .3 }); st.board(ch, X + b.x * sx, Y + b.y * sy, zc - 33.9 * sx, sx, sy, sits(ch, onBoard(ch)), INK, 5);
    } else { const [low, big] = ch === "ל" ? [3.6, .355] : "ךןףץק".includes(ch) ? [-2.6, .355] : [0, .41]; st.stamp(ch, X + 50 * sx, Y + (24 + low) * sy, zc - 26.6 * sx, big * sx, WHITE, 6); }
    if(want) for(let i = 0; i < 7; i++){ const a = st.t * 1.1 + i * .9; st.puff(X + (50 + Math.cos(a) * 58) * sx, Y + (18 + Math.sin(a * 1.3) * 34) * sy, zc - 30 * sx, (8 + 4 * Math.sin(st.t * 4 + i)) * sx, [1, .97, .7], 1, 3); }
    const f = el.querySelector(".seat .friend"); if(f) st.friend(f, zc);
  }
  function locomotive(el, turn, P){
    const r = st.rect(el); if(r.x > st.W * 1.3 || r.x + r.w < -st.W * .3) return; const s = u / 100 * kr, up = clamp((r.h / (u * 1.2) - 1) * .8, -.08, .10);
    rails.engine(chain(M.at(st.wx(r.x + r.w / 2, zr) - 60 * s, st.wy(r.b, zr) - s * 1.5, zr + HALF * u * kr), M.at(0, 0, 0, s, s * (1 + up), s)), { turn: turn / s, night: !!P.night, calm: st.calm, t: st.t, flag: rgb("#ff8a2a") });
  }
  /* the rails on their sleepers, and the platform the letters wait on, with a yellow line along its edge */
  function track(P){
    const q = u * kr, H_ = HOURS[HOUR[world.dataset.place]] || HOURS.morning, d = HALF * q, z = zr + d, wide = st.W * st.k(z) * 1.35, near = zAt(low()), a = zr - q * PLATFORM, walk = rgb(H_.walk), n = Math.min(64, Math.ceil(wide / q / .30) + 2);
    for(let i = 0; i < n; i++) st.put(m("block"), M.at(st.cx + wrap(i * q * .30 - roll, n * q * .30), G - q * .010, z, q * .13, q * .05, q * .74), WOOD, { kind: 3, a: 1, b: 1.2, gloss: .04 });
    for(const e of [-1, 1]) st.put(m("block"), M.at(st.cx, G - q * .043, z + e * d * .92, wide * 1.6, q * .036, q * .035), IRON, { gloss: .75 });
    const x1 = pavement(near, a, walk), l = st.cx - wide, r = x1 - q * .30; if(x1 != null && r > l) st.put(m("block"), M.at((l + r) / 2, G - q * .032, a - q * .10, r - l, 1, q * .050), rgb("#ffcf3d"), { gloss: .1, cast: false });
  }
  /* the brook that runs along beside the rails, across the grass on this side. In the snow it is ice */
  function brook(P){ const top = st.cy + (G - st.cy) / st.k(zr - u * kr * STONES), y = f => zAt(top + (st.H * .985 - top) * f), a = y(.33), b = y(.57); return [(a + b) / 2, (a - b) / 2, P.snow ? 0 : 1, 0]; }
  /* The Beis Hamikdash on its mountain, over the end of the rails. It stays where it is while the country goes by, as what is far away
     does, and with every mitzvah it is nearer */
  let near = -1;
  function goal(P, dt){
    const want = +world.dataset.near || 0, { W, H } = st, wide = W > H; near = near < 0 || st.calm || want < near ? want : near + (want - near) * Math.min(1, dt * .85);
    const big = near / 3, z = zr + st.F * 2.2, k = st.k(z), w = (wide ? H * (.150 + .115 * big) : W * (.24 + .20 * big)), x = st.wx(W * (wide ? .80 : .74) - w * .10 * big, z), foot = H * (wide ? .222 : .262), base = st.wy(foot, z), S = w * k, el = world.querySelector(".goal");
    if(el){ el.style.left = st.cx + (x - st.cx) / k - w * .6 + "px"; el.style.top = foot - w * .85 + "px"; el.style.width = w * 1.2 + "px"; el.style.height = w * .95 + "px"; }
    const [col, slope] = (P.night ? ["#7089c4", "#5d76ab"] : P.snow ? ["#e4eef5", "#d0e0eb"] : { eretz: ["#d3c67e", "#b7bb6c"], autumn: ["#dcbd6a", "#c9ab56"] }[world.dataset.place] || ["#a5cb6d", "#93bf63"]).map(rgb), high = G + S * .10 - base, soil = P.night ? rgb("#a7bae6") : P.snow ? rgb("#f8fbfd") : rgb("#f0dfb0");
    for(const [a, c, e, h, tone] of [[0, .10, 1.10, 1.03, col], [-1.05, .75, 1.25, .66, slope], [1.05, .70, 1.25, .70, slope]]) st.put(m("ball"), M.at(x + a * S, G + S * .10, z + c * S, e * S, h * high, .70 * S), tone, { gloss: .02, cast: false });
    /* the way up to it */
    for(let i = 0; i < 30; i++){ const t = i / 29, a = Math.sin(.4 + t * 6.4) * (.04 + .24 * t), y = base + S * .07 + t * (G - base - S * .10), b = (G + S * .10 - y) / (1.03 * high), d = 1 - (a / 1.10) ** 2 - b * b; if(d <= 0) continue; st.put(m("ball"), M.at(x + (a + .02) * S, y, z + (.10 - .70 * Math.sqrt(d)) * S, S * (.050 + .030 * t), S * (.024 + .012 * t), S * .022), soil, { gloss: .02, cast: false }); }
    solidly("mikdash", chain(M.at(x, base + S * .055, z), M.rx(.12), M.ry(.40), M.at(0, 0, 0, S)), { far: 1, cast: false });
    const a = .55 + .35 * big + (st.calm ? 0 : .06 * Math.sin(st.t * 1.6)); const zb = z + S * 1.2, kb = st.k(zb) / k, bx = st.cx + (x - st.cx) * kb, by = st.cy + (base - S * .46 - st.cy) * kb; st.puff(bx, by, zb, S * (1.5 + .5 * big), [1, .95, .70], a, 5); st.puff(bx, by, zb - 1, S * .95, [1, .93, .62], .55 * a, 3);      /* right behind it, as he sees it */
  }
  const solidly = solids(() => st);

  /* ---------- the stop, and the road after it ----------
     The pavement (or the platform) belongs to the stop: it reaches to just outside the picture on the right, and there it has rounded
     corners. When they drive off it stays behind with the stop, and what follows is the road, with wayside.js beside it. A new row of
     seats is a new stop. gone: how far they have driven since */
  let stop = 0, here = null;
  function driving(){ const el = world.querySelector(".train"); if(el && el !== here){ here = el; stop = ride.out() ? -Infinity : roll; } return open_() || world.dataset.near === "3" ? Infinity : st.calm ? (ride.out() ? Infinity : 0) : roll - stop; }
  let gone = 0; const corner = () => st.cx + st.W * .5 * st.k(zr - u * kr * NEAR) + u * kr * 1.35 - gone;      /* where the pavement ends, out in the world */
  function pavement(near, a, walk){
    const q = u * kr, x1 = corner(), half = st.W * .5 * st.k(a), x0 = st.cx - half * 1.5; if(x1 < st.cx - half - q * .2) return null;
    const y = G - q * .030, R = Math.min(q * .60, (a - near) * .45), edge = mix(walk, [1, 1, 1], .30), dark = mix(walk, [0, 0, 0], .16), S_ = { kind: 14, gloss: .02, cast: false }, line = { gloss: 0, cast: false }, x2 = Math.max(x0 + 1, x1 - R), across = (z, h, w, d, c, o, to = x2) => st.put(m("block"), M.at((x0 + to) / 2, h, z, to - x0, w, d), c, o);
    st.put(m("ground"), M.at((x0 + x2) / 2, y, near, (x2 - x0) / 2, 1, a - near), walk, S_); st.put(m("ground"), M.at(x1 - R / 2, y, near + R, R / 2, 1, a - near - R * 2), walk, S_);
    for(const [z, turn] of [[near + R, 1], [a - R, 0]]){ st.put(m("slabs"), M.at(x1 - R, y, z, R, 1, R), walk, S_); st.put(st.mesh("rail-bend" + Math.round(R / q * 50), () => MAKE.bend(R / q)), chain(M.at(x1 - R, G - q * .018, z), M.ry(turn * H2), M.at(0, 0, 0, R, R, R)), edge, { gloss: .05 }); }
    for(const z of [near, a]) across(z, G - q * .018, q * .040, q * .055, edge, { gloss: .05 }, x2 + q * .03); st.put(m("block"), M.at(x1, G - q * .018, (near + a) / 2, q * .055, q * .040, a - near - R * 2 + q * .05), edge, { gloss: .05 });
    /* it is laid in big square stones, and they get their joints from here */
    for(const f of [.30, .56, .78]) across(near + (a - near) * f, G - q * .031, 1, q * .012, dark, line, x1);
    const g = q * .62, n = Math.min(60, Math.ceil(half * 3 / g) + 2); for(let i = 0; i < n; i++){ const x = st.cx + wrap(i * g - roll, n * g), in_ = x > x1 - R ? R - Math.sqrt(Math.max(0, R * R - (x - x1 + R) ** 2)) : 0; if(x < x1 - q * .06) st.put(m("block"), M.at(x, G - q * .031, (near + a) / 2, q * .012, 1, a - near - in_ * 2), dark, line); }
    return x1;
  }
  function road(P){
    const q = u * kr, H_ = HOURS[HOUR[world.dataset.place]] || HOURS.morning, a = zr - q * NEAR, e = zr - q * EDGE, b = zr + q * FAR, c = zr + q * WALK, wide = st.W * st.k(c) * 1.4, walk = rgb(H_.walk), edge = mix(walk, [1, 1, 1], .30), tar = rgb(H_.road), paint = P.snow ? mix(tar, WHITE, .55) : P.night ? [.80, .82, .90] : [.98, .97, .92], flat = { gloss: 0, cast: false };
    const across = z => (z - e) / (b - e), strip = (z, d, col) => st.put(m("block"), M.at(st.cx, G - 1.4, z, wide * 2, 1, d), col, flat);
    st.put(m("ground"), M.at(st.cx, G - .8, e, wide, 1, b - e), tar, { kind: 26, a: across(zr + q * .27), b: across(zr + q * (MIDDLE + FAR) / 2), gloss: .06, cast: false }); st.put(m("ground"), M.at(st.cx, G - q * .030, b, wide, 1, c - b), walk, { kind: 14, gloss: .02, cast: false });
    st.put(m("block"), M.at(st.cx, G - q * .018, b, wide * 2, q * .040, q * .055), edge, { gloss: .05 }); strip(zr - q * .60, q * .038, paint); strip(b - q * .10, q * .030, paint);
    /* the line down the middle, and the joints of the sidewalk over there */
    const g = q * .62, n = Math.min(64, Math.ceil(wide / q / .62) + 2); for(let i = 0; i < n; i++){ const x = st.cx + wrap(i * g - roll, n * g); st.put(m("block"), M.at(x, G - 1.6, zr + q * MIDDLE, q * .34, 1, q * .040), [1, .93, .62], flat); st.put(m("block"), M.at(x, G - q * .031, (b + c) / 2, q * .012, 1, c - b), mix(walk, [0, 0, 0], .16), flat); }
    /* the edge of the grass, from the end of the pavement on. And across the road there, a place to cross */
    const x1 = pavement(zAt(low()), a, walk) ?? -Infinity, from = Math.max(x1 - q * .30, st.cx - wide), to = st.cx + wide; if(to > from) st.put(m("block"), M.at((from + to) / 2, G - q * .016, e, to - from, q * .036, q * .060), edge, { gloss: .05 });
    if(x1 > st.cx - wide - q) for(let z = a + q * .10; z < b - q * .16; z += q * .215) st.put(m("block"), M.at(x1 - q * .94, G - 1.7, z + q * .055, q * .70, 1, q * .11), paint, flat);
    /* the street lamps over there. In the evening they are lit */
    const far = q * 6.3, k = Math.ceil(wide * 2 / far) + 1, zl = b + q * .17, tall_ = q * 2.45; for(let i = 0; i < k; i++){ const x = st.cx + wrap(i * far + q * 2.6 - roll, k * far); if(Math.abs(x - st.cx) > st.W * st.k(zl) * .6) continue; const T = chain(M.at(x, G - q * .03, zl), M.at(0, 0, 0, tall_));
      st.put(m("lamp"), T, LAMP, { gloss: .4 }); st.put(m("hat"), T, LAMP, { gloss: .4 }); st.put(m("ball"), chain(T, M.at(0, -.897, 0, .052, .054, .052)), P.night ? [1, .90, .62] : [.98, .97, .92], { gloss: .5, glow: P.night ? 1 : .25, cast: false }); if(P.night){ st.puff(x, G - tall_ * .90, zl - q * .2, q * .62, [1, .86, .48], .60, 3); } }
  }

  /* The picture goes pale for a moment, and then they are in the home, or on the road again. */
  let veil = 0, inside = false;
  function curtain(dt){
    const want = world.classList.contains("inside"); if(want !== inside){ veil += dt * 5; if(veil >= 1 || !dt){ veil = 1; inside = want; } } else veil = Math.max(0, veil - dt * 4.2);
    const o = veil > 0 ? (1 - veil).toFixed(3) : ""; if(st.canvas.style.opacity !== o) { st.canvas.style.opacity = o; world.classList.toggle("dim", !!o); }
  }

  const age = el => { if(!seenAt.has(el)) seenAt.set(el, { t: st.t, roll }); return seenAt.get(el); };
  let was = null, jog = 0;
  function riders(P){
    const el = world.querySelector(".train"); if(!el){ was = null; return; }
    if(byRail()){ const turn = roll + st.rect(el).x * kr, all = [...el.children]; if(el.style.visibility !== "hidden") all.forEach((e, i) => e.classList.contains("engine") ? locomotive(e, turn, P) : truck(e, turn, i === 0)); for(const p of world.querySelectorAll(".treat .pic")) pictured(st, thing, p, 0); return; }
    const t = st.rect(el), seats = [...el.querySelectorAll(".wagon")], n = seats.length, turn = roll + t.x * kr, s = u / 100 * kr, cab = st.rect(el.querySelector(".engine")), up = clamp((cab.h / (u * 1.2) - 1) * .5, -.06, .06), moved = was == null ? 0 : Math.abs(turn - was); was = turn; jog = jog * .9 + Math.min(1, moved / (u * .02 + .01)) * .1;
    const shake = st.calm ? 0 : Math.abs(Math.sin(st.t * 15)) * 1.3 * jog; tank(chain(M.at(st.wx(t.x + n * u, zr), G - shake * s, zr + MID * u * kr), M.at(0, 0, 0, s, s * (1 + up), s)), { n, tall: true, turn: turn / (14 * s), night: !!P.night, sign: true, calm: st.calm, t: st.t, flag: rgb("#ff8a2a") });
    for(let i = 0; i <= n; i++) st.touch(st.wx(t.x + (i + .5) * u, zr), G - 1.5, zr + MID * u * kr, u * kr * .62, .34);
    for(const w of seats) wagon(w);
    /* what she has just said it is for, over its head */
    for(const p of world.querySelectorAll(".treat .pic")) pictured(st, thing, p, 0);
  }
  /* light springing up where he touched, in a home and in front of the Beis Hamikdash */
  function glints(){
    for(const el of world.querySelectorAll(".glint")){
      const r = st.rect(el), T = clamp((st.t - age(el).t) / 1.1, 0, 1); if(T >= 1) continue;
      const z = -st.F * .35, k = st.k(z), x = st.wx(r.cx, z), y = st.wy(r.cy, z), R = Math.min(st.W, st.H, 620) * .17 * k, go = 1 - (1 - T) ** 3, a = Math.min(1, (1 - T) * 1.8);
      st.puff(x, y, z + 1, R * (.75 + .6 * go), [1, .93, .60], a, 3); st.puff(x, y, z + .5, R * (.42 - .2 * go), [1, 1, .92], a, 3);
      if(!st.calm) for(let i = 0; i < 10; i++){ const an = i * .628 + r.cx, d = R * (.22 + go * (.66 + (i * 7 % 5) * .09)), X = x + Math.cos(an) * d, Y = y + Math.sin(an) * d * .9 + T * T * R * .4, q = R * (.24 + (i % 3) * .07) * (1 - T * .45); st.puff(X, Y, z, q, [1, .80, .22], a, 3); st.puff(X, Y, z - .5, q * .48, [1, 1, .86], a, 3); }
    }
  }
  function puffs(){
    for(const el of world.querySelectorAll(".puff")){
      if(byRail()){ const r = st.rect(el), g = clamp((st.t - age(el).t) / 1.3, 0, 1), z = zr + HALF * u * kr, k = r.w / 2 * kr * 1.15, x = st.wx(r.cx, z), y = st.wy(r.cy, z), a = .95 * Math.min(1, (1 - g) * 1.6); for(const [p, q, j] of [[0, 0, 1], [.5, .2, .72], [-.48, .26, .74], [.1, -.46, .68]]) st.puff(x + p * k, y + q * k, z + j, k * j, [1, 1, 1], a * .8); continue; }
      const r = st.rect(el), g = clamp((st.t - age(el).t) / 1.3, 0, 1), z = zr + MID * u * kr, k = r.w / 2 * kr * 1.35, x = st.wx(r.cx, z) - g * u * kr * .5, y = st.wy(r.cy, z), a = .9 * Math.min(1, (1 - g) * 1.4);
      for(const [p, q, j] of [[0, 0, 1], [.55, .25, .7], [-.5, .3, .74], [.1, -.5, .66]]) st.puff(x + p * k, y + q * k, z + j, k * j, [.93, .90, .86], a * .6);
    }
  }
  /* the colours of what stands beside the road, once for each place */
  const BESIDE = new Map(), beside = P => BESIDE.get(P) || (BESIDE.set(P, { snow: P.snow, night: P.night, flowers: P.bloom.map(rgb), leaf: P.tree.map(rgb), bush: (P.bush || P.tree).map(rgb), tuft: mix(rgb(P.ground[0]), rgb(P.ground[1]), .8) }), BESIDE.get(P));
  const y0 = (el, z) => st.wy(el.offsetTop + el.offsetHeight, z);
  const tint = el => { const h = /hsl\((\d+) (\d+)% (\d+)%/.exec(el.innerHTML); return h ? hsl(+h[1], h[2] / 100, h[3] / 100) : [1, .7, .7]; };

  return {
    size(s){ st = s; made = ""; },
    frame(s, dt){
      st = s;
      const P = PLACE[world.dataset.place] || PLACE.meadow, W = st.W, H = st.H, first = world.querySelector(".wagon"), rail = H * .52;
      if(first) u = first.offsetWidth || u;
      st.F = Math.hypot(W, H) * .60; st.cx = W * .5 + Math.sin(st.t * .23) * W * .02 * (st.calm ? 0 : 1); st.cy = H * .275; G = H * 1.04;
      kr = (G - st.cy) / (rail - st.cy + u * .055); zr = (kr - 1) * st.F;
      const wait = world.querySelector(".waiting"); if(wait){ foot = wait.offsetTop + wait.offsetHeight; tall = wait.offsetHeight; }
      const rides = byRail(); if(made !== (rides ? "train" : "") + world.dataset.place + W + "x" + H + "/" + Math.round(foot)) plant(world.dataset.place in PLACE ? world.dataset.place : "meadow");
      roll += ride.rate() * ride.speed() * ride.fast() * kr * dt;

      st.sky = P.sky.map(rgb); st.stars = P.night ? 1 : 0; st.sunC = P.sunC; st.skyC = P.skyC; st.gndC = P.gndC; st.sun = [-.50, -.78, -.38];
      st.fog = [...rgb(P.sky[2]), 1]; st.fogAt = [.16 / st.F, zr + st.F * .6]; st.unit = u * kr * .8; st.soft = 1.3;
      const orb = st.rect(world.querySelector(".sunny")); st.orb = [orb.cx, orb.cy, orb.w * .42, 0]; st.orbC = rgb(P.night ? "#fff3cf" : "#ffe27a");
      st.look = { c: [st.cx, G - u * kr * .5, zr * .72], w: W * kr * .62, h: st.F * 1.7, d: st.F * 5 };
      const D = HALF * u * kr; st.ground = { a: rgb(P.ground[0]), b: rgb(P.ground[1]), track: rides ? [zr + D, D * 2.1, 0, 0] : [-1e6, 1, 0, 0], roll, sea: 0, brook: rides ? brook(P) : null, water: rgb(WATER[world.dataset.place] || WATER.meadow) };

      curtain(dt);
      if(inside){ (world.querySelector(".arrived") ? there : inHome)(st, world); return glints(); }
      st.put(m("ground"), M.at(st.cx, G, -st.F * .6, st.F * 90, 1, st.F * 78), [1, 1, 1], { kind: 1, gloss: .02, cast: false });
      for(const o of things) DRAW[o.what](o, st.cx + wrap(o.at * o.wide - roll, o.wide), P);
      for(const el of world.querySelectorAll(".cloud")){
        const r = st.rect(el), z = zr + st.F * 2.2, k = r.w * st.k(z), x = st.wx(r.cx, z), y = st.wy(r.cy, z), c = P.night ? [.62, .68, .90] : [1, 1, 1];
        for(const [a, b, q] of [[-.36, .06, .20], [-.13, -.10, .28], [.14, -.03, .24], [.36, .08, .17], [.02, .10, .24]]) st.put(m("cloud"), M.at(x + a * k, y + b * k, z + q * k * .3, q * k, q * k * .82, q * k * .8), c, { gloss: 0, glow: .34, cast: false });
      }
      gone = driving(); if(rides){ goal(P, dt); track(P); } else { near = -1; road(P); }
      side.draw(roll, corner(), beside(P));
      riders(P);
      const seat = zr + (rides ? HALF : MID - .10) * u * kr;
      for(const el of world.querySelectorAll(".waiting")){
        const y = Math.min(H * 1.02, el.offsetTop + el.offsetHeight * stands(el.firstElementChild?.dataset.ch || "א")), z0 = st.F * Math.max(.02, (G - st.cy) / (y - st.cy) - 1);
        const a = el.style.zIndex && el.getAnimations ? el.getAnimations().find(a => a.effect && a.effect.getComputedTiming().duration === 720) : null, p = a ? a.effect.getComputedTiming().progress || 0 : 0;
        const f = el.firstElementChild; if(f) st.friend(f, z0 + (seat - z0) * p, a ? {} : { on: G });
        if(el.classList.contains("called")){       /* this one: a light behind it */
          const w = el.offsetWidth, z = z0 + w * .32, x = st.wx(el.offsetLeft + w / 2, z), Q = w * st.k(z);
          for(const [dy, q] of [[-.98, .92], [-.80, .92]]) st.puff(x, y0(el, z) + dy * Q, z, Q * q, [1, .93, .45], .95, 3);
        }
      }
      for(const el of world.querySelectorAll(".flower")){
        const w = age(el); if(!w.z){ const x = parseFloat(el.style.left), y = parseFloat(el.style.top); w.z = st.F * Math.max(.02, (G - st.cy) / (Math.min(H * .985, y + 14) - st.cy) - 1); w.x = st.wx(x, w.z); w.c = tint(el); }
        const k = clamp((st.t - w.t) * 3.4, 0, 1), up = st.calm ? 1 : 1 + Math.sin(k * 3.14) * .3 * (1 - k) - (1 - k) ** 3, s = 23 * st.k(w.z) * up, x = w.x - (roll - w.roll); if(up <= 0) continue;
        st.put(m("block"), M.at(x, G - s * .75, w.z, s * .10, s * 1.5, s * .10), rgb("#4f9d4b")); const h = chain(M.at(x, G - s * 1.65, w.z), M.rz(Math.sin(st.t * 1.7 + w.x) * .08), M.rx(1.12));
        st.put(m("daisy"), chain(h, M.at(0, 0, 0, s * .92)), w.c, { gloss: .1 }); st.put(m("ball"), chain(h, M.at(0, -s * .10, 0, s * .30, s * .20, s * .30)), BRASS, { gloss: .2 });
      }
      for(const el of world.querySelectorAll(".balloon")){
        const r = st.rect(el), z = zr * .55, k = r.w / 60 * st.k(z), x = st.wx(r.x, z), y = st.wy(r.y, z), c = tint(el); if(r.w < 1) continue;
        st.put(m("egg"), M.at(x + 30 * k, y + 31 * k, z, 25 * k), c, { gloss: .95 }); st.put(m("cone"), M.at(x + 30 * k, y + 67 * k, z, 4.5 * k, 7 * k, 4.5 * k), c, { gloss: .5 }); st.put(m("string"), M.at(x + 30 * k, y + 66 * k, z, 24 * k), WHITE, { glow: .5 });
      }
      puffs();
      for(const el of world.querySelectorAll(".rain")){ const r = st.rect(el), z = zr + st.F * .5, k = st.k(z), o = age(el); if(o.y == null) o.y = r.y; if(r.y > o.y + 2) st.puff(st.wx(r.cx, z), st.wy(r.cy, z), z, 4.2 * k, rgb("#6fb9e4"), .9, 2, 2.3); }

      /* snow, fireflies and leaves keep behind the train, never in front of a letter: beside one, a flake is a dot too many */
      const past = zr + u * kr * .7;
      if(P.snow && !st.calm) for(let i = 0; i < 70; i++){ const q = dice(i + 3), z = past + st.F * q() * 4, k = st.k(z), wide = W * k * 1.1, fall = H * k * .9; const y = ((q() + st.t * (.07 + q() * .04)) % 1) * fall; st.puff(st.cx + wrap(q() * wide - roll + Math.sin(st.t * .9 + i) * 20 * k, wide), st.wy(0, z) + y, z, (1.6 + q() * 2.2) * Math.sqrt(k) * 1.5, [1, 1, 1], .95, 2); }
      if(P.night) for(let i = 0; i < 16; i++){ const q = dice(i + 9), z = past + zr * q(), k = st.k(z), wide = W * k * 1.1; st.puff(st.cx + wrap(q() * wide - roll + Math.sin(st.t * .5 + i) * 60 * k, wide), G - u * kr * (.15 + q() * .8 + .12 * Math.sin(st.t * .8 + i * 2)), z, 9 * k, [1, .92, .5], .5 + .45 * Math.sin(st.t * 1.4 + i * 1.7), 3); }
      if(world.dataset.place === "autumn" && !st.calm) for(let i = 0; i < 22; i++){ const q = dice(i + 21), z = past + st.F * q() * 3, k = st.k(z), wide = W * k * 1.1, y = ((q() + st.t * (.06 + q() * .04)) % 1) * (G - st.wy(0, z)); st.put(m("dot"), chain(M.at(st.cx + wrap(q() * wide - roll + Math.sin(st.t + i) * 40 * k, wide), st.wy(0, z) + y, z), M.rx(st.t * 1.3 + i), M.rz(st.t + i * 2), M.at(0, 0, 0, 5.5 * k, 1 * k, 3.6 * k)), rgb(P.tree[i % 2]), { gloss: .05, cast: false }); }
    }
  };
}
