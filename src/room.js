/* What is in a room: the wall and the floor, a window with curtains, and a bookcase with seforim and a pushka.
 * For the homes the Mitzvah Tank comes to (visit.js), and for the cheder (glade.js).
 */
import { M, chain, shape, rgb, mix, dice } from "./stage.js";
import { things as solids, parts, GOLD, METAL } from "./things.js";

export const WOOD = rgb("#a4703f"), FRAME = rgb("#fffaf0"), COVERS = ["#7a2f35", "#1f4f8f", "#2f6b4c", "#5a3a78", "#8a5a24", "#23262e"].map(rgb);

/* A piece of cloth: a sheet that `at` puts anywhere, [across, down] from 0 to 1 */
const sheet = (nx, ny, at) => { const out = []; for(let i = 0; i < nx; i++) for(let j = 0; j < ny; j++){ const [a, b, c, d] = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([x, y]) => at(x / nx, y / ny)); out.push([a, c, b], [a, d, c]); } return shape.raw(out); };
export const MADE = {
  /* half a curtain, tied back at the side: 1 wide at the top and 1 long, its outside edge at 0 */
  drape: () => sheet(44, 26, (u, v) => { const tie = Math.exp(-(((v - .60) / .17) ** 2)), w = 1 - .60 * tie - .12 * v; return [u * w, v, -.10 - Math.cos(u * 31) * .055 * (1 - tie * .5) * (.55 + v * .45)]; }),
  /* what hangs down in front of the table: 1 wide, 1 long, in folds that get deeper on the way down */
  fall: () => sheet(150, 18, (u, v) => { const deep = v ** 1.3; return [(u - .5) * (1 + .035 * v), v * (1 - .055 * (.5 + .5 * Math.cos(u * 6.28318 * 9))), -(.5 + .5 * Math.cos(u * 6.28318 * 9)) * .16 * deep]; }),
  rug: () => shape.spin([[0, 0], [1, 0], [1.01, .5], [1, 1], [0, 1]], 56, .5)
};

