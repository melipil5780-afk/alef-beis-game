/* Things from Yiddishkeit, for real: solid, like the train and the sheep. They stand beside the
 * path before each Yom Tov (year.js says which), and they are the pictures of the words.
 *
 * Every one is about one wide and one tall, stands on 0 and looks at us, so a place is all it
 * takes: M.at(x, y, z, size). Up is minus. The flat drawings of the same things are in art.js.
 *
 * How they look follows the Chabad way (Sefer HaMinhagim): the esrog yellow like wax; the lulav
 * bound with rings of its own leaves, many hadassim and the aravos hardly showing; the shamash
 * higher than the lights of the menorah; the sukkah closed on four sides, much sechach and nothing hung
 * up in it; the matzah round, by hand. The luchos have square corners. Nothing with a face that
 * is not kosher, and nobody in a mask.
 */
import { M, chain, shape, rgb, mix, dice } from "./stage.js";
import { mikdash, SHAPES } from "./mikdash.js";

const H2 = Math.PI / 2, WHITE = [.97, .97, .95], INK = rgb("#3b352e"), GOLD = rgb("#f0bf3e"), SILVER = [.93, .94, .96], METAL = { kind: 15, gloss: .9 }, WOOD = rgb("#a9713b"), DARK = rgb("#6f4a26"), LEAF = rgb("#5f9f3a"), HONEY = rgb("#f5a013"), RED = rgb("#d6303f");
const blob = (k, a, b, c) => p => p.map(v => v * (1 + k * Math.sin(p[0] * a + 1) * Math.cos(p[1] * b + p[2] * c)));
/* A ram's horn: thin and nearly straight where it is blown, then it bends up and opens. It is not
   round but a little flat, ridged on the wide half, with an edge no two of which are alike. */
const HORN = (() => { const n = 60, at = [[-.47, -.215, .05]], way = []; for(let i = 0; i <= n; i++){ const t = i / n, q = Math.max(0, (t - .16) / .84), up = -.30 + 1.62 * q * q * (2.1 - 1.1 * q), out = .62 * Math.pow(q, 2.4); way.push([Math.cos(up) * Math.cos(out), -Math.sin(up) * Math.cos(out), -Math.sin(out)]); if(i < n) at.push(at[i].map((v, k) => v + way[i][k] * 1.20 / n)); } return at.map((p, i) => ({ p, t: i / n, way: way[i] })); })();
const wide = t => .030 + .020 * t + .108 * Math.pow(t, 2.1) + (t < .05 ? (.05 - t) * .22 : 0);
const across = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
/* one ring of it: k how wide of its full width, back how far in from there */
const ringOf = ({ p, t, way }, k = 1, back = 0, N = 30) => { const s = unit(across(way, [.1, .2, -1])), u = unit(across(s, way)), r = wide(t) * k, rib = 1 + .030 * Math.sin(t * 96) * Math.min(1, Math.max(0, (t - .34) * 3)), e = Math.max(0, (t - .86) / .14);
  return Array.from({ length: N }, (_, j) => { const a = j / N * 6.28318, c = Math.cos(a), q = Math.sin(a), w = (rib + (c > 0 ? .05 * c : 0)) * (1 + e * .05 * Math.sin(a * 3 + 1)), wavy = e * e * (.030 * Math.sin(a * 2 + .6) + .014 * Math.sin(a * 5)) - back; return p.map((v, i) => v + (s[i] * c * 1.12 + u[i] * q * .86) * r * w + way[i] * wavy); }); };
const skinOf = (rings, turn = false) => { const o = []; for(let i = 0; i < rings.length - 1; i++) for(let j = 0, N = rings[i].length; j < N; j++){ const l = (j + 1) % N, [A, B, C, D] = [rings[i][j], rings[i][l], rings[i + 1][l], rings[i + 1][j]]; o.push(turn ? [A, B, C] : [A, C, B], turn ? [A, C, D] : [A, D, C]); } return shape.raw(o); };
/* a leaf with a fold down the middle, bending outwards: it grows up from 0, and looks at us */
const bladeOf = (fat, bend, fold = .40, n = 9) => { const at = (i, e) => { const u = i / n, w = .5 * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(.999, u), fat)), .85); return [e * w, -u, -bend * u * u - (e ? w * fold : 0)]; }, o = [];
  for(let i = 0; i < n; i++) for(const e of [-1, 1]){ const a = at(i, 0), b = at(i, e), c = at(i + 1, e), d = at(i + 1, 0); o.push(e > 0 ? [a, c, b] : [a, b, c], e > 0 ? [a, d, c] : [a, c, d]); } return shape.raw(o); };
/* a mezuzah in its case, leaning in towards the house. Wherever there is a door, the lowest point of it is two thirds of the way up the
   doorway: that is where the top third begins, and it belongs right there. From its middle down it is .106 long (times k) */
const mezuzah = (on, x, y, z, k) => { const T = chain(M.at(x, y, z), M.rz(-.26)); on("soft", chain(T, M.at(0, 0, 0, .046 * k, .185 * k, .034 * k)), SILVER, METAL); for(const e of [-1, 1]) on("ball", chain(T, M.at(0, e * .094 * k, 0, .021 * k, .016 * k, .016 * k)), GOLD, METAL); on("sharp", chain(T, M.at(0, -.030 * k, -.019 * k, .022 * k, .050 * k, .006)), rgb("#2f5fa8"), { gloss: .5 }); };
/* a silver candlestick with its candle */
const shabbos = (on, o, x, z, k, i) => { on("stem", M.at(x, -.025, z, k), SILVER, METAL); on("rod", M.at(x, -.025 - .45 * k, z, .068 * k, .26 * k, .068 * k), WHITE, { gloss: .35 }); on("rod", M.at(x, -.025 - .705 * k, z, .008, .03, .008), INK); if(!o.out) flame(on, o, x, -.025 - .720 * k, z, .165 * (.55 + .45 * k), i); };
const flameLine = [[0, 0], [.34, -.08], [.50, -.30], [.46, -.52], [.30, -.78], [.12, -1.02], [0, -1.16]];

