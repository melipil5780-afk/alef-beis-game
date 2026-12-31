/* The Beis Hamikdash, where the Mitzvah Train is going: every mitzvah brings it nearer (train.js).
 *
 * It is one of the things (things.js): about one wide, standing on 0, with its front to us. It is drawn the way
 * people know it from the big model in Yerushalayim, and what can be checked follows Mishnayos Middos:
 *   the front is a hundred amos high and a hundred wide (4:6), and wider than what is behind it, "narrow behind and
 *   wide in front, like a lion" (4:7); its opening is forty high and twenty wide, with five beams of oak over it,
 *   each reaching out further than the one below it (3:7), and twelve steps up to it (3:6); a golden vine hangs over
 *   the way in, with leaves and grapes that people brought (3:8); along the edge of the roof are golden spikes, so
 *   that no bird rests there (4:6);
 *   in front of it the gate of Nikanor, and fifteen steps, round, like half a threshing floor (2:5), down to the
 *   Ezras Nashim, with a chamber in each of its corners (2:5), and the wall and its gate.
 * The marble is in rows of white and blue, "like the waves of the sea" (Bava Basra 4a). Light comes out of the
 * windows, because they were made to give light to the world (Menachos 86b).
 * What is brought there, and what is inside, is not shown.
 *
 * Everything below is measured in amos: x from the middle, y up from the floor of the Azarah, z away from the front of it.
 */
import { M, chain, shape, rgb, mix } from "./stage.js";

const H2 = Math.PI / 2, A = 1 / 150, LOW = 7.5, OUT = 13;      /* one amah; how much lower the Ezras Nashim is, and the ground outside */
const NIK = -50, FRONT = -162, BACK = 112, SIDE = 67.5;      /* where the gate of Nikanor is, the front wall, the back one, and the ones at the sides */
const WHITE = rgb("#f3eee3"), CREAM = rgb("#ece0c6"), MARBLE = rgb("#e4e9ee"), PALE = rgb("#eff1f1"), ROSE = rgb("#f0c0ae"), STONE = rgb("#f0e2c4"), ROOF = rgb("#ebe1cb"), OAK = rgb("#b87a3a"), GOLD = rgb("#f2bd3a"), LEAF = rgb("#ffc936"), LIGHT = rgb("#ffdf94");
const METAL = { kind: 15, gloss: .9 }, SHINY = { gloss: .85, glow: .20 }, S = { gloss: .16 };

/* ---------- the shapes ---------- */
const quad = (a, b, c, d) => [[a, b, c], [a, c, d]];
const cube = (x0, x1, y0, y1, z0, z1) => { const p = (i, j, k) => [i ? x1 : x0, j ? y1 : y0, k ? z1 : z0]; return [quad(p(0,0,0), p(1,0,0), p(1,1,0), p(0,1,0)), quad(p(1,0,1), p(0,0,1), p(0,1,1), p(1,1,1)), quad(p(0,0,1), p(0,0,0), p(0,1,0), p(0,1,1)), quad(p(1,0,0), p(1,0,1), p(1,1,1), p(1,1,0)), quad(p(0,1,0), p(1,1,0), p(1,1,1), p(0,1,1)), quad(p(0,0,1), p(1,0,1), p(1,0,0), p(0,0,0))].flat(); };
/* the corners of a flat outline, pushed back from z0 to z1 */
const push = (line, z0, z1) => { const o = [], n = line.length; for(let i = 1; i < n - 1; i++) o.push([[...line[0], z0], [...line[i], z0], [...line[i + 1], z0]]); for(let i = 0; i < n; i++){ const a = line[i], b = line[(i + 1) % n]; o.push(...quad([...a, z0], [...b, z0], [...b, z1], [...a, z1])); } return o; };
/* triangles that face out from the middle of what they belong to */
const out = (tris, c = [0, -.5, 0]) => tris.map(([p, q, r]) => { const u = q.map((v, i) => v - p[i]), w = r.map((v, i) => v - p[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], m = p.map((v, i) => (v + q[i] + r[i]) / 3 - c[i]); return n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0 ? [p, r, q] : [p, q, r]; });
const arc = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n * Math.PI));
const TOOTH = w => shape.raw(out(push([[-w, 0], [-w, -.70], [-w * .72, -.93], [0, -1], [w * .72, -.93], [w, -.70], [w, 0]], -.5, .5)));
const row = (n, one) => shape.join(Array.from({ length: n }, (_, i) => [one(i), M.at((i + .5) / n - .5)]));

