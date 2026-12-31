/* What goes by on this side of the road, once the Mitzvah Tank or the Mitzvah Train has left the stop.
 *
 * Where the letters wait there is a pavement, or a platform (rail.js). It belongs to the stop, so it stays behind when they
 * drive off, and here is what comes after it: for the tank a lawn with flower beds, bushes, a white fence and a bench, and for the
 * train open country, with sheep and a brook that runs along beside the rails.
 *
 * All of it is low. While they drive he is listening to the letters being called, and looking at the one that jumps, so nothing here
 * comes up as high as the wheels, nothing is ever in front of a letter, and nothing asks to be touched.
 *
 * lay() decides what stands where, and draw() puts it down. How far they have gone is all that changes from one moment to the next.
 */
import { M, chain, shape, rgb, mix, dice } from "./stage.js";
import { kit } from "./land.js";

const H2 = Math.PI / 2, WHITE = [.97, .97, .96], WOOD = rgb("#a9764a"), BARK = rgb("#8a6440"), IRON = rgb("#6d7580"), RED = rgb("#e2483d"), YELLOW = rgb("#ffce3f"), GOLDEN = rgb("#e6d3a6"), REED = rgb("#7a4c2a"), SABRA = ["#6f9f58", "#83b167", "#5f8f4e"].map(rgb);
const MAKE = {
  hydrant: () => shape.spin([[.32, 0], [.32, -.07], [.21, -.09], [.20, -.52], [.26, -.54], [.26, -.61], [.21, -.63], [.17, -.74], [.07, -.81], [.06, -.88], [0, -.89]], 20, .6),
  stalk: () => shape.spin([[.5, 0], [.36, -1], [0, -1.02]], 6),
  pad: () => shape.ball(8, p => [p[0] * (1 - p[1] * .10), p[1], p[2]])
};
/* What goes by: how far along the way it is (in seats, and after LONG of them it begins again), what it is, and how far down the grass
   it stands: 0 is right by the road, 1 the bottom of the screen. Things that belong together are together: a long fence with flower
   beds in front of it, a bench between two bushes */
export const LONG = 24;
const TANK = [[0, "fence", .15], [.5, "bed", .42], [2.184, "fence", .15], [3.1, "bed", .48], [4.368, "fence", .15], [5.5, "bushes", .40], [7.3, "bench", .30], [8.5, "bushes", .24], [9.8, "ducks", .62], [11.1, "stones", .26], [12.2, "bed", .56], [13.3, "hydrant", .12], [14.4, "bushes", .30], [15.9, "bed", .44], [17.4, "fence", .15], [18.4, "bushes", .46], [19.584, "fence", .15], [20.9, "stones", .60], [22.4, "bed", .34]];
/* the brook is at .33 to .57 (rail.js) */
const TRAIN = [[0, "fence", .07], [1.2, "flock", .74], [2.184, "fence", .07], [3.3, "reeds", .31], [4.8, "flock", .13], [5.7, "bed", .72], [7.3, "bushes", .11], [7.6, "swim", .45], [8.6, "stones", .64], [9.7, "reeds", .61], [10.8, "bed", .12], [12.2, "flock", .73], [13.6, "stones", .30], [14.4, "fence", .07], [15.5, "bed", .76], [16.584, "fence", .07], [17.7, "reeds", .31], [18.9, "swim", .45], [20.3, "bushes", .70], [21.6, "flock", .12], [22.9, "reeds", .61]];
/* and what stands there instead in another place or at another time of the year: the first one, the next one, and round again */
const INSTEAD = {
  eretz: { fence: ["wall"], bushes: ["sabra"], ducks: ["stones"], hydrant: ["sabra"] }, autumn: { bed: ["pile", "bed"], reeds: ["reeds", "bale"] }, night: { ducks: ["stones"], swim: [], flock: ["flock", "bushes"] },
  snow: { bed: ["bushes", "stones"], ducks: ["snowman"], swim: [], reeds: ["stones", "bushes"], flock: ["snowman", "flock"] }
};
export function plan(place, train){ const swap = INSTEAD[place] || {}, n = {}; return (train ? TRAIN : TANK).map(([x, what, f]) => { const to = swap[what]; if(!to) return [x, what, f]; const i = n[what] = (n[what] ?? -1) + 1; return [x, to[i % to.length], f]; }).filter(t => t[1]); }
/* how long each is when it is as big as it would be next to the tank, and how high (both in seats) */
export const SIZE = { fence: [2.3, .42], wall: [2.3, .36], bed: [1.05, .27], bushes: [1.25, .42], ducks: [1.0, .30], hydrant: [.34, .42], bench: [1.0, .44], stones: [.62, .16], sabra: [.66, .46], pile: [.90, .30], snowman: [.50, .72], flock: [1.35, .46], reeds: [.62, .52], bale: [.95, .42], swim: [1.0, .22] };
export const WATER = { meadow: "#3f9fd6", eretz: "#3fa3c4", autumn: "#4b93b4", night: "#2b5596", snow: "#c4dcec" };