/* how high the middle of the siddur is on its shtender, for one a siddur and a bit wide */
export const STAND = .70;
/* a round table with a cloth over it down to the ground: 1 across from the middle and 1 high, in folds that get deeper on the way down */
const drape = (v, more = 1) => Array.from({ length: 110 }, (_, i) => { const a = i / 110 * 6.28318, k = (1 + .13 * v) * (1 + .075 * Math.pow(v, 1.3) * Math.cos(a * 11)) * more; return [Math.cos(a) * k, v - 1, Math.sin(a) * k]; });
const around = (k, y) => Array.from({ length: 110 }, (_, i) => { const a = i / 110 * 6.28318; return [Math.cos(a) * k, y, Math.sin(a) * k]; });
/* one plait of a challah: fat in the middle, narrower at both ends, and bent over the loaf */
const swell = ([x, y, z]) => [x * (1 - .20 * z * z), y * (1 - .12 * z * z) + .55 * z * z, z];
const MADE = {
  ...SHAPES,
  ball: () => shape.ball(12), dot: () => shape.ball(5), box: () => shape.box(1, 1, 1, .05, 1, false), soft: () => shape.box(1, 1, 1, .18), sharp: () => shape.box(1, 1, 1, .02, 1, false),
  rod: () => shape.spin([[0, 0], [.5, 0], [.5, -1], [0, -1]], 16, .6), flame: () => shape.spin(flameLine, 14, .1), disc: () => shape.spin([[0, 0], [.96, 0], [1, -.3], [1, -.7], [.96, -1], [0, -1]], 40, .5),
  glass: () => shape.spin([[0, 0], [.52, 0], [.72, -.12], [.90, -.45], [.96, -1], [.88, -1], [0, -.92]], 20, .5), ring: () => shape.tube(Array.from({ length: 48 }, (_, i) => { const a = i / 48 * 6.28318; return [Math.cos(a), 0, Math.sin(a)]; }), .030, 8, true), band: () => shape.spin([[.96, 0], [1, 0], [1.012, -1], [.96, -1]], 48, .5), vine: () => shape.tube(Array.from({ length: 15 }, (_, i) => { const u = i / 14 - .5; return [u * .185, .012 * Math.cos(u * 6.28318), .040 * u * u * 1.6]; }), .0046, 6),
  hoop: () => shape.tube(Array.from({ length: 36 }, (_, i) => { const a = i / 36 * 6.28318; return [Math.cos(a), 0, Math.sin(a)]; }), .10, 8, true),
  bush: () => shape.ball(8, blob(.10, 5, 4, 5)), lobe: () => shape.ball(16, swell),
  cloth: () => skinOf([around(.0005, -1.012), around(.96, -1.012), around(.992, -1.006), ...Array.from({ length: 13 }, (_, i) => drape(i / 12))]), trim: () => skinOf([drape(.84, 1.004), drape(.85, 1.022), drape(.89, 1.022), drape(.90, 1.004)]), plate: () => shape.spin([[0, 0], [.55, 0], [.62, -.02], [1, -.10], [1, -.13], [.64, -.06], [0, -.05]], 44, .5),
  esrog: () => shape.ball(30, p => { const y = p[1], waist = 1 - .11 * Math.exp(-(((y + .20) / .24) ** 2)), top = y < 0 ? 1 - .24 * y * y : 1 - .06 * y * y, wave = (x, y1, z, at) => Math.sin(p[0] * x + y * y1 + p[2] * z + at), bump = 1 + .013 * wave(17, 6, -9, 0) + .011 * wave(-8, 15, 13, 1) + .010 * wave(6, -20, 15, 2) + .007 * wave(24, 11, 19, 3); return [p[0] * waist * top * bump, y * 1.30, p[2] * waist * top * bump]; }),
  spine: () => shape.ball(10, p => { const t = (1 - p[1]) / 2, w = t < .72 ? 1 : 1 - (t - .72) / .28 * .92; return [p[0] * .050 * w, p[1] * .475 - .475, p[2] * .034 * w]; }),
  horn: () => skinOf(HORN.map(h => ringOf(h))), inside: () => skinOf([ringOf(HORN[60], .99), ringOf(HORN[60], .88, .004), ...[56, 50, 44].map(i => ringOf(HORN[i], .80))], true), lips: () => skinOf([ringOf(HORN[0], 1), ringOf(HORN[0], .5, .004), ringOf(HORN[3], .4)], true),
  blade: () => bladeOf(.72, .20), reed: () => bladeOf(.55, .06, .55, 12),
  /* a becher, with no stem: it stands on the palm of the hand, and the fingers come up round it */
  cup: () => shape.spin([[0, 0], [.168, 0], [.186, -.010], [.186, -.030], [.160, -.044], [.158, -.056], [.205, -.078], [.238, -.120], [.254, -.190], [.258, -.300], [.262, -.420], [.274, -.530], [.294, -.620], [.312, -.672], [.318, -.690], [.308, -.700], [.296, -.690]], 60, .45),
  gilt: () => shape.spin([[.296, -.690], [.276, -.640], [0, -.640]], 48, .5), grape: () => shape.join([[-1, 0], [0, 0], [1, 0], [-.5, .85], [.5, .85], [0, 1.7]].map(([x, y]) => [shape.ball(6), M.at(x, y, 0, .60)])),
  stem: () => shape.spin([[0, 0], [.20, 0], [.205, -.02], [.16, -.045], [.07, -.075], [.040, -.12], [.034, -.20], [.062, -.24], [.034, -.28], [.030, -.36], [.055, -.40], [.080, -.43], [.080, -.455], [0, -.455]], 32, .4),
  crown: () => shape.spin([[.70, 0], [.78, -.10], [.66, -.34], [.82, -.62], [.86, -.62], [.72, -.32], [.86, -.08], [.78, .02]], 28, .5),
  bowl: () => shape.spin([[0, 0], [.42, 0], [.50, -.03], [.80, -.16], [.97, -.36], [1, -.42], [.94, -.44], [.76, -.26], [0, -.20]], 40, .4),
  /* The megillah: parchment, and no wooden roller, for that is the custom (Rema, Orach Chayim 691:2). It is
     folded like a letter, in three (Sefer HaMinhagim), and what comes after is still rolled up. */
  sheet: () => { const way = [], n = 60, o = []; for(let i = 0; i <= n; i++){ const u = i / n; way.push([.49 - u * .81, .036 - .036 * Math.asin(.965 * Math.cos(u * 9.42478)) / 1.3055 - .022 * Math.pow(Math.max(0, 1 - u / .045), 2)]); } for(let i = 1; i <= 4; i++) way.push([-.32 - i * .022, .072 + i * .0016]);
    for(let i = 0; i < way.length - 1; i++) for(let j = 0; j < 8; j++){ const p = (k, q) => [way[k][0], -.75 * (1 - q / 8) + (q === 0 ? .006 * Math.sin(k * .23) : 0), way[k][1]], A = p(i, j), B = p(i + 1, j), C = p(i + 1, j + 1), D = p(i, j + 1); o.push([A, C, B], [A, D, C]); } return shape.raw(o); },
  scroll: () => shape.spin([[0, 0], [1, 0], [1, -1], [.84, -1], [.82, -.988], [.68, -.988], [.66, -1], [.50, -1], [.48, -.988], [.34, -.988], [.32, -1], [.16, -1], [.13, -.97], [0, -.97]], 34, .6),
  /* a mountain with a flat top, for the luchos to stand on */
  hill: () => shape.spin([[0, 0], [1, 0], [.985, -.06], [.88, -.30], [.74, -.62], [.64, -.88], [.56, -.985], [0, -1]], 40, .3).map((v, i, a) => { const j = i % 6; if(j > 2 || j === 1) return v; const an = Math.atan2(a[i - j + 2], a[i - j]); return v * (1 + .045 * Math.sin(an * 3 + 1) + .03 * Math.sin(an * 7)); }),
  tyre: () => shape.spin([[.60, -.16], [.95, -.16], [1, -.11], [1, .11], [.95, .16], [.60, .16], [.60, -.16]], 30, .7), hub: () => shape.spin([[0, -.20], [.20, -.19], [.56, -.13], [.60, -.05], [.60, .05], [0, .05]], 24, .5), nose: () => shape.box(1, 1, 1, .30, .90), tin: () => shape.spin([[0, 0], [.94, 0], [1, -.02], [1, -.05], [.955, -.07], [.955, -.93], [1, -.95], [1, -.98], [.94, -1], [0, -1]], 44, .5), horned: () => shape.spin([[0, 0], [.16, 0], [.20, -.35], [.42, -.72], [1, -1], [.94, -1], [.30, -.60], [0, -.50]], 24, .5), arch: () => shape.slab(Array.from({ length: 21 }, (_, i) => i < 1 ? [.5, 0] : i > 19 ? [-.5, 0] : [Math.cos((i - 1) / 18 * Math.PI) * .5, -.62 - Math.sin((i - 1) / 18 * Math.PI) * .38]), .5, .02),
  gable: () => { const L = [-.5, 0], R = [.5, 0], P = [0, -1], f = (p, z) => [...p, z], o = []; for(const z of [-.5, .5]) o.push([f(L, z), f(R, z), f(P, z)]); for(const [a, b] of [[L, P], [P, R], [R, L]]) o.push([f(a, -.5), f(b, -.5), f(b, .5)], [f(a, -.5), f(b, .5), f(a, .5)]); return shape.raw(o.map(q => q)); },
  coin: () => shape.spin([[0, 0], [.94, 0], [1, -.05], [1, -.20], [.94, -.25], [.84, -.25], [.80, -.20], [0, -.20]], 28, .5),
  /* The cloth of the tallis katan, front and back. And how its tzitzis are tied, the Chabad way: a double
     knot, then seven, eight, eleven and thirteen windings with a knot after each, in groups of three */
  front: () => shape.slab([[-.355, -.955], [-.20, -1], [-.15, -.955], [-.10, -.905], [-.05, -.875], [0, -.865], [.05, -.875], [.10, -.905], [.15, -.955], [.20, -1], [.355, -.955], [.375, -.90], [.375, -.525], [.355, -.50], [-.355, -.50], [-.375, -.525], [-.375, -.90]], .045, .016),
  behind: () => shape.slab([[-.355, -.955], [-.20, -1], [-.10, -.975], [0, -.965], [.10, -.975], [.20, -1], [.355, -.955], [.375, -.90], [.375, -.56], [.355, -.535], [-.355, -.535], [-.375, -.56], [-.375, -.90]], .035, .012),
  tied: () => { const line = [[0, -1]], unit = .74 / 39, knot = () => line.push([.72, y], [1.05, y + .014], [1.10, y + .028], [.95, y + .044], [.66, y += .052]); let y = -1; knot(); for(const part of [[3, 3, 1], [2, 3, 3], [3, 3, 3, 2], [1, 3, 3, 3, 3]]){ for(const k of part){ const h = k * unit; line.push([.60, y], [.74, y + h * .14], [.78, y + h * .5], [.74, y + h * .86], [.60, y += h]); } knot(); } line.push([0, y]); return shape.spin(line, 12, .5); },
  strings: () => shape.join(Array.from({ length: 8 }, (_, i) => { const e = (i - 3.5) / 3.5, r = dice(i + 3), w = r() * 6; return [shape.tube(Array.from({ length: 12 }, (_, k) => { const u = k / 11; return [e * (.010 + .034 * Math.pow(u, .7)) + .0045 * Math.sin(u * 7 + w) * u, u, (i % 2 ? .010 : -.010) * (1 - u * .4) + .004 * Math.cos(u * 6 + w) * u]; }), .0052, 6), M.at()]; })),
  /* matzah, standing and looking at us: thin, round but not quite, never flat, and bubbles all over it */
  matzah: () => { const r = dice(5), N = 72, R = 24, bub = Array.from({ length: 34 }, () => { const a = r() * 6.28, d = Math.sqrt(r()) * .90, w = .070 + r() * r() * .150; return [Math.cos(a) * d, Math.sin(a) * d, w, w * (.42 + r() * .34)]; });
    const edge = a => .965 + .020 * Math.sin(a * 3 + .7) + .013 * Math.sin(a * 7 + 2) + .008 * Math.sin(a * 16), up = (x, y) => .026 * Math.sin(x * 3.1 + 1) * Math.cos(y * 2.6) + .010 * Math.sin(x * 8 + y * 5) + bub.reduce((s, [a, b, w, h]) => { const q = 1 - ((x - a) ** 2 + (y - b) ** 2) / (w * w); return q > 0 ? Math.max(s, h * q * (2 - q)) : s; }, 0);
    const at = (i, j, side) => { const a = j / N * 6.28318, q = i / R * edge(a), x = Math.cos(a) * q, y = Math.sin(a) * q; return [x, y, side ? .030 - .026 * Math.sin(x * 3.1 + 1) * Math.cos(y * 2.6) : -up(x, y) - .006 * (1 - (i / R) ** 8)]; }, o = [];
    for(let j = 0; j < N; j++){ for(let i = 0; i < R; i++){ const A = at(i, j), B = at(i + 1, j), C = at(i + 1, j + 1), D = at(i, j + 1); if(i) o.push([A, C, B], [A, D, C]); else o.push([A, C, B]); } const E = at(R, j), F = at(R, j + 1), G = at(R, j + 1, 1), K = at(R, j, 1); o.push([E, G, K], [E, F, G], [[0, 0, .03], K, G]); } return shape.raw(o); },
  tri: () => { const o = [], R = .80, r = .20; for(let i = 0; i < 3; i++){ const c = i * 2.0944 - H2, x = Math.cos(c) * R, y = Math.sin(c) * R; for(let j = 0; j <= 6; j++){ const a = c - 1.0472 + j / 6 * 2.0944; o.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } } return shape.slab(o, .42, .18); },
  apple: () => shape.ball(14, p => { const r = Math.hypot(p[0], p[2]), dip = p[1] < 0 ? .30 * Math.exp(-((r / .36) ** 2)) : .16 * Math.exp(-((r / .30) ** 2)); return [p[0] * (1 - p[1] * .10), p[1] * (.94 - dip), p[2] * (1 - p[1] * .10)]; }),
  top: () => shape.box(1, 1, 1, .10), hip: () => shape.box(1, 1, 1, .02, .52, false), point: () => shape.spin([[0, 0], [.10, -.10], [.52, -.80], [.70, -1], [0, -1]], 4, .3),
  handle: () => shape.tube(Array.from({ length: 26 }, (_, i) => { const a = Math.PI * i / 25; return [Math.cos(a) * .455, -Math.sin(a) * .50, 0]; }), .034, 12),
  spike: () => shape.spin([[0, 0], [.5, 0], [0, -1]], 10, .5),
  head: () => { const l = [[0, 0]], n = 6; for(let i = 0; i < n; i++){ const w = .30 + .70 * Math.sin((i + .9) / (n + .6) * Math.PI); l.push([w * .62, -(i + .02) / n], [w, -(i + .20) / n], [w, -(i + .62) / n], [w * .62, -(i + .82) / n]); } l.push([0, -1]); return shape.spin(l, 26, .5); }
};