export const SHAPES = {
  mkbox: () => shape.box(1, 1, 1, .02, 1, false), mkflat: () => shape.raw(out(cube(-.5, .5, -.5, .5, -.5, .5), [0, 0, 0])),
  /* a pillar: what it stands on, the shaft, and the golden top with two rows of leaves curling out under a square stone */
  mkshaft: () => shape.spin([[0, 0], [.5, 0], [.495, -.3], [.44, -1], [0, -1]], 24, .6),
  mkbase: () => shape.spin([[0, 0], [.68, 0], [.68, -.36], [.60, -.44], [.65, -.62], [.60, -.78], [.52, -1], [0, -1]], 24, .5),
  mktop: () => {
    const leaf = (r0, y0, h, r1, w) => { const at = (u, e) => { const r = r0 + (r1 - r0) * Math.pow(u, 2.6), y = y0 - h * Math.sin(Math.min(1, u * 1.12) * H2 * 1.15) / Math.sin(H2 * 1.0); return [e * w * Math.sin(Math.PI * Math.pow(Math.min(.98, u * .86 + .12), .8)), y, -r - (e ? 0 : .035)]; }, o = []; for(let i = 0; i < 4; i++) for(const e of [-1, 1]){ const a = at(i / 4, 0), b = at(i / 4, e), c = at((i + 1) / 4, e), d = at((i + 1) / 4, 0); o.push([a, b, c], [a, c, d]); } return shape.raw(out(o, [0, y0 - h / 2, 0])); }, list = [];
    list.push([shape.spin([[0, 0], [.40, 0], [.43, -.04], [.40, -.08], [.37, -.40], [.44, -.80], [0, -.80]], 14, .5), M.at()]);
    for(let i = 0; i < 8; i++){ list.push([leaf(.37, -.06, .36, .55, .13), M.ry(i * .7854)]); list.push([leaf(.37, -.30, .40, .62, .13), M.ry((i + .5) * .7854)]); }
    for(const x of [-1, 1]) for(const z of [-1, 1]) list.push([shape.ball(3), M.at(x * .47, -.77, z * .47, .11, .12, .11)]); list.push([shape.raw(out(cube(-.60, .60, -1, -.86, -.60, .60), [0, -.93, 0])), M.at()]); return shape.join(list);
  },
  /* eight battlements in a row, each a little round on top; and ten golden spikes, a high one and a low one */
  mkteeth: () => row(8, () => TOOTH(.0385)), mkfour: () => row(4, () => TOOTH(.077)),
  mkspikes: () => row(10, i => shape.join([[shape.spin([[0, 0], [.90, 0], [1, -.10], [.52, -.24], [.70, -.36], [.34, -.60], [0, -1]], 6, .3), M.at(0, 0, 0, .044, i % 2 ? .66 : 1, .30)]])),
  /* twelve steps, going up and away */
  mkstair: () => { const o = [], n = 12; for(let i = 0; i < n; i++){ const z = i / n - .5, z1 = (i + 1) / n - .5, y = -i / n, y1 = -(i + 1) / n; o.push(...quad([-.5, y, z], [.5, y, z], [.5, y1, z], [-.5, y1, z]), ...quad([-.5, y1, z], [.5, y1, z], [.5, y1, z1], [-.5, y1, z1])); for(const x of [-.5, .5]) o.push(...quad([x, 0, z], [x, y1, z], [x, y1, z1], [x, 0, z1])); } return shape.raw(o.map(t => t)); },
  /* fifteen steps, half round */
  mkround: () => { const o = [], n = 15, N = 30, r = i => 1 - i * .040, p = (i, j, y) => { const a = j / N * Math.PI; return [Math.cos(a) * r(i), y, -Math.sin(a) * r(i)]; }; for(let i = 0; i < n; i++) for(let j = 0; j < N; j++){ const y = -i / n, y1 = -(i + 1) / n; o.push(...quad(p(i, j, y), p(i, j + 1, y), p(i, j + 1, y1), p(i, j, y1))); if(i < n - 1) o.push(...quad(p(i, j, y1), p(i, j + 1, y1), p(i + 1, j + 1, y1), p(i + 1, j, y1))); else o.push([p(i, j, y1), p(i, j + 1, y1), [0, y1, 0]]); } return shape.raw(o); },
  /* what is over a round arch, up to the straight stone above it */
  mkarch: () => { const o = [], N = 14; for(const z of [-.5, .5]) for(let i = 0; i < N; i++){ const a = i / N * Math.PI, b = (i + 1) / N * Math.PI, p = q => [Math.cos(q) * .5, -Math.sin(q), z], e = q => { const c = Math.cos(q), s = Math.sin(q); return s >= Math.abs(c) ? [c / s * .5, -1, z] : [Math.sign(c) * .5, -s / Math.abs(c), z]; }; o.push(...quad(p(a), p(b), e(b), e(a))); } for(let i = 0; i < N; i++){ const p = (q, z) => [Math.cos(q) * .5, -Math.sin(q), z], a = i / N * Math.PI, b = (i + 1) / N * Math.PI; o.push(...quad(p(a, -.5), p(b, -.5), p(b, .5), p(a, .5))); } return shape.raw(o); },
  /* a round arch by itself, and the golden fan that is in one */
  mkhalf: () => { const o = [], N = 14, p = (q, r, z) => [Math.cos(q) * .5 * r, -Math.sin(q) * r, z]; for(let i = 0; i < N; i++){ const a = i / N * Math.PI, b = (i + 1) / N * Math.PI; o.push(...quad(p(a, .76, -.5), p(b, .76, -.5), p(b, 1, -.5), p(a, 1, -.5)), ...quad(p(a, 1, -.5), p(b, 1, -.5), p(b, 1, .5), p(a, 1, .5)), ...quad(p(a, .76, .5), p(b, .76, .5), p(b, .76, -.5), p(a, .76, -.5))); } return shape.raw(o); },
  mkfan: () => shape.join([...arc(6, a => [shape.raw(out(cube(-.018, .018, -.90, -.22, -.4, .4), [0, -.5, 0])), chain(M.at(0, 0, 0, .5, 1, 1), M.rz(H2 - a))]), [shape.raw(arc(16, a => a).slice(0, 16).flatMap((a, i, l) => { const b = a + Math.PI / 16, p = (q, r, z) => [Math.cos(q) * .5 * r, -Math.sin(q) * r, z]; return [...quad(p(a, .88, -.5), p(b, .88, -.5), p(b, 1, -.5), p(a, 1, -.5)), ...quad(p(a, 0, -.5), p(b, 0, -.5), p(b, .26, -.5), p(a, .26, -.5))]; })), M.at()]]),
  /* one side of a golden gate, with its panels: it hangs at 0 */
  mkleaf: () => shape.join([[shape.box(1, 1, 1, .02, 1, false), M.at(.5, -.5, 0, .98, 1, 1)], ...[0, 1, 2, 3].flatMap(j => [0, 1].map(i => [shape.box(1, 1, 1, .12, 1, false), M.at(.27 + i * .46, -.13 - j * .245, -.35, .36, .19, .9)]))]),
  /* the high golden doors inside, round on top */
  mkdoor: () => { const side = e => push([[e * .015, 0], [e * .5, 0], [e * .5, -.76], ...arc(6, a => a).filter(a => a > .01 && a < H2 - .03).map(a => [e * Math.cos(a) * .5, -.76 - Math.sin(a) * .24]), [e * .015, -1]], -.5, .5); return shape.join([[shape.raw(out(side(1), [.25, -.5, 0])), M.at()], [shape.raw(out(side(-1), [-.25, -.5, 0])), M.at()], ...[-1, 1].flatMap(e => [.10, .30, .50, .70].map((y, j) => [shape.box(1, 1, 1, .12, 1, false), M.at(e * .25, -y - .075, -.55, j === 3 ? .26 : .33, .15, .7)]))]); },
  /* the vine: it goes along in three curves, with leaves on it and grapes hanging from it */
  mkvine: () => { const list = [], ball = shape.ball(3), at = u => [u - .5, -.72 - .16 * Math.abs(Math.cos(u * Math.PI * 3)), 0]; for(let i = 0; i <= 30; i++){ const [x, y] = at(i / 30); list.push([ball, M.at(x, y, 0, .026, .055, .3)]); if(i % 3 === 0) list.push([ball, chain(M.at(x, y + (i % 2 ? .06 : -.07), -.1), M.rz(i), M.at(0, 0, 0, .034, .085, .3))]); }
    for(const x of [-.38, -.165, 0, .165, .38]){ const y = -.60 + (Math.abs(x) > .3 ? .05 : 0) - (x ? 0 : .04); [[-.026, 0], [.026, 0], [-.039, .10], [0, .10], [.039, .10], [-.022, .20], [.022, .20], [0, .30], [0, .40]].forEach(([a, b]) => list.push([ball, M.at(x + a, y + b, -.2, .027, .068, .4)])); } return shape.join(list); }
};

