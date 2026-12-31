/* The bubble screen in real 3D.
 *
 * Only the drawing lives here. Where the bubbles are, what a finger hits, what
 * she says and what he learns are all still pop.js: every bubble is the same
 * button it always was, made see-through, with this drawn underneath it.
 *
 * We are on the pavement in front of 770. The place itself is a picture (art/street-*.webp), taken of the
 * same solid things the rest of the game is made of by tools/street.mjs, and softened, so that it stays
 * behind and the bubbles bend it. Bubbles float exactly at the glass, one unit to a pixel, so a letter is
 * always where the finger lands, and the street drifts a little behind them. (Until 31 December 2026
 * all this was under water, with a fish.)
 *
 * Two rules:
 *   A letter never turns, tips or leans. It has thickness and it catches the
 *   light, but it faces him. Turned round, one Hebrew letter can be another, and that is the very
 *   thing he is learning to tell apart.
 *   Nobody is out there but the dove, and no writing but the number on the house.
 *
 * No library. WebGL 2 comes with the phone. Without it, or if the phone turns
 * out to be too slow, the flat screen is still there and takes over.
 */

import { people } from "./stage.js";
import { ink, inBubble } from "./art.js";

/* ---------- shaders ---------- */

const HEAD = `#version 300 es
precision highp float; precision highp sampler2D;
uniform vec2 uRes;      /* the screen, in css pixels */
uniform float uPx;      /* device pixels to a css pixel */
uniform vec3 uCam;      /* eye x, eye y, distance to the glass */
uniform float uT, uFloor, uUnit;
`;

const NOISE = `
vec2 here(){ return vec2(gl_FragCoord.x, uRes.y * uPx - gl_FragCoord.y) / uPx; }
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
`;

const FULL = `#version 300 es
in vec2 aP; void main(){ gl_Position = vec4(aP, 0., 1.); }`;

/* the street, a little pale so that every letter stands out from it, and the sun coming down over the houses */
const STREET = HEAD + NOISE + `
out vec4 o;
uniform sampler2D uBack; uniform vec4 uFit;       /* how much of the picture is seen, and from where */
void main(){
  vec2 q = here(), u = q / uRes, drift = vec2(uCam.x - uRes.x * .5, 0.) * mix(.18, .55, smoothstep(.5, 1., u.y)) / uRes;
  vec3 c = texture(uBack, (u + drift) * uFit.xy + uFit.zw).rgb;
  c = mix(c, vec3(.95, .975, 1.), .17);
  vec2 s = q / uRes.y - vec2(.92 * uRes.x / uRes.y, -.35);
  float a = atan(s.x, s.y) * 9., ray = noise(vec2(a * 1.3 + uT * .06, uT * .04)) * noise(vec2(a * 3.1 - uT * .04, 3.));
  c += vec3(1., .95, .78) * smoothstep(.24, .85, ray) * .20 * smoothstep(.95, .0, u.y);
  o = vec4(c, 1.);
}`;

/* one square, put anywhere: shadows, bubbles, drops, letters and the bird */
const QUAD_V = HEAD + `
in vec2 aP; out vec2 vU; uniform vec4 uAt;    /* x, y, half width, half height */
void main(){
  vU = aP; vec2 s = uAt.xy + aP * uAt.zw;
  gl_Position = vec4((s / uRes * 2. - 1.) * vec2(1., -1.), 0., 1.);
}`;

const SHADOW_F = HEAD + `
in vec2 vU; out vec4 o; uniform float uA;
void main(){ float l = dot(vU, vU); o = vec4(.10, .20, .30, uA * exp(-l * 4.) * step(l, 1.)); }`;

/* The letter: a flat shape with a distance to its own edge, which is enough to
   round the edge off, give it thickness and light it. It has no turn to give it. */