/* the drawing itself. on(shape, where, colour, how) puts a part down; o: { t: seconds, calm, glow(x, y, z, r, colour, how strong), lit: how many lights, spin } */
const flame = (on, o, x, y, z, k, i) => {
  const w = o.calm ? 0 : Math.sin(o.t * 7 + i * 2.1) * .10 + Math.sin(o.t * 11.3 + i) * .05, tall = o.calm ? 1 : 1 + .10 * Math.sin(o.t * 9 + i * 1.7);
  on("flame", chain(M.at(x, y, z), M.rz(w), M.at(0, 0, 0, k * .52, k * tall, k * .52)), rgb("#ffb92e"), { glow: .85, cast: false }); on("flame", chain(M.at(x, y - k * .04, z - k * .16), M.rz(w), M.at(0, 0, 0, k * .26, k * .56 * tall, k * .20)), rgb("#fff3b0"), { glow: 1, cast: false });
  o.glow(x, y - k * .55, z - k * .1, k * 1.5, [1, .86, .42], .55);
};
const hamantash = (on, T, k) => { on("tri", chain(T, M.at(0, 0, 0, k)), rgb("#dfa04e"), { gloss: .25 }); on("ball", chain(T, M.at(0, 0, -.10 * k, .36 * k, .34 * k, .20 * k)), rgb("#7d1f4d"), { gloss: .85 }); };
const ON = {
  esrog(on){
    on("plate", M.at(0, 0, 0, .46, 1.0, .46), SILVER, METAL);
    on("esrog", chain(M.at(0, -.455, 0), M.rz(.05), M.at(0, 0, 0, .315)), rgb("#f4cf33"), { gloss: .30 });
    const top = chain(M.at(-.02, -.845, 0), M.rz(.05)); on("rod", chain(top, M.at(0, .02, 0, .052, .085, .052)), rgb("#8a6a2c"), { gloss: .1 }); on("ball", chain(top, M.at(0, -.075, 0, .046, .030, .046)), rgb("#6f4f20"), { gloss: .1 });
  },
  lulav(on, o){
    const sway = o.calm ? 0 : Math.sin(o.t * 1.3) * .02, B = chain(M.rz(sway), M.at(0, 0, 0, 1.08)), put = (n, t, c, p) => on(n, chain(B, t), c, p), L = [rgb("#7da63a"), rgb("#93b94a"), rgb("#a9c95e")], MY = [rgb("#2f7a35"), rgb("#3f9142"), rgb("#57a84c")];
    /* The lulav: straight, and closed at the top: its long leaves lie one on another and all come
       together in one point, well above everything bound to it. Its back, with the smooth rib that
       the leaves grow from, is towards whoever holds it: to us. */
    put("rod", M.at(0, 0, 0, .074, .30, .056), rgb("#b9cc72"), { gloss: .2 }); put("spine", M.at(0, -.05, 0, .92, .90, .8), L[0], { gloss: .3 });
    [[-.024, -.08, .60, .078], [.024, -.10, .62, .078], [-.022, -.20, .60, .070], [.022, -.23, .60, .070], [-.017, -.32, .585, .058], [.017, -.355, .570, .058], [-.010, -.45, .505, .044], [.010, -.48, .470, .044]].forEach(([x, y, l, w], i) => {
      for(const f of [1, -1]) put("reed", chain(M.at(x, y, f * (-.024 - i * .0022)), M.ry(f > 0 ? 0 : Math.PI), M.rz(f * -x * (.62 + i * .06) / l), M.at(0, 0, 0, w, l, .05)), L[(i + (i >> 1)) % 3], { gloss: .35 }); });
    put("reed", M.at(0, -.02, -.040, .040, .80, .05), rgb("#c5d47c"), { gloss: .4 });
    /* a twig: how far it leans, how many places leaves grow from, how many there, and what they are like */
    const twig = (x, z, lean, tip, n, gap, each, w, l, open, stem, cols) => { const T = chain(M.at(x, -.02, z), M.rz(lean), M.rx(tip)); put("rod", chain(T, M.at(0, 0, 0, .015, .11 + n * gap, .015)), stem, { gloss: .2 });
      for(let i = 0; i < n; i++) for(let j = 0; j < each; j++){ const k = 1 - .35 * Math.pow(i / n, 3); put("blade", chain(T, M.at(0, -.15 - i * gap, 0), M.ry(j * 6.28318 / each + i * (each === 3 ? 1.05 : 1.4)), M.rx(open * (1 - .45 * i / n)), M.at(0, 0, -.006, w * k, l * k, w * 1.4)), cols[(i * 2 + j) % cols.length], { gloss: .5 }); } };
    /* the aravos, hardly showing: long thin leaves, behind and to the left */
    for(const [x, z, r] of [[-.036, .040, .15], [-.030, .055, .05]]) twig(x, z, -r, -.03, 9, .046, 2, .030, .135, .42, rgb("#a4523a"), [rgb("#9cc75e"), rgb("#86b84c")]);
    /* and many hadassim, three leaves from every place, all the way up */
    for(const [x, z, r, q, n] of [[.044, -.018, .075, .02, 13], [.050, .016, .150, 0, 11], [-.044, -.018, -.070, .02, 12], [.030, .045, .030, -.03, 14], [-.050, .012, -.135, 0, 9]]) twig(x, z, r, q, n, .0325, 3, .045, .088, .55, rgb("#7a5a34"), MY);
    /* three rings of its own leaves hold them all together, close to one another; two more go round the lulav alone, higher up and nearly hidden */
    for(const [y, r] of [[-.064, .074], [-.094, .077], [-.124, .081]]) put("hoop", chain(M.at(0, y, 0), M.rz(y * .3), M.at(0, 0, 0, r, .105, r * .92)), rgb("#c3d684"), { gloss: .3 });
    for(const y of [-.285, -.405]) put("hoop", chain(M.at(0, y, 0), M.at(0, 0, 0, .046, .075, .044)), rgb("#c3d684"), { gloss: .3 });
  },
  menorah(on, o){
    const B = METAL, C = GOLD, lit = o.lit === undefined ? 8 : o.lit, TOP = -.64, U = .112;
    on("disc", M.at(0, 0, 0, .24, .045, .17), C, B); on("disc", M.at(0, -.04, 0, .17, .05, .12), C, B); on("rod", M.at(0, -.08, 0, .050, .66, .050), C, B); for(const y of [-.17, -.36]) on("ball", M.at(0, y, 0, .048, .034, .048), C, B);
    /* straight arms, on the slant, all of them up to one height */
    for(const e of [-1, 1]) for(let i = 1; i <= 4; i++){ const x = i * U, down = x * .96, l = Math.hypot(x, down), T = chain(M.at(0, TOP + down, 0), M.rz(e * Math.atan2(x, down)), M.at(0, 0, 0, .036, l, .036)); on("rod", T, C, B); on("ball", M.at(e * x, TOP, 0, .022), C, B); }
    /* olive oil for the lights, in little glasses, and a beeswax candle for the shamash, higher than all of them.
       The first night the one on the right is lit, and every night one more */
    for(let i = 0; i < 9; i++){ const mid = i === 4, x = (i - 4) * U, y = TOP - (mid ? .10 : 0), from = i > 4 ? 8 - i : 7 - i, on_ = mid ? lit > 0 : from < lit; on("rod", M.at(x, y, 0, .066, .026, .066), C, B);
      if(mid){ on("rod", M.at(x, y - .02, 0, .036, .125, .036), rgb("#d9982f"), { gloss: .35 }); on("rod", M.at(x, y - .14, 0, .007, .022, .007), INK); if(on_) flame(on, o, x, y - .152, 0, .098, i); }
      else { on("glass", M.at(x, y - .022, 0, .036, .072, .036), on_ ? rgb("#e8b82e") : rgb("#cfe3ea"), { gloss: 1 }); on("ring", M.at(x, y - .094, 0, .034), rgb("#eef7fa"), { gloss: 1 }); if(on_) flame(on, o, x, y - .092, 0, .082, i); } }
  },
  /* Chabad tzitzis: wool, two holes on the slant in each corner, five double knots with seven, eight,
     eleven and thirteen windings between them in groups of three, and the strings twice as long as all that */
  tzitzis(on, o){
    const S = { gloss: .05 }, CLOTH = rgb("#fbf7ea"), BLACK = rgb("#23262e"), W = rgb("#fffdf4"), w = q => o.calm ? 0 : Math.sin(o.t * 1.5 + q) * .045;
    on("behind", M.at(0, 0, .045), mix(CLOTH, [.55, .56, .62], .22), S); on("front", M.at(), CLOTH, S); for(const e of [-1, 1]) for(const [x, k] of [[.300, .034], [.262, .013], [.238, .013]]) on("sharp", M.at(e * x, -.7295 + (x > .28 ? 0 : -.004), -.0235, k, .455, .006), BLACK, { gloss: .05, cast: false });
    for(const [e, z, q] of [[-1, .046, .5], [1, .046, 1.7], [-1, -.024, 0], [1, -.024, 2.2]]){ const near = z < 0, X = e * (near ? .322 : .262), Y = near ? -.545 : -.575;
      if(near){ on("soft", M.at(X, Y, z - .001, .092, .092, .014), WHITE, { gloss: .25 }); for(const d of [-1, 1]) on("dot", M.at(X + d * .017, Y + d * .017, z - .008, .0095, .0095, .005), INK, { cast: false }); on("rod", chain(M.at(X + .017, Y + .017, z - .013), M.rz(-.785), M.at(0, 0, 0, .012, .048, .012)), W, S); }
      const T = chain(M.at(X, near ? -.505 : -.54, z - .010), M.rz(w(q))); on("rod", chain(T, M.at(0, .006, 0, .017, .045, .017)), W, S); on("tied", chain(T, M.at(0, .172, 0, .0165, .166, .0165)), near ? W : mix(W, [.5, .5, .55], .2), S); on("strings", chain(T, M.at(0, .168, 0, 1, near ? .325 : .30, 1)), near ? W : mix(W, [.5, .5, .55], .2), S); }
  },
  /* A cup for kiddush, as it is held in Chabad: on the open palm with the fingers raised. So it
     has no stem. Full right up to the brim, on its little plate, with a vine worked round it. */
  kiddush(on){
    const T = M.at(0, -.055, 0, 1.28); on("plate", M.at(0, 0, 0, .46, .80, .46), SILVER, METAL); on("cup", T, SILVER, METAL); on("gilt", T, GOLD, METAL); on("disc", chain(T, M.at(0, -.662, 0, .286, .026, .286)), rgb("#5c0722"), { gloss: .22 });
    /* a band round it, a little darker, as old silver is where it can't be polished, with the vine standing out */
    const r = .260, round = (a, y, out = 0) => chain(T, M.ry(a), M.at(0, y, -(r + out))); on("band", chain(T, M.at(0, -.215, 0, .2615, .215, .2615)), [.60, .62, .68], METAL); for(const y of [-.215, -.430]) on("ring", chain(T, M.at(0, y, 0, .263, .263, .263)), SILVER, METAL);
    for(let i = -4; i <= 4; i++){ const a = i * .698; on("grape", chain(round(a, -.348, .006), M.at(0, 0, 0, .026, .026, .017)), SILVER, METAL); for(const e of [-1, 1]) on("blade", chain(round(a + e * .135, -.348, .010), M.rz(e * .95), M.at(0, 0, 0, .066, .088, .03)), SILVER, METAL);
      on("vine", chain(round(a, -.400, .004), M.at(0, 0, 0, 1)), SILVER, METAL); }
  },
  shofar(on, o){
    const T = M.at(.015, -.035, 0, 1.0), e = HORN[60]; on("horn", T, WHITE, { kind: 16, gloss: .78 }); on("inside", T, rgb("#7a5230"), { gloss: .1 }); on("lips", T, rgb("#3a2415"), { gloss: .5 });
    if(!o.calm) for(let i = 0; i < 3; i++){ const q = (o.t * .45 + i / 3) % 1, k = .06 + q * .26; o.glow(e.p[0] + .015 + e.way[0] * k, e.p[1] - .035 + e.way[1] * k, e.p[2] + e.way[2] * k, .05 + q * .08, [1, .93, .60], .5 * (1 - q)); }
  },
  sukkah(on){
    const W = rgb("#dca866"), D = rgb("#b98246"), r = dice(12);
    on("box", M.at(0, -.32, 0, .92, .64, .60), W, { kind: 3, a: 1, b: 1.6, gloss: .05 }); for(let i = 0; i < 8; i++) on("sharp", M.at(-.40 + i * .114, -.32, -.302, .012, .62, .012), D); for(const x of [-.455, .455]) on("box", M.at(x, -.33, -.30, .055, .68, .055), DARK, { gloss: .05 });
    on("box", M.at(0, -.245, -.305, .27, .49, .030), rgb("#ffe3a1"), { glow: .30 }); for(const x of [-.145, .145]) on("box", M.at(x, -.25, -.315, .032, .52, .045), DARK); on("box", M.at(0, -.50, -.315, .32, .034, .045), DARK);
    /* much sechach, and nothing hung up under it */
    for(let i = 0; i < 7; i++) on("rod", chain(M.at(-.42 + i * .14, -.66, .38), M.rx(H2), M.at(0, 0, 0, .034, .78, .034)), D, { gloss: .05 });
    for(let i = 0; i < 26; i++){ const x = -.44 + r() * .88, z = -.30 + r() * .58; on("bush", M.at(x, -.735 - r() * .055, z, .115 + r() * .03, .052, .10), mix(rgb("#3f8c3b"), rgb("#7cbb4e"), r()), { kind: 5, gloss: .05 }); }
    for(let i = 0; i < 34; i++){ const x = -.47 + r() * .94, front = i % 3; on("blade", chain(M.at(x, -.74 - r() * .07, front ? -.32 : -.05 + r() * .3), M.rz((r() - .5) * 1.9), M.rx(front ? 1.9 + r() * .7 : .5), M.at(0, 0, 0, .080, .21, .12)), mix(rgb("#357e36"), rgb("#8cc65a"), r()), { gloss: .15 }); }
  },
  /* one for its letter, and two for Shabbos: lechem mishneh */
  challah(on, o){
    if(!o.bare){ on("soft", M.at(0, -.035, 0, o.two ? 1.38 : 1.0, .07, .52), WOOD, { kind: 3, a: 1, b: 1.4, gloss: .12 }); } const y = o.bare ? 0 : -.06;
    for(const [x, z, k, seed] of o.two ? [[.325, .05, .68, 9], [-.325, -.03, .68, 4]] : [[0, 0, 1, 4]]){
      loaf(on, M.at(x, y, z, k), seed);
    }
  },
  rimon(on){
    on("ball", M.at(0, -.40, 0, .40, .39, .40), rgb("#cf2f45"), { gloss: .45 }); on("rod", M.at(0, -.76, 0, .17, .07, .17), rgb("#b8283c"), { gloss: .3 });
    for(let i = 0; i < 6; i++){ const a = i / 6 * 6.283 + .3; on("spike", chain(M.at(Math.cos(a) * .065, -.80, Math.sin(a) * .065), M.ry(-a), M.rz(.42), M.at(0, 0, 0, .10, .17, .06)), rgb("#c22b3f"), { gloss: .3 }); }
    /* open at one side, to see how full it is */
    const T = chain(M.at(.10, -.40, -.05), M.ry(-.42)); on("ball", chain(T, M.at(0, 0, -.325, .205, .255, .055)), rgb("#ffe9c9"), { gloss: .2 }); let i = 0; for(let y = -2; y <= 2; y++) for(let x = -1; x <= 1; x++){ if(Math.abs(y) === 2 && x) continue; on("dot", chain(T, M.at(x * .098 + (y % 2) * .030, y * .088, -.372 + (x * x + y * y) * .008, .047, .042, .034)), i++ % 3 ? rgb("#c0122f") : rgb("#e0304a"), { gloss: 1 }); }
  },
  torah(on){
    const V = rgb("#2f5fa8");
    for(const e of [-1, 1]){ const x = e * .155; on("rod", M.at(x, 0, 0, .058, 1.0, .058), WOOD, { gloss: .3 }); for(const y of [-.075, -.80]){ on("disc", M.at(x, y, 0, .135, .035, .135), rgb("#c58a49"), { gloss: .35 }); } on("ball", M.at(x, -.985, 0, .046, .040, .046), GOLD, METAL); on("ball", M.at(x, -.02, 0, .044, .035, .044), WOOD, { gloss: .3 }); on("rod", M.at(x, -.11, 0, .27, .68, .27), V, { gloss: .1 }); }
    on("soft", M.at(0, -.45, 0, .56, .66, .28), V, { gloss: .12 }); for(const [y, h] of [[-.165, .030], [-.735, .030], [-.205, .010]]) on("box", M.at(0, y, 0, .574, h, .294), GOLD, METAL);
    /* a crown on its coat */
    on("box", M.at(0, -.44, -.142, .24, .045, .02), GOLD, METAL); for(let i = 0; i < 5; i++){ const x = (i - 2) * .054, h = i % 2 ? .085 : .115; on("spike", M.at(x, -.455, -.142, .070, h, .022), GOLD, METAL); on("dot", M.at(x, -.468 - h, -.145, .017), i % 2 ? RED : WHITE, { gloss: .9 }); }
  },
  candles(on, o){
    on("disc", M.at(0, 0, 0, .46, .030, .26), SILVER, METAL);
    for(const [e, i] of [[-1, 0], [1, 1]]) shabbos(on, o, e * .235, .02, 1, i * 3);
    /* and one of her own for the little girl of the house, as the Rebbe asked */
    if(!o.two) shabbos(on, o, 0, -.13, .62, 5);
  },
  /* one Shabbos candle: "ner" */
  ner(on, o){
    on("disc", M.at(0, 0, 0, .27, .030, .22), SILVER, METAL); shabbos(on, o, 0, 0, 1.10, 1);
  },
  fruit(on){
    const S = rgb("#d9a559"), r = dice(8); on("bowl", M.at(0, 0, 0, .50, .78, .40), S, { kind: 5, gloss: .1 }); for(const y of [-.12, -.20, -.28]) on("hoop", M.at(0, y, 0, .50 * (.70 + (-y - .1) * 1.35), .22, .40 * (.70 + (-y - .1) * 1.35)), rgb("#b98242"), { gloss: .1 });
    /* the fruits the Land is praised for: pomegranates, figs, dates, olives and grapes */
    for(const [x, y, z, k] of [[-.20, -.46, .06, .175], [.14, -.50, .10, .185]]){ on("ball", M.at(x, y, z, k), rgb("#cf2f45"), { gloss: .45 }); for(let i = 0; i < 5; i++){ const a = i * 1.2566; on("spike", chain(M.at(x + Math.cos(a) * .026, y - k * .95, z + Math.sin(a) * .026), M.ry(-a), M.rz(.4), M.at(0, 0, 0, .05, .085, .03)), rgb("#b8283c")); } }
    for(const [x, z, q] of [[.33, -.02, .3], [-.36, -.02, -.4]]){ const T = chain(M.at(x, -.42, z), M.rz(q)); on("ball", chain(T, M.at(0, .02, 0, .105, .095, .105)), rgb("#6d3f7d"), { gloss: .3 }); on("spike", chain(T, M.at(0, -.05, 0, .085, .10, .085)), rgb("#6d3f7d"), { gloss: .3 }); }
    for(const [x, y, z, q] of [[-.09, -.385, -.24, .5], [.03, -.40, -.26, -.4], [-.20, -.375, -.21, 1.2]]) on("ball", chain(M.at(x, y, z), M.rz(q), M.at(0, 0, 0, .072, .040, .040)), rgb("#7a4420"), { gloss: .7 });
    for(let i = 0; i < 17; i++){ const l = Math.floor((-1 + Math.sqrt(1 + 8 * i)) / 2), a = i - l * (l + 1) / 2; on("ball", M.at(.265 + (a - l / 2) * .066, -.185 - (4.4 - l) * .062, -.335 - (i % 2) * .018 + (4 - l) * .012, .038), rgb(i % 3 ? "#7f47a8" : "#9a62c4"), { gloss: .75 }); }
    for(const [x, z] of [[-.31, -.20], [.10, -.23], [.16, -.18]]) on("ball", M.at(x, -.385, z, .034, .042, .034), rgb("#7f9a35"), { gloss: .6 }); for(const [a, c] of [[.95, LEAF], [-.35, rgb("#79b548")]]) on("blade", chain(M.at(.27, -.445, -.335), M.rz(a), M.rx(.5), M.at(0, 0, 0, .15, .23, .16)), c, { gloss: .25 });
  },
  fruittree(on, o){
    const s = o.calm ? 0 : Math.sin(o.t * .9) * .008, G = [rgb("#4f9f45"), rgb("#6fbb52"), rgb("#5cae50")];
    on("rod", M.at(0, 0, 0, .125, .50, .125), rgb("#8a6440"), { gloss: .04 }); on("spike", M.at(0, 0, 0, .24, .20, .24), rgb("#8a6440")); on("bush", M.at(0, .01, 0, .24, .055, .20), rgb("#7a5230"));
    const L = [[0, -.72, .02, .25], [-.20, -.57, -.03, .19], [.20, -.58, -.02, .20], [0, -.54, -.13, .19]]; L.forEach(([x, y, z, k], i) => on("bush", chain(M.at(x + s * -y, y, z), M.ry(i * 2), M.at(0, 0, 0, k)), G[i % 3], { kind: 5, gloss: .05 }));
    for(let i = 0; i < 13; i++){ const [x, y, z, k] = L[i % 4], a = -H2 + ((i * .618) % 1 - .5) * 2.2, h = ((i * .377) % 1 - .45) * 1.3, q = Math.cos(h); on("ball", M.at(x + Math.cos(a) * k * q * .97, y + Math.sin(h) * k * .97, z + Math.sin(a) * k * q * .97, .040), rgb(["#e0304a", "#ff9a2e", "#8b4fae"][i % 3]), { gloss: .7, cast: false }); }
  },
  /* its real words, from "Vayehi bimei Achashverosh": the first column is the right one, and the rest of it is rolled up at the left */
  megillah(on){
    const P = rgb("#f4dfb2"); on("sheet", M.at(0, -.02, 0, 1.0), P, { kind: 18, gloss: .06 }); on("scroll", M.at(-.398, -.02, 0, .080, .75, .080), mix(P, rgb("#b98242"), .30), { gloss: .10 });
  },
  grogger(on, o){
    const a = o.calm ? .5 : o.t * (o.spin ? 9 : 1.5), B = M.rz(.16); on("rod", chain(B, M.at(0, 0, 0, .075, .60, .075)), rgb("#e5533d"), { gloss: .6 }); on("ball", chain(B, M.at(0, -.03, 0, .058, .045, .058)), rgb("#ffc928"), { gloss: .6 });
    const T = chain(B, M.at(0, -.70, 0), M.ry(-.25 + (o.calm ? 0 : o.spin ? a : Math.sin(a) * .5))), Y = rgb("#ffc928"), BL = rgb("#3d9fe0");
    on("rod", chain(T, M.at(0, .20, 0, .10, .40, .10)), Y, { gloss: .6 }); on("ball", chain(T, M.at(0, -.22, 0, .062, .045, .062)), Y, { gloss: .6 }); for(let i = 0; i < 8; i++) on("sharp", chain(T, M.ry(i * .7854), M.at(.075, 0, 0, .06, .13, .030)), rgb("#e5533d"), { gloss: .5 });
    for(const y of [-.135, .135]) on("soft", chain(T, M.at(.25, y, 0, .64, .058, .17)), BL, { gloss: .55 }); on("soft", chain(T, M.at(.53, 0, 0, .10, .33, .175)), BL, { gloss: .55 }); on("sharp", chain(T, M.at(.29, 0, 0), M.rz(o.calm ? 0 : Math.sin(a * 6) * .05), M.at(0, 0, 0, .40, .024, .11)), rgb("#f4e2b8"), { gloss: .2 });
  },
  mishloach(on){
    const S = rgb("#d9a559"), D = rgb("#b98242"); on("bowl", M.at(0, 0, 0, .50, .90, .36), S, { kind: 5, gloss: .1 }); for(const y of [-.13, -.22, -.31]) on("hoop", M.at(0, y, 0, .37 + (-y - .13) * .62, .22, .27 + (-y - .13) * .45), D, { gloss: .1 });
    on("handle", M.at(0, -.38, .06), S, { kind: 5, gloss: .1 }); for(const i of [3, 8, 13, 18, 23]){ const a = Math.PI * i / 26; on("ball", chain(M.at(Math.cos(a) * .455, -.38 - Math.sin(a) * .50, .06), M.rz(-a), M.at(0, 0, 0, .044, .026, .044)), D, { gloss: .1 }); }
    /* hamantashen, a bottle of grape juice and something sweet */
    on("rod", M.at(-.20, -.24, .10, .20, .34, .20), rgb("#5c1f6b"), { gloss: .9 }); on("spike", M.at(-.20, -.56, .10, .20, .22, .20), rgb("#5c1f6b"), { gloss: .9 }); on("rod", M.at(-.20, -.62, .10, .068, .18, .068), rgb("#5c1f6b"), { gloss: .9 }); on("rod", M.at(-.20, -.78, .10, .080, .05, .080), GOLD, { gloss: .8 }); on("rod", M.at(-.20, -.36, .10, .206, .14, .206), WHITE, { gloss: .3 });
    hamantash(on, chain(M.at(.13, -.54, .02), M.rx(-.18), M.rz(.10)), .215); hamantash(on, chain(M.at(.28, -.45, -.09), M.rx(-.30), M.rz(.45)), .185); hamantash(on, chain(M.at(-.02, -.44, -.14), M.rx(-.35), M.rz(-.20)), .185);
    for(const [x, c] of [[-.24, "#ef4f6b"], [.17, "#3d9fe0"], [-.34, "#49b85c"]]) on("ball", M.at(x, -.42, -.20 + Math.abs(x) * .3, .058), rgb(c), { gloss: .95 });
  },
  /* three of them, as on Pesach night, on their cloth */
  matzah(on){
    const C = rgb("#f3dcae"); on("soft", M.at(0, -.030, .02, .96, .06, .56), rgb("#fdfaf2"), { gloss: .05 }); on("soft", M.at(0, -.028, .02, .985, .030, .585), rgb("#4f86d6"), { gloss: .1 });
    [[.070, .20, .30, 2.1], [-.050, .115, .23, 4.0], [.01, 0, .15, 0]].forEach(([x, z, lean, turn], n) => on("matzah", chain(M.at(x, -.045, z), M.rx(-lean), M.at(0, -.43, 0, .435), M.rz(turn)), n < 2 ? mix(C, rgb("#c99a5a"), .22) : C, { kind: 17, gloss: .05, a: n * 3.7 }));
  },
  fire(on, o){
    for(let i = 0; i < 9; i++){ const a = i / 9 * 6.283; on("bush", M.at(Math.cos(a) * .40, -.045, Math.sin(a) * .30, .085, .070, .080), i % 2 ? rgb("#b9b1a2") : rgb("#cfc6b4"), { gloss: .1 }); }
    for(let i = 0; i < 5; i++){ const a = i / 5 * 6.283 + .4; on("rod", chain(M.at(Math.cos(a) * .27, -.03, Math.sin(a) * .20), M.ry(-a), M.rz(-.85), M.at(0, 0, 0, .085, .40, .085)), i % 2 ? WOOD : DARK, { gloss: .05 }); }
    for(const [x, z, k, c, i] of [[0, .03, .66, "#ff7a2a", 0], [-.13, 0, .44, "#ff8f2e", 1], [.14, -.01, .48, "#ff8f2e", 2], [0, -.06, .42, "#ffc53a", 3], [.03, -.10, .24, "#fff0a8", 4]]){ const w = o.calm ? 0 : Math.sin(o.t * 6 + i * 1.8) * .09, q = o.calm ? 1 : 1 + .12 * Math.sin(o.t * 8.4 + i * 2.3); on("flame", chain(M.at(x, -.12, z), M.rz(w), M.at(0, 0, 0, k * .44, k * q, k * .36)), rgb(c), { glow: .8, cast: false }); }
    o.glow(0, -.42, -.06, .52, [1, .72, .30], .42); if(!o.calm) for(let i = 0; i < 6; i++){ const q = (o.t * .5 + i / 6) % 1; o.glow(Math.sin(i * 2.4 + q * 3) * .14, -.40 - q * .58, 0, .018 * (1.3 - q), [1, .80, .35], 1 - q); }
  },
  /* a flag for the parade on Lag BaOmer and for hakafos, with an alef on it and an apple on top */
  flag(on, o){
    on("rod", M.at(-.34, 0, 0, .038, .93, .038), WOOD, { gloss: .3 }); on("ball", M.at(-.34, -.955, 0, .062, .056, .062), RED, { gloss: .7 }); on("rod", chain(M.at(-.34, -1.0, 0), M.rz(.3), M.at(0, 0, 0, .009, .035, .009)), DARK);
    const C = o.colour || rgb("#2f86c9"), n = 16, wide = .72, at = t => (o.calm ? Math.sin(t * 5) : Math.sin(t * 5.4 - o.t * 3.4)) * .045 * t, step = wide / n;
    for(let i = 0; i < n; i++){ const t = i / n, z = at(t), q = at(t + 1 / n), T = chain(M.at(-.32 + (t + .5 / n) * wide, -.655, (z + q) / 2), M.ry(-Math.atan2(q - z, step))); on("sharp", chain(T, M.at(0, 0, 0, step * 1.12, .47, .014)), C, { gloss: .12 }); for(const e of [-1, 1]) on("sharp", chain(T, M.at(0, e * .205, 0, step * 1.12, .032, .020)), rgb("#ffd34d"), { gloss: .2 }); }
    if(o.stamp) o.stamp(o.letter || "א", .035, -.655, -.055, .0031, WHITE);
  },
  /* Each of them a true square, six by six and half as thick, never rounded: so the Rebbe asked that they be shown. On Har Sinai, that blossomed */
  luchos(on){
    const G = rgb("#6cb04f"), r = dice(11); on("hill", M.at(0, 0, .02, .53, .33, .36), G, { kind: 5 });
    for(const e of [1, -1]) on("sharp", chain(M.at(e * .222, -.545, .02), M.ry(e * .07), M.at(0, 0, 0, .435, .435, .2175)), rgb("#3c74c8"), { kind: 19, gloss: .8, a: e > 0 ? 0 : 1 });
    for(let i = 0; i < 26; i++){ const a = -H2 + (r() - .5) * 2.7, u = r(), k = .97 - u * .38, x = Math.cos(a) * .53 * k, z = .02 + Math.sin(a) * .36 * k; on("dot", M.at(x, -.012 - u * .295, z, .017 + r() * .008), rgb(["#ff8fb8", "#ffe07a", "#ffffff", "#c9a2f0"][i % 4]), { gloss: .2, cast: false }); }
  },
  apple(on, o){
    on("apple", M.at(-.20, -.275, .05, .285), RED, { gloss: .75 }); on("rod", chain(M.at(-.20, -.44, .05), M.rz(.22), M.at(0, 0, 0, .026, .16, .026)), DARK); on("blade", chain(M.at(-.185, -.525, .04), M.rz(1.05), M.rx(.25), M.at(0, 0, 0, .14, .25, .16)), LEAF, { gloss: .3 });
    on("bowl", M.at(.24, 0, -.10, .245, .52, .245), rgb("#5fb3ea"), { gloss: .9 }); on("disc", M.at(.24, -.165, -.10, .205, .02, .205), HONEY, { gloss: 1 }); ON.spoon(on, { ...o, at: chain(M.at(.25, -.16, -.10), M.rz(.42), M.at(0, 0, 0, .56)) });
  },
  dreidel(on, o){
    const C = o.colour || rgb("#3d9fe0"), a = o.spin && !o.calm ? o.t * 16 : 0, T = chain(M.rz(o.spin && !o.calm ? Math.sin(o.t * 9) * .06 : .0), M.ry(a)); on("point", chain(T, M.ry(Math.PI / 4), M.at(0, 0, 0, .335, .30, .335)), mix(C, [0, 0, 0], .08), { gloss: .55 }); on("top", chain(T, M.at(0, -.49, 0, .475, .40, .475)), C, { gloss: .6 }); for(const y of [-.305, -.675]) on("top", chain(T, M.at(0, y, 0, .49, .035, .49)), GOLD, { gloss: .8 });
    on("rod", chain(T, M.at(0, -.68, 0, .085, .24, .085)), GOLD, { gloss: .7 }); on("ball", chain(T, M.at(0, -.93, 0, .066, .050, .066)), GOLD, { gloss: .8 }); if(!a && o.stamp) o.stamp(o.letter || "ש", 0, -.49, -.305, .0038, WHITE);
    /* Chanukah gelt beside it */
    if(!o.bare) for(const [x, y, z, q] of [[.34, 0, -.06, 0], [.345, -.021, -.055, 0], [.335, -.042, -.065, 0], [-.33, 0, -.10, 0], [-.19, 0, -.27, 0], [.17, 0, -.29, 0]]) on("coin", M.at(x, y, z, .092), GOLD, METAL);
  },
  /* the honey spoon. It stands on the honey end; `at` is where, if not here */
  /* a door, and its mezuzah: on the right as you come in, at the bottom of the top third, leaning inwards */
  door(on, o){
    const F = rgb("#f6efe0"), D = rgb("#b06a35"), L = rgb("#c98549"), Q = { kind: 3, a: 0, b: 1.3, gloss: .18 }; on("soft", M.at(0, -.02, -.02, .86, .055, .30), rgb("#b9b2a4"), { gloss: .05 });
    for(const e of [-1, 1]) on("soft", M.at(e * .325, -.50, 0, .115, .96, .13), F, { gloss: .1 }); on("soft", M.at(0, -.945, 0, .80, .11, .15), F, { gloss: .1 }); on("sharp", M.at(0, -.47, .015, .54, .86, .07), D, Q);
    for(const [y, h] of [[-.70, .30], [-.27, .34]]) for(const e of [-1, 1]){ on("soft", M.at(e * .122, y, -.024, .200, h, .030), L, Q); on("soft", M.at(e * .122, y, -.040, .140, h - .07, .022), D, Q); } on("ball", M.at(-.215, -.455, -.075, .034), GOLD, METAL); on("disc", chain(M.at(-.215, -.455, -.030), M.rx(H2), M.at(0, 0, 0, .042, .020, .042)), GOLD, METAL);
    if(!o.bare) mezuzah(on, .325, -.719, -.078, 1);
  },
  /* a mezuzah by itself: the case, and the scroll that goes in it */
  mezuzah(on, o){
    const T = chain(M.at(.07, -.03, 0), M.rz(-.20)); on("soft", chain(T, M.at(0, -.46, 0, .245, .80, .20)), SILVER, METAL); for(const y of [-.03, -.89]) on("ball", chain(T, M.at(0, y, 0, .115, .075, .095)), GOLD, METAL); on("soft", chain(T, M.at(0, -.50, -.082, .165, .40, .05)), rgb("#2f5fa8"), { gloss: .5 });
    if(o.stamp){ const [x, y] = [T[1] * -.50 + T[3], T[5] * -.50 + T[7]]; o.stamp("ש", x, y, -.125, .0021, GOLD); }
    const C = rgb("#f5ead2"); on("scroll", chain(M.at(-.33, -.075, -.10), M.rz(H2), M.rx(.3), M.at(0, .20, 0, .072, .40, .072)), C, { gloss: .06 }); on("ring", chain(M.at(-.33, -.075, -.10), M.rz(H2), M.at(0, 0, 0, .075, .26, .075)), RED, { gloss: .3 });
  },
  /* the pushka, and a coin on its way in. o.coin: 0 above it, 1 inside */
  pushka(on, o){
    const B = rgb("#2f74c9"), q = o.coin == null ? .22 : o.coin; on("tin", M.at(0, 0, .02, .36, .70, .36), B, { gloss: .75 }); on("tin", M.at(0, -.17, .02, .368, .36, .368), WHITE, { gloss: .5 }); for(const y of [-.17, -.515]) on("band", M.at(0, y, .02, .374, .022, .374), GOLD, METAL);
    on("sharp", M.at(0, -.702, .02, .25, .010, .055), INK, { gloss: .1 }); if(q < 1) on("coin", chain(M.at(0, -.72 - (1 - q) * .22, .02), M.rx(H2), M.ry(.2), M.at(0, 0, 0, .115)), GOLD, METAL);
    if(o.stamp) [..."צדקה"].forEach((c, i) => o.stamp(c, .185 - i * .124, -.342, -.352, .00165, B));
  },
  /* a siddur: it opens from the other side, so its back is on the right */
  siddur(on, o){
    const C = rgb("#7a2f35"), T = chain(M.at(0, 0, 0), M.rx(-.08), M.ry(.24)); for(const z of [.10, -.065]) on("box", chain(T, M.at(0, -.45, z, .70, .90, .035)), C, { gloss: .35 }); on("sharp", chain(T, M.at(-.012, -.45, .02, .645, .84, .15)), rgb("#f6ecd4"), { gloss: .05 }); on("rod", chain(T, M.at(.345, 0, .017, .05, .90, .20)), C, { gloss: .35 });
    for(const [x, y, w, h] of [[-.02, -.81, .54, .014], [-.02, -.09, .54, .014], [-.283, -.45, .014, .734], [.243, -.45, .014, .734]]) on("sharp", chain(T, M.at(x, y, -.086, w, h, .010)), GOLD, METAL); on("crown", chain(T, M.at(-.02, -.60, -.10, .085, .15, .03)), GOLD, METAL);
    if(o.stamp){ const at = x => [T[0] * x + T[2] * -.10 + T[3], T[8] * x + T[10] * -.10 + T[11]]; [..."סידור"].forEach((c, i) => { const [x, z] = at(.162 - i * .092); o.stamp(c, x, -.475, z - .012, .00140, GOLD); }); }
  },
  /* An open siddur on a shtender. What is holy never lies on the ground, and nobody stands on it: the letters that go up in the
     game are in the air over its pages (glade.js). Its lines are only lines: whatever is written has to be real, and here it would
     be too small to be. o.cover: its colour; o.light: how much light there is on the pages; o.bare: without the siddur */
  shtender(on, o){
    const W1 = rgb("#bd8a55"), D = rgb("#94643a"), grain = { kind: 3, a: 1, b: 1.3, gloss: .28 }, stand = { ...grain, a: 0 }, B = chain(M.at(0, -STAND, 0), M.rx(.42)), LINE = rgb("#a08a68"), C = o.cover || rgb("#7a2f35"), L = { cast: false, gloss: 0 };
    on("soft", M.at(0, -.035, .01, .96, .070, .60), D, grain); for(const e of [-1, 1]){ on("sharp", M.at(e * .425, -.330, -.105, .055, .52, .27), W1, stand); on("sharp", M.at(e * .425, -.390, .140, .055, .64, .24), W1, stand); }
    on("sharp", M.at(0, -.39, .235, .82, .64, .03), rgb("#6f4a2a"), stand); on("sharp", M.at(0, -.315, .01, .82, .035, .46), W1, grain); on("sharp", M.at(0, -.185, -.215, .82, .235, .03), W1, stand); on("soft", M.at(0, -.185, -.232, .62, .135, .02), D, stand);      /* closed below, and above that a shelf */
    for(const [x, w, h, c] of [[-.335, .070, .165, "#1f4f8f"], [-.262, .060, .150, "#7a2f35"], [-.196, .066, .172, "#2f6b4c"], [.150, .070, .160, "#5a3a78"], [.224, .062, .172, "#7a2f35"], [.294, .066, .150, "#1f4f8f"], [.358, .050, .165, "#8a5a2b"]]){ on("sharp", M.at(x, -.3325 - h / 2, -.03, w, h, .24), rgb(c), { gloss: .3 }); for(const y of [.22, .78]) on("sharp", M.at(x, -.3325 - h * y, -.152, w * .98, .010, .006), GOLD, L); }
    on("soft", chain(B, M.at(0, 0, 0, 1.04, .050, .70)), W1, grain); on("soft", chain(B, M.at(0, -.045, -.335, 1.04, .070, .036)), D, grain); if(o.bare) return;
    const S_ = chain(B, M.at(0, -.026, .012, .90)); on("box", chain(S_, M.at(0, -.015, 0, 1.06, .030, .72)), C, { gloss: .35 }); on("rod", chain(S_, M.at(0, -.028, .36), M.rx(H2), M.at(0, 0, 0, .030, .72, .030)), C, { gloss: .3 });
    for(const e of [-1, 1]){ const P = chain(S_, M.at(e * .02, -.042, 0), M.rz(e * .10)); on("box", chain(P, M.at(e * .245, -.022, 0, .490, .060, .66)), rgb("#fff8e6"), { gloss: .1, glow: o.light || 0 });
      for(let i = 0; i < 7; i++) on("sharp", chain(P, M.at(e * (.245 - (i === 6 ? e * .07 : 0)), -.0535, .205 - i * .076, i === 6 ? .24 : .38, .002, .018)), LINE, L); on("sharp", chain(P, M.at(e * .245, -.0535, .275, .17, .002, .026)), GOLD, L); }
    on("sharp", chain(S_, M.at(.02, -.046, -.375, .030, .006, .10)), rgb("#e0a52a"), { gloss: .3 });
  },
  /* The Mitzvah Tank. It drives to the left, the way we read, so it is the driver's side that we see and the door is
     towards the houses. o.turn: how far the wheels have gone round; o.sign: the big white board on its side stays empty for something */
  tank(on, o){
    const B = rgb("#f4f7fb"), BL = rgb("#1f6fd0"), Y = rgb("#ffc928"), GL = rgb("#8fd0ee"), D = rgb("#30343c"), a = o.turn || 0, Q = { gloss: .7 };
    on("soft", M.at(.02, -.165, 0, 1.94, .10, .66), D, { gloss: .3 });
    on("soft", M.at(.27, -.555, 0, 1.44, .75, .74), B, Q); on("nose", M.at(-.69, -.365, 0, .62, .42, .70), B, Q); on("soft", M.at(-.60, -.79, 0, .52, .28, .73), B, Q);
    on("soft", chain(M.at(-.735, -.585, 0), M.rz(-.42), M.at(0, 0, 0, .14, .30, .66)), GL, { gloss: 1 }); on("soft", M.at(-.555, -.555, -.335, .33, .28, .06), GL, { gloss: 1 }); on("sharp", M.at(-.555, -.405, -.366, .37, .025, .03), B, Q);
    on("sharp", M.at(.02, -.265, -.374, 1.90, .075, .012), BL, Q); on("sharp", M.at(.02, -.332, -.374, 1.90, .022, .012), Y, Q); on("sharp", M.at(.20, -.895, -.374, 1.30, .035, .012), BL, Q);
    on("soft", M.at(.34, -.605, -.366, .86, .500, .05), BL, { gloss: .5 }); on("soft", M.at(.34, -.605, -.378, .80, .445, .05), WHITE, { gloss: .15 });
    if(o.stamp && !o.sign) [..."מצוה"].forEach((c, i) => o.stamp(c, .34 + .27 - i * .18, -.612, -.424, .0030, BL));
    on("soft", M.at(-.985, -.215, 0, .07, .11, .70), D, { gloss: .5 }); on("soft", M.at(.985, -.215, 0, .06, .10, .70), D, { gloss: .5 }); for(const z of [-.24, .24]) on("ball", M.at(-.985, -.345, z, .035, .055, .055), rgb("#fff3c4"), { gloss: 1, glow: .5 }); on("soft", M.at(.985, -.40, -.30, .03, .12, .06), RED, { gloss: .8 });
    for(const x of [-.63, .56, .80]){ on("ball", M.at(x, -.155, -.30, .185, .175, .06), D, { gloss: .1 }); for(const z of [-.30, .30]){ const T = chain(M.at(x, -.150, z), M.rx(H2), M.ry(-a)); on("tyre", chain(T, M.at(0, 0, 0, .150, .30, .150)), rgb("#2b2e34"), { gloss: .15 }); on("hub", chain(T, M.at(0, 0, 0, .150, .36, .150)), SILVER, METAL); for(let i = 0; i < 5; i++) on("dot", chain(T, M.ry(i * 1.2566), M.at(.052, -.052 * Math.sign(-z), 0, .012, .018, .012)), D); } }
    /* on the roof: the box that keeps it cool, and the loudspeaker, for the nigunim */
    on("soft", M.at(.62, -.965, .02, .34, .09, .40), rgb("#dfe5ec"), { gloss: .3 }); on("rod", M.at(-.46, -.92, 0, .045, .09, .045), D); on("horned", chain(M.at(-.40, -1.02, 0), M.rz(-H2), M.at(0, 0, 0, .105, .26, .105)), Y, { gloss: .7 });
    if(o.flag){ on("rod", M.at(.93, -.90, -.20, .022, .40, .022), SILVER, METAL); const w = o.calm ? .1 : Math.sin(o.t * 5) * .12; on("sharp", chain(M.at(.93, -1.20, -.20), M.ry(w), M.at(.12, 0, 0, .24, .16, .012)), o.flag, { gloss: .3 }); }
  },
  /* 770 Eastern Parkway, after photographs of it: two wide gables with a narrow one between them, stone with teeth round the
     windows, the dark bay on its stone foot over the door, chimneys at both ends, and in front the steps and the low brick wall.
     It stands on U; Y(v) is v above that */
  "770"(on, o){
    const BL = rgb("#262b33"), R = rgb("#a9563c"), ST = rgb("#e4d8bf"), SL = rgb("#6f8491"), GL = o.lit ? rgb("#ffdf87") : rgb("#7fa3b8"), D = rgb("#dd9a35"), B = (a, b) => ({ kind: 20, a: Math.round(a * 1.4), b: Math.round(b * 1.4), gloss: .04 }), S = { gloss: .08 }, lamp = o.lit ? { glow: .75, gloss: .6 } : { gloss: .95, glow: .05 }, U = .062, Y = v => -(U + v), tip = (x, v, z, w, h, d, c) => on("point", chain(M.at(x, Y(v + h), z), M.rx(Math.PI), M.ry(Math.PI / 4), M.at(0, 0, 0, w, h, d)), c, { gloss: .12 });
    const window_ = (x, v, z, w, h, n, across) => { on("sharp", M.at(x, Y(v), z, w + .030, h + .030, .02), ST, S); for(const e of [-1, 1]) for(let i = 0; i < 3; i++) on("sharp", M.at(x + e * (w / 2 + .021), Y(v + (i - 1) * h * .37), z + .003, .020, h * .17, .02), ST, S); on("sharp", M.at(x, Y(v - h / 2 - .017), z - .006, w + .046, .012, .03), ST, S);
      on("sharp", M.at(x, Y(v), z - .011, w, h, .012), GL, lamp); for(let i = 1; i < n; i++) on("sharp", M.at(x - w / 2 + w * i / n, Y(v), z - .018, .008, h, .012), ST, S); for(const y of [-.25, 0, .25]) on("sharp", M.at(x, Y(v + h * y), z - .0165, w, .0028, .008), mix(GL, BL, .45), S); if(across) on("sharp", M.at(x, Y(v + h * .20), z - .018, w, .008, .012), ST, S); };
    const slope = (x, v0, v1, half, z, k) => { const a = Math.atan2(v1 - v0, half), l = Math.hypot(half, v1 - v0); for(const q of [-1, 1]) on("sharp", chain(M.at(x + q * half / 2, Y((v0 + v1) / 2 + .006), z), M.rz(q * a), M.at(0, 0, 0, l * 1.06, k, .034)), ST, S); tip(x, v1 + .012, z, k, .045, k, ST); };
    /* the long roof behind it all, and the chimneys */
    on("sharp", M.at(0, Y(.27), .18, .96, .54, .28), R, B(38, 26)); on("sharp", chain(M.at(0, Y(.600), .13), M.rx(.62), M.at(0, 0, 0, .94, .20, .05)), SL, { kind: 7, b: 6, gloss: .15 });
    for(const e of [-1, 1]){ on("sharp", M.at(e * .462, Y(.655), .06, .062, .20, .075), R, B(3, 9)); on("sharp", M.at(e * .462, Y(.752), .06, .076, .016, .09), ST, S); for(const q of [-.016, .016]) on("rod", M.at(e * .462 + q, Y(.758), .06, .024, .036, .024), rgb("#c97b4d"), S); }
    for(const e of [-1, 1]){ const x = e * .325; on("sharp", M.at(x, Y(.2885), 0, .35, .577, .30), R, B(15, 29)); on("gable", M.at(x, Y(.577), 0, .35, .17, .30), R, B(15, 8)); slope(x, .577, .747, .175, -.150, .020);
      for(const q of [-1, 1]) on("sharp", M.at(x + q * .172, Y(.585), -.148, .032, .030, .04), ST, S); on("sharp", chain(M.at(x, Y(.655), -.151), M.rz(Math.PI / 4), M.at(0, 0, 0, .026, .026, .012)), ST, S);
      window_(x, .505, -.152, .145, .090, 3); window_(x, .322, -.152, .150, .115, 3); window_(x, .115, -.152, .205, .160, 4, true); on("sharp", M.at(x, Y(.438), -.151, .35, .010, .014), ST, S); on("sharp", M.at(x, Y(.224), -.151, .35, .008, .012), ST, S); on("sharp", M.at(x, Y(.010), -.152, .35, .020, .02), ST, S); }
    /* the middle, a little further back, between two little towers, and the pipes that bring the rain down */
    on("sharp", M.at(0, Y(.29), .05, .32, .58, .28), R, B(13, 29)); on("gable", M.at(0, Y(.578), .05, .22, .105, .28), R, B(9, 5)); slope(0, .578, .683, .110, -.090, .017); on("sharp", chain(M.at(0, Y(.625), -.092), M.rz(Math.PI / 4), M.at(0, 0, 0, .020, .020, .010)), ST, S);
    for(const e of [-1, 1]){ on("sharp", M.at(e * .128, Y(.560), -.088, .032, .17, .032), R, B(2, 9)); on("sharp", M.at(e * .128, Y(.648), -.088, .042, .014, .042), ST, S); tip(e * .128, .655, -.088, .030, .040, .030, ST); on("rod", M.at(e * .146, Y(0), -.110, .013, .55, .013), rgb("#c3cdd6"), { gloss: .5 }); }
    window_(0, .500, -.092, .105, .085, 3);
    /* the bay: three dark sides full of little panes, a slate cap, and the stone it rests on */
    for(const s of [-1, 1, 0]){ const T = chain(M.at(s * .066, Y(.355), -.150 + Math.abs(s) * .020), M.ry(s * .80)), w = s ? .062 : .082; on("sharp", chain(T, M.at(0, 0, .012, w + .010, .150, .040)), BL, { gloss: .25 }); on("sharp", chain(T, M.at(0, 0, -.011, w * .84, .120, .008)), GL, lamp); for(let i = 1; i < 3; i++) on("sharp", chain(T, M.at((i / 3 - .5) * w * .84, 0, -.017, .005, .120, .006)), BL); for(const y of [-.022, .022]) on("sharp", chain(T, M.at(0, y, -.017, w * .84, .0045, .006)), BL); }
    on("sharp", M.at(0, Y(.434), -.122, .180, .014, .110), BL, { gloss: .2 }); on("sharp", M.at(0, Y(.277), -.122, .180, .014, .110), BL, { gloss: .2 }); on("hip", M.at(0, Y(.463), -.112, .196, .048, .118), SL, { kind: 7, b: 4, gloss: .15 }); on("sharp", M.at(0, Y(.489), -.105, .100, .006, .060), mix(SL, [0, 0, 0], .2), S); for(const [v, w, d, h] of [[.264, .182, .112, .014], [.251, .150, .096, .014], [.238, .112, .078, .014], [.225, .070, .058, .014]]) on("soft", M.at(0, Y(v), -.085 - d * .30, w, h, d), ST, S); on("ball", M.at(0, Y(.214), -.108, .012, .012, .012), ST, S);
    /* the door, in its arch, a narrow window on each side of it, and the mezuzah */
    on("sharp", M.at(0, Y(.106), -.098, .166, .214, .05), ST, S); for(const e of [-1, 1]) for(let i = 0; i < 4; i++) on("sharp", M.at(e * .088, Y(.022 + i * .052), -.096, .026, .026, .046), ST, S); on("sharp", M.at(0, Y(.197), -.124, .142, .022, .008), mix(ST, [0, 0, 0], .10), S); on("sharp", M.at(0, Y(.084), -.116, .124, .176, .02), mix(ST, [0, 0, 0], .16), S);
    on("sharp", M.at(0, Y(.079), -.124, .104, .160, .03), D, { kind: 3, a: 0, b: 2, gloss: .3 }); for(const q of [-1, 1]) on("sharp", chain(M.at(q * .030, Y(.171), -.128), M.rz(q * .20), M.at(0, 0, 0, .066, .012, .030)), ST, S); for(const e of [-1, 1]){ for(const [v, h] of [[.028, .030], [.068, .038], [.112, .036]]) on("soft", M.at(e * .023, Y(v), -.141, .036, h, .006), mix(D, [1, 1, 1], .22), { gloss: .4 }); on("soft", M.at(e * .023, Y(.146), -.141, .028, .020, .006), GL, lamp);
      on("sharp", M.at(e * .118, Y(.098), -.094, .046, .098, .016), ST, S); on("sharp", M.at(e * .118, Y(.098), -.103, .028, .078, .010), BL, { gloss: .3 }); on("sharp", M.at(e * .118, Y(.098), -.109, .020, .068, .006), GL, lamp); on("sharp", M.at(e * .118, Y(.098), -.113, .003, .068, .004), BL); } on("dot", M.at(-.045, Y(.090), -.146, .0065), GOLD, METAL); on("soft", M.at(0, Y(.180), -.140, .026, .008, .020), BL, { gloss: .4 });
    if(o.stamp) [..."770"].forEach((c, i) => o.stamp(c, -.020 + i * .020, Y(.197), -.131, .00026, BL)); mezuzah(on, .066, Y(.132), -.130, .25);
    /* the garden in front, the brick wall round it, and the steps up between two posts */
    on("sharp", M.at(0, -U / 2, -.09, 1.06, U, .42), rgb("#7fa862"), { gloss: .02 }); on("sharp", M.at(0, -U / 2 - .002, -.185, .24, U, .235), rgb("#b98a78"), { kind: 20, a: 10, b: 3, gloss: .04 }); for(const [y, z, w] of [[0, -.362, .235], [.021, -.330, .235], [.042, -.298, .235], [U - .001, -.176, .20], [U + .010, -.150, .18]]){ on("sharp", M.at(0, -y - .009, z, w, .018, .07), R, B(14, 1)); on("sharp", M.at(0, -y - .0185, z - .003, w + .006, .006, .076), ST, S); }
    for(const e of [-1, 1]){ on("sharp", M.at(e * .345, -.052, -.315, .37, .104, .035), R, B(17, 5)); on("sharp", M.at(e * .345, -.108, -.315, .385, .012, .050), ST, S); on("sharp", M.at(e * .142, -.068, -.320, .054, .136, .054), R, B(3, 7)); on("sharp", M.at(e * .142, -.141, -.320, .068, .014, .068), ST, S);
      for(const [x, h, k] of [[.27, .045, .050], [.36, .050, .058], [.45, .045, .052]]) on("bush", M.at(e * x, -U - h * .8, -.235, k, h, .040), rgb(x === .36 ? "#4a8a42" : "#58994c"), { kind: 5 });
      tip(e * .142, .148 - U, -.320, .046, .036, .046, ST);
      /* the black railing up to the door, and white flowers along the bottom of the house */
      on("sharp", M.at(e * .118, -.150, -.232, .006, .006, .150), BL, { gloss: .4 }); for(let i = 0; i < 6; i++) on("sharp", M.at(e * .118, -.105, -.300 + i * .027, .004, .090, .004), BL, { gloss: .4, cast: false });
      for(let i = 0; i < 12; i++) on("dot", M.at(e * (.235 + i * .024), -U - .070 - (i * 7 % 5) * .008, -.262 - (i % 3) * .006, .0085), i % 4 ? [1, 1, .97] : rgb("#ff8fb8"), { gloss: .1, cast: false }); }
    on("bush", M.at(-.208, Y(.085), -.200, .038, .100, .038), rgb("#3f7a3b"), { kind: 5 }); on("bush", M.at(.208, Y(.060), -.200, .040, .062, .040), rgb("#4a8a42"), { kind: 5 });
  },
  house(on){
    const W = rgb("#f8e9c8"), R = rgb("#c8503c"), F = rgb("#fffaf0"), GL = rgb("#8fc9ea"); on("sharp", M.at(0, -.275, .06, .80, .55, .56), W, { kind: 8, gloss: .04 }); on("gable", M.at(0, -.55, .06, .80, .36, .54), W, { gloss: .04 });
    for(const e of [-1, 1]) on("sharp", chain(M.at(e * .235, -.735, .06), M.rz(e * .735), M.at(0, 0, 0, .70, .055, .70)), R, { kind: 7, b: 9, gloss: .10 }); on("sharp", M.at(.26, -.86, .16, .11, .24, .11), rgb("#b9744f"), { gloss: .05 });
    on("sharp", M.at(-.16, -.205, -.225, .245, .425, .03), F, { gloss: .1 }); on("sharp", M.at(-.16, -.195, -.240, .180, .385, .02), rgb("#3f7fb8"), { gloss: .35 }); on("ball", M.at(-.215, -.19, -.256, .013), GOLD, METAL); mezuzah(on, -.058, -.314, -.244, .52);
    for(const [x, y, s] of [[.19, -.31, 1], [0, -.665, .62]]){ on("sharp", M.at(x, y, -.222, .26 * s, .24 * s, .03), F, { gloss: .1 }); on("sharp", M.at(x, y, -.234, .215 * s, .195 * s, .02), GL, { gloss: 1 }); on("sharp", M.at(x, y, -.245, .018, .20 * s, .012), F); on("sharp", M.at(x, y, -.245, .215 * s, .018, .012), F); }
    on("sharp", M.at(-.16, -.012, -.30, .30, .024, .14), rgb("#b9b2a4")); for(const [x, k] of [[.33, .10], [.19, .085], [-.375, .09]]) on("bush", M.at(x, -.055, -.27, k, k * .72, k * .8), rgb("#5cae50"), { kind: 5 });
  },
  mikdash,
  spoon(on, o){
    const T = o.at || M.at(), W = rgb("#c98f4e"); on("head", chain(T, M.at(0, 0, 0, .155, .34, .155)), W, { kind: 3, a: 1, b: 2, gloss: .25 }); on("rod", chain(T, M.at(0, -.32, 0, .062, .60, .062)), W, { kind: 3, a: 1, b: 2, gloss: .25 }); on("ball", chain(T, M.at(0, -.93, 0, .058, .050, .058)), W, { gloss: .25 });
    if(o.honey){ const O = { gloss: 1 }; for(let i = 0; i < 4; i++) on("ball", chain(T, M.at(0, -.035 - i * .056, 0, .115 + Math.sin((i + 1) / 5 * 3.14) * .052, .030, .115 + Math.sin((i + 1) / 5 * 3.14) * .052)), HONEY, O); const q = o.calm ? .5 : (o.t * .9) % 1; on("ball", chain(T, M.at(0, .015 + q * .05, 0, .050 - q * .012, .060 + q * .06, .050 - q * .012)), HONEY, O); }
  }
};
/* A plaited loaf, one long: two rows of fat plaits, each coming up from its own side, over the top, and in under the next one from
   the other side. High in the middle, narrow at the ends, and sesame where the egg was brushed on */
