/* Where two of the games happen.
 *
 * Honey: a cheder, on a child's first day there. He is brought in, shown the page with the Alef-Beis, and
 * licks honey from the letters, and sweets come down on him from above. So that is what is here.
 * Letters going up: the grass outside at the end of the day, with an open siddur on a shtender for each letter.
 * It is the story of the simple boy who didn't know how to daven, and said the Alef-Beis instead, and it went
 * right up. No siddur is ever on the ground, and nobody stands on one: the letters are in the air above it. A letter with its nekudah rises on a light of its own, through the clouds and up among the stars, and
 * at the end they are together there under a crown, the way davening is made into a crown (Chagigah 13b).
 *
 * It only draws what the page says is there: see stage.js.
 */
import { M, chain, shape, rgb, mix, dice, clamp } from "./stage.js";
import { kit, CANDY } from "./land.js";
import { things, pictured, parts, GOLD, METAL, STAND } from "./things.js";
import { room, WOOD, FRAME } from "./room.js";
import { alone, stands } from "./art.js";
import { LETTERS, inOrder } from "./learn.js";

const H2 = Math.PI / 2, WHITE = [.97, .97, .96], HONEY = rgb("#f5a013");
const MADE = {
  bowl: () => shape.spin([[0, 0], [.26, 0], [.28, -.04], [.42, -.16], [.50, -.34], [.52, -.42], [.55, -.44], [.55, -.48], [.50, -.49], [.47, -.44], [.44, -.32], [.36, -.18], [0, -.10]], 48, .5),
  cloud: () => shape.ball(16, p => p.map(v => v * (1 + .035 * Math.sin(p[0] * 4 + 1) * Math.cos(p[1] * 3 + p[2] * 4)))),
  hoop: () => shape.spin([[.97, 0], [1, 0], [1.03, -.25], [1.03, -.75], [1, -1], [.97, -1], [.95, -.5], [.97, 0]], 56, .5),
  petals: () => shape.join(Array.from({ length: 13 }, (_, i) => [shape.ball(4), chain(M.rz(i * 6.28318 / 13), M.at(.74, 0, 0, .34, .15, .07))]))
};