const GLYPH = `
uniform sampler2D uGlyph;
uniform float uSize;        /* the letter's box, against the bubble */
uniform vec2 uLean;         /* where its back is: towards the vanishing point */
uniform float uHue, uInk;
vec3 hsl(float h, float s, float l){
  vec3 k = clamp(abs(mod(h / 60. + vec3(0., 4., 2.), 6.) - 3.) - 1., 0., 1.);
  return l + s * (k - .5) * (1. - abs(2. * l - 1.));
}
float edge(vec2 u){ vec2 t = u / uSize * .5 + .5; return all(lessThan(abs(t - .5), vec2(.5))) ? texture(uGlyph, t).r : -1.; }
vec4 letter(vec2 u, float soft){
  float face = edge(u), side = -1., deep = 0.;
  for(int i = 1; i <= 10; i++){
    float k = float(i) / 10., e = edge(u - uLean * k);
    if(e > side){ side = e; deep = k; }
  }
  float aFace = smoothstep(-soft, soft, face), aSide = smoothstep(-soft, soft, side);
  const float e = .03;
  vec2 g = vec2(edge(u + vec2(e, 0.)) - edge(u - vec2(e, 0.)), edge(u + vec2(0., e)) - edge(u - vec2(0., e)));
  float round_ = 1. - smoothstep(0., .34, face);
  vec3 n = normalize(vec3(-g * round_ * 3.4, 1.));
  vec3 L = normalize(vec3(-.5, -.72, .62));
  float lit = dot(n, L), shine = pow(max(dot(reflect(-L, n), vec3(0., 0., 1.)), 0.), 22.);
  vec3 ink = mix(vec3(.065, .17, .24), hsl(uHue, .55, .24), .45);
  vec3 top = ink * (.62 + .75 * max(lit, 0.)) + vec3(.55, .66, .72) * shine * round_ + vec3(.20, .27, .32) * max(lit - .62, 0.) * round_ * 1.4;
  vec3 flank = hsl(uHue, .58, .56) * (1.06 - .30 * deep);        /* paler than the face, so the face is what he reads */
  return vec4(mix(flank, top, aFace), max(aFace, aSide));
}`;

const BUBBLE_F = HEAD + GLYPH + `
in vec2 vU; out vec4 o;
uniform sampler2D uScene;
uniform vec4 uAt;
uniform float uA, uSeed, uPop, uMilk, uMini, uOnly;
float hash(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float wave(float a, float k){ float x = a * k / 6.2832, i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(hash(mod(i, k)), hash(mod(i + 1., k)), f); }
void main(){
  vec2 u = vU * 1.12;
  float px = 1.12 / (uAt.z * uPx);
  if(uOnly > .5){                       /* a letter by itself, sailing at him */
    vec4 g = letter(u, px * 3.);
    float glow = smoothstep(-.55, .1, edge(u)) * .75;
    o = vec4(mix(vec3(1.), g.rgb, g.a), max(g.a, glow * (1. - g.a)) * uA); return;
  }
  float a = atan(u.y, u.x);
  float skin = 1. + .010 * sin(a * 3. + uT * 1.7 + uSeed) + .007 * sin(a * 5. - uT * 1.3 + uSeed * 2.);
  float l = length(u) / skin;
  if(l > 1.02) discard;
  float in_ = 1. - smoothstep(1. - px * 2.2, 1., l), z = sqrt(max(0., 1. - l * l));
  vec3 n = vec3(u / skin, z);
  float rim = pow(1. - z, 2.2);
  vec2 q = uAt.xy + vU * uAt.zw;
  if(uMini > .5){
    float hi = smoothstep(.34, .0, length(u - vec2(-.36, -.40)));
    o = vec4(vec3(.93, .99, 1.), uA * in_ * min(1., rim * .75 + .10 + hi)); return;
  }
  /* what is behind it, bent: hardly at all in the middle, right round at the edge */
  vec2 b = q - u * uAt.z * (.10 + .95 * pow(l, 5.));
  vec3 back = textureLod(uScene, vec2(b.x, uRes.y - b.y) / uRes, 1. + 2.2 * uMilk).rgb;
  vec3 pale = hsl(uHue, .88, .87), mid = hsl(uHue, .80, .70), dark = hsl(uHue, .62, .47);
  float lit = dot(n, normalize(vec3(-.48, -.66, .58)));
  vec3 body = mix(mid, pale, smoothstep(-.35, .85, lit));
  vec3 c = mix(back, body, mix(.40, .87, uMilk) + rim * .10);
  c = mix(c, dark, smoothstep(.35, -.75, lit) * .42);                           /* the side away from the sun */
  float film = noiseless(n, a);
  c += (.5 + .5 * cos(6.2832 * (film + vec3(0., .33, .67)))) * rim * .30;       /* soap colours, at the rim only */
  c += pale * smoothstep(.70, .97, l) * smoothstep(-.1, .9, dot(normalize(u), vec2(.55, .83))) * .55;   /* light gathered at the far side */
  /* the letter sits in the middle of it, with a little daylight round it */
  float solid = 0.;
  if(uInk > .003){
    vec4 g = letter(u, px * 3.);
    c = mix(c, vec3(1.), smoothstep(-.42, .05, edge(u)) * .50 * uInk);
    c = mix(c, c * vec3(.70, .76, .82), smoothstep(-.20, .10, edge(u - vec2(.07, .13))) * .55 * uInk);
    c = mix(c, g.rgb, g.a * uInk); solid = g.a * uInk;
  }
  /* and the glass is in front of the letter: a window, curved the way the bubble is */
  float round_ = atan(u.y, u.x) + 2.28, out_ = l - .80;          /* measured round the rim, so it bends with it */
  vec2 w = abs(vec2(round_ * .80, out_)) - vec2(.26, .035);
  float win = 1. - smoothstep(-.012, .062, length(max(w, 0.)) - .035);
  c = mix(c, vec3(1.), win * .90);
  float dot_ = length(vec2((round_ - .56) * .80, out_));
  c = mix(c, vec3(1.), (1. - smoothstep(.030, .075, dot_)) * .85);
  c += pow(max(dot(n, normalize(vec3(.50, .60, .62))), 0.), 60.) * .55;
  c = mix(c, vec3(1.), pow(l, 14.) * .55);
  float al = in_ * max(solid, 1. - .20 * uInk * (1. - rim));      /* a bird behind it can just be seen */
  if(uPop > 0.){                       /* the skin tears and runs back to nothing */
    float torn = wave(a + uSeed, 17.) * .55 + wave(a - uSeed, 31.) * .45, hole = .25 + uPop * .95;
    al *= smoothstep(hole - .16, hole + .10, l) * smoothstep(uPop - .25, uPop + .02, torn + .12) * (1. - uPop * .4);
    c = mix(c, vec3(1.), .30 + .45 * uPop);
  }
  o = vec4(c, al * uA);
}`.replace("void main(){", `float noiseless(vec3 n, float a){ return n.z * 1.6 + .13 * sin(a * 2. + uT * .6 + uSeed) + .09 * sin(n.y * 7. - uT * .8); }
void main(){`);