const CRUST = ["#c8762b", "#bf6c24", "#d08234"].map(rgb), SESAME = ["#fdf0cf", "#f3dcab", "#fff6df"].map(rgb);
function loaf(on, T, seed){
  const r = dice(seed), n = 13; T = chain(T, M.rx(.16)); on("ball", chain(T, M.at(0, -.095, 0, .43, .110, .175)), rgb("#c98a42"), { gloss: .2 });
  for(let i = 0; i < n; i++){
    const t = (i + .5) / n, e = Math.pow(Math.sin(t * Math.PI), .62), side = i % 2 ? 1 : -1, P = chain(T, M.at((t - .5) * .90, -(.046 + .128 * e), side * (.010 + .066 * e)), M.ry(side * (.60 + r() * .12)), M.rx(-side * .30), M.rz(.20)), k = [.054 + .068 * e, .050 + .058 * e, .056 + .138 * e].map(v => v * (.96 + r() * .08));
    on("lobe", chain(P, M.at(0, 0, 0, ...k)), CRUST[i % 3], { kind: 25, a: seed + i * 1.37, gloss: .62 });
    for(let j = 0; j < 11; j++){ const z = (r() - .5) * 1.25, x = (r() - .5) * .95, y = -Math.sqrt(Math.max(0, 1 - x * x - z * z)); if(y > -.45) continue; const q = swell([x, y, z]); on("dot", chain(P, M.at(...q.map((v, h) => v * k[h])), M.ry(r() * 6), M.at(0, 0, 0, .0112, .0046, .0064)), SESAME[j % 3], { gloss: .35, cast: false }); }
  }
}
const NIGHT = [.20, .24, .44];        /* o.dim: it stands in the dark. The light in the town goes on when a whole street is lit */
/* What is for Shabbos, for Yom Tov or for a mitzvah isn't put down on the ground, and a Sefer Torah, a siddur, a megillah and the parchment of a
   mezuzah never are. On the path and in the town they have a little table, with a white cloth, or with velvet. How high it is and how wide, from its middle; dim: in the dark */