export function wayside(S){
  const { m: soil, rail, GROW, sheep, duck } = kit(S), m = n => S().mesh("way-" + n, MAKE[n]);
  let list = [], G = 0;
  /* q: how wide a seat is; edge: where the road ends on this side; G: the ground. All as in rail.js */
  function lay({ place, train, q, edge, ground }){
    const st = S(), zAt = y => st.F * ((ground - st.cy) / (y - st.cy) - 1); G = ground; list = [];
    const top = st.cy + (G - st.cy) / st.k(edge), room = st.H * .985 - top;
    plan(place, train).forEach(([x, what, f], i) => { const z = zAt(top + room * f), [w, h] = SIZE[what], s = Math.min(1, f * room * .92 * st.k(z) / (q * h)), long = what === "fence" || what === "wall" /* these go on in the next piece, so they may be lower but not shorter */; list.push({ what, z, size: long ? q : q * s, tall: s, half: q * (long ? 1 : s) * w / 2, wide: q * LONG, at: x / LONG, no: i, r: dice(400 + i * 13)() }); });
    /* grass and small flowers between them, but not in the water */
    for(let i = 0, n = st.W > st.H ? 76 : 46; i < n; i++){ const r = dice(900 + i * 17), f = .05 + .90 * ((i * .618) % 1), z = zAt(top + room * f), flower = i % 3 === 0; if(train && f > .27 && f < .64) continue; list.push({ what: flower ? "bloom" : "tuft", z, size: q * (flower ? 1.25 : 1.5) * (.8 + .4 * r()), half: 0, wide: st.W * st.k(z) * 1.5, at: r(), no: i, r: r(), n: r() }); }
  }
  const lump = (T, x, y, z, w, h, d, c) => S().put(soil("lump"), chain(T, M.at(x, -y, z, w, h, d)), c, { kind: 5, gloss: .05 });
  /* small flowers all over the side of a bush that looks at us: a spiral, so no two are ever next to each other like a pair of eyes */
  function blossom(T, x, y, z, w, h, d, c, n){ for(let i = 0; i < n; i++){ const up = .92 - i / n * 1.05, r = Math.sqrt(Math.max(0, 1 - up * up)), a = -H2 + ((i * .618) % 1 - .5) * 2.5, X = Math.cos(a) * r, Z = Math.sin(a) * r; S().put(rail("daisy"), chain(T, M.at(x + X * w * 1.07, -y - up * h * 1.07, z + Z * d * 1.07), M.ry(-X * 1.1), M.rx(1.45 - up * 1.1), M.at(0, 0, 0, .036)), c, { gloss: .1, cast: false }); } }
  const DRAW = {
    tuft(o, x, P){ if(P.snow && o.no % 2) return; GROW.tuft({ x, z: o.z, s: o.size, r: o.r, n: o.n, col: P.tuft }, G); },
    bloom(o, x, P){ if(P.snow) return; GROW.bloom({ x, z: o.z, s: o.size, c: o.no, n: o.n, col: P.flowers[o.no % 3] }, G); },
    /* a flower bed: low green, and flowers of two colours all over it */
    bed(o, x, P){
      const T = chain(M.at(x, G, o.z), M.at(0, 0, 0, o.size)), r = dice(50 + o.no * 9), a = P.flowers[o.no % 3], b = P.flowers[(o.no + 1) % 3]; S().touch(x, G - 2, o.z, o.size * .62, .26);
      for(const [p, w, h, d] of [[-.36, .20, .13, .02], [-.12, .24, .17, -.04], [.14, .24, .18, .03], [.37, .20, .13, -.02]]) lump(T, p, h * .30, d, w, h, .19, P.bush[o.no % 2]);
      for(let i = 0; i < 24; i++){ const p = -.50 + ((i * .618) % 1), over = Math.max(0, 1 - (p / .60) ** 2), z = -.17 + .30 * r(), y = (.05 + .19 * over) * (.72 + .28 * (z + .17) / .30), s = .044 + .014 * r(); S().put(rail("daisy"), chain(T, M.at(p, -y, z), M.rx(.72), M.ry(i * 1.3), M.at(0, 0, 0, s)), i % 2 ? a : b, { gloss: .08, cast: false }); S().put(soil("dot"), chain(T, M.at(p, -y - s * .16, z - s * .22, s * .34)), i % 2 && o.no % 2 ? WHITE : YELLOW, { gloss: .1, cast: false }); }
    },
    bushes(o, x, P){
      const T = chain(M.at(x, G, o.z), M.at(0, 0, 0, o.size)); S().touch(x, G - 2, o.z, o.size * .66, .28);
      for(const [p, s, d, k] of [[-.40, .24, .04, 0], [0, .30, -.02, 1], [.40, .23, .05, 0]]){ lump(T, p, s * .62, d, s, s * .80, s * .86, P.bush[(k + o.no) % 2]); if(P.snow) S().put(soil("lump"), chain(T, M.at(p, -s * 1.02, d - .02, s * .86, s * .46, s * .76)), WHITE, { gloss: .1 }); else blossom(T, p, s * .62, d, s, s * .80, s * .86, P.flowers[(o.no + k) % 3], 9); }
    },
    /* a fence of white boards, and in the snow a wooden one with snow on it */
    fence(o, x, P){
      const T = chain(M.at(x, G, o.z), M.at(0, 0, 0, o.size, o.size * o.tall, o.size)), c = P.snow ? WOOD : WHITE, k = P.snow ? 3 : 0; S().touch(x, G - 2, o.z, o.size * 1.1, .16);
      for(const y of [.13, .28]) S().put(rail("block"), chain(T, M.at(0, -y, .030, 2.26, .042, .028)), c, { kind: k, a: 1, b: 1, gloss: .12 });
      for(let i = 0; i < 13; i++){ const p = (i - 6) * .182, h = i % 6 ? .36 : .42, w = i % 6 ? .078 : .098; S().put(rail("soft"), chain(T, M.at(p, -h / 2, 0, w, h, .044)), c, { kind: k, a: 0, b: 1, gloss: .14 }); if(P.snow) S().put(soil("dot"), chain(T, M.at(p, -h, 0, w * .62, .026, .040)), WHITE, { gloss: .1, cast: false }); }
    },
    /* a low wall of the golden stone of Eretz Yisroel, with flat stones along the top */
    wall(o, x, P){
      const T = chain(M.at(x, G, o.z), M.at(0, 0, 0, o.size, o.size * o.tall, o.size)); S().touch(x, G - 2, o.z, o.size * 1.15, .22); S().put(rail("block"), chain(T, M.at(0, -.14, 0, 2.2, .30, .20)), GOLDEN, { kind: 22, a: 8, b: 2.5, gloss: .05 });
      for(let i = 0; i < 8; i++){ const r = dice(o.no * 31 + i), w = .27 + r() * .03; S().put(rail("soft"), chain(T, M.at((i - 3.5) * .278, -.315 - r() * .012, 0, w, .072, .25)), mix(GOLDEN, [1, 1, 1], .10 + .22 * r()), { gloss: .06 }); }
      for(const [p, z, s] of [[-1.20, -.10, .10], [1.17, -.06, .12], [.42, -.20, .07]]) S().put(soil("rough"), chain(T, M.at(p, -s * .4, z), M.ry(p * 5), M.at(0, 0, 0, s, s * .66, s * .85)), GOLDEN, { gloss: .08 });
    },
    bench(o, x, P){
      const T = chain(M.at(x, G, o.z), M.ry(-.10), M.at(0, 0, 0, o.size)), b = (p, y, z, w, h, d, c, q) => S().put(rail("block"), chain(T, M.at(p, -y, z, w, h, d)), c, q), W_ = { kind: 3, a: 1, b: 1.2, gloss: .16 }; S().touch(x, G - 2, o.z, o.size * .55, .30);
      for(const e of [-1, 1]){ b(e * .38, .10, -.10, .035, .20, .035, IRON, { gloss: .5 }); b(e * .38, .20, .09, .035, .40, .035, IRON, { gloss: .5 }); b(e * .38, .205, 0, .035, .03, .24, IRON, { gloss: .5 }); }
      for(const z of [-.09, -.01, .07]) b(0, .225, z, .96, .026, .068, WOOD, W_); for(const y of [.31, .395]) b(0, y, .105, .96, .062, .024, WOOD, W_); if(P.snow){ b(0, .25, -.01, .94, .036, .22, WHITE, { gloss: .1 }); b(0, .438, .105, .94, .028, .040, WHITE, { gloss: .1 }); }
    },
    hydrant(o, x, P){ const T = chain(M.at(x, G, o.z), M.at(0, 0, 0, o.size * .46)); S().touch(x, G - 2, o.z, o.size * .20, .32); S().put(m("hydrant"), T, RED, { gloss: .65 }); for(const e of [-1, 1]) S().put(rail("disc"), chain(T, M.at(e * .25, -.40, 0), M.rz(H2), M.at(0, 0, 0, .10, .9, .10)), YELLOW, { gloss: .5 }); S().put(rail("disc"), chain(T, M.at(0, -.36, -.24), M.rx(H2), M.at(0, 0, 0, .12, .9, .12)), YELLOW, { gloss: .5 }); if(P.snow) S().put(soil("lump"), chain(T, M.at(0, -.88, 0, .16, .09, .16)), WHITE, { gloss: .1 }); },
    stones(o, x, P){ for(const [p, z, s, c] of [[-.16, .02, .16, .1], [.10, -.05, .12, .5], [.24, .06, .085, .9]]){ GROW.stone({ x: x + p * o.size, z: o.z + z * o.size, s: o.size * s, n: c, r: c + o.r }, G); if(P.snow) S().put(soil("lump"), M.at(x + p * o.size, G - o.size * s * .62, o.z + z * o.size, o.size * s * .80, o.size * s * .26, o.size * s * .68), WHITE, { gloss: .1, cast: false }); } },
    /* the cactus every fence in Eretz Yisroel used to be made of, with its red fruit */
    sabra(o, x){
      const T = chain(M.at(x, G, o.z), M.at(0, 0, 0, o.size)); S().touch(x, G - 2, o.z, o.size * .30, .30);
      [[0, .13, 0, .115, .15, 0], [-.13, .27, .01, .095, .125, -.5], [.12, .29, -.01, .10, .13, .45], [.01, .37, .02, .085, .11, .05], [-.25, .13, -.03, .09, .12, -.35], [.26, .14, .02, .09, .12, .35]].forEach(([p, y, z, w, h, a], i) => { const B = chain(T, M.at(p, -y, z), M.rz(a), M.ry(i % 2 ? .3 : -.25)); S().put(m("pad"), chain(B, M.at(0, 0, 0, w, h, .034)), SABRA[i % 3], { gloss: .14 }); if(i && i < 5) for(const e of [-.5, .1, .6]) S().put(soil("dot"), chain(B, M.at(e * w, -h * (1.02 - e * e * .5), 0, .022, .030, .022)), e > 0 ? RED : rgb("#f0912f"), { gloss: .4, cast: false }); });
    },
    pile(o, x, P){
      const T = chain(M.at(x, G, o.z), M.at(0, 0, 0, o.size)), r = dice(o.no * 7 + 3); S().touch(x, G - 2, o.z, o.size * .46, .26); lump(T, 0, .04, 0, .36, .20, .26, P.leaf[0]); lump(T, -.22, .02, -.05, .22, .13, .18, P.leaf[1]); lump(T, .24, .02, -.03, .20, .12, .17, P.leaf[1]);
      for(let i = 0; i < 22; i++){ const a = r() * 6.28, d = .16 + r() * .42; S().put(soil("dot"), chain(T, M.at(Math.cos(a) * d, -.012 - Math.max(0, .17 - d * .36), Math.sin(a) * d * .55 - .06), M.ry(i), M.rx(.3), M.at(0, 0, 0, .036, .007, .022)), mix(P.leaf[i % 2], i % 3 ? YELLOW : RED, .35), { gloss: .1, cast: false }); }
    },
    snowman(o, x){ GROW.snowman({ x, z: o.z, s: o.size * 1.72 }, G); },
    bale(o, x){ for(const [p, z, n] of [[-.24, .04, .1], [.26, -.05, .5]]) GROW.bale({ x: x + p * o.size, z: o.z + z * o.size, s: o.size * 1.65, n }, G); },
    flock(o, x, P){ const st = S(), go = st.calm ? 0 : Math.sin(st.t * 1.3 + o.no); for(const [p, z, s, way, nod] of [[-.40, .08, .50, .25, .62 + go * .10], [.16, -.06, .56, Math.PI - .30, 0], [.52, .14, .34, Math.PI + .2, .50 - go * .10]]){ const X = x + p * o.size, Z = o.z + z * o.size; st.touch(X, G - 2, Z, o.size * s * .50, .30); sheep(X, G, Z, o.size * s, way, 0, 0, 0, nod); } },
    ducks(o, x){ const st = S(), hop = i => st.calm ? 0 : Math.abs(Math.sin(st.t * 5 + i * 1.3)) * .012; [[.34, .22], [.06, .115], [-.13, .115], [-.32, .115]].forEach(([p, s], i) => duck(x + p * o.size, G - (s * .18 + hop(i)) * o.size, o.z, o.size * s, .12)); },
    /* the same ones in the water, up to their middles */
    swim(o, x){ const st = S(), bob = i => st.calm ? 0 : Math.sin(st.t * 1.7 + i * 1.1) * .008; [[.34, .24], [.03, .13], [-.18, .13], [-.38, .13]].forEach(([p, s], i) => duck(x + p * o.size, G + (s * .24 + bob(i)) * o.size, o.z + (i % 2) * o.size * .05, o.size * s, .12)); },
    reeds(o, x, P){ const st = S(), T = chain(M.at(x, G, o.z), M.at(0, 0, 0, o.size)), g = P.bush[1]; for(const [p, z, h, a] of [[-.20, .02, .30, -.10], [-.07, -.04, .24, .08], [.06, .03, .34, -.03], [.18, -.02, .27, .12]]) st.put(rail("tuft"), chain(T, M.at(p, 0, z), M.rz(a), M.ry(p * 9), M.at(0, 0, 0, .12, h, .12)), mix(g, P.bush[0], .5), { gloss: .05, cast: false });
      for(let i = 0; i < 9; i++){ const r = dice(o.no * 5 + i), p = (i - 4) * .058 + r() * .03, h = .26 + r() * .20, B = chain(T, M.at(p, 0, (r() - .5) * .14), M.rz((r() - .5) * .34 + (st.calm ? 0 : Math.sin(st.t * 1.2 + i) * .03))); st.put(m("stalk"), chain(B, M.at(0, 0, 0, .030, h, .030)), g, { gloss: .1, cast: false }); if(i % 2 === 0) st.put(rail("soft"), chain(B, M.at(0, -h - .02, 0, .046, .12, .046)), REED, { gloss: .1 }); } }
  };
  /* from: what is left of this belongs to the stop, and there is a pavement there */
  function draw(roll, from, P){
    const st = S(), wrap = (x, p) => { x = x % p; return (x < 0 ? x + p : x) - p / 2; };
    for(const o of list){ const x = st.cx + wrap(o.at * o.wide - roll, o.wide); if(x - o.half < from || Math.abs(x - st.cx) > st.W * st.k(o.z) * .56 + o.half) continue; DRAW[o.what](o, x, P); }
  }
  return { lay, draw };
}