/* The dove. Smooth lumps melted together, looked at straight on, so it can turn
   right round in the air. Round, soft, no claws. */
const BIRD_F = HEAD + `
in vec2 vU; out vec4 o;
uniform vec4 uAt, uLook;     /* look x, look y, eyelid, pleased */
uniform vec3 uTurn;          /* round, tipped, where its wings are in their beat */
float ell(vec3 p, vec3 r){ float a = length(p / r), b = length(p / (r * r)); return a * (a - 1.) / b; }
float melt(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
vec3 bend(vec3 p){ return p; }
const vec3 EYE = vec3(.655, .345, .150);
/* x: how far, y: 0 body, 1 wing or tail, 2 eye, 3 beak */
vec2 map(vec3 w){
  vec3 p = w, m = vec3(p.xy, abs(p.z)), q = p; q.xy = rot(-.22) * q.xy;
  float body = ell(q - vec3(.02, -.03, 0.), vec3(.54, .31, .28));
  body = melt(body, ell(p - vec3(.27, .06, 0.), vec3(.27, .30, .25)), .16);
  body = melt(body, length(p - vec3(.56, .29, 0.)) - .235, .20);
  /* the tail, open like a fan */
  q = m - vec3(-.60, -.09, 0.); q.xy = rot(-.16) * q.xy; float side = q.z; q.xz = rot(.30) * q.xz;
  float wing = ell(q - vec3(-.14, 0., .03), vec3(.38, .075, .15));
  /* the wings, from the shoulder: they beat, and the tips come after */
  float beat = sin(uTurn.z) * .58 + .62;
  q = m - vec3(.05, .10, .17); q.yz = rot(-beat) * q.yz; q.y -= sin(uTurn.z - .9) * .16 * q.z * q.z * 1.6; q.xz = rot(-.16) * q.xz;
  float w1 = ell(q - vec3(-.04, 0., .34), vec3(.29, .060, .46)); q.xz = rot(.34) * q.xz; w1 = melt(w1, ell(q - vec3(-.15, -.005, .42), vec3(.24, .048, .42)), .08);
  wing = min(wing, w1);
  float eye = length(m - EYE) - .098, beak = ell(p - vec3(.80, .255, 0.), vec3(.115, .052, .055));
  float skin = melt(body, wing, .06); vec2 r = vec2(skin, wing < body ? 1. : 0.);
  if(beak < r.x) r = vec2(beak, 3.); if(eye < r.x) r = vec2(eye, 2.); return r;
}
void main(){
  vec2 u = vec2(vU.x, -vU.y) * 1.45;
  u = rot(-uTurn.y) * u;
  float c = cos(uTurn.x), s = sin(uTurn.x), px = 1.45 / (uAt.z * uPx);
  /* into the bird's own space: x to its nose, y up, z out of its side */
  vec3 ro = vec3(u.x * c + 2. * s, u.y, u.x * s - 2. * c), rd = vec3(-s, 0., c);
  float t = .7, near = 1., nearT = 2.; vec2 h; bool hit = false;
  for(int i = 0; i < 44; i++){
    h = map(ro + rd * t);
    if(h.x < near){ near = h.x; nearT = t; }
    if(h.x < .0025){ hit = true; break; }
    t += h.x * .88;
    if(t > 3.4) break;
  }
  if(!hit && near > px * 1.3) discard;
  if(!hit){ t = nearT; h = map(ro + rd * t); }           /* just past the edge: shade the place it nearly touched */
  vec3 p = ro + rd * t;
  const vec2 e = vec2(1., -1.) * .0035;
  vec3 n = normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x + e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x);
  /* light belongs to the sky, not to the bird: turn the normal back */
  vec3 w = vec3(n.x * c + n.z * s, n.y, n.x * s - n.z * c);       /* z towards him */
  vec3 L = normalize(vec3(-.45, .78, .52));
  vec3 b = bend(p), m = vec3(b.xy, abs(b.z)), col;
  float gloss = .35;
  if(h.y > 2.5){ col = mix(vec3(1., .58, .20), vec3(.86, .38, .12), smoothstep(.012, .0, abs(p.y - .252))); gloss = .5; }
  else if(h.y > 1.5){
    vec3 k = normalize(m - EYE);
    vec3 at = normalize(vec3(.42 + .42 * uLook.x, .02 + .42 * uLook.y, .86));
    float d = dot(k, at);
    col = mix(vec3(1.), vec3(.13, .09, .08), smoothstep(.80, .835, d));
    col = mix(col, vec3(1.), smoothstep(.972, .982, dot(k, normalize(at + vec3(.10, .26, .0)))));
    float lid = smoothstep(-.03, .03, k.y - (1. - 2.1 * uLook.z));
    col = mix(col, vec3(.90, .93, .97), lid); gloss = 1.;
  } else {
    /* white, a little blue underneath and at the ends of its feathers */
    col = mix(vec3(.86, .90, .97), vec3(1.), smoothstep(-.30, .20, b.y));
    if(h.y > .5){ float far_ = b.x < -.55 ? smoothstep(-.55, -1.1, b.x) : smoothstep(.35, .95, length(m.yz)); col = mix(col, vec3(.70, .80, .95), far_ * .75); col *= 1. - .07 * smoothstep(.55, .95, sin((b.x < -.55 ? atan(b.z, b.x + .45) * 16. : b.x * 26.))); }
    col = mix(col, vec3(1., .66, .58), .60 * smoothstep(.12, .02, length(m - vec3(.66, .205, .205))) * step(h.y, .5));      /* a cheek */
    gloss = .18;
  }
  float sun = max(dot(w, L), 0.), wrap = max(dot(w, L) * .5 + .5, 0.);
  vec3 lit = col * (vec3(.52, .57, .64) * (.78 + .22 * w.y) + vec3(.72, .67, .58) * wrap * .62 + vec3(.24, .21, .15) * sun);
  lit += col * vec3(.30, .22, .10) * max(-w.y, 0.);
  lit += vec3(1.) * pow(max(dot(reflect(-L, w), vec3(0., 0., 1.)), 0.), 34.) * gloss;
  lit += vec3(.62, .80, 1.) * pow(1. - max(w.z, 0.), 3.) * .20;
  o = vec4(lit, hit ? 1. : 1. - near / (px * 1.3));
}`;