const VELVET = new Set(["torah", "megillah", "siddur", "mezuzah"]);
export const TABLED = new Set([...VELVET, "candles", "challah", "kiddush", "matzah", "esrog", "lulav", "shofar", "apple", "rimon", "fruit", "mishloach"]);
export const laid = (on, name, high, wide, dim) => { const v = VELVET.has(name), T = M.at(0, 0, 0, wide, high, wide * .84), c = q => dim ? mix(q, NIGHT, .66) : q; on("cloth", T, c(v ? rgb("#23448f") : [.93, .92, .89]), { gloss: v ? .22 : .08 }); on("trim", T, c(GOLD), { gloss: dim ? .1 : .5 }); };
export const THINGS = Object.keys(ON);
export const solid = n => Object.hasOwn(ON, n);
/* Most are drawn round their own middle. These reach further to one side: a shofar to the right, a mezuzah to the left, where
   its parchment lies. So on the path the end of the shofar was off the screen, and in the town it was inside a house.
   `middle` says how far to move one over, and how big it may be, to stand in the middle of a space one wide */
const REACH = { shofar: [-.43, .76], grogger: [-.05, .68], mezuzah: [-.54, .18], "770": [-.56, .56], mikdash: [-.57, .57] };
export const reach = n => REACH[n] || [-.5, .5], middle = n => { const [l, r] = reach(n), k = Math.min(1, 1 / (r - l)); return [-(l + r) / 2 * k, k]; };