/* the place itself. `up` is how far above it we are, `D` the same on the screen */
function meadow(S){
  const { rail, m, GROW, sweet, kometz, pot } = kit(S), mine = n => S().mesh("glade-" + n, MADE[n]); let made = "", stuff = [], G = 0, HZ = 0, far = 1;
  const zAt = y => S().F * ((G - S().cy) / (y - S().cy) - 1);
  function lay(clear){
    const st = S(), { W, H } = st, wide = W > H, r = dice(31), u = Math.min(W, H * (wide ? .9 : .5)); stuff = [];
    for(const [x, y, k] of wide ? [[.04, .60, .66], [.96, .61, .72], [.19, .54, .34], [.82, .54, .32]] : [[.02, .585, .60], [.99, .60, .66], [.22, .535, .27], [.78, .53, .26]]){ const z = zAt(H * y); stuff.push({ what: "tree", x: st.wx(W * x, z), z, s: u * k * st.k(z), r: r(), n: r(), c: stuff.length }); }
    for(let i = 0; i < 9; i++){ const z = zAt(HZ + H * (.018 + r() * .016)); stuff.push({ what: "tree", x: st.wx(W * (i + r() * .7) / 8.6, z), z, s: u * (.10 + r() * .05) * st.k(z), r: r(), n: r(), c: i }); }
    for(const [x, y, k] of [[.10, .635, .28], [.91, .65, .32]]){ const z = zAt(H * y); stuff.push({ what: "bush", x: st.wx(W * x, z), z, s: u * k * st.k(z), r: r(), n: r(), c: stuff.length }); }
    for(let b = 0; b < 9; b++){ const bx = W * r(), by = H * (.70 + r() * .28), c = b % 3; for(let i = 0; i < 6; i++){ const x = bx + (r() + r() - 1) * u * .15, y = by + (r() + r() - 1) * u * .06, z = zAt(y); if(y < H * .66 || clear(x, y)) continue; stuff.push({ what: "bloom", x: st.wx(x, z), z, s: u * (.8 + r() * .4) * st.k(z), r: r(), n: r(), c }); } }
    for(let i = 0; i < 60; i++){ const x = W * r(), y = H * (.60 + r() * .42), z = zAt(y); if(!clear(x, y)) stuff.push({ what: "tuft", x: st.wx(x, z), z, s: u * (.6 + r() * .5) * st.k(z), r: r(), n: r(), c: i }); }
  }
  /* big flowers close to us, at the sides: [across, down, how tall, which] */
  const FLOWER = [["#ffc928", "#7a4a22"], ["#ff7fa8", "#ffd84d"], ["#ffffff", "#ffc928"], ["#a78bfa", "#ffe07a"], ["#ff9d5c", "#7a4a22"]].map(p => p.map(rgb)), STEM = rgb("#4c9a40");
  function flowers(list, D){
    const st = S(), u = Math.min(st.W, st.H * .8); list.forEach(([fx, fy, tall, c, big = 1], i) => { const y = st.H * fy + D; if(y - tall * u * 1.5 > st.H) return;
      const z = zAt(y), k = st.k(z), h = tall * u * k, x = st.wx(st.W * fx, z), sway = st.calm ? 0 : Math.sin(st.t * 1.1 + i * 1.9) * .055, t = chain(M.at(x, G, z), M.rz(sway + (fx < .5 ? .06 : -.06))), r = u * .058 * big * k, [petal, eye] = FLOWER[c];
      st.touch(x, G - 3, z, r * 1.1, .30); st.put(m("soft"), chain(t, M.at(0, -h / 2, 0, r * .20, h, r * .20)), STEM, { gloss: .1 }); for(const e of [-1, 1]) st.put(m("lump"), chain(t, M.at(e * r * .55, -h * (.34 + e * .08), 0), M.rz(e * -.55), M.at(0, 0, 0, r * .62, r * .20, r * .30)), STEM, { gloss: .1 });
      const head = chain(t, M.at(0, -h, -r * .2), M.rx(-.22), M.rz(sway * 3)); st.put(mine("petals"), chain(head, M.at(0, 0, r * .12), M.rz(.24), M.at(0, 0, 0, r * 1.02)), mix(petal, [0, 0, 0], .13), { gloss: .12 }); st.put(mine("petals"), chain(head, M.at(0, 0, 0, r * .92)), petal, { gloss: .15 }); st.put(m("ball"), chain(head, M.at(0, 0, -r * .08, r * .42, r * .42, r * .20)), eye, { kind: 5, gloss: .12 }); });
  }
  return { rail, m, sweet, kometz, pot, mine, zAt, flowers, floor: () => G, stood: y => zAt(y),
    draw(clear, up = 0){
      const st = S(), { W, H } = st, wide = W > H, D = up * H * 1.15; st.F = Math.hypot(W, H) * 1.5; HZ = H * (wide ? .47 : .475); st.cy = H * (wide ? .40 : .43); G = H * 1.06; st.cx = W * .5 + (st.calm ? 0 : Math.sin(st.t * .25) * W * .02); far = zAt(HZ);
      const key = W + "x" + H; if(made !== key){ const c = st.cx; st.cx = W * .5; lay(clear); st.cx = c; made = key; }
      const night = clamp((up - .30) * 1.8, 0, 1), dusk = (a, b) => mix(rgb(a), rgb(b), night);
      st.sky = [dusk("#3fa9e8", "#141c4d"), dusk("#a9dff8", "#2c2f7a"), dusk("#eef8f0", "#5a4a9c")]; st.stars = night; st.room = 1; st.sun = [-.45, -.78, -.52]; st.sunC = [1.14, 1.02, .82]; st.skyC = mix([.50, .58, .64], [.52, .52, .72], night); st.gndC = mix([.36, .38, .26], [.40, .36, .55], night);
      st.fog = [...rgb("#dff2f2"), 1 - night]; st.fogAt = [.10 / st.F, far * .30]; const unit = Math.min(W, H) * .4; st.unit = unit * .8; st.soft = 1.3; st.orb = [W * (wide ? .90 : .84), H * (wide ? .14 : .10), Math.min(W, H) * (.075 + night * .02), 0]; st.orbC = dusk("#ffe27a", "#fff6d8");
      /* going up, the world slides down: everything that stands on it moves together */
      st.cy += D; G += D; const mid = zAt(H * .74 + D); st.look = { c: [st.cx, G - H * .1, mid * .8], w: W * st.k(mid) * .60, h: H * .55 + mid * .4, d: st.F * 5 }; st.ground = { a: rgb("#80c763"), b: rgb("#5fae4e"), track: [-1e6, 1, 0, 0], roll: 0, sea: 0 };
      if(HZ - H * .3 + D < H){
        st.put(rail("ground"), M.at(st.cx, G, -st.F * .3, st.F * 9, 1, far + st.F * .3), [1, 1, 1], { kind: 1, gloss: .02, cast: false });
        for(let i = 0; i < 7; i++){ const z = far * (1.02 + (i % 3) * .10), k = st.k(z), base = st.wy(HZ + 5 + D, z), ww = W * k * (.24 + (i * 7 % 4) * .03); st.put(m("ball"), M.at(W / 2 + (i / 6 - .5) * W * k * 1.15, base, z + ww * .3, ww, H * k * (.050 + (i * 5 % 3) * .018), ww * .3), mix(rgb("#8fcb74"), rgb("#74b968"), (i % 3) / 2), { gloss: .02, cast: false }); }
        for(const o of stuff) GROW[o.what](o, G, far);
      }
      for(const [x, y, q, v] of wide ? [[.10, .16, .30, 6], [.60, .07, .22, 4], [.80, .33, .26, 5], [.2, -.45, .5, 7], [.75, -.75, .5, 5]] : [[.08, .06, .30, 5], [.70, .30, .34, 6], [.2, -.35, .7, 7], [.8, -.60, .7, 5]]){ const z = far * (y < 0 ? .25 : .8), k = Math.min(W, H * 1.2) * q * st.k(z), Yp = y * H + D * (y < 0 ? 1.35 : 1); if(Yp > H * 1.3 || Yp < -H * .5) continue; const X = st.wx((x * W + (st.calm ? 0 : st.t * v) + W * .2) % (W * 1.4) - W * .2, z), Y = st.wy(Yp, z); for(const [a, b, c] of [[-.36, .06, .20], [-.13, -.10, .28], [.14, -.03, .24], [.36, .08, .17], [.02, .10, .24]]) st.put(mine("cloud"), M.at(X + a * k, Y + b * k, z, c * k, c * k * .82, c * k * .5), [1, 1, 1], { gloss: 0, glow: .34 * (1 - night * .6), cast: false }); }
      return { D, night };
    }
  };
}
const pictures = (st, thing, world) => { for(const p of world.querySelectorAll(".pic")) pictured(st, thing, p, -20); };