const COPY_F = `#version 300 es
precision mediump float; uniform sampler2D uScene; uniform vec2 uDev; out vec4 o;
void main(){ o = vec4(texture(uScene, gl_FragCoord.xy / uDev).rgb, 1.); }`;

function dice(seed){ return () => ((seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296; }

/* ---------- letters, as the distance to their own edge ---------- */

const G = 128, BOX = 1.62, SIZE = 1.16;           /* texture size; the box, in letter heights and in bubbles */
function edgeOf(ch){
  const S = 256, c = document.createElement("canvas"); c.width = c.height = S;
  const x = c.getContext("2d", { willReadFrequently: true });
  /* with its nekudah or without, as big as goes in the bubble, exactly as on the flat one (art.js). SIZE: how many bubbles across the box is */
  const p = inBubble(ch), k = S / 2 / SIZE / 100; x.setTransform(k * p.u, 0, 0, k * p.u, S / 2 + p.x * k, S / 2 + p.y * k); ink(x, ch, true, 0, true); x.setTransform(1, 0, 0, 1, 0, 0);
  const a = x.getImageData(0, 0, S, S).data, INF = 1e9;
  const far = want => {
    const d = new Float64Array(S * S), f = new Float64Array(S), v = new Int32Array(S), z = new Float64Array(S + 1);
    for(let i = 0; i < S * S; i++) d[i] = (a[i * 4 + 3] > 127) === want ? 0 : INF;
    const line = (o, st) => {
      for(let i = 0; i < S; i++) f[i] = d[o + i * st];
      let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
      for(let q = 1; q < S; q++){
        let s;
        do { s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); } while(s <= z[k] && --k > -1);
        k++; v[k] = q; z[k] = s; z[k + 1] = INF;
      }
      k = 0;
      for(let q = 0; q < S; q++){ while(z[k + 1] < q) k++; d[o + q * st] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
    };
    for(let i = 0; i < S; i++) line(i, S);
    for(let i = 0; i < S; i++) line(i * S, 1);
    return d;
  };
  const inside = far(false), outside = far(true), out = new Float32Array(G * G), n = S / G;
  for(let j = 0; j < G; j++) for(let i = 0; i < G; i++){
    let s = 0;
    for(let q = 0; q < n; q++) for(let p = 0; p < n; p++){ const k = (j * n + q) * S + i * n + p; s += Math.sqrt(inside[k]) - Math.sqrt(outside[k]); }
    out[j * G + i] = Math.max(-1, Math.min(1, s / (n * n) / 26));
  }
  return out;
}

/* ---------- the screen ---------- */

let only = null;                       /* one per visit: a phone allows few of these */

/* Resolves to the screen, or to null if this phone cannot. */
export function makeDeep(){
  if(!only) only = start().catch(e => { console.warn("3D is off:", e && e.message || e); return null; });
  return only;
}

async function start(){
  const canvas = document.createElement("canvas");
  canvas.className = "deep3d"; canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
  if(!gl) throw new Error("no WebGL 2");

  const program = (vs, fs) => {
    const p = gl.createProgram();
    for(const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]){
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
      if(!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
    }
    ["aPos", "aNor", "aCol", "aBend"].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.bindAttribLocation(p, 0, "aP");
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for(let i = 0; i < n; i++){ const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  };
  const P = { bed: program(FULL, STREET), shadow: program(QUAD_V, SHADOW_F),
              bubble: program(QUAD_V, BUBBLE_F), bird: program(QUAD_V, BIRD_F), copy: program(FULL, COPY_F) };

  const quad = gl.createVertexArray(), qb = gl.createBuffer();
  gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, qb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  /* the street: one picture for a screen held upright and one for a screen on its side. Whichever is needed, and the other one once he turns it */
  const back = gl.createTexture(), PLACES = ["tall", "wide"]; let shown = "", asked_ = "", size_ = [1, 1];
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, back); for(const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.activeTexture(gl.TEXTURE0);
  async function street(which){
    if(asked_ === which) return; asked_ = which; const im = new Image(); im.src = `art/street-${which}.webp`; await im.decode(); if(asked_ !== which) return;
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, back); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.activeTexture(gl.TEXTURE0); shown = which; size_ = [im.naturalWidth, im.naturalHeight];
  }
  await street(PLACES[+(innerWidth > innerHeight)]);

  /* The one he has found is the same solid friend he knows from the train, so it is drawn
     by the same hand. It throws no shadow of its own; the pavement gets one instead. */
  const who = people(gl, program), noShade = new Float32Array([0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,5,1]), noShadow = gl.createTexture();
  gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, noShadow); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 1, 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.activeTexture(gl.TEXTURE0);

  const scene = gl.createTexture(), soft = gl.createFramebuffer(), sharp = gl.createFramebuffer();
  const colour = gl.createRenderbuffer();
  const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));

  const glyphs = new Map();
  function glyph(ch){
    let t = glyphs.get(ch);
    if(!t){
      t = gl.createTexture(); glyphs.set(ch, t);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, G, G, 0, gl.RED, gl.FLOAT, ch ? edgeOf(ch) : new Float32Array(G * G).fill(-1));
      for(const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
      for(const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    }
    return t;
  }

  let sw = 0, sh = 0, spx = 1, fine = 1;     /* the street's own size, a little softer than the bubbles: far less work, and the letters stand out */
  let W = 0, H = 0, px = 0, F = 1, floor = 0, unit = 1, cap = 2, lost = false;
  let t = 40, eye = 0, want = 0, yaw = .42, tail = 0, slow = 0, seen = 0;
  let pops = [], drops = [], queue = [];
  const r = dice(3), specks = Array.from({ length: 16 }, () => ({ x: r(), y: r(), d: .5 + r() * 1.9, s: .05 + r() * .09, v: .5 + r() * .5 }));
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); lost = true; only = null; });

  function size(host){
    const w = host.clientWidth, h = host.clientHeight, p = Math.min(cap, window.devicePixelRatio || 1);
    if(w < 10 || h < 10) return false;
    if(w === W && h === H && p === px) return true;
    W = w; H = h; px = p;
    canvas.width = Math.round(W * px); canvas.height = Math.round(H * px);
    spx = Math.max(Math.min(1, px), px * .66); sw = Math.round(W * spx); sh = Math.round(H * spx);
    F = H * 1.05 + W * .22; floor = H * 1.045; unit = Math.min(W, H * 1.15) / 10;
street(PLACES[+(W > H)]).catch(() => {});
    gl.bindTexture(gl.TEXTURE_2D, scene);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, sw, sh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for(const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, sharp);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, scene, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, soft);
    gl.bindRenderbuffer(gl.RENDERBUFFER, colour); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, sw, sh);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, colour);
    return true;
  }

  let now = null;
  const cam = () => [W / 2 + eye, H * .36 + Math.sin(t * .21) * H * .012, F];
  function use(prog){
    now = prog; gl.useProgram(prog.p); const u = prog.u, c = cam();
    u.uRes && gl.uniform2f(u.uRes, W, H); u.uPx && gl.uniform1f(u.uPx, fine); u.uCam && gl.uniform3f(u.uCam, ...c);
    u.uT && gl.uniform1f(u.uT, t); u.uFloor && gl.uniform1f(u.uFloor, floor); u.uUnit && gl.uniform1f(u.uUnit, unit);
    u.uScene && gl.uniform1i(u.uScene, 0); u.uGlyph && gl.uniform1i(u.uGlyph, 1);
  }
  const f1 = (n, v) => now.u[n] && gl.uniform1f(now.u[n], v);
  const at = (x, y, rx, ry) => { gl.uniform4f(now.u.uAt, x, y, rx, ry); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };

  /* how thick a letter looks from here: its back leans to the vanishing point,
     and always a little downwards so the ones in the middle are solid too */
  function lean(x, y){
    const c = cam(), k = 1.05 / F;
    gl.uniform2f(now.u.uLean, Math.max(-.075, Math.min(.075, (c[0] - x) * k * .24)), .070 + Math.max(-.025, Math.min(.025, (c[1] - y) * k * .12)));
  }
  function bubble(b){
    f1("uMini", 0); f1("uOnly", 0); f1("uA", 1); f1("uHue", b.hue); f1("uSeed", b.wob); f1("uPop", b.pop || 0);
    f1("uInk", b.ink); f1("uMilk", .35 + .65 * b.ink); f1("uSize", SIZE);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, glyph(b.ink ? b.shown : ""));
    lean(b.x, b.y);
    at(b.x, b.y, b.r * b.sx * 1.12, b.r * b.sy * 1.12);
  }
  const mini = (x, y, s, a) => { f1("uMini", 1); f1("uOnly", 0); f1("uA", a); f1("uSeed", x); at(x, y, s, s); };

  function fly(bird, dt){
    const turn = bird.dir > 0 ? .42 : Math.PI - .42;            /* half turned to him, always */
    yaw += (turn - yaw) * (dt ? Math.min(1, dt * 4.2) : 1);
    tail += dt * (bird.happy > 0 ? 17 : 9);
    use(P.bird);
    gl.uniform4f(P.bird.u.uLook, bird.look[0], -bird.look[1], bird.lid, Math.min(1, bird.happy * 2));
    gl.uniform3f(P.bird.u.uTurn, yaw, bird.tilt, tail);
    at(bird.x, bird.y, 62 * bird.k * 1.45, 62 * bird.k * 1.45);
  }

  function meetings(list, dt, calm){
    const c = cam(), see = { F, cx: c[0], cy: c[1], px }, clock = { t, dt, calm, touched: null };
    for(const { svg, r, pic } of list){
      if(r.w < 4) continue; const all = [who.pose(svg, r, r.x, r.y, 1, 0, clock, { free: 1, gaze: [0, .1] })];
      if(pic && pic.w > 4) all.push(who.pictured(pic.src ? who.photo(pic.src) : pic.svg ? who.drawing("w" + pic.svg.length, pic.svg, -24) : who.emoji(pic.text), pic.cx, pic.cy, 0, pic.w / 100));
      use(who.P); who.ready(who.P); const f = (n, ...v) => who.P.u[n] && gl["uniform" + v.length + "f"](who.P.u[n], ...v);
      f("uCast", 0); f("uSun", -.42, -.76, -.50); f("uSunC", 1.0, 1.0, .94); f("uSkyC", .58, .70, .78); f("uGndC", .34, .46, .48); f("uFog", 1, 1, 1, 0); f("uFogAt", 0, 0); f("uSoft", 0);
      gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, noShadow); gl.uniform1i(who.P.u.uShadow, 8); gl.uniformMatrix4fv(who.P.u.uShade, false, noShade);
      for(const one of all) if(one) who.draw(one, f, false, see);
    }
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, glyph("")); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, scene);
  }

  /* items: pop.js's own bubbles. bird: where he is and what he is looking at. */
  function draw(host, items, bird, dt, shake, found = [], calm = false){
    if(lost) return false;
    if(!size(host)) return true;
    t += dt; seen += dt;
    eye += ((want + Math.sin(t * .17) * .055) * W - eye) * Math.min(1, dt * 1.6);
    want *= Math.exp(-dt * .5);
    if(queue.length) glyph(queue.pop());

    for(const b of items){                                     /* a letter fading off a bubble */
      if(b.ch){ b.shown = b.ch; b.ink = 1; }
      else b.ink = dt ? Math.max(0, (b.ink || 0) - dt * 3.4) : 0;
    }

    /* ---- the street, off to one side, so the bubbles can bend it ---- */
    gl.bindFramebuffer(gl.FRAMEBUFFER, soft); gl.viewport(0, 0, sw, sh); fine = spx;
    gl.disable(gl.BLEND); gl.bindVertexArray(quad); use(P.bed);
    /* it covers the whole screen, from its bottom edge up, with a little to spare at the sides to drift in */
    { const a = W / H, b = size_[0] / size_[1], x = (a < b ? a / b : 1) * .92, y = (a < b ? 1 : b / a) * .92; gl.uniform4f(P.bed.u.uFit, x, y, (1 - x) / 2, 1 - y); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, back); gl.uniform1i(P.bed.u.uBack, 2); gl.activeTexture(gl.TEXTURE0); }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    const c = cam();
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE); use(P.shadow);
    const below = (x, y, size, a) => {
      const d = F * .10, k = F / (F + d), low = Math.max(0, Math.min(1, y / H));
      f1("uA", a * low * low); at(c[0] + (x - c[0]) * k, c[1] + (floor - c[1]) * k, size * (1.5 - .4 * low), size * .26);
    };
    for(const b of items) below(b.x, b.y, b.r, .30);
    if(bird) below(bird.x, bird.y + H * .1, 80 * bird.k, .55);
    for(const { r } of found) below(r.cx, r.y + r.h, r.w * .62, .9);
    use(P.bubble);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, glyph(""));
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null);
    for(const s of specks){
      const k = 1 / (1 + s.d), y = 1 - ((s.y + t * .035 * s.v) % 1);
      mini(c[0] + (s.x * 2.4 - .7 - .5) * W * k + Math.sin(t * s.v + s.x * 9) * 5, c[1] + (y * 1.5 - .5) * H * k + H * .1, s.s * unit * k * 4, .55 * k + .12);
    }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, soft); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, sharp);
    gl.blitFramebuffer(0, 0, sw, sh, 0, 0, sw, sh, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, scene); gl.generateMipmap(gl.TEXTURE_2D);

    /* ---- the glass ---- */
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); fine = px; gl.disable(gl.BLEND);
    use(P.copy); gl.uniform2f(P.copy.u.uDev, canvas.width, canvas.height); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND);
    use(P.bubble);
    /* Clear bubbles, then the bird, then the letters. It may fly past behind a
       letter, but nothing out there ever covers one. */
    const shaken = b => ({ ...b, x: b.x + shake[0], y: b.y + shake[1] });
    for(const b of items) if(!b.ink) bubble(shaken(b));
    if(bird) fly(bird, dt);
    use(P.bubble);
    for(const b of items) if(b.ink) bubble(shaken(b));
    pops = pops.filter(b => (b.pop += dt / .24) < 1);
    for(const b of pops) bubble({ ...b, r: b.r * (1 + .22 * b.pop), ink: 0 });
    drops = drops.filter(d => (d.age += dt) < d.life);
    for(const d of drops){
      const slowed = Math.exp(-dt * 3.2);
      d.vx *= slowed; d.vy = d.vy * slowed - 60 * dt; d.vz *= slowed;
      d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      const near = F / Math.max(F * .35, F - d.z);
      mini(c[0] + (d.x - c[0]) * near, c[1] + (d.y - c[1]) * near, d.s * near, Math.min(1, (d.life - d.age) * 4));
    }
    if(found.length) meetings(found, dt, calm);
    /* Too much for this phone: fewer pixels first, and after that the flat screen.
       Thirty a second is not too slow: that is all an iPhone gives anybody while it
       is saving its battery. */
    if(dt && seen > 1.5){
      slow = slow * .97 + (dt > .042 ? .03 : 0);
      if(slow > .5){
        if(cap <= 1) return false;
        cap = Math.max(1, Math.min(cap, window.devicePixelRatio || 1) - .5); slow = 0; seen = 0;
      }
    }
    return true;
  }

  return {
    canvas, draw,
    ready: letters => { queue = [...letters]; },           /* one a frame, so nothing stutters */
    look: x => { want = Math.max(-.07, Math.min(.07, (x / Math.max(1, W) - .5) * .16)); },
    burst(b, big){
      pops.push({ ...b, pop: .001 });
      for(let i = big ? 26 : 13; i--;){
        const a = Math.random() * 6.283, up = Math.random() * 2 - 1, v = b.r * (2.2 + Math.random() * (big ? 5 : 3)), q = Math.sqrt(1 - up * up);
        drops.push({ x: b.x + Math.cos(a) * b.r * .7, y: b.y + Math.sin(a) * b.r * .7, z: 0, vx: Math.cos(a) * q * v, vy: Math.sin(a) * q * v, vz: up * v * 1.6,
                     s: b.r * (.07 + Math.random() * .13), age: 0, life: .55 + Math.random() * .7 });
      }
    },
    clear(){ pops = []; drops = []; slow = 0; seen = 0; },
    stats: () => ({ px, slow, w: canvas.width, h: canvas.height })
  };
}
