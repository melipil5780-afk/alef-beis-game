/* The street, for real: brick houses with a letter in every window, and the Mitzvah Tank on the road.
 *
 * Like the road of the little ones (rail.js) it reads the page and nothing else: where the houses are, which door is
 * open, which window is lit, where the tank has got to. tank.js is the game, and works without this.
 */
import { M, chain, rgb, mix, dice, clamp } from "./stage.js";
import { kit } from "./land.js";
import { brick, HOURS, BRICK, TILE } from "./brick.js";
import { things as solids, parts, pictured, GOLD, METAL, middle } from "./things.js";

const H2 = Math.PI / 2;
export const TALL = 1.78;                 /* a house, for its width */

export function street(world, tell = {}){
  let st, G = 0, HZ = 0, roll = 0, was = null, tank = null, spin = 0, bob = 0, seen = "", far = [];
  const thing = solids(() => st), build = parts(() => st), { rail, m, GROW, duck } = kit(() => st), since = new WeakMap();
  const zAt = y => st.F * Math.max(.004, (G - st.cy) / (Math.max(y, st.cy + 2) - st.cy) - 1);
  const wrap = (x, w) => ((x % w) + w) % w - w / 2;
  /* things that go from one state to another: how far along is it? */
  const ease = (el, key, on, sec) => { let o = since.get(el); if(!o) since.set(el, o = {}); const want = on ? 1 : 0; if(o[key] == null) o[key] = want; o[key] = st.calm ? want : clamp(o[key] + Math.sign(want - o[key]) * st.dt / sec, 0, 1); const t = o[key]; return t * t * (3 - 2 * t); };

  function plant(){
    const r = dice(23), W = st.W; far = []; const wide = (W * 1.4 + 900) * 4;
    for(let i = 0; i < 26; i++) far.push({ what: i % 3 ? "tree" : "block", at: i / 26 + r() * .02, z: st.F * (i % 3 ? 2.5 + r() * 1.5 : 4.4 + r() * 1.2), s: r(), n: r(), c: i, r: r(), wide });
  }
  /* one house on the page, and whoever looks out of it */
  function house(el, P){
    const r = st.rect(el); if(r.x > st.W + r.w || r.b < 1 || r.x + r.w < -r.w) return; const z = zAt(r.b), k = st.k(z), u = r.w * k, x = st.wx(r.cx, z), n = +el.dataset.n || 0, lit = ease(el, "lit", el.classList.contains("lit"), .5), open = ease(el, "open", el.classList.contains("open"), .45), shut = 1 - ease(el, "shut", !el.classList.contains("closed"), .5);
    const o = since.get(el), hop = el._hop && !st.calm ? clamp((performance.now() - el._hop) / 460, 0, 1) : 1, up = hop < 1 ? Math.sin(hop * 3.14) * .05 : 0, on = build(chain(M.at(x, G - up * u, z), M.at(0, 0, 0, u, u * (1 + (hop < 1 ? Math.sin(hop * 12.5) * .025 * (1 - hop) : 0)), u)));
    const ding = el._bell && !st.calm ? clamp((performance.now() - el._bell) / 700, 0, 1) : 1; brick(on, { n, P, lit, open, shut, ding, bare: el.dataset.gift === "mezuzah" && lit < .5 });
    if(el.dataset.gift && lit > .3){ const [over, size] = middle(el.dataset.gift), s = .29 * u * lit; thing(el.dataset.gift, chain(M.at(x, G - up * u, z), M.at(-.265 * u + over * s, -.187 * u, -.110 * u, s * size)), { cast: false }); }
    st.touch(x, G - 2, z - .16 * u, u * .52, .30);
    /* lit: light on the stones in front, and all round the window */
    if(lit > .02){ st.puff(x, G - 1.06 * u, z - .06 * u, u * .78, [1, .86, .42], .42 * lit, 3); st.puff(x - .26 * u, G - .37 * u, z - .06 * u, u * .40, [1, .86, .42], .34 * lit, 3); }
    if(el.classList.contains("called")){ const q = .75 + .25 * Math.sin(st.t * 5); for(const y of [-1.10, -.92]) st.puff(x, G + y * u, z - .10 * u, u * .72, [1, .95, .45], .95 * q, 3); }
    if(ding < 1) for(const e of [-1, 1]) st.puff(x - .010 * u + e * ding * .10 * u, G - .335 * u - ding * .05 * u, z - .10 * u, u * .05 * (1 - ding), [1, .9, .4], .9, 3);
    const svg = el.querySelector(".friend"); if(svg && shut < .5) st.friend(svg, z - .155 * u, { on: G - .715 * u });
  }

  function road(P, yH){
    const z0 = zAt(yH), zK = zAt(yH + st.H * (st.W > st.H ? .055 : .045)), wide = st.W * st.k(z0) * 1.6 + 400, sheet = (y, a, b, c, o) => st.put(rail("ground"), M.at(st.cx, y, a, wide, 1, b - a), c, { gloss: .02, cast: false, ...o });
    sheet(G - .6, zK, z0 + st.F * .4, rgb(P.walk), { kind: 14 }); sheet(G - .4, -st.F * .5, zK, rgb(P.road), { kind: 14 }); const h = st.unit * .055; st.put(m("box"), M.at(st.cx, G - h / 2, zK, wide * 2, h, h * 1.8), mix(rgb(P.walk), [1, 1, 1], .25), { gloss: .04 });
    const g = st.unit * .62, n = Math.ceil(wide / g) + 1; for(let i = 0; i < Math.min(70, n * 2); i++) st.put(m("box"), M.at(st.cx + wrap(i * g - roll, Math.min(70, n * 2) * g), G - .9, (zK + z0) / 2, st.unit * .012, .6, z0 - zK), mix(rgb(P.walk), [0, 0, 0], .16), { gloss: 0, cast: false });
    const mid = zAt(st.H * (st.W > st.H ? .995 : .985)), d = st.unit * 1.5, N = Math.min(40, Math.ceil(wide / d) * 2); for(let i = 0; i < N; i++) st.put(m("box"), M.at(st.cx + wrap(i * d - roll, N * d), G - .9, mid, d * .46, .8, st.unit * .085), [1, .96, .80], { gloss: 0, cast: false });
  }

  return {
    size(s){ st = s; seen = ""; },
    frame(s, dt){
      st = s; const P = HOURS[world.dataset.hour] || HOURS.morning, { W, H } = st, wide = W > H, first = world.querySelector(".house");
      st.F = Math.hypot(W, H) * .78; st.cx = W * .5; st.cy = H * (wide ? .30 : .335); G = H * 1.05; HZ = st.cy; if(seen !== W + "x" + H){ seen = W + "x" + H; plant(); }
      const yH = first ? st.rect(first).b : H * (wide ? .665 : .605), z = zAt(yH), k = st.k(z); if(first) st.unit = first.offsetWidth * k;
      st.sky = P.sky.map(rgb); st.stars = P.night ? 1 : 0; st.sunC = P.sunC; st.skyC = P.skyC; st.gndC = P.gndC; st.sun = [-.46, -.74, -.52]; st.fog = [...rgb(P.sky[2]), 1]; st.fogAt = [.13 / st.F, z + st.F * .8]; st.soft = 1.3;
      st.orb = wide ? [W * .90, H * .13, Math.min(W, H) * .055, 0] : [W * .82, H * .125, W * .060, 0]; st.orbC = rgb(P.orb); st.look = { c: [st.cx, G - st.unit * .6, z * .62], w: W * k * .62, h: st.F * 1.7, d: st.F * 4 }; st.ground = { a: rgb(P.ground[0]), b: rgb(P.ground[1]), track: [0, 1, 0, 0], roll, sea: 0 };
      /* the street goes by as the newest row of houses does */
      const row = [...world.querySelectorAll(".terrace")].pop(); if(row){ const at = st.rect(row).x * k; if(was && was.row === row && Math.abs(at - was.at) < W * k){ roll -= at - was.at; spin += (at - was.at) / (st.unit * .2); } was = { row, at }; }
      st.put(rail("ground"), M.at(st.cx, G, -st.F * .6, st.F * 60, 1, st.F * 60), [1, 1, 1], { kind: 1, gloss: .02, cast: false }); road(P, yH);
      for(const o of far){ const x = st.cx + wrap(o.at * o.wide - roll, o.wide), s = st.unit * (1.5 + o.s * .8); if(o.what === "tree"){ GROW.tree({ ...o, x, s, col: rgb(P.tree[o.c % 2]) }, G, st.F * 9); continue; }
        const w = s * (.8 + o.n * .5), h = s * (.75 + o.r * .7), c = mix(BRICK[o.c % BRICK.length], rgb(P.sky[2]), .22); st.put(m("box"), M.at(x, G - h / 2, o.z, w, h, w * .6), c, { gloss: .02 }); if(o.c % 2) st.put(rail("gable"), M.at(x, G - h, o.z, w * .52, w * .36, w * .32), mix(TILE[o.c % 3], rgb(P.sky[2]), .2)); for(let i = 0; i < 6; i++) st.put(m("box"), M.at(x + (i % 3 - 1) * w * .28, G - h * (.35 + (i / 3 | 0) * .36), o.z - w * .305, w * .14, h * .15, 3), P.night || i % 4 === 0 ? rgb("#ffdf8a") : rgb("#b9d3e2"), { glow: P.night ? .7 : 0, gloss: .4 }); }
      for(const el of world.querySelectorAll(".house")) house(el, P);
      /* a tree and a lamp where the houses end */
      for(const r of world.querySelectorAll(".terrace")){ const q = st.rect(r), T = { n: .4, c: 1, r: .5, col: rgb(P.tree[1]), s: st.unit * 1.5 }; if(q.x > W * 1.2 || q.x + q.w < -W * .2) continue; for(const [x, e] of [[q.x, -1], [q.x + q.w, 1]]){ const X = st.wx(x, z) + e * st.unit * .62; GROW.tree({ ...T, x: X, z: z + st.unit * .1 }, G, st.F * 9); GROW.bush({ ...T, x: X + e * st.unit * .9, z, s: st.unit * 1.3, n: .9 }, G); } }

      const rv = world.querySelector(".rv"); if(rv){
        const r = st.rect(rv), zt = zAt(r.b), u = r.w * st.k(zt) / 2.02, x = st.wx(r.cx, zt); if(tank != null) spin += (tank - x) / (u * .15); const moved = tank == null ? 0 : Math.abs(tank - x) + (was ? 0 : 0); tank = x; bob = bob * .9 + Math.min(1, moved / (u * .02)) * .1;
        const shake = st.calm ? 0 : Math.sin(st.t * 21) * .010 * bob, hop = rv._hop && !st.calm ? clamp((performance.now() - rv._hop) / 520, 0, 1) : 1, up = hop < 1 ? Math.sin(hop * 3.14) * .07 : 0;
        thing("tank", chain(M.at(x, G - (up + Math.abs(shake)) * u, zt), M.rz(shake * .5 - (hop < 1 ? Math.sin(hop * 6.28) * .03 : 0)), M.at(0, 0, 0, u)), { turn: spin, flag: rv.dataset.flag ? rgb(rv.dataset.flag) : null }); st.touch(x, G - 2, zt, u * 1.02, .42);
      }
      const pk = world.querySelector(".pushka"); if(pk){ const r = st.rect(pk), zp = zAt(r.b), s = r.h * st.k(zp), hop = pk._hop && !st.calm ? clamp((performance.now() - pk._hop) / 500, 0, 1) : 1; thing("pushka", chain(M.at(st.wx(r.cx, zp), G - (hop < 1 ? Math.sin(hop * 3.14) * .10 * s : 0), zp), M.at(0, 0, 0, s * (1 + (hop < 1 ? Math.sin(hop * 9) * .05 : 0)), s, s)), { coin: 1 }); st.touch(st.wx(r.cx, zp), G - 2, zp, s * .5, .45); }
      for(const c of world.querySelectorAll(".coin")){ const r = st.rect(c), zc = zAt(H * .80), s = r.w * st.k(zc); if(r.w > 2) build(chain(M.at(st.wx(r.cx, zc), st.wy(r.cy, zc), zc), M.ry(st.calm ? .5 : st.t * 2.6), M.rx(H2)))("coin", M.at(0, 0, 0, s * .5), GOLD, METAL); st.puff(st.wx(r.cx, zc), st.wy(r.cy, zc), zc + 2, s * .9, [1, .95, .55], .6, 3); }
      for(const p of world.querySelectorAll(".choice .pic,.gift .pic")){ const z = st.F * .10; pictured(st, thing, p, z, true); }
      for(const d of world.querySelectorAll(".duck")){ const r = st.rect(d), zd = zAt(r.b), s = r.h * st.k(zd) * .9, w = st.calm ? 0 : Math.sin(st.t * 12 + r.w) * .05, hop = d._hop && !st.calm ? clamp((performance.now() - d._hop) / 420, 0, 1) : 1; duck(st.wx(r.cx, zd), G - (hop < 1 ? Math.sin(hop * 3.14) * s * .5 : 0), zd, s, w + 3.4); }
      for(const c of [[.16, .11, 1], [.62, .07, .7]]){ const z = st.F * 5, k = W * .15 * c[2] * st.k(z) * (wide ? .7 : 1.2), x = st.wx(W * c[0], z) + (st.calm ? 0 : Math.sin(st.t * .05 + c[0] * 9) * k * .5), y = st.wy(H * c[1], z); for(const [a, b, q] of [[-.36, .06, .20], [-.13, -.10, .28], [.14, -.03, .24], [.36, .08, .17], [.02, .10, .24]]) st.put(rail("cloud"), M.at(x + a * k, y + b * k, z + q * k * .3, q * k, q * k * .82, q * k * .8), P.night ? [.62, .60, .86] : [1, 1, 1], { gloss: 0, glow: .34, cast: false }); }
      /* it snows behind the houses and over the road, but never in front of a window: a flake beside a letter is one dot too many */
      const homes = world.querySelector(".terrace"), low = homes ? homes.offsetTop + homes.offsetHeight : 0;
      if(P.snow && !st.calm) for(let i = 0; i < 60; i++){ const q = dice(i + 3), z = st.F * (.05 + q() * 2.4), k = st.k(z), wide = W * k * 1.1, x = q(), down = (q() + st.t * (.07 + q() * .04)) % 1; if(z < zAt(low) + st.unit && down * H < low) continue; st.puff(st.cx + wrap(x * wide - roll * .3 + Math.sin(st.t * .9 + i) * 20 * k, wide), st.wy(0, z) + down * H * k, z, (1.6 + q() * 2.2) * Math.sqrt(k) * 1.4, [1, 1, 1], .95, 2); }
      if(tell.frame) tell.frame(st);
    }
  };
}