export function room(S){
  const mine = (n, at, c, o) => S().put(S().mesh("visit-" + n, MADE[n]), at, c, o), thing = solids(S), build = parts(S);
  /* a bookcase full of seforim on the wall, w wide: two shelves, and on the lower one the pushka of the house */
  function bookcase(x, y, z, w, seed){
    const h = w * 1.02, on = build(M.at(x, y, z)), r = dice(seed), W_ = { kind: 3, a: 1, b: 1.2, gloss: .22 }; on("sharp", M.at(0, -h / 2, -w * .02, w * 1.04, h, w * .04), mix(WOOD, [0, 0, 0], .34), { ...W_, cast: false }); for(const e of [-1, 1]) on("soft", M.at(e * w * .53, -h / 2, -w * .13, w * .06, h, w * .28), WOOD, W_); on("soft", M.at(0, -h - w * .03, -w * .14, w * 1.24, w * .075, w * .33), WOOD, W_); on("soft", M.at(0, -h - w * .075, -w * .14, w * 1.14, w * .04, w * .30), mix(WOOD, [1, 1, 1], .12), W_); on("soft", M.at(0, w * .02, -w * .14, w * 1.16, w * .07, w * .31), WOOD, W_); on("soft", M.at(0, -h * .49, -w * .13, w * 1.02, w * .05, w * .27), WOOD, W_);
    for(const [k, floor, room] of [[0, -h * .515, w], [1, -w * .015, w * .64]]) for(let at = -w * .49, i = 0; at < room - w * .56; i++){ const b = w * (.066 + r() * .036), q = h * (.33 + r() * .09), c = COVERS[(i * 2 + seed + k * 3) % COVERS.length], X = at + b / 2; on("soft", M.at(X, floor - q / 2, -w * .13, b * .95, q, w * .19), c, { gloss: .38 }); for(const g of [.14, .28, .84]) on("sharp", M.at(X, floor - q * g, -w * .227, b * .82, q * .022, w * .006), GOLD, METAL); if(i % 3 === 1) on("soft", M.at(X, floor - q * .56, -w * .227, b * .52, q * .16, w * .006), GOLD, METAL); at += b; }
    thing("pushka", M.at(x + w * .33, y - w * .015, z - w * .14, w * .37));
  }
  /* a window with the sun going down in it: candles are lit before that */
  function pane(x, y, z, w, h){
    const on = build(M.at(x, y, z)), O = { cast: false }, g = (c, a) => ({ glow: a, gloss: .05, ...O }), light = "#fff3cf"; on("soft", M.at(0, 0, 0, w * 1.18, h * 1.13, w * .08), FRAME, { gloss: .25 });
    ["#8fc4ea", "#bcd3e6", "#f3d2a8", "#ffc487"].forEach((c, i) => on("sharp", M.at(0, h * (-.375 + i * .25), -w * .045, w, h * .252, w * .02), rgb(c), g(c, .78))); on("ball", M.at(w * .16, h * .10, -w * .054, w * .13, w * .13, w * .008), rgb(light), g(light, 1));
    /* what is out there: hills, a tree, and the house of the neighbours, who have their lights on too */
    on("ball", M.at(-w * .20, h * .46, -w * .052, w * .30, h * .20, w * .006), rgb("#86b56a"), g("", .35)); on("ball", M.at(w * .22, h * .50, -w * .055, w * .28, h * .19, w * .006), rgb("#6fa659"), g("", .35)); on("sharp", M.at(0, h * .455, -w * .057, w, h * .09, w * .006), rgb("#6fa659"), g("", .35)); on("sharp", M.at(-w * .22, h * .22, -w * .062, w * .24, h * .22, w * .006), rgb("#b5563d"), g("", .30)); for(const e of [-.06, .06]) on("sharp", M.at(-w * .22 + e * w, h * .20, -w * .067, w * .065, h * .07, w * .004), rgb("#ffd66b"), g("", .9)); on("ball", M.at(w * .28, h * .24, -w * .064, w * .12, w * .13, w * .008), rgb("#4f8f45"), g("", .25)); on("sharp", M.at(w * .28, h * .36, -w * .062, w * .03, h * .10, w * .004), rgb("#7a5433"), g("", .2));
    for(const [a, b] of [[w * .040, h], [w, w * .040]]) on("sharp", M.at(0, 0, -w * .085, a, b, w * .03), FRAME, { gloss: .25 }); on("soft", M.at(0, h * .585, -w * .12, w * 1.34, w * .08, w * .30), FRAME, { gloss: .25 });
    /* a plant on the ledge */
    { const X = -w * .30, Y = h * .585 - w * .04; on("rod", M.at(X, Y, -w * .19, w * .22, w * .17, w * .22), rgb("#d9764a"), { gloss: .2 }); for(let i = 0; i < 5; i++) on("bush", M.at(X + Math.cos(i * 1.257) * w * .07, Y - w * (.23 + (i % 2) * .06), -w * (.19 + Math.sin(i * 1.257) * .04), w * .075), rgb(i % 2 ? "#5aa14d" : "#6db75c"), { kind: 5 }); }
    const blue = rgb("#6d9bdc"), long = h * 1.34, half = w * .66, up = -h * .665; for(const e of [-1, 1]){ mine("drape", chain(M.at(x, y, z), M.at(e * w * .80, up, -w * .06), M.at(0, 0, 0, -e * half, long, w * 1.15)), blue, { kind: 0, gloss: .10, cast: false });      /* the shadow of its folds was a row of teeth on the wall */ on("soft", M.at(e * w * .67, up + long * .60, -w * .20, w * .30, w * .060, w * .17), GOLD, { gloss: .4 }); }
    for(let i = 0; i < 7; i++) on("ball", M.at((i - 3) * w * .235, up + h * .055, -w * .20, w * .135, h * .085, w * .06), i % 2 ? blue : mix(blue, [1, 1, 1], .14), { gloss: .10 }); on("rod", chain(M.at(-w * .90, up - w * .01, -w * .17), M.rz(Math.PI / 2), M.at(0, 0, 0, w * .055, w * 1.8, w * .055)), GOLD, METAL); for(const e of [-1, 1]) on("ball", M.at(e * w * .92, up - w * .01, -w * .17, w * .055), GOLD, METAL);
  }

  /* the wall, zW away, the floor, the white boards along the bottom, and a rug to stand on. k is how much bigger things are drawn back there, y1 where
     the boards begin, and rug: where its middle is on the screen, how wide it is there, and how deep */
  function walls({ G, zW, k, y1, rug, paper = "#f6e3bd" }){
    const st = S(), { W, H } = st, all = build(M.at()); all("sharp", M.at(st.cx, G - H * k, zW + 30, W * k * 1.7, H * k * 2.6, 40), rgb(paper), { kind: 13, gloss: .02, cast: false }); all("sharp", M.at(st.cx, G - H * k * .022, zW + 4, W * k * 1.7, H * k * .055, 14), FRAME, { gloss: .1, cast: false });
    st.put(st.mesh("visit-floor", FLOOR), M.at(st.cx, G, -st.F * .6, W * k * 1.6, 1, zW + st.F * .62), rgb("#c98f55"), { kind: 11, gloss: .18, cast: false });
    { const n = 9, w = W * k * 1.7 / n; all("soft", M.at(st.cx, y1, zW + 2, W * k * 1.7, H * k * .016, 16), FRAME, { gloss: .2, cast: false }); all("sharp", M.at(st.cx, (y1 + G) / 2, zW + 8, W * k * 1.7, G - y1, 6), rgb("#f3ead8"), { gloss: .08, cast: false }); for(let i = 0; i < n; i++) all("soft", M.at(st.cx + (i - (n - 1) / 2) * w, (y1 + G) / 2 - H * k * .01, zW + 4, w * .84, (G - y1) * .66, 6), rgb("#faf3e4"), { gloss: .1, cast: false }); }
    if(rug) [["#6f98cf", 1], ["#fbf1da", .93], ["#6f98cf", .87], ["#f4e6c8", .84]].forEach(([c, f], i) => mine("rug", M.at(rug.x, G - 1.2 - i * .7, rug.z, rug.a * f, 1.2, rug.d * f), rgb(c), { kind: 0, gloss: .03, cast: false }));
  }
  return { mine, bookcase, pane, walls };
}
const FLOOR = () => { const g = []; for(const t of [[[-1, 0, 0], [1, 0, 0], [1, 0, 1]], [[-1, 0, 0], [1, 0, 1], [-1, 0, 1]]]) for(const p of t) g.push(...p, 0, -1, 0); return g; };