/* ---------- the cheder ---------- */
/* The Alef-Beis on the wall, five to a row and from the right, the way it is said in cheder: beis and then veis, chof, chof and
   the long chof. All of them, and light, so that the only letter to look at is the big one */
const WALL = inOrder(LETTERS);
function cheder(S){
  const R = room(S), all = parts(S)(M.at()), build = parts(S); let G = 0;
  const zAt = y => S().F * ((G - S().cy) / (y - S().cy) - 1);
  function chart(x, y, z, w){
    const h = w * 1.42, on = build(M.at(x, y, z)), INK = rgb("#8d7a5e"); on("soft", M.at(0, 0, 0, w * 1.12, h + w * .12, w * .06), WOOD, { kind: 3, a: 1, b: 1.2, gloss: .3 }); on("soft", M.at(0, 0, -w * .022, w, h, w * .04), rgb("#fffaf0"), { gloss: .1 });
    for(const [a, b, c, d] of [[0, -h * .465, w * .90, .010], [0, h * .465, w * .90, .010]]) on("sharp", M.at(a, b, -w * .046, c, w * d, w * .006), GOLD, METAL);
    WALL.forEach((c, i) => { const row = i / 5 | 0, n = Math.min(5, WALL.length - row * 5), col = i % 5; S().stamp(c, x + ((n - 1) / 2 - col) * w * .183 + S().dx, y - h * .5 + h * (.118 + row * .1275), z - w * .048, w * .00148, INK, 1); });
  }
  function table(x, y, z, w, high){
    const on = build(M.at(x, G, z)); S().touch(x, G - 2, z, w * .55, .3); on("soft", M.at(0, -high, 0, w, w * .07, w * .56), rgb("#5b9bd5"), { gloss: .4 }); for(const a of [-1, 1]) for(const b of [-1, 1]) on("soft", M.at(a * w * .42, -high / 2, b * w * .21, w * .07, high, w * .07), rgb("#ffc93c"), { gloss: .4 });
  }
  function chair(x, z, w, c, turn){
    const on = build(chain(M.at(x, G, z), M.ry(turn), M.at(0, 0, 0, w))); S().touch(x, G - 2, z, w * .6, .3); on("soft", M.at(0, -.52, 0, .86, .10, .80), c, { gloss: .4 }); on("soft", M.at(0, -1.02, .36, .86, .46, .09), c, { gloss: .4 }); for(const a of [-1, 1]){ for(const b of [-1, 1]) on("soft", M.at(a * .36, -.25, b * .32, .10, .50, .10), WOOD, { kind: 3, gloss: .2 }); on("soft", M.at(a * .36, -.66, .36, .08, .40, .08), WOOD, { kind: 3, gloss: .2 }); }
  }
  return { zAt, chart, table, chair, floor: () => G,
    draw(house){
      const st = S(), { W, H } = st, wide = W > H; st.F = Math.hypot(W, H) * 1.5; st.cy = H * (wide ? .30 : .34); G = H * 1.06; st.cx = W * .5 + (st.calm ? 0 : Math.sin(st.t * .25) * W * .012);
      const zW = zAt(H * (wide ? .70 : .625)), k = st.k(zW), X = (x, z = zW) => st.wx(W * x, z), Y = (y, z = zW) => st.wy(H * y, z), u = Math.min(W * (wide ? .20 : .27), H * .30) * k;
      st.sky = ["#cfe3f3", "#cfe3f3", "#cfe3f3"].map(rgb); st.stars = 0; st.room = 1; st.orb = [-999, -999, 1, 0]; st.sun = [-.45, -.76, -.50]; st.sunC = [1.04, .94, .78]; st.skyC = [.56, .58, .60]; st.gndC = [.46, .40, .32]; st.fog = [1, 1, 1, 1]; st.fogAt = [0, 1e6]; st.unit = Math.min(W, H) * .32; st.soft = 1.5;
      st.look = { c: [st.cx, G - H * .2, zW * .5], w: W * k * .66, h: H * k * .70, d: st.F * 5 }; st.ground = { a: rgb("#c98f55"), b: rgb("#c98f55"), track: [-1e6, 1, 0, 0], roll: 0, sea: 0 };
      const zR = zAt(H * (wide ? .93 : .845)); R.walls({ G, zW, k, y1: Y(wide ? .56 : .505), paper: "#bcd8ee", rug: { x: st.wx(W / 2, zR), z: zR, a: Math.min(W * .47, H * .55) * st.k(zR), d: Math.max(20, (zAt(H * (wide ? .80 : .765)) - zAt(H * (wide ? 1.02 : .925))) / 2) } });
      /* on a phone held lying the way home is where the chart would be: it hangs beside it */
      const across = Math.min(W * .20, H * .30) * 1.04, beside = house && H * .30 - across * .69 < house.y + house.h + 6 ? (house.x + house.w + 10 + across / 2) / W : 0;
      if(wide){ chart(X(Math.max(.135, beside)), Y(.30), zW, u * .92); R.pane(X(.86), Y(.315), zW, u * .66, u * .86); } else { chart(X(.17), Y(.235), zW, u * .84); R.pane(X(.80), Y(.255), zW, u * .62, u * .80); }
      /* somewhere to sit, for him and a friend */
      const zT = zAt(H * (wide ? .80 : .685)), w = Math.min(W * (wide ? .15 : .25), H * .24) * st.k(zT), x = X(wide ? .86 : .87, zT); table(x, 0, zT, w, w * .52); thing_("siddur", chain(M.at(x + w * .06, G - w * .555, zT), M.at(0, 0, 0, w * .50))); thing_("apple", chain(M.at(x - w * .30, G - w * .555, zT - w * .06), M.at(0, 0, 0, w * .24)));
      const zC = zAt(H * (wide ? .865 : .735)); chair(X(wide ? .795 : .80, zC), zC, w * .40, rgb("#ef6a5b"), .5); chair(X(wide ? .925 : .955, zC), zC, w * .40, rgb("#5dbb63"), -.45);
    }
  };
  function thing_(n, at){ (thing_.of || (thing_.of = things(S)))(n, at, {}); }
}
export function apiary(world, it){
  let st; const thing = things(() => st), { m, sweet, pot } = kit(() => st), mine = n => st.mesh("glade-" + n, MADE[n]), place = cheder(() => st), { zAt } = place;
  return {
    size(s){ st = s; },
    frame(s){
      st = s; const { W, H } = st, wide = W > H, spot = world.querySelector(".spot"), svg = spot && spot.querySelector(".friend"), cv = spot && spot.querySelector("canvas"), home = world.closest(".screen")?.querySelector(".topbar>[data-home]"); place.draw(home && st.rect(home));
      const G = place.floor(), bowl = st.rect(world.querySelector(".bowl"));
      /* where it comes from: a big pot of it on a bench, running over */
      { const x0 = W * (wide ? .15 : .15), y0 = H * (wide ? .86 : .70), z = zAt(y0), k = st.k(z), s = Math.min(W * (wide ? .17 : .27), H * .30) * k, X = st.wx(x0, z); st.touch(X, G - 3, z, s * .6, .4); st.put(m("box"), M.at(X, G - s * .10, z, s * 1.15, s * .08, s * .9), rgb("#a9763d"), { gloss: .1 }); for(const [a, b] of [[-.45, -.3], [.45, -.3], [-.45, .3], [.45, .3]]) st.put(m("box"), M.at(X + a * s, G - s * .03, z + b * s, s * .09, s * .12, s * .09), rgb("#8a6440"));
        pot(X, G - s * .14, z, s * .92); }
      if("bare" in world.dataset) return;      /* only for the photograph of the room (tools/cards.mjs) */
      /* the letter, with whatever honey is on it */
      if(svg){ const r = st.rect(svg), z = Math.max(2, zAt(spot.offsetTop + spot.offsetHeight * (stands(svg.dataset.ch) - .015))); st.friend(svg, z, { on: G - 3, honey: 1, mud: cv && it.honey(cv), thick: 13 }); 
        if(spot.classList.contains("full") && !st.calm) for(let i = 0; i < 10; i++){ const a = st.t * .7 + i * .628; st.puff(st.wx(r.cx + Math.cos(a) * r.w * .60, z - 4), st.wy(r.cy + Math.sin(a * 1.3) * r.h * .42, z - 4), z - 4, r.w * (.030 + .018 * Math.sin(st.t * 4 + i * 2)), [1, .93, .55], .95, 3); } }
      /* the one that wears the kometz while she reads it */
      { const t = world.querySelector(".twin .friend"); if(t){ const r = st.rect(t); st.puff(st.wx(r.cx, -16), st.wy(r.cy, -16), -16, r.w * .95, [1, .97, .80], .95, 3); st.friend(t, -20, { thick: 12 }); } }
      for(const e of world.querySelectorAll(".drip")){ const r = st.rect(e); st.puff(r.cx, r.cy, .5, r.w * .62, HONEY, .95, 2, 1.5); }
      /* his bowl, and what is in it */
      { const z = 6, k = st.k(z), s = bowl.w * .90 * k, X = st.wx(bowl.cx, z), Y = st.wy(bowl.b, z), n = Math.min(26, it.got()); st.touch(X, G - 3, Math.max(4, zAt(Math.min(H * 1.02, bowl.b))), s * .55, .4); const r = dice(7);
        st.put(mine("bowl"), chain(M.at(X, Y, z + s * .5), M.rx(.20), M.at(0, 0, 0, s)), rgb("#5fb3ea"), { gloss: .9 });
        for(let i = 0; i < n; i++){ const a = i * 2.4, lay = i < 9 ? 0 : i < 18 ? 1 : 2, d = (.12 + r() * .24) * (1 - lay * .22); sweet(X + Math.cos(a) * d * s, Y - s * (.36 + lay * .11 + r() * .03), z + s * .5 + Math.sin(a) * d * s - s * .08, s * .135, r() * 6, CANDY[i * 5 % 6]); } }
      for(const x of it.sweets()){ const z = 2 + (x.deep || 0) * x.r * 1.6 + (x.el ? x.x % 7 : 0), y = x.y; if(y > -x.r * 2) sweet(st.wx(x.x, z), st.wy(y, z), z + x.r, x.r * 1.15, x.a, CANDY[x.c]); }
      /* the spoon, always a little ahead of his finger */
      { const z = -W * .02, k = st.k(z), h = it.spoon.w * 1.5 * k; thing("spoon", chain(M.at(st.wx(it.spoon.x, z), st.wy(it.spoon.y, z), z), M.rz(.5 + it.spoon.lean * .22), M.rx(.12), M.at(0, 0, 0, h)), { honey: 1 }); }
      pictures(st, thing, world);
    }
  };
}

