/* The little ones' Mitzvah Train: a royal blue engine with its name on it, and an open wagon for every letter.
 * It takes turns with the Mitzvah Tank (van.js), and it is on its way to the Beis Hamikdash (mikdash.js).
 *
 * The same measure as the tank: 100 is one wagon, y is 0 on the rails, z is 0 down the middle, and it drives to the
 * right. engine(T, how): x is 0 at its back, 120 at its nose. wagon(T, how): x is 0 in its middle. `turn`: how far it has
 * gone, in the same measure, so that every wheel can go round at its own speed.
 */
import { M, chain, shape, rgb, mix } from "./stage.js";

const H2 = Math.PI / 2, WHITE = rgb("#f6f8fb"), BLUE = rgb("#2272d3"), NAVY = rgb("#173f7d"), SUN = rgb("#ffc928"), GOLD = rgb("#f3c244"), DARK = rgb("#2e333d"), STEEL = rgb("#d7dce3"), GLASS = rgb("#8fd0ee"), LAMP = rgb("#ffe08a"), RED = rgb("#e8503f"), METAL = { kind: 15, gloss: .9 };
/* what sweeps the rails clean, in front: a wedge */
function wedge(){
  const a = [[0, 0, -21], [0, 0, 21], [0, 19, 21], [0, 19, -21]], tip = [[7, 0, -5], [7, 0, 5], [18, 19, 5], [18, 19, -5]], out = [], q = (p, r, s, t) => out.push([p, r, s], [p, s, t]);
  q(a[0], tip[0], tip[3], a[3]); q(tip[0], tip[1], tip[2], tip[3]); q(tip[1], a[1], a[2], tip[2]); q(a[1], tip[1], tip[0], a[0]); return shape.raw(out.map(([p, r, s]) => [p, s, r]));
}
const MADE = {
  body: () => shape.box(1, 1, 1, .07, 1, false), soft: () => shape.box(1, 1, 1, .24), sharp: () => shape.box(1, 1, 1, .03, 1, false), roof: () => shape.box(62, 10, 60, 5), ball: () => shape.ball(12), dot: () => shape.ball(5),
  rod: () => shape.spin([[0, 0], [.5, 0], [.5, -1], [0, -1]], 16, .6), horn: () => shape.spin([[0, 0], [.16, 0], [.20, -.35], [.42, -.72], [1, -1], [.94, -1], [.30, -.60], [0, -.50]], 24, .5),
  /* lying along x once it is turned: the front is the far end of it */
  boiler: () => shape.spin([[0, 0], [23.4, 0], [24, -1], [24, -58], [22.4, -62], [17, -65], [0, -66]], 44, .55), hoop: () => shape.spin([[24, -2.2], [25.3, -1.8], [25.3, 1.8], [24, 2.2]], 44, .5),
  chimney: () => shape.spin([[0, 0], [9.4, 0], [8, -5], [8.2, -16], [11.6, -26], [0, -26]], 28, .6), lip: () => shape.spin([[0, 1], [11.6, 1], [14.4, -.6], [14.4, -3.8], [12, -5.4], [8.6, -5.4], [7.6, -2], [0, -2]], 28, .5),
  dome: () => shape.spin([[9.6, 0], [8.2, -2.6], [8, -7], [6, -11.4], [2.8, -13.6], [0, -14]], 24, .3), lamp: () => shape.spin([[0, 0], [5.8, 0], [7.8, 5], [8.2, 9], [7, 9.6], [0, 9.6]], 22, .5),
  sweep: wedge, tub: () => shape.box(84, 38, 46, 5, 1.12), brim: () => shape.box(99, 7, 53, 3.4), floor: () => shape.box(86, 1.4, 40, .6),
  tyre: () => shape.spin([[.74, -.15], [.95, -.15], [1, -.11], [1, .11], [.95, .15], [.74, .15], [.74, -.15]], 36, .7), disc: () => shape.spin([[0, -.10], [.18, -.10], [.24, -.05], [.76, -.05], [.76, .05], [0, .05]], 30, .7), hub: () => shape.spin([[0, -.24], [.12, -.23], [.17, -.17], [.17, 0], [0, 0]], 18, .5)
};
export function train(S){
  const mesh = n => S().mesh("loco-" + n, MADE[n]);
  const pen = (T, cast) => (n, t, c, o = {}) => S().put(mesh(n), chain(T, t), c, cast === false ? { ...o, cast: false } : o);
  /* a wheel with spokes, its rim gold, seen from the side `e` (-1 is ours) */
  function wheel(on, x, y, z, r, turn, col, spokes = 6){
    const e = z < 0 ? -1 : 1, a = chain(M.at(x, y, z), M.rz(turn / r)), t = chain(a, M.rx(H2 * -e), M.at(0, 0, 0, r)); on("disc", t, mix(col, [0, 0, 0], .30), { gloss: .3 }); on("tyre", t, STEEL, METAL); on("hub", t, GOLD, METAL);
    for(let i = 0; i < spokes; i++) on("sharp", chain(a, M.rz(i / spokes * 6.2832), M.at(0, -r * .44, e * r * .07, r * .10, r * .62, r * .09)), GOLD, { gloss: .6, cast: false });
  }
  function engine(T, { turn = 0, night = false, calm = false, t = 0, flag = null, sign = true, cast = true } = {}){
    const st = S(), k = Math.hypot(T[0], T[4], T[8]), on = pen(T, cast), Q = { gloss: .72 }, air = { cast: false }, spot = p => [0, 4, 8].map(r => T[r] * p[0] + T[r + 1] * p[1] + T[r + 2] * p[2] + T[r + 3]);
    const lying = (x, y) => chain(M.at(x, y, 0), M.rz(H2)), glass = night ? LAMP : GLASS, G = night ? { gloss: 1, glow: .85 } : { gloss: 1, glow: .14 };
    /* underneath, and the plate he could walk along, with a gold edge */
    on("body", M.at(58, -30, 0, 108, 8, 38), DARK, { gloss: .3 }); on("sharp", M.at(59, -36.5, 0, 114, 4, 52), NAVY, Q); for(const e of [-1, 1]) on("sharp", M.at(59, -36.5, e * 26.3, 114, 2, .8), GOLD, { ...METAL, ...air });
    /* the round part, with its hoops, and its dark face with a gold ring */
    on("boiler", lying(46, -63), BLUE, { gloss: .75 }); for(const x of [55, 74, 93]) on("hoop", lying(x, -63), GOLD, METAL);
    on("disc", chain(M.at(110.6, -63, 0), M.rz(-H2), M.at(0, 0, 0, 27, 24, 27)), NAVY, { gloss: .5 }); on("tyre", chain(M.at(110, -63, 0), M.rz(-H2), M.at(0, 0, 0, 23, 16, 23)), GOLD, METAL); on("ball", M.at(113.5, -63, 0, 3.4, 5, 5), GOLD, METAL);
    on("chimney", M.at(95, -85, 0), NAVY, { gloss: .5 }); on("lip", M.at(95, -110, 0), GOLD, METAL); on("dome", M.at(75, -86, 0), GOLD, METAL);
    on("lamp", chain(M.at(103, -92, 0), M.rz(-H2)), GOLD, METAL); on("ball", M.at(112.6, -92, 0, 6.6), rgb("#fff3bf"), { glow: .9, gloss: .5 }); if(night){ const q = spot([118, -92, 0]); st.puff(q[0], q[1], q[2], 44 * k, [1, .9, .55], .55, 3); }
    /* where the driver is: white above and blue below, with windows all round, and a roof with two loudspeakers for the nigun */
    on("body", M.at(26, -57, 0, 46, 40, 50), BLUE, Q); on("body", M.at(26, -94, 0, 46, 36, 50), WHITE, Q); for(const e of [-1, 1]){ on("sharp", M.at(26, -77, e * 25.3, 46.6, 2.6, .8), GOLD, { ...METAL, ...air }); on("soft", M.at(26, -94, e * 25.1, 33, 27, 2.4), GOLD, METAL); on("soft", M.at(26, -94, e * 25.9, 28, 22, 2.4), glass, G); on("sharp", M.at(26, -94, e * 27.2, 2, 22, 1), GOLD, { gloss: .7, ...air }); }
    on("soft", M.at(26, -114.5, 0, 56, 7, 60), NAVY, Q); on("roof", M.at(26, -118, 0, .78, .8, .82), NAVY, Q); for(const e of [-1, 1]) on("sharp", M.at(26, -114, e * 30, 54, 2, .8), GOLD, { ...METAL, ...air });
    for(const [z, r] of [[-11, .10], [11, -.10]]){ on("rod", M.at(18, -121, z, 3, 7, 3), DARK); on("horn", chain(M.at(12, -130, z), M.ry(r), M.rz(H2), M.at(0, 0, 0, 8.5, 23, 8.5)), SUN, { gloss: .75 }); }
    /* its name, on the side of it */
    if(sign){ on("soft", M.at(75, -62, -25.2, 56, 26, 3), GOLD, METAL); on("soft", M.at(75, -62, -26.2, 51.5, 21.5, 3), rgb("#fffdf6"), { gloss: .2 }); [..."מצוה"].forEach((c, i) => { const q = spot([75 + (1.5 - i) * 11.6, -61.5, -28]); st.stamp(c, q[0] + st.dx, q[1], q[2], .185 * k, rgb("#1f5fb8"), 2); }); }
    /* the front of it */
    on("soft", M.at(114, -30, 0, 7, 12, 50), RED, Q); for(const z of [-17, 17]){ on("rod", chain(M.at(117, -30, z), M.rz(H2), M.at(0, 0, 0, 6, 6, 6)), STEEL, METAL); on("rod", chain(M.at(123, -30, z), M.rz(H2), M.at(0, 0, 0, 12, 2.4, 12)), STEEL, METAL); } on("sweep", M.at(112, -23, 0), RED, Q);
    for(let i = 0; i < 4; i++) on("sharp", chain(M.at(119, -13.5, (i - 1.5) * 6.4), M.rz(-.52), M.at(0, 0, 0, 1.6, 20, 1.8)), SUN, { gloss: .5, ...air });
    /* the wheels: two big ones that are driven, a small one in front, and the rod that goes round with them */
    const R = 18, r = 11, a = turn / R; for(const z of [-24, 24]){ wheel(on, 26, -R, z, R, turn, BLUE, 8); wheel(on, 66, -R, z, R, turn, BLUE, 8); wheel(on, 98, -r, z, r, turn, BLUE); }
    const x1 = Math.cos(a) * 8.6, y1 = Math.sin(a) * 8.6; on("soft", M.at(46 + x1, -R + y1, -30, 50, 5, 3), STEEL, METAL); for(const x of [26, 66]) on("rod", chain(M.at(x + x1, -R + y1, -28), M.rx(H2), M.at(0, 0, 0, 7, 5, 7)), GOLD, METAL);
    if(flag){ on("rod", M.at(5, -118, 20, 2, 38, 2), STEEL, METAL); for(let i = 0; i < 8; i++){ const at = u => calm ? 0 : Math.sin(u * 5 - t * 5) * 3.5 * u, p = i / 8, q = (i + 1) / 8; on("sharp", chain(M.at(5 - (p + q) / 2 * 32, -145, 20 + (at(p) + at(q)) / 2), M.ry(Math.atan2(at(q) - at(p), 4)), M.at(0, 0, 0, 4.5, 20, 1)), flag, { gloss: .2 }); } }
  }
  /* wide: how far its wheels are from its middle. rim: the colour of its edge, for the one she is asking for */
  function wagon(T, { turn = 0, paint = RED, rim = null, glow = 0, wide = 25, last = false, cast = true } = {}){
    const on = pen(T, cast), Q = { gloss: .66 }, air = { cast: false };
    on("body", M.at(0, -18, 0, 92, 6, 24), DARK, { gloss: .3 }); on("rod", chain(M.at(58, -19, 0), M.rz(-H2), M.at(0, 0, 0, 5, last ? 103 : 116, 5)), DARK, { gloss: .4 }); if(last) on("soft", M.at(-49, -30, -14, 4, 8, 6), RED, { glow: .5 });
    on("tub", M.at(0, -38, 0), paint, Q); on("floor", M.at(0, -55, 0), mix(paint, [0, 0, 0], .55), { gloss: 0, ...air }); on("brim", M.at(0, -57.5, 0), rim || WHITE, { gloss: .7, glow }); for(const e of [-1, 1]) on("sharp", M.at(0, -53, e * 26.7, 96, 1.8, .8), GOLD, { ...METAL, ...air });
    for(const x of [-wide, wide]) for(const z of [-21, 21]) wheel(on, x, -12, z, 12, turn, paint);
  }
  return { engine, wagon };
}
