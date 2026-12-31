/* The little ones' Mitzvah Tank: a real one, a tall white camper with a big open window for every letter.
 *
 * It drives to the right, so it is the side with the door that we see, and the letters get on from the
 * sidewalk. The bigger children have the small one, which drives to the left (things.js).
 *
 * van(S)(T, how) draws one. Its own measure: 100 is one window, y is 0 on the road, z is 0 down its middle,
 * and x is 0 where the cab begins, so the windows are at -50, -150 and so on. `how`: n windows, tall: whether
 * there are letters looking out of them (else it is a low one, with glass in), turn: how many radians the
 * wheels have gone round, night, sign: whether it has its name on it, flag, and paint: a colour for every window,
 * for when nothing else is written under it.
 */
import { M, chain, shape, rgb, mix } from "./stage.js";

const H2 = Math.PI / 2, WHITE = rgb("#eef2f7"), PALE = rgb("#dbe3ec"), BLUE = rgb("#1f6fd0"), NAVY = rgb("#154f9c"), SUN = rgb("#ffc928"), GLASS = rgb("#7fc4e8"), DARK = rgb("#30343c"), STEEL = rgb("#d7dce3"), RED = rgb("#e8503f"), INSIDE = rgb("#ffe9bd"), LAMP = rgb("#ffe08a"), CUSHION = rgb("#5d8fd0");
const DEEP = 54;      /* how wide it is, from the sidewalk to the other side */
export const WHEEL = 14, SILL = 60, ROOF = 206, LOW = 118;      /* how big the wheels are, how high the window begins, and how high the roof is: with letters inside, and without */
const HOLE = { w: 92, top: 180, r: 13 };      /* the window he looks out of */

/* round the window, going once about it: [x, y] */
const round = (w, y0, y1, r, N = 6) => [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].flatMap(([a, b, q]) => Array.from({ length: N + 1 }, (_, i) => { const t = (q + i / N) * H2; return [a * (w / 2 - r) + Math.cos(t) * r, (b > 0 ? -y0 - r : -y1 + r) + Math.sin(t) * r]; }));
/* a piece of wall 100 wide with that window cut out of it: its front, and how thick it is */
function wall(){
  const y0 = 46, y1 = ROOF - 3, rim = round(HOLE.w, SILL, HOLE.top, HOLE.r), out = [], flat = (a, b, c, n) => { for(const p of [a, b, c]) out.push(...p, ...n); };
  const edge = rim.map(([x, y]) => { const cx = x, cy = y + (SILL + HOLE.top) / 2, k = Math.min(50 / Math.abs(cx || 1e-6), (cy > 0 ? (SILL + HOLE.top) / 2 - y0 : y1 - (SILL + HOLE.top) / 2) / Math.abs(cy || 1e-6)); return [cx * k, cy * k - (SILL + HOLE.top) / 2]; });
  const corner = [[50, -y0], [-50, -y0], [-50, -y1], [50, -y1]];
  rim.forEach((p, i) => { const j = (i + 1) % rim.length, q = rim[j], a = edge[i], b = edge[j], z = 0; flat([...p, z], [...q, z], [...b, z], [0, 0, -1]); flat([...p, z], [...b, z], [...a, z], [0, 0, -1]);
    const c = corner.find(c => Math.abs(a[0] - b[0]) > .01 && Math.abs(a[1] - b[1]) > .01 && ((Math.abs(a[0] - c[0]) < .1 && Math.abs(b[1] - c[1]) < .1) || (Math.abs(b[0] - c[0]) < .1 && Math.abs(a[1] - c[1]) < .1))); if(c) flat([...a, z], [...b, z], [...c, z], [0, 0, -1]);
    const m = [-(p[0] + q[0]) / 2, -((p[1] + q[1]) / 2 + (SILL + HOLE.top) / 2)], l = Math.hypot(...m) || 1, n = [m[0] / l, m[1] / l, 0]; flat([...p, z], [...q, z], [...q, 9], n); flat([...p, z], [...q, 9], [...p, 9], n); });
  return out;
}
/* the front end from the side: up the back of the cab, along the roof, down the big windshield and over the nose */
const NOSE = R => [[-3, -12], [-3, -R], [86, -R], [97, -(R - 3)], [103, -(R - 11)], [113, -(R * .52 + 4)], [119, -(R * .50 - 4)], [122, -(R * .44)], [122, -12]];
const across = (R, y) => 103 + (y - (-(R - 11))) / ((R - 11) - (R * .52 + 4)) * 10;      /* how far forward the windshield is at height y */
const MADE = {
  cab: () => shape.slab(NOSE(ROOF), DEEP, 5), lowcab: () => shape.slab(NOSE(LOW), DEEP, 5), body: () => shape.box(1, 1, 1, .07, 1, false), soft: () => shape.box(1, 1, 1, .24), sharp: () => shape.box(1, 1, 1, .03, 1, false), roof: () => shape.box(1, 1, 1, .30),
  wall, rim: () => shape.tube(round(HOLE.w + 1, SILL, HOLE.top + .5, HOLE.r).map(([x, y]) => [x, y, 0]), 2.6, 8, true),
  pane: () => shape.slab([[0, 0], [0, -1], [.80, -1], [1, 0]], 3, .04), ball: () => shape.ball(10),
  tyre: () => shape.spin([[.62, -.16], [.95, -.16], [1, -.11], [1, .11], [.95, .16], [.62, .16], [.62, -.16]], 32, .7), hub: () => shape.spin([[0, -.20], [.20, -.19], [.56, -.13], [.64, -.05], [.64, .05], [0, .05]], 24, .5),
  rod: () => shape.spin([[0, 0], [.5, 0], [.5, -1], [0, -1]], 14, .6), horn: () => shape.spin([[0, 0], [.16, 0], [.20, -.35], [.42, -.72], [1, -1], [.94, -1], [.30, -.60], [0, -.50]], 24, .5)
};
/* where its wheels are: two pairs at the back, under the place where two windows meet, and one under the cab */
export const axles = n => n > 1 ? [-(n - 1) * 100 - 14, -(n - 1) * 100 + 14, ...(n > 4 ? [-114, -86] : []), 84] : [-72, 84];

