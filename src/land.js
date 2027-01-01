/* The way in: not a page of buttons but a place. A path winds through a meadow and
 * splits, and beside it stand two of the games (or three, or all of them: path.js says
 * which): 770 with bubbles in front of it, the Mitzvah Tank going round, or the Mitzvah Train when it is that one's
 * turn, a pot of honey, a letter going up from an open siddur. His letter drives on in its own little Mitzvah Tank to where it splits, the sun is lower
 * after every round, and at the far end is a tree that grows. Everything moves a little,
 * everybody looks at his finger, and whatever he presses squashes under it. A sheep
 * lives there. It waits by the path near the last game he played, and when he taps a
 * place the tank sets off for it and the sheep leaps in first: among the bubbles, on to the train, and so on.
 *
 * Where each one stands is where its button is on the page (style.css), so the
 * screen can be any shape. Without 3D the same buttons are cards with pictures on.
 *
 * At the end of the day the same meadow is asleep: see bedtime(), at the bottom.
 */
import { M, chain, shape, rgb, mix, dice, clamp } from "./stage.js";
import { MAKE as RAIL } from "./rail.js";
import { van, LOW } from "./van.js";
import { train as loco } from "./loco.js";
import { brick, HOURS } from "./brick.js";
import { friend } from "./art.js";
import { things, parts, middle, reach, STAND, TABLED, laid } from "./things.js";
import { KOMETZ } from "./letters.js";

const H2 = Math.PI / 2, DARK = rgb("#3b352e"), BRASS = rgb("#f3cd62"), WOOD = rgb("#8a6440"), WHITE = [.97, .97, .96], IRON = rgb("#8b8f96"), RED = rgb("#dd5347"), GOLD = rgb("#ffb52e");
const disc = (r = 1, n = 40) => shape.spin([[0, 0], [r, 0], [r * 1.002, .02]], n, .9);
const MINE = {
  ball: () => shape.ball(10), dot: () => shape.ball(4), lump: () => RAIL.lump(),      /* asked for when it is wanted, not before: rail.js needs this file too */
  /* the same lumps with far fewer corners, for stones and for trees a long way off */
  rough: () => shape.ball(5, p => p.map(v => v * (1 + .09 * Math.sin(p[0] * 5 + 1) * Math.cos(p[1] * 4 + p[2] * 5)))),
  box: () => shape.box(1, 1, 1, .05), soft: () => shape.box(1, 1, 1, .2),
  disc: () => disc(), ring: () => shape.tube(Array.from({ length: 48 }, (_, i) => { const a = i / 48 * 6.28318; return [Math.cos(a), 0, Math.sin(a)]; }), .018, 6, true),
  /* a jar, honey running out of it, the twisted end of a sweet's paper */
  jar: () => shape.spin([[0, 0], [.34, 0], [.44, -.06], [.50, -.22], [.50, -.48], [.42, -.64], [.40, -.70], [.46, -.72], [.46, -.80], [.40, -.80], [.38, -.74], [0, -.74]], 40, .5),
  spill: () => shape.spin([[0, -.01], [.16, -.01], [.30, .02], [.42, .10], [.40, -.02], [.28, -.09], [0, -.12]], 32, .3),
  twist: () => shape.spin([[0, 0], [.16, 0], [.62, -.72], [.50, -.80], [.30, -.70], [0, -.55]], 14, .3)
};
/* Where the road goes: each time he drives on, he gets to somewhere else. a and b are the ground,
   hill the hills behind it, tree and bloom what grows there, more what else stands about */
const VIEW = {
  meadow: { a: "#80c763", b: "#5fae4e", hill: ["#8fcb74", "#74b968"], tree: ["#4f9f45", "#6fbb52"], bloom: ["#ffffff", "#ffb3cd", "#ffe07a"], more: [["house", 2, .38, .62]] },
  farm: { a: "#9acb5c", b: "#7bb248", hill: ["#c9d873", "#a9c75e"], tree: ["#4c9a40", "#5fae48"], bloom: ["#ff8f7a", "#ffffff", "#ffd35c"], apples: true, more: [["house", 2, .38, .62], ["bale", 5, .24, .20]] },
  autumn: { a: "#b9c25c", b: "#9aa948", hill: ["#e3b35c", "#d2964a"], tree: ["#e08a2e", "#eab03c", "#d4613a"], bush: ["#a3a347", "#8b9844", "#b8a84f"] /* round and orange they would be pumpkins */, bloom: ["#fff3cf", "#f08a5d", "#ffd35c"], more: [["house", 2, .38, .62], ["leaves", 26, .05, .04]] },
  snow: { a: "#eef5fa", b: "#d9e7f1", hill: ["#f7fbfd", "#dfebf3"], tree: ["#4f9583", "#5fa592"], bloom: ["#ffffff"], snow: true, more: [["snowman", 2, .24, .40], ["house", 2, .38, .62]] }
};
/* how long the ride is, in seconds, past this many games */
export const rideFor = n => 1.9 + .5 * Math.min(2, n);
/* The pieces that are not only here: the opening page (open.js) stands in the same meadow,
   with the same trees, the same tank and the same sheep. S() is the stage, once there is one. */
export const PARTY = ["#4aa3df", "#ef5d6c", "#5dbb63", "#ffd23f", "#a56de2"].map(rgb), HUES = [[.75, .92, 1], [1, .80, .92], [.80, 1, .88], [1, .95, .75]];
const GREEN = ["#4f9f45", "#6fbb52"].map(rgb), BLOOM = ["#ffffff", "#ffb3cd", "#ffe07a"].map(rgb), STONE = ["#cfc6b4", "#b9b1a2", "#ded6c6"].map(rgb);
/* the crown of the tree at the end of the path, and where the lights hang in it at night: on the side he sees, not inside another part of it,
   and each as far as can be from the ones before it, so that three look right and thirty-two as well */
