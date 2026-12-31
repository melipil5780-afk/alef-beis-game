/* Where the honey game and the blast-off happen: the same meadow as the way in, seen from
 * low down, with the same trees (kit, in land.js). It only draws what the page says is
 * there: see stage.js.
 */
import { M, chain, shape, rgb, mix, dice, clamp } from "./stage.js";
import { kit, CANDY } from "./land.js";
import { things, pictured } from "./things.js";
import { alone, stands } from "./art.js";

const H2 = Math.PI / 2, WHITE = [.97, .97, .96], HONEY = rgb("#f5a013");
const MADE = {
  bowl: () => shape.spin([[0, 0], [.26, 0], [.28, -.04], [.42, -.16], [.50, -.34], [.52, -.42], [.55, -.44], [.55, -.48], [.50, -.49], [.47, -.44], [.44, -.32], [.36, -.18], [0, -.10]], 48, .5),
  cloud: () => shape.ball(16, p => p.map(v => v * (1 + .035 * Math.sin(p[0] * 4 + 1) * Math.cos(p[1] * 3 + p[2] * 4)))),
  petals: () => shape.join(Array.from({ length: 13 }, (_, i) => [shape.ball(4), chain(M.rz(i * 6.28318 / 13), M.at(.74, 0, 0, .34, .15, .07))])),
  band: () => shape.tube(Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 6.28318; return [Math.cos(a), Math.sin(a), 0]; }), .13, 8, true),
  planet: () => shape.ball(16)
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

