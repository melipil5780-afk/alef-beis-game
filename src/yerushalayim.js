/* They are there. The Mitzvah Train has come to Yerushalayim, and the letters dance in front of the Beis Hamikdash.
 *
 * We come nearer and round to the front of it, its golden gates open, and light goes out from it over everything. It reads the page
 * and nothing else, like rail.js: `.arrived` is there from the moment they come, and the letters are `.guest`. train.js is the game.
 *
 * We look down on it a little, as at the big model of it. So the whole of the ground is tilted towards us, and
 * a letter stands on that: `floor` says how far away a point on the page is.
 */
import { M, chain, shape, rgb, mix, clamp, dice } from "./stage.js";
import { things as solids, parts } from "./things.js";

const AMAH = 1 / 150, H2 = Math.PI / 2, STONE = rgb("#efe0c0"), WHITE = rgb("#f3eee3"), GOLD = rgb("#f7c23c"), LIGHT = rgb("#ffdf94");
const ease = t => 1 - (1 - t) ** 3;
/* a few little stone houses close together, some with a round roof, and the lights in them */
const town = lights => () => { const r = dice(41), list = []; for(let i = 0; i < 15; i++){ const x = (i % 5 - 2) * 17 + r() * 8, z = (i / 5 | 0) * 17 + r() * 8, w = 10 + r() * 6, h = 8 + r() * 9, d = 10 + r() * 5, up = z * .16, round = r() > .55; if(lights){ for(const e of [-1, 1]) list.push([shape.box(1, 1, 1, .02, 1, false), M.at(x + e * w * .22, -up - h * .55, z - d / 2 - .1, 1.9, 2.8, .4)]); list.push([shape.box(1, 1, 1, .02, 1, false), M.at(x - w / 2 - .1, -up - h * .5, z, .4, 2.8, 2)]); } else { list.push([shape.box(1, 1, 1, .02, 1, false), M.at(x, -up - h / 2 + 3, z, w, h + 6, d)]); if(round) list.push([shape.ball(5), M.at(x, -up - h, z, w * .36, w * .34, w * .36)]); else list.push([shape.box(1, 1, 1, .02, 1, false), M.at(x, -up - h - .4, z, w + 1.2, 1.2, d + 1.2)]); } } return shape.join(list); };
const MAKE = { town: town(false), lights: town(true), hill: () => shape.ball(16), tall: () => shape.spin([[0, 0], [.30, -.04], [.46, -.22], [.44, -.50], [.26, -.82], [0, -1]], 10, .3), round: () => shape.ball(8, p => p.map(v => v * (1 + .10 * Math.sin(p[0] * 5 + 1) * Math.cos(p[1] * 4 + p[2] * 5)))) };