export function van(S){
  return function(T, { n = 1, tall = false, turn = 0, night = false, sign = false, calm = false, t = 0, flag = null, paint = null, cast = true } = {}){
    const st = S(), k = Math.hypot(T[0], T[4], T[8]), on = (name, at, c, o = {}) => st.put(st.mesh("van-" + name, MADE[name]), chain(T, at), c, cast ? o : { ...o, cast: false });
    const L = n * 100 + 6, mid = -L / 2 + 8, Q = { gloss: .72 }, F = -DEEP / 2, R = tall ? ROOF : LOW, G = night ? { gloss: 1, glow: .75 } : { gloss: 1, glow: .08 }, glass = night ? LAMP : GLASS, air = { cast: false };
    const facing = T[10] < 0 ? -1 : 1, spot = p => [0, 4, 8].map(r => T[r] * p[0] + T[r + 1] * p[1] + T[r + 2] * p[2] + T[r + 3]), write = (word, x, y, size, step, col, z = 1) => [...word].forEach((c, i) => { const q = spot([x + facing * ((word.length - 1) / 2 - i) * step, y, facing * (F - z)]); st.stamp(c, q[0] + st.dx, q[1], q[2], size * k, col, 2); });      /* it reads the right way round whichever way he drives */

    /* underneath, and the long body */
    on("body", M.at(mid + 50, -12, 0, L + 100, 9, DEEP * .86), DARK, { gloss: .3 });
    if(tall){
      on("body", M.at(mid, -(SILL + 11) / 2, 0, L + 10, SILL - 11, DEEP), WHITE, Q);
      /* the room inside: warm, with a light on, and a bench along the back of it */
      on("sharp", M.at(mid, -(R + SILL) / 2, DEEP / 2 - 2, L + 8, R - SILL, 4), WHITE, Q); on("sharp", M.at(mid, -(R + SILL) / 2, DEEP / 2 - 5, L + 4, R - SILL, 2), INSIDE, { gloss: .05, glow: night ? .62 : .55, ...air }); on("sharp", M.at(mid, -SILL + 1.5, 1, L, 3, DEEP - 8), rgb("#b9824c"), { kind: 0, gloss: .2, ...air });
      for(let i = 0; i < n; i++){ const x = -50 - i * 100; on("soft", M.at(x, -SILL - 17, DEEP / 2 - 9, 78, 34, 8), CUSHION, { gloss: .1, ...air }); on("soft", M.at(x, -SILL - 34, DEEP / 2 - 10, 80, 5, 9), mix(CUSHION, [1, 1, 1], .35), { gloss: .1, ...air }); on("wall", M.at(x, 0, F), WHITE, { ...Q, ...air }); on("rim", M.at(x, 0, F - .5), paint ? paint[i % paint.length] : STEEL, { gloss: .8, ...air }); }
      on("sharp", M.at(-L + 4.5, -(R + 40) / 2, 0, 9, R - 44, DEEP), WHITE, { ...Q, ...air }); on("sharp", M.at(-1, -(R + 40) / 2, 0, 5, R - 44, DEEP - 4), PALE, air);
    } else {
      on("body", M.at(mid, -(R + 11) / 2, 0, L + 10, R - 11, DEEP), WHITE, Q);
      for(let i = 0; i < n; i++) for(const e of [-1, 1]){ on("soft", M.at(-50 - i * 100, -75, e * (DEEP / 2 + .1), 78, 46, 3), paint ? paint[i % paint.length] : STEEL, Q); on("soft", M.at(-50 - i * 100, -75, e * (DEEP / 2 + 1), 70, 38, 3), glass, G); on("sharp", M.at(-50 - i * 100, -75, e * (DEEP / 2 + 2.4), 3, 38, 2), WHITE, Q); }
    }
    on(tall ? "cab" : "lowcab", M.at(), WHITE, Q);
    /* the roof goes over all of it, with a blue band under the edge and a yellow one under that */
    on("roof", M.at((92 - L) / 2 - 1, -R - 1, 0, L + 98, 9, DEEP + 5), PALE, Q);
    const band = (x0, x1, y, h, c, z = .3) => { for(const e of [-1, 1]) on("sharp", M.at((x0 + x1) / 2, y, e * (DEEP / 2 + z), x1 - x0, h, 1.4), c, { ...Q, ...air }); };
    band(-L + 1, 96, -R + 8, 8, BLUE); band(-L + 1, 97, -R + 14.6, 2, SUN); band(-L, 120, -17.5, 6, BLUE); band(-L, 120, -23, 1.8, SUN);
    /* and two that swing up over the back of the cab, as on the old campers */
    if(paint && !tall) for(const e of [-1, 1]) band(-L + 4, -2, -42, 5, BLUE);

    /* the cab: the big windshield, the window beside the driver, the door with its step, a handle, a mirror */
    const a = -(R - 14), b = -(R * .52 + 7), mx = (across(R, a) + across(R, b)) / 2, lean = Math.atan2(across(R, b) - across(R, a), b - a); on("soft", chain(M.at(mx + .4, (a + b) / 2, 0), M.rz(-lean), M.at(0, 0, 0, 3.5, Math.hypot(b - a, 10), DEEP - 8)), glass, G);
    const top = -R + 20, low = -(R * .52 + 3), hw = low - top; for(const e of [-1, 1]){ on("pane", M.at(53, low + 3, e * (DEEP / 2 - .6), 56, hw + 6, 1), PALE, Q); on("pane", M.at(56, low, e * (DEEP / 2 + .3), 48.5, hw, 1), glass, G); on("sharp", M.at(78, low - hw / 2, e * (DEEP / 2 + 1.9), 2.2, hw, 1.4), PALE, { ...Q, ...air }); }
    const door = R - 34; on("soft", M.at(25, -14 - door / 2, F - .2, 41, door, 2), PALE, Q); on("soft", M.at(25, -14 - door / 2, F - 1, 37, door - 4, 2), WHITE, Q); on("soft", M.at(25, -14 - door + door * .23 + 4, F - 1.9, 28, door * .42, 2), glass, G); on("soft", M.at(37, -14 - door * .42, F - 2.8, 3, 9, 2.4), DARK, { gloss: .5 }); on("soft", M.at(25, -9, F - 5, 38, 4, 13), STEEL, { gloss: .5 }); on("rod", M.at(3.2, -30, F - 3, 2.2, door * .55, 2.2), STEEL, { kind: 15, gloss: .9 });
    on("rod", chain(M.at(108, low - 4, F - 1), M.rx(H2), M.at(0, 0, 0, 2, 9, 2)), DARK, air); on("soft", M.at(108, low - 11, F - 9, 4, 17, 8), DARK, { gloss: .5, ...air });

    /* its name, on a board under the driver's window */
    if(sign){ const y = tall ? -72 : -42, h = tall ? 50 : 25; on("soft", M.at(79, y, F - .4, 66, h, 2.4), BLUE, { gloss: .5 }); on("soft", M.at(79, y, F - 1.3, 61, h - 5, 2.4), rgb("#fffdf6"), { gloss: .2 }); if(tall){ write("מצוה", 79, y - 11, .215, 14, BLUE, 2.8); write("טנק", 79, y + 11.5, .215, 14.5, BLUE, 2.8); } else write("מצוה", 79, y, .215, 14, BLUE, 2.8); }

    /* the lights, the grille and the bumpers */
    on("soft", M.at(121, -17, 0, 8, 10, DEEP + 2), STEEL, { kind: 15, gloss: .8 }); on("soft", M.at(-L + 1, -17, 0, 8, 10, DEEP + 2), STEEL, { kind: 15, gloss: .8 }); for(const e of [-1, 1]){ on("ball", M.at(121, -38, e * 17, 4, 7, 7), rgb("#fff3c4"), { gloss: 1, glow: .7 }); on("soft", M.at(116, -38, e * (DEEP / 2 + .4), 7, 6, 2), rgb("#ffab3d"), { gloss: .8, glow: .25 }); on("soft", M.at(-L + 6, -38, e * (DEEP / 2 + .4), 6, 12, 2), RED, { gloss: .8, glow: .2 }); } for(let i = 0; i < 3; i++) on("soft", M.at(122, -30 - i * 7, 0, 2, 3, 20), DARK, { gloss: .4 });
    if(night){ const q = spot([124, -36, 0]); st.puff(q[0], q[1], q[2], 42 * k, [1, .9, .55], .55, 3); }

    /* the wheels, each in the dark of its arch */
    for(const x of axles(n)){ on("ball", M.at(x, -WHEEL - 1, F + 3.5, 17.5, 17, 5), DARK, { gloss: .1 }); for(const e of [-1, 1]){ const W = chain(M.at(x, -WHEEL, e * (DEEP / 2 - 2)), M.rz(turn), M.rx(H2)); on("tyre", chain(W, M.at(0, 0, 0, WHEEL, 28, WHEEL)), rgb("#2b2e34"), { gloss: .15 }); on("hub", chain(W, M.at(0, 0, 0, WHEEL, 34, WHEEL)), STEEL, { kind: 15, gloss: .9 }); for(let i = 0; i < 5; i++) on("ball", chain(W, M.ry(i * 1.2566), M.at(5, 4.6 * (e < 0 ? 1 : -1), 0, 1.2, 1.6, 1.2)), DARK); } }

    /* on the roof: two loudspeakers for the nigunim, the box that keeps it cool, and a rail to tie things to */
    const Y = -R - 5; on("rod", M.at(66, Y, 0, 4, 9, 4), DARK); for(const [z, r] of [[-12, .10], [12, -.10]]) on("horn", chain(M.at(60, Y - 12, z), M.ry(r), M.rz(H2), M.at(0, 0, 0, 9.5, 25, 9.5)), SUN, { gloss: .75 });
    const box = tall ? -38 : 20; on("roof", M.at(box, Y - 5, 2, 48, 13, 32), WHITE, Q); for(let i = 0; i < 4; i++) on("sharp", M.at(box - 15 + i * 10, Y - 5, -14.6, 5, 5, 1), mix(DARK, [1, 1, 1], .35), air);
    if(n > 1){ const x0 = -L + 22, x1 = -78; for(const z of [-18, 18]){ on("rod", chain(M.at(x0, Y - 9, z), M.rz(H2), M.at(0, 0, 0, 2.4, x1 - x0, 2.4)), STEEL, { kind: 15, gloss: .9 }); for(let i = 0, c = Math.max(2, n); i < c; i++) on("rod", M.at(x0 + 2 + (x1 - x0 - 4) * i / (c - 1), Y + 2, z, 2.2, 11, 2.2), STEEL, { kind: 15, gloss: .9 }); } }
    /* and at the back a ladder up to it, and a flag, as on the way to a parade */
    for(const z of [-16, -2]) on("rod", M.at(-L - 3, -26, z, 2, R - 22, 2), STEEL, { kind: 15, gloss: .9 }); for(let i = 0; i < (tall ? 8 : 4); i++) on("rod", chain(M.at(-L - 3, -38 - i * 20, -16), M.rx(H2), M.at(0, 0, 0, 1.8, 14, 1.8)), STEEL, { kind: 15, gloss: .9 });
    if(flag){ on("rod", M.at(-L + 9, Y + 2, 20, 2.2, 42, 2.2), STEEL, { gloss: .7 }); for(let i = 0; i < 8; i++){ const at = u => calm ? 0 : Math.sin(u * 5 - t * 5) * 3.5 * u, a = i / 8, b = (i + 1) / 8; on("sharp", chain(M.at(-L + 9 - (a + b) / 2 * 34, Y - 28, 20 + (at(a) + at(b)) / 2), M.ry(Math.atan2(at(b) - at(a), 4.250)), M.at(0, 0, 0, 4.7, 22, 1)), flag, { gloss: .2 }); } }
  };
}