/* ---------- honey letters ---------- */
export function apiary(world, it){
  let st; const thing = things(() => st), place = meadow(() => st), { m, sweet, pot, mine, zAt } = place;
  return {
    size(s){ st = s; },
    frame(s){
      st = s; const { W, H } = st, wide = W > H, spot = world.querySelector(".spot"), svg = spot && spot.querySelector(".friend"), cv = spot && spot.querySelector("canvas"); place.draw((x, y) => Math.abs(x - W / 2) < W * .30 && y > H * .72);
      const G = place.floor(), bowl = st.rect(world.querySelector(".bowl"));
      place.flowers(wide ? [[.035, .98, .30, 0, 1.2], [.085, 1.02, .20, 1], [.27, .80, .20, 3, .8], [.23, .83, .15, 2, .8], [.965, .80, .27, 0, 1.1], [.92, .84, .18, 1, .9], [.875, .79, .15, 2, .8], [.76, .72, .12, 4, .7]] : [[.055, .80, .25, 0, 1.05], [.13, .835, .15, 1, .85], [.95, .80, .27, 0, 1.1], [.885, .82, .17, 3, .85], [.97, .85, .13, 2, .8], [.03, .86, .12, 2, .8]], 0);
      /* where it comes from: a big pot of it on a bench, running over */
      { const x0 = W * (wide ? .15 : .16), y0 = H * (wide ? .80 : .665), z = zAt(y0), k = st.k(z), s = Math.min(W * (wide ? .17 : .30), H * .30) * k, X = st.wx(x0, z); st.touch(X, G - 3, z, s * .6, .4); st.put(m("box"), M.at(X, G - s * .10, z, s * 1.15, s * .08, s * .9), rgb("#a9763d"), { gloss: .1 }); for(const [a, b] of [[-.45, -.3], [.45, -.3], [-.45, .3], [.45, .3]]) st.put(m("box"), M.at(X + a * s, G - s * .03, z + b * s, s * .09, s * .12, s * .09), rgb("#8a6440"));
        pot(X, G - s * .14, z, s * .92); }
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

/* ---------- blast off ---------- */
const PAINT = ["#ef4f6b", "#3d9fe0", "#49b85c", "#ff8a2a"].map(rgb);
export function launchpad(world, sky){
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
  const planet = (x, y, z, r, c, ring) => { const t = chain(M.at(x, y, z), M.rz(.35), M.rx(.25)); st.put(mine("planet"), chain(t, M.at(0, 0, 0, r)), c, { gloss: .25, cast: false }); if(ring) st.put(mine("band"), chain(t, M.rx(H2 * .82), M.at(0, 0, 0, r * 1.6, r * 1.6, r * .3)), ring, { gloss: .4, glow: .15, cast: false }); };
  return {
    size(s){ st = s; },
    frame(s){
      st = s; const { W, H } = st, wide = W > H, { D, night } = place.draw((x, y) => y > H * .70 && y < H * .90, sky.up), G = place.floor(), u = Math.min(W, H);
      if(D < H) { place.flowers(wide ? [[.03, .99, .24, 0, 1.1], [.075, 1.02, .16, 1], [.965, .99, .25, 4, 1.1], [.92, 1.02, .15, 3], [.50, .70, .07, 2, .5], [.30, .69, .08, 1, .5], [.71, .69, .08, 0, .5]] : [[.06, .985, .19, 0, 1.1], [.155, 1.01, .12, 1, .95], [.25, .985, .075, 2, .75], [.94, .985, .20, 4, 1.1], [.845, 1.01, .13, 3, .95], [.75, .985, .075, 2, .75]], D); }
      /* the sky out there is not empty: clouds of colour, far away */
      if(night > .02) for(const [x, y, r, c, a] of [[.20, .30, .62, "#7a3fd0", .34], [.86, .52, .60, "#2f6fe0", .32], [.42, .80, .66, "#c23f9a", .28], [.70, .16, .46, "#1fa6b8", .22], [.08, .62, .42, "#e0567a", .20]]){ const z = far_(), w = st.calm ? 0 : Math.sin(st.t * .12 + x * 9) * .03; st.puff(st.wx(W * (x + w), z), st.wy(H * (y + w * .6), z), z, Math.max(W, H * .7) * r * st.k(z), rgb(c), a * night, 3); }
      if(night > .02 && !st.calm) for(let i = 0; i < 26; i++){ const z = 340, x = W * ((i * .618) % 1), y = H * ((i * .377 + .05) % 1), q = Math.pow(.5 + .5 * Math.sin(st.t * (1.2 + i % 5 * .3) + i * 2.4), 3); st.puff(st.wx(x, z), st.wy(y, z), z, u * (.006 + i % 4 * .003) * (1 + q) * st.k(z), i % 3 ? [1, .97, .82] : [.75, .88, 1], night * (.25 + .75 * q), 3); }
      /* out there */
      if(night > .02){ const drop = (1 - sky.up) * -H * .9, bob = i => st.calm ? 0 : Math.sin(st.t * .8 + i * 2) * u * .012; planet(W * (wide ? .14 : .15), H * (wide ? .30 : .17) + drop + bob(0), 260, u * .135, rgb("#ff8f5e"), rgb("#ffe6a8")); planet(W * (wide ? .85 : .88), H * (wide ? .74 : .80) + drop + bob(1), 200, u * .105, rgb("#4fd0c2")); planet(W * (wide ? .17 : .13), H * .84 + drop + bob(2), 320, u * .07, rgb("#c79bff"));
        if(!st.calm) for(let i = 0; i < 3; i++){ const q = (st.t * .22 + i / 3) % 1, x = W * (1.2 - q * 1.6), y = H * (.05 + i * .28 + q * .22); for(let j = 0; j < 9; j++) st.puff(x + j * u * .016, y - j * u * .006, 300, u * .012 * (1 - j / 10), [1, .97, .75], night * (1 - j / 9), 3); } }
      for(const el of world.querySelectorAll(".pad")){
        const f = el.firstChild, r = st.rect(f), off = el.classList.contains("off"), aloft = off || el.classList.contains("afloat"), lit = el.classList.contains("lit"); if(r.w < 3) continue;
        const foot = el.offsetTop + el.offsetHeight * .965 + el.offsetWidth * .125 /* it stands on the pad, not in it */, z = Math.max(2, zAt(foot + D)), k = st.k(z), X0 = st.wx(el.offsetLeft + el.offsetWidth / 2, z), w0 = el.offsetWidth * k;
        /* its pad stays behind on the grass */
        if(sky.up < .7){ st.touch(X0, G - 3, z, w0 * .62, .35); st.put(m("pad"), M.at(X0, G, z + w0 * .05, w0 * .86), el.classList.contains("near") || el.classList.contains("called") ? rgb("#ffd84d") : rgb("#eef3f7"), { gloss: .6, glow: el.classList.contains("near") || el.classList.contains("called") ? .45 + .15 * Math.sin(st.t * 6) : 0 }); st.put(m("disc"), M.at(X0, G - w0 * .124, z + w0 * .05, w0 * .37, 1, w0 * .37), PAINT[+el.dataset.i % 4 || 0], { gloss: .5 }); st.put(m("disc"), M.at(X0, G - w0 * .130, z + w0 * .05, w0 * .25, 1, w0 * .25), WHITE, { gloss: .5 });
          for(let i = 0; i < 8; i++){ const a = i / 8 * 6.283; st.put(m("dot"), M.at(X0 + Math.cos(a) * w0 * .46, G - w0 * .115, z + w0 * .05 + Math.sin(a) * w0 * .46, w0 * .028), rgb(i % 2 ? "#ef4f6b" : "#ffc928"), { glow: .4 + .4 * Math.sin(st.t * 5 + i * 1.6) }); }
          if(lit) for(let i = 0; i < 14; i++){ const q = (st.t * .8 + i / 14) % 1, a = i * 2.4; st.puff(X0 + Math.cos(a) * q * w0 * 1.1, G - w0 * (.06 + q * .20), z - 6 + Math.sin(a) * q * w0 * .3, w0 * (.08 + q * .20), [1, 1, 1], .85 * (1 - q), 0); } }
        const zf = aloft ? 30 : lit ? Math.max(2, z - 14) : z; if(el.classList.contains("called") && !lit) st.puff(st.wx(r.cx, zf + 3), st.wy(r.cy, zf + 3), zf + 3, r.w * .85 * st.k(zf), [1, .93, .45], .8, 3);
        /* what the nekudah does */
        if(lit && !el.classList.contains("afloat") || off){ const n = off ? 26 : 16, long = off ? 1.25 : .34, bx = r.cx, by = r.y + r.h * .90; for(let i = 0; i < n; i++){ const q = (st.t * 2.6 + i / n) % 1, sway = Math.sin(st.t * 17 + i * 2.1) * r.w * .05 * q; st.puff(st.wx(bx + sway, zf + 2), st.wy(by + q * r.h * long, zf + 2), zf + 2, r.w * (.17 - q * .12) * st.k(zf), q < .35 ? [1, .95, .55] : q < .7 ? [1, .66, .16] : [1, .40, .12], (1 - q) * .95, 3); } }
        if(el.classList.contains("afloat")) for(let i = 0; i < 12; i++){ const a = st.t * .8 + i * .5236; st.puff(r.cx + Math.cos(a) * r.w * .68, r.cy + Math.sin(a) * r.h * .50, zf - 2, r.w * (.028 + .014 * Math.sin(st.t * 4 + i * 2)), [1, .95, .6], .95, 3); }
        st.friend(f, zf, { on: aloft ? undefined : G - w0 * .11, thick: 12 });
      }
      for(const el of world.querySelectorAll(".star")) st.friend(el.firstChild, 30, { thick: 12 });
      const several = world.querySelectorAll(".nek"); if(several.length > 1) several.forEach((n, i) => { if(n.style.visibility === "hidden") return; const r = st.rect(n), z = n.classList.contains("held") ? -30 : -10, bob = st.calm || n.classList.contains("held") ? 0 : Math.sin(st.t * 2.2 + i * 1.7) * r.h * .035, X = st.wx(r.cx, z), Y = st.wy(r.cy + bob, z), lit = n.classList.contains("called"); st.puff(X, Y, z + 40, r.w * (lit ? 1.15 : .85), [1, .95, .55], lit ? .95 : .6, 3); floating(n.dataset.nek, X, Y, z, r.w * st.k(z), lit); });
      const n = several.length === 1 && several[0]; if(n){ const r = st.rect(n), z = -10, bob = st.calm || n.classList.contains("held") ? 0 : Math.sin(st.t * 2.4) * r.h * .07, X = st.wx(r.cx, z), Y = st.wy(r.cy + bob, z); st.puff(X, Y, z + 40, r.w * .95, [1, .95, .55], .75, 3); kometz(X, Y, z, r.w * .92, st.calm ? 0 : Math.sin(st.t * 1.7) * .10, st.calm ? 0 : Math.sin(st.t * 1.3) * .35, .28); if(!st.calm) for(let i = 0; i < 6; i++){ const a = st.t * 1.4 + i * 1.047; st.puff(X + Math.cos(a) * r.w * .62, Y + Math.sin(a * 1.3) * r.h * .6, z - 4, r.w * .04, [1, .97, .7], .9, 3); } }
      const tw = sky.twinkle; if(tw){ const q = (performance.now() - tw.t) / 700; if(q < 1) for(let i = 0; i < 10; i++){ const a = i * .628; st.puff(tw.x + Math.cos(a) * q * u * .14, tw.y + Math.sin(a) * q * u * .14, 0, u * .016 * (1 - q * .5), [1, .95, .6], 1 - q, 3); } }
      pictures(st, thing, world);
    }
  };
}