const CROWN = [[0, -.72, .02, .30], [-.23, -.55, -.04, .21], [.24, -.57, -.02, .22], [-.02, -.52, -.14, .20], [.13, -.84, .02, .18], [-.15, -.82, 0, .18]];
const LAMPS = (() => {
  const r = dice(9), all = [], out = [[.02, -.90, -.24]];
  for(let i = 0; i < 900; i++){ const [a, b, c, k] = CROWN[i % 6], u = r() * 6.283, v = r() * 1.7 - .85, q = Math.sqrt(1 - v * v) * k * 1.03, p = [a + Math.cos(u) * q, b - v * k, c - Math.abs(Math.sin(u)) * q]; if(Math.abs(Math.sin(u)) > .5 && CROWN.every(([x, y, z, w]) => Math.hypot(p[0] - x, p[1] - y, p[2] - z) > w)) all.push(p); }
  while(out.length < 32) out.push(all.reduce((best, p) => { const d = Math.min(...out.map(o => Math.hypot(p[0] - o[0], p[1] - o[1]))); return d > best[0] ? [d, p] : best; }, [-1, null])[1]);
  return out;
})();
export function kit(S){
  const m = n => S().mesh("land-" + n, MINE[n]), rail = n => S().mesh("rail-" + n, RAIL[n]);
  /* a sweet, a kometz and a pot of honey. T is where, B is which way up and how big */
  const put = (B, n, q, c, o) => S().put(m(n), chain(B, q), c, o);
  function sweet(x, y, z, r, a, c){ const t = chain(M.at(x, y, z), M.rz(a), M.ry(.35), M.at(0, 0, 0, r * .74)); put(t, "ball", M.at(), c, { gloss: .95 }); put(t, "ring", chain(M.rx(H2 * .8), M.at(0, 0, 0, .99)), WHITE, { gloss: .5, cast: false }); for(const e of [-1, 1]) put(t, "twist", chain(M.at(e * .82, 0, 0), M.rz(e * H2), M.at(0, 0, 0, .9)), mix(c, [1, 1, 1], .35), { gloss: .8 }); }
  function kometz(x, y, z, s, a, turn = 0, glow = .25){ const t = chain(M.at(x, y, z), M.rz(a), M.ry(turn), M.at(0, 0, 0, s)), Y = rgb("#3b2a86"); put(t, "soft", M.at(0, -.26, 0, .92, .24, .24), Y, { gloss: .9, glow }); put(t, "soft", M.at(0, .06, 0, .24, .62, .24), Y, { gloss: .9, glow }); }
  /* as wide as s, standing at y, and full to running over */
  function pot(x, y, z, s){
    const j = chain(M.at(x, y, z), M.at(0, 0, 0, s)), O = { gloss: .95 }, C = rgb("#f5a013"), calm = S().calm; put(j, "jar", M.at(), rgb("#5fb3ea"), { gloss: .9 }); put(j, "spill", M.at(0, -.80, 0, 1.12), C, O);
    for(const [a, l] of [[-1.9, .34], [-1.25, .20], [-.7, .30], [-2.6, .22]]){ const u = Math.cos(a) * .47, w = Math.sin(a) * .47, k = l + (calm ? 0 : Math.sin(S().t * .9 + a) * .04); put(j, "ball", M.at(u, -.74 + k * .5, w, .075, k * .62, .06), C, O); put(j, "ball", M.at(u * 1.04, -.74 + k, w * 1.04, .095), C, O); }
  }
  const wave = (sp, by = 0) => S().calm ? 0 : Math.sin(S().t * sp + by);
  const GROW = {
    stone(o, G){ S().put(m("rough"), chain(M.at(o.x, G - o.s * .1, o.z), M.ry(o.r * 6), M.at(0, 0, 0, o.s, o.s * .6, o.s * .85)), STONE[o.n * 3 | 0], { gloss: .12 }); },
    tree(o, G, far){
      const s = o.s, c = o.col || GREEN[o.c % 2], b = mix(c, [1, 1, .5], .10 * o.r), sway = wave(.9, o.n * 6) * s * .008, G0 = G + (o.z > far ? s * .10 : 0); S().put(rail("trunk"), M.at(o.x, G0, o.z, s * .15, s * .46, s * .15), WOOD, { gloss: .04 });
      for(const [x, y, z, k, q] of [[0, -.60, 0, .27, b], [-.17, -.46, -.05, .19, c], [.17, -.49, .02, .20, c]]) S().put(m(o.z > far * .6 ? "rough" : "lump"), chain(M.at(o.x + x * s + sway, G0 + y * s, o.z + z * s), M.ry((o.n + x) * 6), M.at(0, 0, 0, s * k)), q, { kind: 5, gloss: .05 });
      if(o.apples && o.z < far * .8) for(let i = 0; i < 9; i++) S().put(m("dot"), M.at(o.x + sway + Math.cos(i * 2.4) * s * .24 * (i % 3 ? 1 : .5), G0 - s * (.50 + .05 * (i * 5 % 7) - .10), o.z - s * (.24 + (i % 3 ? -.05 : .03)), s * .034), RED, { gloss: .6, cast: false });
      if(o.z <= far) S().touch(o.x, G - 3, o.z, s * .2, .34);
    },
    bush(o, G){ const s = o.s * .30, c = o.col || GREEN[(o.c + 1) % 2]; for(const [a, b, k] of [[-.40, .20, .32], [.03, .28, .42], [.42, .18, .30]]) S().put(m("lump"), M.at(o.x + a * s, G - b * s, o.z, k * s), c, { kind: 5, gloss: .05 }); if(o.n > .4) for(let i = 0; i < 5; i++) S().put(m("dot"), M.at(o.x + (i / 4 - .5) * s * .8, G - s * (.36 + .16 * Math.sin(i * 2.3)), o.z - s * .33, s * .055), BLOOM[o.c % 3], { gloss: .2, cast: false }); },
    bloom(o, G){ const s = o.s * .040, x = o.x + wave(1.4, o.n * 9) * s * .12; S().put(rail("daisy"), chain(M.at(x, G - s * 1.1, o.z), M.rx(.55), M.ry(o.n * 6), M.at(0, 0, 0, s)), o.col || BLOOM[o.c % 3], { gloss: .05 }); S().put(m("dot"), M.at(x, G - s * 1.25, o.z - s * .1, s * .32), BRASS, { gloss: .1, cast: false }); },
    tuft(o, G){ S().put(rail("tuft"), chain(M.at(o.x, G, o.z), M.ry(o.n * 6), M.at(0, 0, 0, o.s * .062)), o.col ? mix(o.col, [0, 0, 0], .10 * o.r) : mix(rgb("#559f47"), rgb("#78bb5e"), o.r), { gloss: 0, cast: false }); },
    /* a round tree with snow lying on it: see winter() in rail.js */
    winter(o, G){ const s = o.s; S().put(rail("trunk"), M.at(o.x, G, o.z, s * .15, s * .46, s * .15), WOOD, { gloss: .04 }); for(const [x, y, z, k] of [[0, .60, 0, .27], [-.17, .46, -.05, .19], [.17, .49, .02, .20]]){ S().put(m("lump"), chain(M.at(o.x + x * s, G - y * s, o.z + z * s), M.ry((o.n + x) * 6), M.at(0, 0, 0, s * k)), o.col, { kind: 5, gloss: .05 }); S().put(m("lump"), chain(M.at(o.x + x * s, G - (y + k * .46) * s, o.z + (z - .03) * s), M.ry((o.r + x) * 6), M.at(0, 0, 0, s * k * .84, s * k * .62, s * k * .84)), WHITE, { gloss: .1 }); } S().touch(o.x, G - 3, o.z, s * .2, .3); },
    leaves(o, G){ S().put(m("dot"), chain(M.at(o.x, G - 2, o.z), M.ry(o.n * 6), M.at(0, 0, 0, o.s * .040, o.s * .008, o.s * .024)), o.col, { gloss: .1, cast: false }); },
    bale(o, G){ const s = o.s * .22; S().touch(o.x, G - 3, o.z, s * .6, .3); S().put(rail("disc"), chain(M.at(o.x, G - s * .42, o.z), M.ry(.5 + o.n), M.rx(H2), M.at(0, 0, 0, s * .46, s * 2.8, s * .46)), rgb("#e6bf5a"), { kind: 5, gloss: .02 }); },
    /* a brick house with its mezuzah on the door, like the ones the Mitzvah Tank goes to */
    house(o, G, far, snow){ const s = o.s * .32; brick(parts(S)(chain(M.at(o.x, G, o.z), M.at(0, 0, 0, s))), { n: o.n * 97 | 0, P: snow ? HOURS.snow : HOURS.morning, lit: snow ? .8 : 0 }); S().touch(o.x, G - 3, o.z - s * .1, s * .62, .3); },
    snowman(o, G){ const s = o.s * .30, on = (n, a, b, c, w, h, d, col, p) => S().put(n === "tyre" ? rail(n) : m(n), M.at(o.x + a * s, G - b * s, o.z + c * s, w * s, h * s, d * s), col, p); S().touch(o.x, G - 3, o.z, s * .4, .3);
      for(const [y, k] of [[.27, .33], [.70, .24], [1.02, .17]]) on("ball", 0, y, 0, k, k, k, WHITE, { gloss: .12 }); for(const e of [-1, 1]) on("dot", e * .06, 1.06, -.155, .024, .024, .024, DARK, { gloss: .5 });
      S().put(rail("cone"), chain(M.at(o.x, G - 1.0 * s, o.z - .15 * s), M.rx(-H2 * .9), M.at(0, 0, 0, .034 * s, .16 * s, .034 * s)), rgb("#f0862b")); on("tyre", 0, .87, 0, .20, .32, .20, RED); for(const y of [.62, .74]) on("dot", 0, y, -.238, .024, .024, .024, DARK); on("tyre", 0, 1.14, 0, .20, .10, .20, rgb("#3d7fa8")); on("ball", 0, 1.17, 0, .15, .13, .15, rgb("#3d7fa8")); on("dot", 0, 1.32, 0, .045, .045, .045, WHITE); }
  };
  /* The sheep. x, y, z in the world, s how long it is; `way` turns it (its nose points along x), `tilt`
     lifts the nose, `run` stretches the legs out, `squash` as it lands */
  const WOOL = [1, .985, .95], FACE = rgb("#f0d3b8"), LEG = rgb("#6d5646");
  const CURLS = Array.from({ length: 22 }, (_, i) => { const y = 1 - (i + .5) / 11, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
  function sheep(x, y, z, s, way, tilt = 0, run = 0, squash = 0, nod = 0){
    const B = chain(M.at(x, y, z), M.ry(way), M.rz(tilt), M.at(0, 0, 0, s * (1 + squash * .25), s * (1 - squash * .4), s * (1 + squash * .25))), on = (n, t, c, o) => S().put(m(n), chain(B, t), c, o);
    for(const [a, b, q] of [[.15, .10, 1], [.15, -.10, 1], [-.17, .10, -1], [-.17, -.10, -1]]) on("soft", chain(M.at(a, -.25, b), M.rz(-q * run * 1.0), M.at(0, .12, 0, .075, .26, .075)), LEG, { gloss: .2 });
    on("ball", M.at(-.03, -.42, 0, .30, .23, .22), WOOL, { gloss: 0 });
    for(const [a, b, c] of CURLS) on("dot", M.at(-.03 + a * .27, -.42 + b * .20, c * .19, .105), WOOL, { gloss: 0, glow: .06 });
    on("dot", M.at(-.36, -.46, 0, .075), WOOL, { gloss: 0 });
    const h = chain(M.at(.31, -.60, 0), M.rz(.10 + nod)); on("ball", chain(h, M.at(.02, 0, 0, .145, .155, .135)), FACE, { gloss: .1 }); on("ball", chain(h, M.at(.10, .055, 0, .105, .085, .10)), mix(FACE, [1, 1, 1], .35), { gloss: .1 });
    for(const [a, b, c] of [[-.02, -.13, 0], [-.05, -.12, .08], [-.05, -.12, -.08], [.05, -.13, .045], [.05, -.13, -.045]]) on("dot", chain(h, M.at(a, b, c, .075)), WOOL, { gloss: 0, glow: .06 });
    for(const e of [-1, 1]){ on("ball", chain(h, M.at(-.03, -.02, e * .155), M.rx(e * .5), M.at(0, 0, 0, .045, .030, .085)), FACE, { gloss: .1 }); on("dot", chain(h, M.at(.115, -.045, e * .066, .042)), WHITE, { gloss: .8 }); on("dot", chain(h, M.at(.142, -.045, e * .068, .026)), DARK, { gloss: .8 }); on("dot", chain(h, M.at(.115, .045, e * .092, .026, .018, .020)), rgb("#ffa48f"), { cast: false }); }
    on("dot", chain(h, M.at(.198, .030, 0, .022, .017, .030)), rgb("#c9685c"), { gloss: .4 });
  }
  /* somebody with eyes, with their feet at a point in the world; w is how wide */
  function stands(svg, x, y, z, w, o = {}){
    const st = S(), k = st.k(z), W = w / k, H = W * 1.3, cx = st.cx + (x + st.dx - st.cx) / k, b = st.cy + (y - st.cy) / k;
    st.friend(svg, z, { rect: { x: cx - W / 2, y: b - H * .972, w: W, h: H, cx, cy: b - H / 2 }, ...o });
  }
  /* the tree at the end of the path, in blossom so it is like no other tree. s is how tall */
  function blossom(x, y, z, s, more = 0, lit = null){
    const on = (mesh, t, c, o) => S().put(mesh, t, c, o), sway = wave(.8) * s * .010, r = dice(5), leaf = [rgb("#5cae50"), rgb("#7cc561"), rgb("#6bb858")];
    S().touch(x, y - 3, z, s * .26, .32); on(rail("trunk"), M.at(x, y, z, s * .17, s * .52, s * .17), WOOD, { gloss: .04 });
    const lumps = CROWN; lumps.forEach(([a, b, c, k], i) => on(m("lump"), chain(M.at(x + a * s + sway * (-b), y + b * s, z + c * s), M.ry(i * 2.1), M.at(0, 0, 0, s * k * (1 + more * .08))), leaf[i % 3], { kind: 5, gloss: .05 }));
    for(let i = 0; i < 84; i++){ const [a, b, c, k] = lumps[i % 6], u = r() * 6.283, v = r() * 1.7 - .75, q = Math.sqrt(1 - Math.min(1, v * v)) * k * .98, d = .012 + r() * .009;
      on(m("dot"), M.at(x + (a + Math.cos(u) * q) * s + sway * (-b), y + (b - v * k * .98) * s, z + (c - Math.abs(Math.sin(u)) * q) * s, d * s), i % 4 ? rgb("#ffc4d8") : WHITE, { gloss: .1, cast: false }); }
    /* at night: a light for every letter she has called. lit: when each of them went on, or 0 */
    if(lit) lit.forEach((at, i) => { if(!at) return; const [a, b, c] = LAMPS[i % LAMPS.length], t = S().calm ? 9 : (performance.now() - at) / 1000, up = clamp(t / .5, 0, 1), flash = Math.max(0, 1 - t / 1.1), X = x + a * s + sway * (-b), Y = y + b * s, Z = z + c * s;
      on(m("dot"), M.at(X, Y, Z, s * .019 * (1 - Math.pow(1 - up, 3) * Math.cos(up * 9))), rgb("#ffe27a"), { gloss: .5, cast: false, glow: 1 }); S().puff(X, Y, Z - s * .03, s * (.050 + .012 * wave(.9, i) + .10 * flash), [1, .84, .42], up * (.55 + .40 * flash), 3); });
  }
  /* a family of ducks, one behind the other: a big one and three small ones */
  function duck(x, y, z, s, yaw){
    const Y = rgb("#ffd23a"), O = { gloss: .5 }, d = chain(M.at(x, y - s * .55, z), M.ry(yaw), M.at(0, 0, 0, s * .52)), on = (mesh, t, c, o) => S().put(mesh, t, c, o);
    S().touch(x, G0(), z, s * .5, .3);
    on(m("ball"), chain(d, M.at(-.1, .35, 0, 1, .64, .72)), Y, O); on(m("ball"), chain(d, M.at(.42, -.42, 0, .56)), Y, O); on(m("dot"), chain(d, M.at(-.95, .05, 0, .34, .24, .30)), Y, O); on(m("dot"), chain(d, M.at(1.0, -.32, 0, .30, .13, .24)), rgb("#f2822b"), O);
    for(const e of [-1, 1]){ on(m("dot"), chain(d, M.at(.72, -.56, e * .34, .10)), DARK, O); on(m("dot"), chain(d, M.at(-.05, 1.0, e * .3, .22, .08, .16)), rgb("#f2822b"), O); }
    function G0(){ return y - 2; }
  }
  return { m, rail, wave, sweet, kometz, pot, GROW, tank: van(S), sheep, stands, blossom, duck };
}

/* what stands where, from the front of it to the middle */
const DEEP = { pop: .40, train: .46, honey: .40, blast: .44 }, HUE = { pop: 328, train: 28, honey: 205, blast: 145 };
export const CANDY = ["#ef4f6b", "#3d9fe0", "#49b85c", "#a45fe0", "#ff8a2a", "#ffc928"].map(rgb);

/* way: what the path has to show. { late: how low the sun is, tree: how tall, walk: he has just
   come from a game, past: the games he rides past then, the latest first, view: what it looks like here, born: the places that were not there before, ducks: today's surprise,
   rails: it is the Mitzvah Train's turn, and not the tank's, plain: he hasn't met the kometz yet, so the letter over the siddur has none and the two signs beside it are by themselves } */
export function meadow(host, letters, last = "pop", way = {}){
  let st, G = 0, far = 0, made = "", stuff = [], unit = 100, rest = [], jump = null, home = null, end = null, t0 = 0, track = null, stop = 0, doors = {}, trip = null, gone = [], pan = 0;
  const V = VIEW[way.view] || VIEW.meadow, RIDE = way.walk ? rideFor((way.past || []).length) : 0, COL = { tree: V.tree.map(rgb), bush: (V.bush || V.tree).map(rgb), bloom: V.bloom.map(rgb), a: rgb(V.a), b: rgb(V.b) };
  const thing = things(() => st), { m, rail, wave, sweet, kometz, pot, GROW, tank, sheep, stands, blossom, duck } = kit(() => st);
  /* in the order the path comes to them. The one he has just been in is behind him, and last */
  const spots = [...host.querySelectorAll("[data-game]:not([hidden])")].sort((a, b) => (a.dataset.slot || "").localeCompare(b.dataset.slot || "")).map((el, i) => ({ el, game: el.dataset.game, i, slot: el.dataset.slot || "", born: way.born?.includes(el.dataset.game), q: 0, v: 0, svg: null }));
  const pal = host.querySelector("#pal:not([hidden])"), fork = spots.filter(p => p.slot && p.slot !== "back").length, hop = { t: -9 };
  const feast = [...host.querySelectorAll(".deco")], MORE = [...V.more, ...(way.yom ? way.yom.more : []).map(([w, n, k]) => [w, n, k, k, k])];      /* what the calendar has here today: year.js */
  /* a line, and how far along it every point is */
  const rails = line => { const at = [0]; for(let i = 1; i < line.length; i++) at.push(at[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return { line, at, all: at[at.length - 1] }; };
  const along = (t, s) => { let i = 1; while(i < t.line.length - 1 && t.at[i] < s) i++; const a = t.line[i - 1], b = t.line[i], f = (s - t.at[i - 1]) / (t.at[i] - t.at[i - 1] || 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  const age = () => st.calm ? 99 : (performance.now() - t0) / 1000;
  const spring = t => t <= 0 ? 0 : 1 - Math.exp(-t * 7) * Math.cos(t * 13);
  const who = document.createElement("div"); /* never the same letter in two places: with a few letters the bubbles have none */
  const less = spots.length - letters.length, wants = ["blast", "train", "honey", "pop"], gets = less > 0 ? [...spots].sort((a, b) => wants.indexOf(a.game) - wants.indexOf(b.game)) : spots;      /* with only a few letters it is the siddur that must have one */
  gets.slice(0, letters.length).forEach((s, i) => { who.innerHTML = friend(letters[i] + (s.game === "blast" && !way.plain ? KOMETZ : ""), HUE[s.game]); s.svg = who.firstElementChild; });
  /* the games behind him, further and further back. The one that is still there to go back to is there already */
  const behind = (way.past || []).filter(g => !spots.some(p => p.slot === "back" && p.game === g)).map(game => ({ game, slot: "past", q: 0, v: 0, svg: null, el: null }));

  /* the button on the page, as a place on the ground */
  function stand(s){
    const r = s.r || st.rect(s.el), name = s.r ? 0 : s.el.lastElementChild.offsetHeight, foot = r.b - name;
    const z0 = st.F * ((G - st.cy) / (foot - st.cy) - 1); let z = z0, S = r.w * st.k(z0);
    z = z0 + DEEP[s.game] * S; S = r.w * st.k(z);
    return { r, foot, z, S, X: st.wx(r.cx, z) };
  }

  /* to which side of this one it is open: -1 or 1. Away from the nearest place that stands behind it, or else from the middle */
  function clear(r){
    if(!r) return 1; const c = r.x + r.w / 2; let near = r.w * .95, side = c < st.W / 2 ? -1 : 1;
    for(const q of spots){ const o = q.a && q.a.r; if(!o || Math.abs(o.x - r.x) < 1 || o.b > r.b - 4 || o.b < r.y - r.h * .5) continue; const d = o.x + o.w / 2 - c; if(Math.abs(d) < near - 1){ near = Math.abs(d); side = d > 0 ? -1 : 1; } }
    return side;
  }

  /* ---------- the path, and what grows beside it ---------- */
  /* a point on the screen, as a place on the ground */
  /* where one of them is on the screen, as wide and as tall as it is drawn (GROW) */
  const BIG = new Map([["tree", [.72, .86]], ["winter", [.72, .86]], ["bush", [.43, .21]], ["house", [.38, .62]], ["snowman", [.22, .41]], ["bale", [.24, .20]]]);
  const drawn = o => { const [w, h] = BIG.get(o.what), k = st.k(o.z), s = o.s / k, x = st.cx + (o.x - st.cx) / k, b = st.cy + (G - st.cy) / k; return { what: o.what, x: x - s * w / 2, y: b - s * h, w: s * w, h: s * h, b }; };
  const ground = (sx, sy) => { const z = st.F * ((G - st.cy) / (sy - st.cy) - 1); return [st.wx(sx, z), z]; };
  /* a smooth line through all of them */
  const curve = all => { const line = [];
    for(let i = 0; i < all.length - 1; i++) for(let j = 0; j < 14; j++){
      const p = [all[Math.max(0, i - 1)], all[i], all[i + 1], all[Math.min(all.length - 1, i + 2)]], t = j / 14;
      line.push([0, 1].map(k => .5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * t + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t * t * t)));
    } return line; };
  function plant(at){
    const pts = at.map(p => [p.X, p.z - DEEP[p.game] * p.S - p.S * .13]), a = pts[0], n = at.length, wide = at[0].S * (fork ? .085 : .115), lying = st.W > st.H;
    home = end = null; gone = []; pan = 0; let lines;
    if(!fork) lines = [curve([[a[0] + (lying ? -1.6 : 1.2) * at[0].S, a[1] - at[0].S * (lying ? .1 : 1.1)], ...pts, [pts[n - 1][0] + at[n - 1].S * (lying ? 1.5 : -.12), pts[n - 1][1] + at[n - 1].S * .1]])];
    else {
      const r = pal ? st.rect(pal) : { cx: st.W * .5, b: st.H * .95, w: 60, h: 80 }, css = getComputedStyle(host), pc = v => parseFloat(css.getPropertyValue(v)) / 100;
      home = { r, sx: r.cx, sy: r.b, w: r.w, at: ground(r.cx, r.b + r.w * .10) }; home.W = r.w * st.k(home.at[1]);
      /* how far he has come, and what stood beside the road there. He comes from the right and goes
         to the left, the way the letters do: everything on this road is that way round */
      const ry = r.b + r.h * (lying ? .02 : .10), q = lying ? at[0].r.w * .85 : st.W * .44, foot = ry - r.w * (lying ? .55 : .80);
      behind.forEach((p, i) => { const cx = st.W + q * (.62 + i * 1.22), rect = { x: cx - q / 2, y: foot - q * 1.05, w: q, h: q * 1.05, b: foot, cx }; gone.push({ p, ...stand({ r: rect, game: p.game }), r: rect, game: p.game }); });
      if(way.walk) pan = Math.max(st.W * (lying ? .75 : 1.25), gone.length ? gone[gone.length - 1].r.cx - st.W * .48 : 0) * st.k(home.at[1]);
      const ex = st.W * pc("--tx"), ey = st.H * pc("--ty"); end = { sx: ex, sy: ey, at: ground(ex, ey), h: st.H * pc("--th") };
      const start = ground(st.W + r.w * 1.6, ry), from = start, CAME = Array.from({ length: 5 }, (_, i) => [start[0] + (pan + st.W * .6) * (5 - i) / 5, start[1] + (i % 2 ? 1 : -1) * r.w * .10]), N = 14 * (CAME.length + 1), here = [home.at[0], home.at[1]], ways = pts.filter((_, i) => at[i].slot !== "back");
      const over = lying ? [end.at] : [ground(st.W * .36, st.H * .47), end.at];
      lines = fork > 2 ? [curve([...CAME, from, here, ...ways, end.at])] : [curve([...CAME, from, here, ways[0], ...over]), curve([here, ways[1], [ways[1][0] - at[1].S * .5, ways[1][1] + at[1].S * .06]])];
      /* the tank's way in: along the road, and then a little to the side, so that he sees all of it
         and the letter does not stand in front of it */
      const nose = ground(r.cx - r.w * 1.15, r.b - r.w * .16), on = ground(r.cx - r.w * 2.3, r.b - r.w * .55);
      track = rails([...curve([...CAME, from, here, nose, on])]); stop = track.at[N] + home.W * GAP; doors = Object.fromEntries(at.map((p, i) => [p.game, { to: pts[i], mid: !lying && p.slot === "0" ? lines[0][N + 6] : null }]));
    }
    const line = lines.flat();
    const strip = (w, y) => lines.flatMap(line => { const L = line.map((p, i) => { const q = line[Math.max(0, i - 1)], r = line[Math.min(line.length - 1, i + 1)], dx = r[0] - q[0], dz = r[1] - q[1], l = Math.hypot(dx, dz) || 1, e = w * (1 + .10 * Math.sin(i * 1.3) + .06 * Math.sin(i * 2.9)) * (st.W > st.H ? 1 : Math.sqrt(clamp((line.length - i) / 8, .02, 1))); return [[p[0] - dz / l * e, y, p[1] + dx / l * e], [p[0] + dz / l * e, y, p[1] - dx / l * e]]; }), o = [];
      for(let i = 0; i < L.length - 1; i++) for(const v of [L[i][0], L[i][1], L[i + 1][1], L[i][0], L[i + 1][1], L[i + 1][0]]) o.push(...v, 0, -1, 0); return o; });
    st.remesh("land-edge", () => strip(wide * 1.18, G - 1)); st.remesh("land-path", () => strip(wide, G - 2));
    const r = dice(41 + (way.seed || 0) * 7); stuff = [];
    const off = (x, z) => Math.min(...line.map(p => Math.hypot(p[0] - x, p[1] - z))) / wide;
    for(const line of lines) for(let i = 0; i < line.length; i++) for(const e of [-1, 1]) if(r() < .42 && !at.some(q => Math.hypot(line[i][0] - q.X, line[i][1] - q.z) < q.S * .56) && !(home && Math.hypot(line[i][0] - home.at[0], line[i][1] - home.at[1]) < wide * 3)){ const p = line[i], q = line[Math.min(line.length - 1, i + 1)], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || 1, k = wide * (1.12 + r() * .2); stuff.push({ what: "stone", x: p[0] - dz / l * e * k, z: p[1] + dx / l * e * k, s: wide * (.13 + r() * .13), r: r(), n: r() }); }
    /* the sheep waits on the nearest open patch of grass: not in front of a game, a name or the button */
    const TOP = { pop: .06, train: .08, honey: .06, blast: .04 }, sw = at[0].r.w * (fork ? .36 : .46), sh = at[0].r.w * (fork ? .30 : .38), spot = [];
    const keep = home ? [...at, ...feast.map(el => ({ r: st.rect(el), yom: 1 })).filter(p => p.r.w > 2), { r: { x: home.r.x - home.r.w * (pal ? 1.35 : 0) - 6, y: home.r.y, w: home.r.w * (pal ? 2.35 : 1) + 12, h: home.r.h, b: home.r.b + 10 } }, { r: { x: end.sx - end.h * .36, y: end.sy - end.h, w: end.h * .72, h: end.h, b: end.sy + 4 } }] : at;
    for(let sy = st.H * .24; sy < st.H * .985; sy += st.H * .02) for(let sx = sw * .6; sx < st.W - sw * .55; sx += st.W * .02)
      if(keep.every(p => sx + sw / 2 < p.r.x + p.r.w * .03 || sx - sw / 2 > p.r.x + p.r.w * .97 || sy < p.r.y + p.r.h * TOP[p.game] || sy - sh > p.r.b)) spot.push([sx, sy]);
    rest = at.map(p => { let best = null, d = 1e9; for(const q of spot){ const e = Math.hypot(q[0] - p.r.cx, (q[1] - sh / 2) - (p.r.y + p.r.h * .6)) + (fork ? (st.H - q[1]) * .8 : 0); if(e < d){ d = e; best = q; } }
      if(!best) best = [st.W * .5, st.H * .97]; const z = st.F * ((G - st.cy) / (best[1] - st.cy) - 1); return { x: st.wx(best[0], z), z, sx: best[0], sy: best[1] }; });
    /* on the screen: is there room for something this big, standing here? A place doesn't mind a leaf in front
       of its corner. What the calendar has here does, so a tree or a bush stays away from that as wide as it really is,
       and nothing stands right behind the top of it: a yellow bale behind the Shabbos candles, and nobody saw the flames */
    const free = (sx, sy, w, h, near) => sx > st.W - 70 && sy - h < 66 || near > 0 && rest.some(q => Math.abs(sx - q.sx) < (w + sw) / 2 && sy > q.sy - sh && sy - h < q.sy) ? false : keep.every(p => { const k = p.yom && near > 0 ? 1.55 : 1, e = w * k / 2; return sx + e < p.r.x - near || sx - e > p.r.x + p.r.w + near || sy < p.r.y + p.r.h * (k > 1 ? -.08 : .16) || sy - h * (k > 1 ? 1.25 : 1) > p.r.b; });
    const thing = (what, x, z, s, c) => ({ what: what === "tree" && V.snow ? "winter" : what, x, z, s, r: r(), n: r(), big: !["bloom", "tuft", "leaves"].includes(what), c, apples: V.apples || way.yom && way.yom.fruit, col: way.view && way.view !== "meadow" ? what === "bloom" ? COL.bloom[c % COL.bloom.length] : what === "tuft" ? COL.b : what === "bush" ? V.fir ? [.95, .97, 1] : COL.bush[c % COL.bush.length] : COL.tree[c % COL.tree.length] : null });
    const u = at[0].r.w * (fork ? .78 : 1); let bed;
    for(const [what, n, w, h, tries] of [["tree", 7, .44, .64, 260], ["bush", 9, .30, .20, 200], ["bloom", 34, .06, .08, 260], ["tuft", 80, .08, .08, 400]]) for(let i = 0, got = 0; i < tries && got < n; i++){
      /* flowers grow in patches of a kind, not one here and one there */
      if(what === "bloom" && i % 7 === 0) bed = [st.H * (.17 + r() * .87), st.W * (r() * 1.1 - .05), r() * 3 | 0];
      const patch = what === "bloom", sy = patch ? bed[0] + (r() + r() - 1) * u * .26 : st.H * (.17 + r() * .87), sx = patch ? bed[1] + (r() + r() - 1) * u * .42 : st.W * (r() * 1.1 - .05), z = st.F * ((G - st.cy) / (sy - st.cy) - 1), x = st.wx(sx, z), k = (.82 + r() * .4), big = what === "tree" || what === "bush"; if(what === "tree" && sy > st.H * .9 || V.fir && (patch || what === "tuft")) continue;
      if(z > far * .97 || off(x, z) < (big ? 2.2 : 1.35) || !free(sx, sy, w * u * k, h * u * k, big ? u * .05 : -u * .02)) continue;
      if(big && stuff.some(o => o.big && Math.hypot(o.x - x, o.z - z) < (o.s + u * k * st.k(z)) * .33)) continue;
      stuff.push(thing(what, x, z, u * k * (what === "tree" ? .86 : 1) * st.k(z), patch ? bed[2] : i)); got++;
    }
    /* a snowman behind a white roof looks as if he stood on it: what isn't a tree or a bush has the air round it to itself */
    const hits = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.b && b.y < a.b, TREES = ["tree", "winter", "bush"], lone = o => !BIG.has(o.what) || TREES.includes(o.what) || !stuff.some(q => BIG.has(q.what) && hits(drawn(o), drawn(q)));
    /* And the calendar's little ones, flags and dreidels, keep off each other and off the big ones, and don't stand
       right above one either: a small flag there looked as if it were stuck on the pole of the big one. Nor behind a tree:
       the corner of a grogger that stuck out from behind a trunk was only a blue speck. Nor against a snowman */
    const stands = (what, x, y, k) => { const [l, r] = reach(what), s = u * k; return { x: x + (l - .14) * s, y: y - s * 1.1, w: (r - l + .28) * s, b: y + s * .26 }; };      /* a grogger reaches further to the right than to the left, and a sukkah stands at a slant */
    const over = r => ({ ...r, b: r.b + u * .10 });      /* a snowman whose feet were just above a letter stood on its head */
    const little = [], air = r => ({ x: r.x, y: r.y - r.w * .5, w: r.w, b: r.b }), sheep = rest.map(q => ({ x: q.sx - sw / 2, y: q.sy - sh, w: sw, b: q.sy }));
    /* a tree may lean in from the side. A house, a snowman or a flag is on the screen whole, or it isn't there: this is half as wide as it is */
    const half = (what, k) => [...TREES, "bloom", "tuft", "leaves"].includes(what) ? 0 : 4 + u * (BIG.has(what) ? BIG.get(what)[0] / 2 : k * (.05 + Math.max(...reach(what).map(Math.abs))));
    /* what there is only here, and then all of it once more along the road he comes by */
    const own = (x, z, w, h, big) => z < far * .97 && off(x, z) > (big ? 2.2 : 1.35) && !(big && stuff.some(o => o.big && Math.hypot(o.x - x, o.z - z) < (o.s + u * st.k(z)) * .33));
    for(const [what, n, w, h, k = 1] of MORE) for(let i = 0, got = 0; i < 420 && got < n; i++){ const big = !["leaves", "bloom"].includes(what) && k > .3, sy = st.H * (big ? .20 + r() * .66 : .2 + r() * .8), sx = st.W * r(), z = st.F * ((G - st.cy) / (sy - st.cy) - 1), x = st.wx(sx, z);
      if(!own(x, z, w, h, big) || sx < half(what, k) || sx > st.W - half(what, k) || !free(sx, sy, w * u, h * u, big ? u * .04 : -u * .02)) continue; const it = thing(what, x, z, u * st.k(z) * (GROW[what] ? 1 : k), i); if(!lone(it) || (big || !GROW[what]) && keep.some(p => !p.yom && hits(over(BIG.has(what) ? drawn(it) : stands(what, sx, sy, k)), p.r))) continue;
      if(!GROW[what]){ const me = stands(what, sx, sy, k); if([...little, ...keep.filter(p => p.yom).map(p => p.r)].some(q => hits(air(me), air(q))) || sheep.some(q => hits(me, q)) || stuff.some(o => BIG.has(o.what) && (o.z < z || !TREES.includes(o.what)) && hits(me, drawn(o)))) continue; little.push(me); }
      stuff.push(it); got++; }
    if(pan) for(const [what, n, k = 1] of [["tree", 6], ["bush", 5], ["bloom", 18], ["tuft", 40], ...MORE.map(([w, n, , , k]) => [w, n, k])]) for(let i = 0, got = 0; i < 200 && got < n; i++){
      const big = !["bloom", "tuft", "leaves"].includes(what), sy = st.H * (what === "tree" || what === "house" ? .19 + r() * .62 : .19 + r() * .84), z = st.F * ((G - st.cy) / (sy - st.cy) - 1), x = st.wx(st.W * 1.03 + half(what, k) * 1.3, z) + r() * pan; if(V.snow && (what === "bloom" || what === "tuft")) continue;
      if(!own(x, z, 0, 0, big) || gone.some(p => Math.abs(x - p.X) < p.S * (big ? .78 : .5) && z > p.z - p.S * 1.3 && z < p.z + p.S * .5) || big && keep.some(p => p.r && Math.abs(x - st.wx(p.r.x + p.r.w / 2, z)) < p.r.w * .7 * st.k(z) && sy > p.r.y && sy < p.r.b + 30)) continue;
      stuff.push(thing(what, x, z, u * (.82 + r() * .4) * (what === "tree" ? .86 : 1) * (GROW[what] ? 1 : k) * st.k(z), i)); got++; }
    /* Along the top, where the meadow goes over the hill: trees, and among them a few homes with their mezuzos, and 770, when it isn't one of the places itself */
    const near770 = [...spots, ...behind].some(p => p.game === "pop");
    for(let i = 0; i < (pan ? 15 : 9); i++){ const z = far * (.95 + r() * .04), x = st.cx + ((i + r() * .6) / 8.4 - .5) * st.W * st.k(z) * 1.1, what = !fork ? "tree" : i === 4 ? near770 ? "house" : "770" : [1, 6, 8, 11, 14].includes(i) ? "house" : "tree", it = thing(what, x, z, u * (what === "770" ? .50 : what === "house" ? .82 + r() * .14 : .26 + r() * .12) * st.k(z), i + 6);
      if(fork && what === "tree" && Math.abs(st.cx + (x - st.cx) / st.k(z) - st.W * (st.W > st.H ? .30 : .44)) < u * .42) continue;      /* nothing in front of 770 */
      if(what === "770"){ it.x = st.wx(st.W * (st.W > st.H ? .30 : .44), z); it.n = .42; } stuff.push({ ...it, big: false }); }
    { const at770 = stuff.find(o => o.what === "770"), on = o => st.cx + (o.x - st.cx) / st.k(o.z); if(at770) stuff = stuff.filter(o => o === at770 || !["tree", "bush", "house"].includes(o.what) || o.z < at770.z * .45 || Math.abs(on(o) - on(at770)) > u * (o.what === "bush" ? .38 : .42)); }      /* nor anything that came up there by itself */
  }
  /* one of the calendar's things. A touch, and it jumps: the ones with a flame only that, the others turn right round, and the grogger and the dreidel spin as they do */
  function yomtov(el, i){
    const r = st.rect(el); if(r.w < 3) return; const name = el.dataset.thing, [over, size] = middle(name), [x, z] = ground(r.cx, r.b), s = r.w * st.k(z), t = (performance.now() - (el.at || -9e9)) / 1000, coin = name === "pushka" && !st.calm && t < 1.6, on = !st.calm && !coin && t < 1.6, q = on ? t / 1.6 : 1, spin = name === "grogger" || name === "dreidel", fire = ["menorah", "candles", "fire", "pushka"].includes(name);
    /* the pushka waits for its coin, and now and then it gives a little hop. The coin goes in, and then it hops for joy */
    const beat = (st.t + 3) % 5, want = el.dataset.want && !coin && !st.calm && beat < .45 ? Math.sin(beat / .45 * Math.PI) * .13 : 0, glad = coin && t > .62 ? Math.abs(Math.sin((t - .62) * 7)) * Math.max(0, 1.45 - t) * .24 : 0;
    const up = on ? Math.abs(Math.sin(q * Math.PI * 2)) * (1 - q) * .34 : want + glad, turn = (on && !spin && !fire ? (1 - (1 - q) ** 3) * 6.2832 : 0) + wave(.8, i * 2.2) * (fire ? .06 : .16);
    const high = TABLED.has(name) ? .36 * s : 0, k = high ? name === "challah" ? .60 : .74 : 1; if(high){ laid(parts(() => st)(M.at(x, G - 3, z)), name, high, .43 * s); st.touch(x, G - 3.5, z, s * .56, .30, .8); }
    st.touch(name === "grogger" ? x + over * s : x, G - 3.5 - high, z, s * .48 * k * (1 - up), .28, .8);      /* a grogger stands on its handle */ thing(name, chain(M.at(x, G - 3 - high - up * s, z), M.ry(turn), M.at(over * s * k, 0, 0, s * size * k)), { two: true, lit: way.yom ? way.yom.lit : 0, spin: spin && on, ...(name === "pushka" ? { coin: coin ? clamp(t / .6, 0, 1) : el.dataset.want ? .05 + .12 * Math.sin(st.t * 2.4) : 1, stamp: Math.abs(turn) < .12 ? (c, a, b, d, k, col) => st.stamp(c, x + (over + a * size) * s + st.dx, G - 3 - up * s + b * s * size, z + d * s * size, k * s * size, col, 1.5) : null } : {}) });
    if(coin && t > .5 && t < 1.5) for(let i = 0; i < 9; i++) st.puff(x + Math.cos(i * 2.4) * s * (t - .5) * .7, G - s * (.75 + (t - .5) * (.3 + i % 3 * .16)), z - s * .2, s * .035, [1, .88, .42], 1.5 - t, 3);
  }
  /* the road the tank goes round on: how wide it is, how much of that he sees, how big the tank is, where it has got to, and which way it points there */
  const RING = .405, SQ = .92, SMALL = .0023, CARS = .00262, cars = loco(() => st), round = () => st.calm ? -1.1 : -st.t * .52, heads = b => Math.atan2(Math.cos(b) * SQ, Math.sin(b));
  /* ---------- the places. B is where it stands, one wide ---------- */
  const PLACE = {
    /* 770, on its own bit of sidewalk, and bubbles going up in front of it, always */
    pop(p, B, on, s){
      on(m("disc"), M.at(0, -.004, .02, .54, 1, .44), rgb("#f1ead9"), { kind: 14, gloss: .02, cast: false }); on(m("disc"), M.at(0, -.007, .02, .515, 1, .418), rgb("#ddd6c6"), { kind: 24, a: 7, b: 6, gloss: .03, cast: false });
      thing("770", chain(M.at(p.a.X + .03 * s, G - 3 - .008 * s, p.a.z + .17 * s), M.ry(-.06), M.at(0, 0, 0, .86 * s)), {});
      for(let i = 0; i < 11; i++){ const q = st.calm ? i / 11 : (st.t * .13 + i / 11) % 1, k = (.034 + (i * 37 % 5) * .011) * Math.min(1, q * 6); puff(.02 + (i * 29 % 11 - 5) * .062 + wave(1.2, i * 2) * .025, -.05 - q * .92, -.22 - (i % 3) * .05, k, HUES[i % 4], Math.min(1, (1 - q) * 5), 1); }
      who_(-.36, 0, -.45, .36);
    },
    /* The Mitzvah Tank, round and round, behind him and in front of him. When it is the Mitzvah Train's turn, that */
    train(p, B, on, s){
      if(way.rails){ const Q = CARS; for(const [r, y, c] of [[RING + .098, .003, "#cbbfa8"], [RING - .098, .007, "#84c866"]]) on(m("disc"), M.at(0, -y, 0, r, 1, r * SQ), rgb(c), { kind: 14, gloss: .02, cast: false });
        for(let i = 0; i < 30; i++){ const b = i / 30 * 6.283; on(m("box"), chain(M.at(Math.cos(b) * RING, -.011, Math.sin(b) * RING * SQ), M.ry(Math.atan2(Math.cos(b) * SQ, Math.sin(b))), M.at(0, 0, 0, .030, .012, .165)), WOOD, { gloss: .04 }); } for(const k of [RING - .050, RING + .050]) on(m("ring"), M.at(0, -.021, 0, k, .45, k * SQ), IRON, { gloss: .75 });
        const b = round(), at = a => chain(B, M.at(Math.cos(a) * RING, -.026, Math.sin(a) * RING * SQ), M.ry(heads(a)), M.at(0, 0, 0, Q)), turn = -b * RING / Q; cars.engine(chain(at(b), M.at(-60, 0, 0)), { turn, calm: st.calm, t: st.t, sign: Math.cos(heads(b)) > .80 });
        [["#ef5a4c", .74], ["#5dbb63", 1.40]].forEach(([c, d], i) => cars.wagon(at(b + d), { turn, paint: rgb(c), last: i === 1 }));
        /* the steam stays where it was made, and the train goes on */
        if(!st.calm) for(let i = 0; i < 7; i++){ const g = ((st.t * 1.5 + i) % 7) / 7, a = b - 28 * Q / RING + g * 7 / 1.5 * .52 * .55; puff(Math.cos(a) * RING, -.36 - g * .32, Math.sin(a) * RING * SQ, .026 + g * .056, [1, 1, 1], .85 * (1 - g), 0); }
      } else {
      for(const [r, y, c] of [[RING + .108, .003, "#f3ecdc"], [RING + .092, .005, "#7d838c"], [RING - .090, .007, "#f3ecdc"], [RING - .106, .009, "#84c866"]]) on(m("disc"), M.at(0, -y, 0, r, 1, r * SQ), rgb(c), { kind: 14, gloss: .02, cast: false });
      for(let i = 0; i < 16; i++){ const b = i / 16 * 6.283; on(m("box"), chain(M.at(Math.cos(b) * RING, -.0065, Math.sin(b) * RING * SQ), M.ry(Math.atan2(Math.cos(b) * SQ, Math.sin(b))), M.at(0, 0, 0, .075, .004, .012)), [1, .95, .76], { gloss: 0, cast: false }); }
      const b = round(); tank(chain(B, M.at(Math.cos(b) * RING, -.008, Math.sin(b) * RING * SQ), M.ry(heads(b)), M.at(0, 0, 0, SMALL), M.at(-7, 0, 0)), { n: 1, turn: -b * RING / SMALL / 14, paint: [rgb("#f6b93b")], flag: rgb("#ff8a2a"), calm: st.calm, t: st.t });
      }
      /* he waits in the middle, under a roof, high enough to be seen over it */
      on(m("soft"), M.at(0, -.055, .06, .40, .11, .22), rgb("#d9a866"), { kind: 3, a: 1, b: 1.2, gloss: .06 }); on(m("soft"), M.at(0, -.112, .06, .43, .024, .25), rgb("#fff3dc"), { gloss: .1 });
      for(const x of [-.235, .235]){ on(m("box"), M.at(x, -.37, .15, .026, .52, .026), WHITE, { gloss: .4 }); on(m("dot"), M.at(x, -.13, .15, .030, .018, .030), rgb("#1f6fd0"), { gloss: .4 }); }
      for(let i = 0; i < 7; i++) on(m("soft"), chain(M.at((i - 3) * .092, -.655, .07), M.rx(.42), M.at(0, 0, 0, .092, .030, .34)), i % 2 ? WHITE : rgb("#2f7fdc"), { gloss: .3 });
      on(m("soft"), M.at(0, -.732, .225, .67, .034, .045), rgb("#1f6fd0"), { gloss: .4 });
      /* what it is, on the roof */
      on(m("soft"), M.at(0, -.820, .20, .46, .155, .05), rgb("#1f6fd0"), { gloss: .5 }); on(m("soft"), M.at(0, -.820, .185, .42, .118, .05), WHITE, { gloss: .2 }); [..."מצוה"].forEach((c, i) => st.stamp(c, p.a.X + (1.5 - i) * .094 * s + st.dx, G - 3 - .820 * s, p.a.z + .152 * s, .00132 * s, rgb("#1f6fd0"), 2));
      who_(0, -.122, .02, .35, { on: null });
    },
    honey(p, B, on, s){
      /* a big pot of it on a bench, with its spoon, and an apple to go with it */
      on(m("soft"), M.at(.06, -.105, .12, .74, .05, .50), rgb("#b98149"), { kind: 3, a: 1, b: 1.2, gloss: .06 }); for(const [x, z] of [[-.24, -.06], [.36, -.06], [-.24, .28], [.36, .28]]) on(m("box"), M.at(x, -.045, z, .07, .10, .07), WOOD, { gloss: .04 });
      const at = (x, y, z, k, a = 0, b = 0) => chain(M.at(p.a.X + x * s, G - 3 + y * s, p.a.z + z * s), M.rz(a), M.ry(b), M.at(0, 0, 0, k * s));
      pot(p.a.X + .06 * s, G - 3 - .13 * s, p.a.z + .12 * s, .64 * s); const out = clear(p.a.r);      /* the spoon leans away from the place behind it: it stood in front of the letter there */
      thing("spoon", at(.06 + out * .06, -.60, .10, .46, out * .34 + wave(1.1) * .05), {}); thing("apple", at(.34, 0, -.30, .42, 0, -.15));
      [[-.02, -.40, 1], [.12, -.47, 0], [.50, -.44, 3]].forEach(([x, z, c], i) => sweet(p.a.X + x * s, G - .055 * s, p.a.z + z * s, s * .062, i * 1.1 - .6, CANDY[c]));
      who_(-.31, 0, -.42, .37);
    },
    /* an open siddur on its shtender, and a letter going up from it on a light of its own */
    blast(p, B, on, s){
      const lift = st.calm ? .14 : .10 + .09 * (.5 + .5 * Math.sin(st.t * 1.5)) + p.q * .10, big = .61, top = big * STAND;
      on(m("disc"), M.at(0, -.004, .02, .50, 1, .38), rgb("#f1ead9"), { kind: 14, gloss: .02, cast: false }); on(m("disc"), M.at(0, -.007, .02, .475, 1, .358), rgb("#ddd6c6"), { kind: 24, a: 7, b: 6, gloss: .03, cast: false });
      thing("shtender", chain(M.at(p.a.X, G - 3 - .008 * s, p.a.z + .04 * s), M.at(0, 0, 0, big * s)), { light: .16 + .10 * wave(1.5, 1) });
      /* it can hardly wait to be off: the light under it, and sparks in that, going up */
      for(let i = 0; i < 7; i++){ const q = i / 6; puff(0, -top - .06 - lift * q * 1.2, .04, .27 * (1 - q * .45), [1, .93, .58], .34 * (1 - q * .5), 3); }
      for(let i = 0; i < 16; i++){ const q = st.calm ? i / 16 : (st.t * .45 + i / 16) % 1, a = i * 2.4; puff(Math.cos(a) * (.30 - q * .12), -top - .04 - q * .66, Math.sin(a) * .16 - .04, .016 * (1 - q * .4), [1, .93, .55], .95 * (1 - q), 3); }
      who_(0, -top - .09 - lift, .02, .44, { on: null, feet: false });
      [[-.38, -top - .46, -.10], [.39, -top - .56, 0]].forEach(([x, y, z], i) => kometz(p.a.X + (x + wave(.8, i * 2) * .02) * s, G + (y + wave(1.3, i) * .03) * s, p.a.z + z * s, s * .13, wave(1.1, i) * .2, wave(.9, i) * .5));
      for(let i = 0; i < 7; i++) puff([-.44, .28, .45, -.25, .12, -.12, .48][i], -top - [.56, .60, .30, .64, .70, .58, .60][i], .05, .015 + .009 * (1 + wave(3, i * 1.9)), [1, .93, .55], .9, 3);
    }
  };
  /* ---------- the sheep, and where it goes ---------- */
  /* where it comes down in each of them, in the same measure as PLACE */
  const LAND = {
    pop: () => [.30, -.01, -.42], train: () => { if(way.rails){ const b = round() + .74; return [Math.cos(b) * RING, -.150, Math.sin(b) * RING * SQ]; } const b = round(), h = heads(b), d = -57 * SMALL; return [Math.cos(b) * RING + Math.cos(h) * d, -.145, Math.sin(b) * RING * SQ - Math.sin(h) * d]; },      /* in its seat, or in the first wagon */
    honey: () => [.08, -.01, -.52], blast: () => [.28, -.01, -.50]
  };
  /* and what happens when it does: q runs from 0 to 1 */
  const drops = (n, x, y, z, q, wide, high, size, col, how) => { for(let i = 0; i < n; i++){ const a = i / n * 6.283 + (i % 3) * .2, v = .6 + (i * 7 % 5) * .12; puff(x + Math.cos(a) * q * wide * v, y - 4 * q * (1 - q * .93) * high * v, z + Math.sin(a) * q * wide * .7 * v, size * (.7 + (i * 5 % 4) * .2), typeof col === "function" ? col(i) : col, Math.min(1, (1 - q) * 3), how); } };
  const HIT = {
    pop(q){ drops(16, .22, -.10, -.42, q, .50, .56, .050, i => HUES[i % 4], 1); drops(10, .22, -.10, -.42, q, .36, .70, .026, [1, 1, 1], 3); },
    honey(q){ drops(22, .10, -.05, -.45, q, .42, .42, .030, rgb("#ffb224"), 2); drops(12, .10, -.05, -.45, q, .34, .56, .034, [1, .93, .55], 3); },
    train(q){ const [x, y, z] = LAND.train(); drops(12, x, y - .04, z, q, .30, .30, .050, [1, 1, 1], 0); drops(9, x, y - .04, z, q, .34, .46, .030, i => PARTY[i % 5], 3); },
    blast(q){ drops(24, .06, -.20, -.36, q, .50, .62, .030, i => i % 3 ? [1, .92, .52] : [1, 1, .92], 3); }
  };
  /* Off it goes. Gives back how long before the game should open, or 0 if there is nothing to wait for. */
  const CROUCH = .07, AIR = .34, SHOW = .37, HEAD = .42 /* the tank's start, before the sheep goes */, GAP = 1.04 /* from the cab to the seat */;
  function leap(game){
    const i = spots.findIndex(p => p.game === game);
    if(i < 0 || !st || st.calm || jump || !rest.length || !host.classList.contains("real")) return 0;
    const head = depart(game) ? HEAD : 0; jump = { i, t0: performance.now() + head * 1000, hit: false };
    return { hit: (head + CROUCH + AIR) * 1000, all: (head + CROUCH + AIR + SHOW) * 1000 };
  }
  function flock(at){
    const r = rest[Math.max(0, spots.findIndex(p => p.game === last))]; if(!r) return;
    const size = at[0].r.w * st.k(r.z) * (fork ? .31 : .40), t = jump ? (performance.now() - jump.t0) / 1000 : 0, left = r.x > st.W * .5;      /* it faces into the meadow */
    if(!jump || t < CROUCH){
      const beat = (st.t % 6.5), up = st.calm || beat > .9 ? 0 : Math.abs(Math.sin(beat / .45 * Math.PI)) * .16, graze = st.calm ? 0 : clamp(Math.sin(st.t * .7) * 3 - 1.6, 0, 1);
      st.touch(r.x, G - 3.5, r.z, size * .42, .30, .7); sheep(r.x, G - 4 - up * size, r.z, size, left ? 2.05 : 1.09, 0, 0, jump ? clamp(t / CROUCH, 0, 1) : 0, graze * .55 + wave(2.2) * .03); return;
    }
    const a = at[jump.i], S = a.S, [lx, ly, lz] = LAND[a.game](), X = a.X + lx * S, Y = G + ly * S, Z = a.z + lz * S, f = clamp((t - CROUCH) / AIR, 0, 1), right = X > r.x;
    if(f < 1){ const x = r.x + (X - r.x) * f, z = r.z + (Z - r.z) * f, high = S * .62 + Math.abs(Z - r.z) * .10, y = G - 4 + (Y - G) * f - 4 * f * (1 - f) * high; sheep(x, y, z, size + (S * .44 - size) * f, right ? .45 : 2.69, -(1 - 2 * f) * .55, 1); return; }
    if(!jump.hit){ jump.hit = true; spots[jump.i].v += 7; }
    const q = clamp((t - CROUCH - AIR) / SHOW, 0, 1), bob = -Math.abs(Math.sin(q * 5)) * .10 * (1 - q);
    sheep(X, Y + bob * S, Z, S * .44, right ? .9 : 2.24, 0, 0, Math.max(0, 1 - q * 4), 0);
  }

  let puff, who_;

  /* His own Mitzvah Tank, with one seat, and his newest letter standing in it. It drives in
     along the road to where that splits, and waits there; when he has chosen, it sets off. */
  const BLUE = rgb("#2f86c9"), SUN = rgb("#f6b93b");
  /* how much of the ride is still to come: 1 as he sets off, 0 when he is there. The picture goes
     along with it, so the games he has played go by, and stay behind */
  const left = () => RIDE ? Math.pow(1 - clamp((age() - .1) / RIDE, 0, 1), 1.6) : 0;
  const where = () => stop - (pan + home.W * 1.1) * left();
  function depart(game){
    const d = doors[game]; if(!track || !home || !pal || !d) return false;
    /* what it has driven, then round to the door: he may have tapped while it was still coming */
    const s = where(), upto = track.line.filter((_, i) => track.at[i] < s), a = along(track, s), n = upto.length, back = along(track, Math.max(0, s - home.W * .5));
    const bend = curve([back, a, ...(d.mid ? [d.mid] : []), d.to]).slice(14);
    trip = { on: rails([...upto, ...bend, d.to]), from: n ? track.at[n - 1] + Math.hypot(a[0] - upto[n - 1][0], a[1] - upto[n - 1][1]) : 0, t0: performance.now() }; return true;
  }
  function friendly(){
    if(!home || !pal || !track) return; const w = home.W, k = w * .0076, since = (performance.now() - hop.t) / 1000;
    const g = trip ? clamp((performance.now() - trip.t0) / 1150, 0, 1) : 0, line = trip ? trip.on : track, s = trip ? trip.from + (trip.on.all - trip.from) * g * g * (3 - 2 * g) : where(), moving = !st.calm && (trip ? g < 1 : s < stop - 1);
    /* its back wheels and its front ones each stand on the road, so it goes round a bend as a real one does */
    const q = s - w * GAP, a = along(line, q - 22 * k), b = along(line, q + 134 * k), h = Math.atan2(a[1] - b[1], b[0] - a[0]), jog = moving ? Math.abs(Math.sin(st.t * 17)) * w * .016 : 0; if(Math.max(a[1], b[1]) < -st.F * .8) return;
    const T = chain(M.at(a[0], G - 3 - jog, a[1]), M.ry(h), M.at(0, 0, 0, k), M.at(72, 0, 0)), at = (x, y = 0, z = 0) => [T[0] * x + T[1] * y + T[2] * z + T[3], T[4] * x + T[5] * y + T[6] * z + T[7], T[8] * x + T[9] * y + T[10] * z + T[11]]; tank(T, { n: 1, turn: s / (14 * k), sign: true, paint: [SUN], flag: BLUE, calm: st.calm, t: st.t });
    for(const x of [-50, 50]){ const p = at(x); st.touch(p[0], G - 3.5, p[2], w * .55, .32, .6); }
    if(moving) for(let i = 0; i < 6; i++){ const g = (st.t * 1.7 + i / 6) % 1, p = at(-112 - g * 55, -6 - g * 22, (i % 3 - 1) * 16); st.puff(p[0], p[1], p[2], w * (.05 + g * .10), [.96, .92, .82], .55 * (1 - g), 0); }
    const idle = (st.t + 2) % 7.5, up = st.calm ? 0 : since < .5 ? Math.sin(since / .5 * Math.PI) * .42 : moving ? 0 : idle < .5 ? Math.sin(idle / .5 * Math.PI) * .10 : 0, p = at(-46, -LOW - 5);      /* up on the roof, where he can see everything */
    stands(pal.querySelector(".friend"), p[0], p[1] - up * w, p[2], w * .92, { on: null });
  }
  /* now and then, for no reason at all, a family of ducks goes by */
  function waddle(){
    if(!way.ducks || st.calm || !home) return; const T = age() - RIDE - .6; if(T < 0 || T > 14) return;
    const [, z] = ground(st.W / 2, st.H * .985), w = Math.min(st.W, st.H) * .085 * st.k(z), x = st.wx(-st.W * .12 + st.W * T * .115, z);
    for(let i = 0; i < 4; i++){ const s = w * (i ? .58 : 1), X = x - (i ? w * (.55 + i * .62) : 0); duck(X, G - 3 - Math.abs(Math.sin(st.t * 7 + i)) * s * .08, z, s, Math.sin(st.t * 7 + i) * .10); }
  }

  return {
    leap, hop(){ hop.t = performance.now(); },
    grows(){ return stuff.filter(o => o.big && BIG.has(o.what)).map(drawn); },      /* for the checks */
    size(s){ st = s; made = ""; },
    frame(s, dt){
      st = s; const { W, H } = st; if(!t0) t0 = performance.now(); const low = (way.late || 0) * .85, warm = (a, b) => mix(rgb(a), rgb(b), low);
      st.F = Math.hypot(W, H) * 1.5; G = H * 1.05; st.cy = G - st.F * .80; st.cx = W * .5 + (st.calm ? 0 : Math.sin(st.t * .21) * W * .035);
      const edge = H * .165; far = st.F * ((G - st.cy) / (edge - st.cy) - 1);
      const at = spots.map(p => { const a = stand(p); a.game = p.game; a.slot = p.slot; return a; }); unit = at[0].S;
      const key = [W, H, ...at.map(a => a.r.x | 0), at[0].r.w | 0].join(); if(made !== key){ const c = st.cx; st.cx = W * .5; plant(spots.map(p => ({ ...stand(p), game: p.game, slot: p.slot }))); st.cx = c; made = key; }
      /* from here on he is where his tank is */
      const back = st.dx = -pan * left();

      /* the sun goes down a little with every round, so the end of the day is no surprise */
      st.sky = [warm("#5db7ea", "#8fa9d8"), warm("#d9f1fb", "#ffd9b0"), warm("#eaf6f3", "#ffe3bd")]; st.room = 1; st.stars = 0; st.sun = [-.50 - low * .22, -.80 + low * .22, -.40]; st.sunC = mix([1.12, 1.0, .80], [1.20, .84, .56], low); st.skyC = mix([.50, .58, .64], [.52, .50, .58], low); st.gndC = [.36, .38, .26];
      st.fog = [...warm("#e4f4f4", "#ffe2c4"), 1]; st.fogAt = [.16 / st.F, far * .55]; st.unit = unit * .8; st.soft = 1.3; st.orb = [W * (W > H ? .60 : .56), H * (.060 + low * .055), Math.min(W, H) * (.060 + low * .014), 0]; st.orbC = warm("#ffe27a", "#ffb35c");
      const mid = far * .46; st.look = { c: [st.cx, G, mid], w: W * st.k(mid) * .62 + unit * .5, h: far * .62 + unit * .4, d: st.F * 6 };
      st.ground = { a: COL.a, b: COL.b, track: [-1e6, 1, 0, 0], roll: -back, sea: 0 };

      st.put(rail("ground"), M.at(st.cx, G, -st.F * .3, st.F * 9, 1, far + st.F * .3), [1, 1, 1], { kind: 1, gloss: .02, cast: false });
      for(let i = 0; i < 7; i++){ const z = far * (1.02 + (i % 3) * .10), k = st.k(z), base = st.wy(edge + 6, z), up = base - st.wy(H * (.128 - (i % 3) * .024), z), w = W * k * (.24 + (i * 7 % 4) * .03); st.put(m("ball"), M.at(W / 2 - back * .75 + (i / 6 - .5) * W * k * 1.15, base, z + w * .3, w, up, w * .3), mix(rgb(V.hill[0]), rgb(V.hill[1]), (i % 3) / 2), { gloss: .02, cast: false }); }
      for(const [x, y, q, v] of [[.50, .055, .16, 5], [.86, .10, .12, 3.4], [.02, .105, .11, 4]]){ const z = far * 1.6, k = Math.min(W, H * 1.2) * q * st.k(z), dx = st.calm ? 0 : ((x * W + st.t * v) % (W * 1.4)) - x * W, X = st.wx((x * W + dx + W * .2) % (W * 1.4) - W * .2, z), Y = st.wy(y * H, z); for(const [a, b, c] of [[-.36, .06, .20], [-.13, -.10, .28], [.14, -.03, .24], [.36, .08, .17], [.02, .10, .24]]) st.put(rail("cloud"), M.at(X - back + a * k, Y + b * k, z, c * k, c * k * .82, c * k * .5), [1, 1, 1], { gloss: 0, glow: .34, cast: false }); }
      st.put(st.mesh("land-edge"), M.at(), rgb("#a8955c"), { kind: 14, gloss: 0, cast: false }); st.put(st.mesh("land-path"), M.at(), rgb("#ecd39a"), { kind: 14, gloss: 0, cast: false });
      for(const o of stuff) if(GROW[o.what]) GROW[o.what](o, G, far, V.snow); else { st.touch(o.x, G - 3.5, o.z, o.s * .42, .22, .8); thing(o.what, chain(M.at(o.x, G - 2, o.z), M.ry((o.n - .5) * 1.2), M.at(0, 0, 0, o.s)), { bare: 1 }); }
      feast.forEach(yomtov);
      if(end) blossom(end.at[0], G - 3, end.at[1], end.h * st.k(end.at[1]) * (way.tree || .34) * (1 + .3 * (way.late || 0)));      /* and nearer, as the day goes by */

      const show = (p, i, a) => {
        /* the letter over the siddur is high up. On a screen that lies on its side that place is a little smaller, so that all of the letter is on it */
        const grown = p.born ? spring(age() - (way.walk ? RIDE - .4 : .3)) : 1, fits = p.game === "blast" ? Math.min(1, (G - st.cy - (H * .015 - st.cy) * st.k(a.z)) / (a.S * 1.31)) : 1, S = a.S * grown * fits, down = p.el && p.el.classList.contains("down") ? 1 : 0;
        if(dt && !st.calm){ p.v += ((down - p.q) * 420 - p.v * 17) * dt; p.q += p.v * dt; } else p.q = down;      /* it gives under his finger, and springs back */
        if(S < 1) return;
        /* the new one can hardly wait: it gives a little jump of its own */
        if(dt && !st.calm && p.slot === "1" && !jump){ const n = st.t / 4.2 | 0; if(p.beat !== undefined && p.beat !== n) p.v -= 3.6; p.beat = n; }
        const sx = S * (1 + p.q * .07), sy = S * (1 - p.q * .13), B = M.at(a.X, G - 3, a.z, sx, sy, sx);
        const on = (mesh, t, c, o) => st.put(mesh, chain(B, t), c, o);
        puff = (x, y, z, r, c, al, how, tall) => st.puff(a.X + x * sx, G + y * sy, a.z + z * sx, r * S, c, al, how, tall);
        who_ = (x, y, z, w, o = {}) => { if(!p.svg) return; const beat = (st.t + i * 1.9) % 9.5, up = st.calm || o.on === null || beat > .55 ? 0 : Math.sin(beat / .55 * Math.PI) * .10; p.up = up; stands(p.svg, a.X + x * sx, G + (y - up) * sy, a.z + z * sx, w * S, { on: G - 3, ...o }); };
        st.touch(a.X, G - 3.5, a.z, S * .46, .22, .8);
        p.a = a; PLACE[p.game](p, B, on, S);
        const q = jump && jump.i === i ? (performance.now() - jump.t0) / 1000 - CROUCH - AIR : -1; if(q >= 0) HIT[p.game](Math.min(1, q / (SHOW + .12)), on);
      };
      spots.forEach((p, i) => show(p, i, at[i]));
      if(back < -1) for(const g of gone) if(Math.abs(g.X + back - st.cx) < W * st.k(g.z) * .5 + g.S * .7) show(g.p, 9, g);
      friendly(); waddle(); flock(at);
    }
  };
}

/* ---------- the end of the day ----------
 * The same meadow at night, and the tree up close. Everybody he has met today stands under
 * it with their eyes shut, the sheep lies down, and nothing asks him for anything. Whoever
 * he touches opens its eyes for a moment, and goes back to sleep (app.js).
 *
 * way: { tree: how tall, was: how tall it was yesterday, fresh: he has just arrived } */
export function bedtime(host, way){
  let st, t0 = 0, made = "", stuff = [], top = 0, low = 0;      /* where the top row of them begins, and what it stands on */
  const { m, rail, wave, GROW, sheep, stands, blossom } = kit(() => st);
  const all = [...host.querySelectorAll(".sleeper")], ease = q => q * q * (3 - 2 * q);
  return {
    size(s){ st = s; made = ""; },
    frame(s){
      st = s; const { W, H } = st, lying = W > H; if(!t0) t0 = performance.now();
      const T = way.fresh && !st.calm ? (performance.now() - t0) / 1000 : 99, dark = ease(clamp((T - .4) / 4, 0, 1)), q = clamp((T - 1.4) / 2.4, 0, 1), grown = q >= 1 ? 1 : 1 - Math.exp(-q * 5) * Math.cos(q * 11) * (1 - q), size = way.was + (way.tree - way.was) * grown;
      st.F = Math.hypot(W, H) * 1.5; const hz = H * (lying ? .44 : .46), G = H * 1.06; st.cy = H * (lying ? .36 : .40); st.cx = W * .5 + (st.calm ? 0 : Math.sin(st.t * .16) * W * .02);
      const zAt = y => st.F * ((G - st.cy) / (y - st.cy) - 1), far = zAt(hz), dusk = (a, b) => mix(rgb(a), rgb(b), dark);
      if(made !== W + "x" + H){ made = W + "x" + H; const at = all.map(el => st.rect(el)); top = Math.min(...at.map(r => r.y)); low = Math.min(...at.map(r => r.b)); const r = dice(23), u = Math.min(W, H * .7); stuff = []; const cx = st.cx; st.cx = W * .5;
        for(const [x, y, k] of [[.03, .56, .50], [.98, .57, .54], [.17, .52, .26], [.85, .515, .24]]){ const z = zAt(H * y); stuff.push({ what: "tree", x: st.wx(W * x, z), z, s: u * k * st.k(z), r: r(), n: r(), c: stuff.length }); }
        for(let i = 0; i < 9; i++){ const z = zAt(hz + H * (.018 + r() * .014)); stuff.push({ what: "tree", x: st.wx(W * (i + r() * .7) / 8.6, z), z, s: u * (.10 + r() * .05) * st.k(z), r: r(), n: r(), c: i }); }
        for(let i = 0; i < 46; i++){ const y = H * (.60 + r() * .42), z = zAt(y), x = W * r(), by = i % 4 ? 8 : 16; if(at.some(r => x > r.x - by && x < r.x + r.w + by && y > r.y + by * .5 && y < r.b + by * 1.7)) continue;      /* nothing grows in front of somebody's face */
          stuff.push({ what: i % 4 ? "tuft" : "bloom", x: st.wx(x, z), z, s: u * (.6 + r() * .4) * st.k(z), r: r(), n: r(), c: i }); } st.cx = cx; }
      st.sky = [dusk("#8fa9d8", "#26366f"), dusk("#ffd9b0", "#5561a3"), dusk("#ffe3bd", "#9a86b8")]; st.room = 1; st.stars = dark; st.sun = [-.45, -.80, -.42]; st.sunC = mix([1.20, .84, .56], [.36, .42, .70], dark); st.skyC = mix([.52, .50, .58], [.34, .37, .60], dark); st.gndC = mix([.36, .38, .26], [.24, .26, .38], dark);
      st.fog = [...dusk("#ffe2c4", "#7f7fb6"), 1]; st.fogAt = [.10 / st.F, far * .30]; const unit = Math.min(W, H) * .4; st.unit = unit * .8; st.soft = 1.6;
      const my = H * (lying ? .17 : .13); st.orb = [W * (lying ? .82 : .78), my + (1 - dark) * H * .3, Math.min(W, H) * .062, 0]; st.orbC = dusk("#ffb35c", "#fff6d8");
      const mid = zAt(H * .74); st.look = { c: [st.cx, G - H * .1, mid * .8], w: W * st.k(mid) * .60, h: H * .55 + mid * .4, d: st.F * 5 }; st.ground = { a: rgb("#80c763"), b: rgb("#5fae4e"), track: [-1e6, 1, 0, 0], roll: 0, sea: 0 };
      st.put(rail("ground"), M.at(st.cx, G, -st.F * .3, st.F * 9, 1, far + st.F * .3), [1, 1, 1], { kind: 1, gloss: .02, cast: false });
      for(let i = 0; i < 7; i++){ const z = far * (1.02 + (i % 3) * .10), k = st.k(z), base = st.wy(hz + 5, z), ww = W * k * (.24 + (i * 7 % 4) * .03); st.put(m("ball"), M.at(W / 2 + (i / 6 - .5) * W * k * 1.15, base, z + ww * .3, ww, H * k * (.050 + (i * 5 % 3) * .018), ww * .3), mix(rgb("#8fcb74"), rgb("#74b968"), (i % 3) / 2), { gloss: .02, cast: false }); }
      for(const o of stuff) GROW[o.what](o, G, far);
      const ty = Math.min(H * (lying ? .66 : .70), low - H * .03), tz = zAt(ty), high = Math.min(H * (lying ? .60 : .56), W * 1.05) * st.k(tz); blossom(st.wx(W * .5, tz), G - 3, tz, high * size, q < 1 && q > 0 ? Math.sin(q * 9) * (1 - q) : 0, way.lit);
      if(q > 0 && q < 1) for(let i = 0; i < 22; i++){ const a = i * 2.4, e = (q * 1.6 + i * .13) % 1; st.puff(st.wx(W * .5, tz) + Math.cos(a) * high * size * (.18 + e * .26), G - high * size * (.66 + Math.sin(a) * .22 + e * .10), tz - high * .22, high * .022, [1, .88, .55], (1 - e) * .9, 3); }
      for(const el of all){ const f = el.querySelector(".friend"), r = st.rect(el), z = zAt(r.b); stands(f, st.wx(r.cx, z), G - lift(el) * r.w * st.k(z), z, r.w * st.k(z), { on: G - 3 }); }
      /* the sheep has lain down: its legs are tucked away under it */
      { const y = Math.min(H * (lying ? .74 : .765), top + H * .014), z = zAt(y), w = Math.min(W * .22, H * .15) * st.k(z), x = st.wx(W * (lying ? .33 : .17), z); st.touch(x, G - 3.5, z, w * .50, .40, .7); sheep(x, G - 4 + w * .17 + wave(1.1) * w * .006, z, w, 1.9, 0, 0, 0, .18); }
      /* a siyum: it rains confetti */
      const F = way.feast && !st.calm ? (performance.now() - way.feast) / 1000 : 99;
      if(F < 9) for(let i = 0; i < 170; i++){ const d = k => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v); }, t = F - d(1) * 2.6, z = zAt(H * (.60 + .36 * d(2))), y = -H * .05 + t * H * (.20 + .12 * d(3)); if(t < 0 || y > H * (.62 + .36 * d(2))) continue;
        const s = Math.min(W, H) * (.019 + .012 * d(4)) * st.k(z); st.put(m("soft"), chain(M.at(st.wx(W * (-.02 + 1.04 * d(5)) + Math.sin(t * 2.2 + i) * W * .03, z), st.wy(y, z), z), M.ry(t * 3 + i), M.rx(t * 4.3 + i), M.at(0, 0, 0, s * 1.5, s * .16, s)), PARTY[i % 5], { gloss: .3, glow: .35, cast: false }); }
      /* fireflies */
      if(!st.calm) for(let i = 0; i < 9; i++){ const a = st.t * (.22 + i * .013) + i * 2.1, z = zAt(H * (.62 + (i % 5) * .07)); st.puff(st.wx(W * (.5 + Math.sin(a) * .46), z), G - H * (.10 + .07 * Math.sin(a * 1.7 + i)) * st.k(z), z, Math.min(W, H) * .008 * st.k(z), [1, .95, .55], dark * (.35 + .65 * Math.max(0, Math.sin(st.t * 1.6 + i * 2))), 3); }
      function lift(el){ const t = (performance.now() - (el.hopped || -9e9)) / 1000; return !st.calm && t < .5 ? Math.sin(t / .5 * Math.PI) * .30 : 0; }
    }
  };
}