/* the same shapes, for whoever builds something out of them (street.js, town.js): parts(S)(where) puts one down */
export const parts = S => T => (n, t, c, p) => S().put(S().mesh("thing-" + n, MADE[n]), chain(T, t), c, p);
export { mezuzah, GOLD, SILVER, METAL };
/* S() is the stage. thing(name, where, how): where is any place, how is what it may do */
export function things(S){
  const mesh = n => S().mesh("thing-" + n, MADE[n]);
  return function thing(name, T, o = {}){
    if(!solid(name)) return false; const st = S(), k = Math.hypot(T[0], T[4], T[8]), at = (x, y, z) => [0, 4, 8].map(r => T[r] * x + T[r + 1] * y + T[r + 2] * z + T[r + 3]);
    ON[name]((n, t, c, p) => st.put(mesh(n), chain(T, t), o.dim ? mix(c, NIGHT, .66) : c, o.cast === false || o.dim ? { ...p, cast: false, ...(o.dim ? { glow: 0, gloss: .1 } : {}) } : p), { t: st.t, calm: st.calm, ...o,
      glow: (x, y, z, r, c, a) => o.dim || st.puff(...at(x, y, z), r * k, c, a, 3), stamp: (ch, x, y, z, u, c) => { if(o.dim) c = mix(c, NIGHT, .66); const p = at(x, y, z); st.stamp(ch, p[0] + st.dx, p[1], p[2], u * k, c, 3); } });
    return true;
  };
}
/* in place of the flat picture of its word, up in the air with a light behind it. r is where that is on the page */
export function held(st, thing, name, r, z, back = true){
  if(r.w < 3) return; z -= r.w * .45; const k = st.k(z), s = r.w * .96 * k, x = st.wx(r.cx, z), y = st.wy(r.cy, z), turn = st.calm ? 0 : Math.sin(st.t * 1.5) * .20;
  if(back) st.puff(x, y, z + s * .3, s * .88, [1, .97, .80], .95, 3);
  const [over, size] = middle(name); thing(name, chain(M.at(x, y, z), M.rx(.20), M.ry(turn), M.at(over * s, s * .48 * size, 0, s * size)), { cast: false });
}
/* the picture of a word (.pic, from picture() in art.js), z behind the glass: solid, if it is one of
   these, and flat if not. `up`: it is in the air, so it has a light behind it and no shadow */
export function pictured(st, thing, p, z, up = true){
  const r = st.rect(p), im = p.querySelector("svg"); if(r.w <= 2) return; if(solid(p.dataset.thing)) return held(st, thing, p.dataset.thing, r, z, up);
  st.picture(im ? st.drawing("w" + p.innerHTML.length + p.textContent, im.innerHTML, -24) : st.emoji(p.textContent), st.wx(r.cx, z), st.wy(r.cy, z), z, r.w / 100 * st.k(z), true, 1, up);
}