export function mikdash(on, o){
  const far = !!o.far, open = o.open === undefined ? 1 : o.open, here = M.at(0, -OUT * A, -(FRONT + BACK) / 2 * A, A);
  const put = (n, t, c, p = S) => on(n, chain(here, t), c, p);
  /* a block, by the middle of its foot; something that stands on 0 by itself; a pillar with its top; and a wall with battlements */
  const box = (x, y, z, w, h, d, c = WHITE, p = S) => put("mkbox", M.at(x, -(y + h / 2), z, w, h, d), c, p), flat = (x, y, z, w, h, d, c, p = S) => put("mkflat", M.at(x, -(y + h / 2), z, w, h, d), c, { ...p, cast: false }), foot = (n, x, y, z, w, h, d, c, p) => put(n, M.at(x, -y, z, w, h, d), c, p);
  const slabs = (a, b, gloss = .42) => ({ kind: 21, a, b, gloss }), blocks = (w, h) => ({ kind: 22, a: Math.max(1, Math.round(w / 6.4)), b: Math.max(1, Math.round(h / 3.1)), gloss: .06 });
  const gilt = (x, y, z, w, h, d) => box(x, y, z, w, h, d, LEAF, SHINY), pillar = (x, y, z, r, h, c = WHITE, p = { gloss: .3 }) => { const t = Math.min(h * .13, r * 2.9); if(!far) foot("mkbase", x, y, z, r * 2, r * .9, r * 2, WHITE); foot("mkshaft", x, y + (far ? 0 : r * .8), z, r * 2, h - t - (far ? 0 : r * .8), r * 2, c, p); far ? gilt(x, y + h - t, z, r * 2.6, t, r * 2.6) : foot("mktop", x, y + h - t, z, r * 2.5, t, r * 2.5, GOLD, METAL); };
  const turned = (n, x, y, z, long, h, d, c, p) => put(n, chain(M.at(x, -y, z), M.ry(H2), M.at(0, 0, 0, long, h, d)), c, p);
  const teeth = (x, y, z, long, along = 0) => { if(far) return; const few = long < 26, n = Math.max(1, Math.round(long / 34)), l = long / n, name = few ? "mkfour" : "mkteeth"; for(let i = 0; i < n; i++){ const q = (i + .5) * l - long / 2; along ? turned(name, x, y, z + q, l, 3, 2.4, STONE, { gloss: .05 }) : foot(name, x + q, y, z, l, 3, 2.4, STONE, { gloss: .05 }); } };
  const wallX = (x0, x1, y, z, h, d = 4) => { const w = x1 - x0; box((x0 + x1) / 2, y, z, w, h, d, STONE, blocks(w, h)); flat((x0 + x1) / 2, y + h - .1, z, w + .4, .9, d + 1.2, CREAM); teeth((x0 + x1) / 2, y + h + .7, z - d / 2 + 1, w); }, wallZ = (x, z0, z1, y, h, d = 4) => { const w = z1 - z0; box(x, y, (z0 + z1) / 2, d, h, w, STONE, blocks(w, h)); flat(x, y + h - .1, (z0 + z1) / 2, d + 1.2, .9, w + .4, CREAM); teeth(x + Math.sign(x) * (d / 2 - 1), y + h + .7, (z0 + z1) / 2, w, 1); };
  const lit = (x, y, z, w, h, side = 0) => { side ? flat(x, y, z, .6, h, w, LIGHT, { glow: .75, gloss: 0 }) : flat(x, y, z, w, h, .6, LIGHT, { glow: .75, gloss: 0 }); };
  const tower = (x, z, y, h, w = 17) => { box(x, y, z, w, h, w, STONE, blocks(w, h)); box(x, y + h, z, w + 1.6, 1.2, w + 1.6, CREAM); for(const e of [-1, 1]){ if(!far){ foot("mkfour", x, y + h + 1.2, z + e * w * .46, w + 1, 3.2, 2.2, STONE, { gloss: .05 }); turned("mkfour", x + e * w * .46, y + h + 1.2, z, w + 1, 3.2, 2.2, STONE, { gloss: .05 }); } lit(x + e * 3.2, y + h * .72, z - w / 2 - .1, 2.3, 4); } lit(x - w / 2 - .1, y + h * .72, z, 2.6, 4, 1); lit(x + w / 2 + .1, y + h * .72, z, 2.6, 4, 1); };
  const glow = (x, y, z, r, c, a) => o.glow && o.glow(x * A, (-y - OUT) * A, (z - (FRONT + BACK) / 2) * A, r * A, c, a);

  /* ---------- the house itself ---------- */
  const T = 84, W5 = 18.5, H5 = 49.5, DEEP = 22;      /* how high the wall is up to the golden band, and how big the opening is with its five frames */
  box(0, 0, 9, 110, 6, 36); box(0, 0, 64, 80, 6, 88); foot("mkstair", 0, 0, -13, 46, 6, 10 + 6, WHITE, { gloss: .1 });
  for(const e of [-1, 1]) box(e * (48 + W5) / 2, 6, DEEP / 2, 48 - W5, T - 6, DEEP, MARBLE, slabs(2, 5)); box(0, 6 + H5, DEEP / 2, W5 * 2 + .4, T - 6 - H5, DEEP, MARBLE, slabs(2, 2));
  box(0, 6, 62, 72, T - 6, 84, MARBLE, slabs(4, 5));
  /* the square pillars at its corners, and along the sides at the back */
  const square = (x, z, w, d) => { box(x, 6, z, w, T - 6, d, PALE, slabs(1, 4)); if(!far) box(x, 6, z, w + 1.6, 3, d + 1.6); foot(far ? "mkbox" : "mktop", x, far ? T - 5 : T - 10, z, w * 1.02, 10, d * 1.02 + (d < 5 ? 2 : 0), GOLD, METAL); };
  for(const e of [-1, 1]){ square(e * 44.5, 2.5, 11, 9); square(e * 46.8, 17.5, 6.6, 8); for(let i = 0; i < (far ? 0 : 5); i++) square(e * 36.2, 31 + i * 16.5, 3.4, 7.4); pillar(e * 27, 6, -4, 4.1, T - 6, ROSE, { kind: 21, a: 0, b: 7, gloss: .5 }); }
  /* over them the stone, the golden band with its vine, the edge of the roof, and the spikes */
  const crown = (z0, z1, w) => { const z = (z0 + z1) / 2, d = z1 - z0; box(0, T, z, w + 5, 3, d + 5); gilt(0, T + 3, z, w + 6.4, .8, d + 6.4); const band = l => ({ kind: 23, a: Math.round(l / 6), b: 1, gloss: .7, glow: .12 }); box(0, T + 3.8, z0 - 1.5, w + 4, 6.2, 1, LEAF, band(w + 4)); for(const e of [-1, 1]) box(e * (w / 2 + 1.5), T + 3.8, z, 1, 6.2, d + 3.9, LEAF, band(d + 4)); box(0, T + 10, z, w + 7.5, 1.6, d + 7.5); box(0, T + 11.6, z, w + 11, 2, d + 11); box(0, T + 13.6, z, w + 14.5, 2.2, d + 14.5); flat(0, T + 15.6, z, w + 12, .5, d + 12, WHITE); };
  crown(-3, DEEP + 1, 98); crown(DEEP + 2, 103, 72);
  const Y = T + 15.8, spikes = (x, z, long, n, along) => { for(let i = 0; i < n; i++){ const q = ((i + .5) / n - .5) * long; along ? turned("mkspikes", x, Y, z + q, long / n, 7.5, 9, GOLD, METAL) : foot("mkspikes", x + q, Y, z, long / n, 7.5, 9, GOLD, METAL); } };
  spikes(0, -9, 111, far ? 1 : 2); spikes(0, 108.5, 86, 1); for(const e of [-1, 1]){ spikes(e * 55, 10, 36, 1, 1); spikes(e * 42.6, 70, 76, far ? 1 : 2, 1); if(!far) spikes(e * 49, 27.5, 13, 1); }
  /* the way in: five frames, each further in than the one before, with a beam of oak over each */
  for(let i = 0; i < 5; i++){ const a = 10 + i * 1.7, h = 40 + i * 1.9, z = 6 - i * 1.75, d = 11 - z; for(const e of [-1, 1]) box(e * (a + .85), 6, z + d / 2, 1.75, h + 1.9, d, i % 2 ? CREAM : WHITE); box(0, 6 + h, z + d / 2, a * 2 + 3.4, 1.95, d, far ? CREAM : OAK, far ? S : { kind: 3, a: 1, b: 3, gloss: .3 }); if(!far) flat(0, 6 + h + 1.55, z - .05, a * 2 + 3.4, .5, .3, LEAF, SHINY); }
  flat(0, 6, 11, 21, 41, .8, LIGHT, { glow: .95, gloss: 0 }); flat(0, 5.7, 5, 20.4, .5, 12, WHITE); foot("mkdoor", 0, 6, 9.6, 14.5, 31, 1.6, LEAF, { gloss: .9, glow: .34 }); if(!far) foot("mkvine", 0, 38, 3.4, 19, 9.5, 2.4, LEAF, { gloss: .9, glow: .25 });
  if(!o.dim){ glow(0, 24, 2, 24, [1, .87, .48], .62 + (o.calm ? 0 : .08 * Math.sin((o.t || 0) * 1.7))); glow(0, 22, -3, 44, [1, .90, .60], .22); }

  /* ---------- the Azarah: its walls, with three gates in each side ---------- */
  flat(0, -.6, (NIK + BACK) / 2, SIDE * 2, .6, BACK - NIK, CREAM, { kind: 24, a: 22, b: 26, gloss: .12 });
  for(const e of [-1, 1]){ wallZ(e * SIDE, NIK, BACK, -OUT, 26 + OUT); if(!far) for(const z of [-14, 30, 74]){ const x = e * (SIDE + 2.4); const T1 = M.ry(e * -H2), face = (n, px, py, pz, w, h, d, c, p) => put(n, chain(M.at(x, 0, z), T1, M.at(px, -(py), pz, w, h, d)), c, p); box(x - e * .8, -OUT, z, 1.8, 17, 12.4, WHITE); face("mkleaf", -4, -OUT + 1, -1.4, 3.95, 14.4, .9, LEAF, { gloss: .9, glow: .28 }); face("mkleaf", 0, -OUT + 1, -1.4, 3.95, 14.4, .9, LEAF, { gloss: .9, glow: .28 }); box(x + e * 1.2, 3.4, z, 5.4, 1.5, 14); for(const q of [-5.3, 5.3]) pillar(x + e * 2.4, -OUT, z + q, .95, 16.4); face("mkfan", 0, 4.9, -.4, 9.4, 4.7, 1, LEAF, { gloss: .9, glow: .30 }); face("mkhalf", 0, 4.9, 0, 12.4, 6.2, 1.8, WHITE, S); flat(x + e * 3, -OUT, z, 6, 1.1, 15, CREAM); } }
  wallX(-SIDE, SIDE, -OUT, BACK, 26 + OUT);
  /* inside it, low roofs along the walls, on pillars */
  for(const e of [-1, 1]){ box(e * (SIDE - 8), 13, (NIK + BACK) / 2 + 6, 13, 1.6, BACK - NIK - 14, ROOF); if(!far) for(let i = 0; i < 12; i++) pillar(e * (SIDE - 13.4), 0, NIK + 20 + i * 12, 1, 13); }

  /* ---------- the gate of Nikanor, and the rooms beside it ---------- */
  const z = NIK, g = 7.4, gh = 14.5, tall = 23; for(const e of [-1, 1]){ box(e * (g + 19) / 2, 0, z, 19 - g, tall, 11, WHITE, slabs(1, 3, .3)); for(const x of [9.6, 17]) pillar(e * x, 0, z - 6.4, 1.35, tall); lit(e * 13.3, 5, z - 5.6, 3, 7); box(e * 13.3, 12.4, z - 5.8, 4.6, 1, 1.4); }
  foot("mkarch", 0, gh, z, g * 2, 7.4, 11, WHITE, S); box(0, gh + 7.4, z, g * 2 + .4, tall - gh - 7.4, 11, WHITE); foot("mkfan", 0, gh, z - 1, g * 2 - .3, 7.2, 1.4, LEAF, { gloss: .9, glow: .3 }); if(!far) box(0, gh - .5, z - 1, g * 2, .9, 2, LEAF, SHINY);
  box(0, tall, z - .8, 42, 1.8, 15.5); box(0, tall + 1.8, z - .8, 40.6, 2.6, 14, LEAF, { kind: 23, a: 16, b: 1, gloss: .7, glow: .12 }); box(0, tall + 4.4, z - .8, 43, 1.6, 16.5); flat(0, tall + 5.7, z - .8, 41, .5, 14.5, ROOF);
  for(const e of [-1, 1]) put("mkleaf", chain(M.at(e * (g - .2), 0, z - 4.6), M.ry(e > 0 ? Math.PI - open * 1.25 : open * 1.25), M.at(0, 0, 0, g - .3, gh - .8, 1.1)), LEAF, { gloss: .9, glow: .26 });
  for(const e of [-1, 1]){ box(e * 41.5, 0, z + 1, 45, 14.5, 12, STONE, blocks(45, 14.5)); box(e * 41.5, 14.5, z + 1, 46, 1.4, 14); flat(e * 41.5, 15.7, z + 1, 44, .5, 12, ROOF); if(!far){ for(let i = 0; i < 5; i++){ const x = e * (25 + i * 7.4); lit(x, 6, z - 5.2, 2.6, 4.6); box(x, 10.9, z - 5.4, 4.2, .8, 1.2); } teeth(e * 41.5, 15.9, z - 5, 44); } }

  /* ---------- the Ezras Nashim: the round steps, the floor, a chamber in each corner, and the wall with its gate ---------- */
  const y = -LOW, mid = (NIK + FRONT) / 2, L = NIK - FRONT; box(0, -OUT, mid, SIDE * 2, OUT - LOW - .4, L, STONE, { gloss: .05 }); flat(0, y - .5, mid, SIDE * 2, .5, L, rgb("#f6e1cd"), { kind: 24, a: 34, b: 28, gloss: .14 }); foot("mkround", 0, y, z - 7.4, 31, LOW, 31, WHITE, { gloss: .1 }); box(0, y, z - 1, SIDE * 2, LOW, 14, STONE, blocks(135, 8));
  for(const e of [-1, 1]) for(const q of [z - 24, FRONT + 21]){ const x = e * (SIDE - 19), w = 34, d = 32, h = 15; for(const i of [-1, 1]){ box(x + i * (w / 2 - 4), y + h, q, 8, 1.6, d, ROOF); box(x, y + h, q + i * (d / 2 - 4), w - 16, 1.6, 8, ROOF); }
    const near = x - e * (w / 2 - 1); if(far) continue; for(let i = 0; i < 5; i++) pillar(near, y, q - d / 2 + 2 + i * (d - 4) / 4, 1.05, h, WHITE); for(let i = 1; i < 4; i++) for(const s of [-1, 1]) pillar(x - w / 2 + i * w / 4, y, q + s * (d / 2 - 1.2), 1.05, h, WHITE); flat(near + e * 6, y, q, .8, h, d - 3, STONE, blocks(d, h)); for(const s of [-8, 0, 8]) lit(near + e * 5.4, y + 1, q + s, 3.4, 8, 1); }
  for(const e of [-1, 1]) wallZ(e * SIDE, FRONT, NIK, -OUT, 21 + OUT - 1); const gw = 8; for(const e of [-1, 1]) wallX(e < 0 ? -SIDE : gw, e < 0 ? -gw : SIDE, -OUT, FRONT, 20 + OUT); box(0, 4, FRONT, gw * 2 + .4, 20 - 4 - .2, 4, STONE, blocks(16, 16)); flat(0, 19.8, FRONT, gw * 2, .9, 5.2, CREAM); teeth(0, 20.7, FRONT - 1, gw * 2);
  /* the golden gate in the front, with the light coming through it */
  for(const e of [-1, 1]){ box(e * (gw - .6), -OUT, FRONT - 2.4, 2.4, OUT + 4.4, 3, WHITE); put("mkleaf", chain(M.at(e * (gw - 1.6), OUT, FRONT - 2), M.ry(e > 0 ? Math.PI - open * 1.15 : open * 1.15), M.at(0, 0, 0, gw - 1.8, OUT + 3.6, 1)), LEAF, { gloss: .9, glow: .28 }); } box(0, 4.2, FRONT - 2.6, gw * 2 + 3.6, 2, 4); gilt(0, 6.2, FRONT - 2.6, gw * 2 + 5, 1, 4.6); flat(0, -OUT, FRONT + 1.6, gw * 2, OUT + 4, .4, LIGHT, { glow: .85, gloss: 0 }); if(!o.dim) glow(0, -4, FRONT - 5, 17, [1, .88, .50], .40 * open);

  /* ---------- the towers, and round about it all a few steps and a low fence with little posts ---------- */
  for(const e of [-1, 1]){ tower(e * SIDE, NIK, -OUT, 38 + OUT); tower(e * SIDE, FRONT, -OUT, 33 + OUT); tower(e * SIDE, BACK, -OUT, 38 + OUT); }
  for(let i = 0; i < 3; i++) flat(0, -OUT, (FRONT + BACK) / 2, 164 - i * 6, .7 + i * .7, BACK - FRONT + 30 - i * 6, i % 2 ? CREAM : WHITE);
}