/* ---------- letters that go up ---------- */
const COVER = ["#7a2f35", "#1f4f8f", "#2f6b4c", "#5a3a78"].map(rgb);
export function siddurim(world, sky){
  let st; const thing = things(() => st), place = meadow(() => st), { m, kometz, mine, zAt } = place;
  const far_ = () => 420;
  /* a nekudah by itself, with an empty tile where the letter goes, drawn in a square of side s round (X, Y). See alone() in
     art.js. Dark, with a light behind it: in gold they were lost in their own glow */
  const INK = rgb("#3b2a86"), TILE = rgb("#fff6e0");
  function floating(id, X, Y, z, s, lit){
    const a = alone(id), u = s / 100, at = (x, y, dz = 0) => M.at(X + (x - 50) * u, Y + (y - 50) * u, z + dz * u), O = { gloss: .7, glow: lit ? .5 : .1 }, [x, y, w] = a.tile;
    st.put(m("soft"), chain(at(x + w / 2, y + w / 2, 8), M.at(0, 0, 0, w * u, w * u, 9 * u)), TILE, { gloss: .35, glow: .10 });
    for(const q of a.marks) if(q.length === 3) st.put(m("ball"), chain(at(q[0], q[1]), M.at(0, 0, 0, q[2] * u * 1.06)), INK, O);
      else { const [bx, by, bw, bh, stem] = q; st.put(m("soft"), chain(at(bx + bw / 2, by + bh / 2), M.at(0, 0, 0, bw * u, bh * u * 1.15, bh * u * 1.1)), INK, O); if(stem) st.put(m("soft"), chain(at(bx + bw / 2, by + (stem + bh) / 2), M.at(0, 0, 0, bh * u * 1.15, (stem - bh * .2) * u, bh * u * 1.1)), INK, O); }
    for(const l of a.type) st.stamp(l.ch, X + (l.x - 50) * u, Y + (l.y - 23 - 50) * u, z - 3 * u, l.size / 100 * u * .82, INK, 9);
  }
  const build = parts(() => st);
  /* the crown they make together: w wide, its middle at (x, y) */
  function crown(x, y, z, w){
    const B = chain(M.at(x, y, z), M.rx(-.10), M.ry(st.calm ? 0 : Math.sin(st.t * .7) * .22), M.at(0, 0, 0, w)), on = build(B), G1 = { ...METAL, glow: .22 }; for(const [y1, h] of [[.16, .075], [.085, .030]]) st.put(mine("hoop"), chain(B, M.at(0, y1, 0, .46, h * 1.6, .46)), GOLD, G1);
    for(let i = 0; i < 10; i++){ const a = i / 10 * 6.283 + .157, c = Math.cos(a) * .46, s = Math.sin(a) * .46, tall = i % 2 ? .20 : .32; on("spike", chain(M.at(c, .10, s), M.ry(-a - H2), M.at(0, 0, 0, .20, tall, .05)), GOLD, G1); on("ball", M.at(c, .10 - tall - .02, s, .034), i % 2 ? rgb("#e8465a") : WHITE, { gloss: .9, glow: .25 }); on("ball", M.at(Math.cos(a + .314) * .49, .16, Math.sin(a + .314) * .49, .030), rgb(["#3d9fe0", "#e8465a", "#49b85c"][i % 3]), { gloss: .95, glow: .2 }); }
  }
  return {
    size(s){ st = s; },
    frame(s){
      st = s; const { W, H } = st, wide = W > H, { D, night } = place.draw((x, y) => y > H * .70 && y < H * .97, sky.up), G = place.floor(), u = Math.min(W, H);
      if(D < H) { place.flowers(wide ? [[.03, .99, .24, 0, 1.1], [.075, 1.02, .16, 1], [.965, .99, .25, 4, 1.1], [.92, 1.02, .15, 3], [.50, .70, .07, 2, .5], [.30, .69, .08, 1, .5], [.71, .69, .08, 0, .5]] : [[.06, .985, .19, 0, 1.1], [.155, 1.01, .12, 1, .95], [.25, .985, .075, 2, .75], [.94, .985, .20, 4, 1.1], [.845, 1.01, .13, 3, .95], [.75, .985, .075, 2, .75]], D); }
      /* up there it is light: it comes from above, and the clouds under us are full of it */
      if(night > .02){ const z = far_(), wv = i => st.calm ? 0 : Math.sin(st.t * .12 + i * 2.1) * .03;
        for(const [x, y, r, c, a] of [[.50, -.10, .86, "#ffb23c", .80], [.50, -.02, .50, "#ffe7a0", .75], [.10, .24, .46, "#ffc67a", .24], [.92, .30, .50, "#ffb3a0", .20], [.16, .80, .60, "#7f8cf0", .26], [.86, .76, .58, "#a47be8", .24]]) st.puff(st.wx(W * (x + wv(x * 9)), z), st.wy(H * y, z), z, Math.max(W, H * .7) * r * st.k(z), rgb(c), a * night, 3);
        const drop = (1 - sky.up) * H * .8; for(const [x, y, q, i] of wide ? [[.05, .93, .34, 0], [.30, 1.00, .30, 1], [.62, 1.01, .32, 2], [.92, .92, .36, 3]] : [[.04, .93, .52, 0], [.42, 1.00, .50, 1], [.92, .94, .56, 2]]){ const k = u * q * st.k(300), X = st.wx(W * (x + wv(i)), 300), Y = st.wy(H * y + drop, 300); for(const [a, b, c] of [[-.36, .06, .20], [-.13, -.10, .28], [.14, -.03, .24], [.36, .08, .17], [.02, .10, .24]]) st.put(mine("cloud"), M.at(X + a * k * 1.4, Y + b * k, 300, c * k * 1.3, c * k * .9, c * k * .5), rgb("#ffe9cf"), { gloss: 0, glow: .30 * night, cast: false }); } }
      if(night > .02 && !st.calm) for(let i = 0; i < 26; i++){ const z = 340, x = W * ((i * .618) % 1), y = H * ((i * .377 + .05) % 1), q = Math.pow(.5 + .5 * Math.sin(st.t * (1.2 + i % 5 * .3) + i * 2.4), 3); st.puff(st.wx(x, z), st.wy(y, z), z, u * (.006 + i % 4 * .003) * (1 + q) * st.k(z), i % 3 ? [1, .97, .82] : [.75, .88, 1], night * (.25 + .75 * q), 3); }
      for(const el of world.querySelectorAll(".pad")){
        const f = el.firstChild, r = st.rect(f), off = el.classList.contains("off"), aloft = off || el.classList.contains("afloat"), lit = el.classList.contains("lit"); if(r.w < 3) continue;
        /* Its siddur is open on a shtender, and it is in the air over the pages: a siddur never lies in the grass, and nobody stands on one. page: where
           the middle of it is on the screen, and from that how far away the shtender stands */
        const w_ = el.offsetWidth, page = el.offsetTop + el.offsetHeight * .965 + w_ * .20 + D, z = Math.max(2, zAt(page + w_ * STAND)), k = st.k(z), X0 = st.wx(el.offsetLeft + w_ / 2, z), Y0 = st.wy(page, z), w0 = w_ * k;
        /* it stays behind when the letter goes up, and it is lit up while that is over it with its nekudah */
        const on_ = el.classList.contains("near") || el.classList.contains("called");
        if(sky.up < .7){ st.touch(X0, G - 3, z, w0 * .62, .35); thing("shtender", chain(M.at(X0, Y0 + STAND * w0 * .98, z), M.at(0, 0, 0, w0 * .98)), { cover: COVER[+el.dataset.i % 4 || 0], light: on_ ? .30 + .12 * Math.sin(st.t * 6) : lit ? .35 : .06 });
          st.puff(X0, Y0 - w0 * .16, z + w0 * .30, w0 * (on_ || lit ? .85 : .60), [1, .92, .55], lit ? .85 : on_ ? .60 : .42, 3);
          if(lit) for(let i = 0; i < 12; i++){ const q = st.calm ? i / 12 : (st.t * .55 + i / 12) % 1, a = i * 2.4; st.puff(X0 + Math.cos(a) * w0 * .46 * (1 - q * .3), Y0 - w0 * (.08 + q * .95), z - 6 + Math.sin(a) * w0 * .2, w0 * .030 * (1 - q * .4), [1, .93, .55], .95 * (1 - q), 3); } }
        const zf = aloft ? 30 : lit ? Math.max(2, z - 14) : z; if(el.classList.contains("called") && !lit) st.puff(st.wx(r.cx, zf + 3), st.wy(r.cy, zf + 3), zf + 3, r.w * .85 * st.k(zf), [1, .93, .45], .8, 3);
        /* what the nekudah does: a light under it, that lifts it, with sparks falling behind as it goes */
        if(lit && !el.classList.contains("afloat") || off){ const long = off ? 1.5 : .42, by = r.y + r.h * .86; for(let i = 0; i < 9; i++){ const q = i / 9; st.puff(st.wx(r.cx, zf + 3), st.wy(by + q * r.h * long, zf + 3), zf + 3, r.w * (.44 - q * .26) * st.k(zf), [1, .95, .66], (1 - q) * .42, 3); }
          for(let i = 0; i < (off ? 26 : 14); i++){ const q = st.calm ? i / 26 : (st.t * 1.3 + i * .618) % 1, s = Math.sin(i * 2.4) * r.w * (.12 + q * .30); st.puff(st.wx(r.cx + s, zf + 2), st.wy(by + q * r.h * long, zf + 2), zf + 2, r.w * (.034 - q * .014) * st.k(zf), i % 3 ? [1, .92, .52] : [1, 1, .92], 1 - q, 3); } }
        if(el.classList.contains("afloat")) for(let i = 0; i < 12; i++){ const a = st.t * .8 + i * .5236; st.puff(r.cx + Math.cos(a) * r.w * .68, r.cy + Math.sin(a) * r.h * .50, zf - 2, r.w * (.028 + .014 * Math.sin(st.t * 4 + i * 2)), [1, .95, .6], .95, 3); }
        /* the kometz is saying who it is: they all look at it, and so does he */
        let gaze; if(world.classList.contains("meet")){ const k_ = world.querySelector(".nek"), q = k_ && st.rect(k_); if(q){ const dx = q.cx - r.cx, dy = q.cy - r.y - r.h * .3, l = Math.max(1, Math.hypot(dx, dy)); gaze = [dx / l, dy / l]; } }
        st.friend(f, zf, { feet: false, thick: 12, cast: sky.up < .5, gaze });      /* up there it has no shadow: on a cloud it was only a dark branch */
      }
      const up_ = [...world.querySelectorAll(".star")]; for(const el of up_) st.friend(el.firstChild, 30, { feet: false, thick: 12, cast: false });
      if(up_.length){ const w = Math.min(W * .36, H * .22) * st.k(60), X = st.wx(W / 2, 60), Y = st.wy(H * (wide ? .115 : .125), 60);      /* over them all */ st.puff(X, Y, 90, w * 1.1, [1, .93, .60], .8, 3); crown(X, Y, 60, w); }
      const several = world.querySelectorAll(".nek"); if(several.length > 1) several.forEach((n, i) => { if(n.style.visibility === "hidden") return; const r = st.rect(n), z = n.classList.contains("held") ? -30 : -10, bob = st.calm || n.classList.contains("held") ? 0 : Math.sin(st.t * 2.2 + i * 1.7) * r.h * .035, X = st.wx(r.cx, z), Y = st.wy(r.cy + bob, z), lit = n.classList.contains("called"); st.puff(X, Y, z + 40, r.w * (lit ? 1.15 : .85), [1, .95, .55], lit ? .95 : .6, 3); floating(n.dataset.nek, X, Y, z, r.w * st.k(z), lit); });
      const n = several.length === 1 && several[0]; if(n && n.style.visibility !== "hidden" /* then the letter has it on */){ const r = st.rect(n), z = -10, bob = st.calm || n.classList.contains("held") ? 0 : Math.sin(st.t * 2.4) * r.h * .07, X = st.wx(r.cx, z), Y = st.wy(r.cy + bob, z); st.puff(X, Y, z + 40, r.w * .95, [1, .95, .55], .75, 3); kometz(X, Y, z, r.w * .92, st.calm ? 0 : Math.sin(st.t * 1.7) * .10, st.calm ? 0 : Math.sin(st.t * 1.3) * .35, .28); if(!st.calm) for(let i = 0; i < 6; i++){ const a = st.t * 1.4 + i * 1.047; st.puff(X + Math.cos(a) * r.w * .62, Y + Math.sin(a * 1.3) * r.h * .6, z - 4, r.w * .04, [1, .97, .7], .9, 3); } }
      const tw = sky.twinkle; if(tw){ const q = (performance.now() - tw.t) / 700; if(q < 1) for(let i = 0; i < 10; i++){ const a = i * .628; st.puff(tw.x + Math.cos(a) * q * u * .14, tw.y + Math.sin(a) * q * u * .14, 0, u * .016 * (1 - q * .5), [1, .95, .6], 1 - q, 3); } }
      pictures(st, thing, world);
    }
  };
}