export function yerushalayim(S){
  let st; const thing = solids(() => st), build = parts(() => st), since = new WeakMap(), m = n => st.mesh("yer-" + n, MAKE[n]);
  return function frame(s, world){
    st = s; const { W, H } = st, wide = W > H, el = world.querySelector(".arrived"); if(el && !since.has(el)) since.set(el, performance.now());
    const T = st.calm || !el ? 99 : (performance.now() - since.get(el)) / 1000, come = ease(clamp(T / 5, 0, 1)), K = Math.min(W * .62, H * .43) * (.80 + .20 * come), turn = .60 - .40 * come + (st.calm ? 0 : Math.sin(T * .35) * .02), tilt = .40;
    st.F = Math.max(W, H) * 1.5; st.cx = W / 2; st.cy = H * .5; const x0 = W * .5, y0 = H * (wide ? .515 : .475), at = chain(M.at(x0, y0, 0), M.rx(tilt), M.ry(turn), M.at(0, 0, 0, K)), on = build(chain(at, M.at(0, 0, 0, AMAH)));
    const c = Math.cos(tilt), q = Math.sin(tilt), floor = y => st.F * (((y0 - st.cy) * c + st.F * q) / ((y - st.cy) * c + st.F * q) - 1);
    st.stars = 0; st.orb = [0, 0, 0, 0]; st.sky = ["#5f93e6", "#a9c9f6", "#ffe3ad"].map(rgb); st.skyline = H * (wide ? .20 : .27); st.fog = [1, .93, .78, 1]; st.fogAt = [.55 / st.F, K * .9]; st.unit = K * .14; st.soft = 1; st.sun = [-.46, -.70, -.54]; st.sunC = [1.10, .97, .76]; st.skyC = [.50, .55, .64]; st.gndC = [.44, .39, .30];
    st.look = { c: [x0, H * .52, 0], w: Math.max(K * 1.1, W * .52), h: H * .56, d: K * 6 }; st.ground = { a: STONE, b: STONE, track: [-1e6, 1, 0, 0], roll: 0, sea: 0 };

    /* the mountain it stands on, paved with big stones, and the pillars along the far side of it */
    on("mkflat", M.at(0, 2, -140, 760, 4, 700), rgb("#eaddc2"), { kind: 24, a: 58, b: 53, gloss: .08, cast: false }); const far = 178;
    on("mkflat", M.at(0, -20, far + 13, 760, 40, 2), rgb("#dccaa4"), { kind: 22, a: 80, b: 10, gloss: .05, cast: false }); on("sharp", M.at(0, -31, far + 4, 760, 3, 24), WHITE, { gloss: .1 }); on("mkflat", M.at(0, -28.4, far - 8, 760, 1.4, .6), GOLD, { gloss: .8, glow: .2, cast: false });
    for(let i = 0; i < 46; i++){ const x = (i - 22.5) * 15; on("rod", M.at(x, 0, far - 5, 3.4, 26, 3.4), WHITE, { gloss: .25 }); on("mkflat", M.at(x, -27, far - 5, 5, 3.4, 5), GOLD, { gloss: .8, glow: .16, cast: false }); }
    /* the hills round about Yerushalayim, with houses and trees on them */
    const put = (n, x, y, z, a, b, d, col, o) => st.put(m(n), chain(at, M.at(0, 0, 0, AMAH), M.at(x, y, z, a, b, d)), col, { cast: false, ...o });
    for(const [x, z, w, h, col] of [[-430, 400, 300, 80, "#b9bd78"], [-150, 440, 300, 98, "#a9b36c"], [170, 420, 300, 84, "#b7ba74"], [460, 400, 300, 78, "#abb26b"], [-700, 380, 300, 74, "#a9b06a"], [720, 380, 300, 74, "#b7ba74"]]) put("hill", x, 34, z, w, h, 170, rgb(col), { kind: 10, a: 8, b: 9, gloss: .02 });
    for(const [x, y, z, k, a] of [[-330, 4, 268, 1.25, .1], [-210, 2, 262, 1.1, -.1], [-90, 4, 270, 1.2, .05], [40, 4, 268, 1.15, 0], [165, 2, 262, 1.2, -.08], [290, 4, 268, 1.15, .08], [-270, -30, 340, 1.2, 0], [-140, -36, 350, 1.2, .1], [110, -36, 350, 1.2, -.05], [240, -30, 345, 1.2, .05], [-20, -44, 380, 1.2, 0]]) for(const [n, col, o] of [["town", rgb("#f1e3c4"), { kind: 8, gloss: .04 }], ["lights", LIGHT, { glow: .6, gloss: 0 }]]) st.put(m(n), chain(at, M.at(0, 0, 0, AMAH), M.at(x, y, z), M.ry(a), M.at(0, 0, 0, k)), col, { ...o, cast: false });
    { const r = dice(12); for(let i = 0; i < 46; i++){ const x = (i / 46 - .5) * 760 + r() * 14, z = 250 + r() * 150, y = -Math.max(0, z - 250) * .22, k = 15 + r() * 12; if(i % 3) put("round", x, y - k * .5, z, k * .52, k * .46, k * .52, rgb(i % 2 ? "#7f9a58" : "#8fa866"), { kind: 5, gloss: .04 }); else put("tall", x, y, z, k * .62, k * 1.9, k * .62, rgb("#4f7d4a"), { kind: 5, gloss: .04 }); } }
    /* No tree stands on the mountain: that is not allowed there (Devarim 16:21). Round about it goes the soreg, a low fence (Middos 2:3) */
    { const X = 97, Z0 = -196, Z1 = 146, F = rgb("#f6f0e2"), side = (x0, z0, x1, z1, n) => { const long = Math.hypot(x1 - x0, z1 - z0), along = Math.abs(z1 - z0) > 1; for(const [y, h] of [[-5.4, 1.2], [-2.6, 2.4]]) on("mkbox", M.at((x0 + x1) / 2, y, (z0 + z1) / 2, along ? 1.6 : long, h, along ? long : 1.6), F, { gloss: .1 }); for(let i = 0; i <= n; i++){ const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; on("rod", M.at(x, 0, z, 3, 8, 3), F, { gloss: .1 }); on("ball", M.at(x, -8.6, z, 1.9), F, { gloss: .1 }); } }; side(-X, Z0, -15, Z0, 6); side(15, Z0, X, Z0, 6); for(const e of [-1, 1]) side(e * X, Z0, e * X, Z1, 20); }

    thing("mikdash", at, { open: clamp((T - 1.1) / 1.6, 0, 1), out: 1 });

    /* light, going out from it to all the world */
    const lit = clamp((T - .4) / 2.6, 0, 1), z = K * 1.5, k = st.k(z), up = y0 - K * .74, big = Math.hypot(W, H) * .62 * k; st.puff(st.wx(x0, z), st.wy(up, z), z, big * (.75 + .25 * lit), [1, .96, .74], .70 * lit, 5); st.puff(st.wx(x0, z), st.wy(up, z), z - 1, K * .95 * k, [1, .93, .62], .62 * (.35 + .65 * lit), 3);
    if(!st.calm) for(let i = 0; i < 26; i++){ const r = dice(i + 5), t = (T * (.10 + r() * .08) + r()) % 1, a = r() * 6.28, d = K * (.25 + t * .95), zz = -K * .5; st.puff(st.wx(x0 + Math.cos(a) * d * (wide ? 1.3 : .8), zz), st.wy(y0 - K * .35 + Math.sin(a) * d * .7 - t * K * .2, zz), zz, K * (.008 + r() * .012) * st.k(zz), [1, .95, .66], Math.sin(t * 3.14) * lit, 3); }
    for(const g of world.querySelectorAll(".guest")){ const f = g.querySelector(".friend"); if(!f) continue; const r = st.rect(g), foot = +g.dataset.foot || r.b; st.friend(f, floor(Math.min(H * 1.02, foot - r.h * .03)), {}); }
  };
}
