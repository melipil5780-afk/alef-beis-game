/* Somewhere real for the games to happen: solid things, one sun, true shadows.
 *
 * The games themselves do not know about this. Every wagon, door and letter is
 * still the same button in the same place, with the same hops and wobbles; it is
 * only see-through. Each frame a scene (rail.js, doors.js, bath.js, parcel.js)
 * looks at where those buttons are and puts the solid thing exactly there. So a
 * finger always lands on what he sees, and nothing about the teaching can change
 * by accident.
 *
 * Space: one unit is one pixel at the glass. x goes right, y goes down, z goes
 * away from him. The eye is `F` in front of the glass, so a thing z behind it is
 * drawn F/(F+z) as big.
 *
 * A letter is not a solid that can turn. It is a thick shape that always faces
 * him, because a letter turned round is a different letter.
 */
import { lineOf, GLYPH, ink, middle, deep } from "./art.js";
import { bare } from "./letters.js";


const LOOK = `#version 300 es
precision highp float;
precision highp sampler2DShadow; precision highp sampler2D;
uniform vec2 uRes; uniform vec3 uCam; uniform float uT;
uniform vec3 uSun, uSunC, uSkyC, uGndC;       /* where the light is, and what colour it is from there, above and below */
uniform vec4 uFog; uniform vec2 uFogAt;       /* colour; how thick, and where it starts */
uniform mat4 uShade; uniform sampler2DShadow uShadow; uniform float uSoft;
vec4 project(vec3 p){
  float w = (uCam.z + p.z) / uCam.z; vec2 s = uCam.xy + (p.xy - uCam.xy) / w;
  const float a = 1.00125, b = -.1;                                     /* near .05, far 80 eye-lengths */
  return vec4((s / uRes * 2. - 1.) * vec2(1., -1.) * w, a * w + b, w);
}
`;

const LIGHT = `
float shaded(vec3 p){
  vec3 q = (uShade * vec4(p, 1.)).xyz * .5 + .5;
  vec2 e = abs(q.xy - .5); if(max(e.x, e.y) > .495 || q.z > .999) return 1.;
  float s = 0.;
  for(int i = 0; i < 4; i++) s += texture(uShadow, vec3(q.xy + vec2(float(i & 1) * 2. - 1., float(i >> 1) * 2. - 1.) * uSoft * .72, q.z));
  return mix(s / 4., 1., smoothstep(.42, .495, max(e.x, e.y)));
}
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
vec3 show(vec3 c){ c = c / (1. + max(c - .82, 0.) * .55); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)) + (hash(gl_FragCoord.xy) - .5) / 255.; }
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
`;

const SOLID_V = LOOK + `
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor;
layout(location=2) in vec4 aM0; layout(location=3) in vec4 aM1; layout(location=4) in vec4 aM2;
layout(location=5) in vec4 aCol; layout(location=6) in vec4 aMat;
out vec3 vP, vN, vO; flat out vec4 vC, vM;
uniform float uCast;
void main(){
  vec4 o = vec4(aPos, 1.);
  vec3 p = vec3(dot(aM0, o), dot(aM1, o), dot(aM2, o));
  vec3 c0 = vec3(aM0.x, aM1.x, aM2.x), c1 = vec3(aM0.y, aM1.y, aM2.y), c2 = vec3(aM0.z, aM1.z, aM2.z);
  vec3 n = aNor / vec3(dot(c0, c0), dot(c1, c1), dot(c2, c2));
  vN = c0 * n.x + c1 * n.y + c2 * n.z; vP = p; vO = aPos; vC = aCol; vM = aMat;
  gl_Position = uCast > .5 ? uShade * vec4(p, 1.) : project(p);
}`;
const CAST_F = `#version 300 es
precision mediump float; void main(){}`;

/* What things are made of. vC.a says which:
   0 painted  1 the ground outside  2 bathroom tiles  3 wood  4 bath water
   5 leaves   6 sponge  7 stone blocks  8 plaster  9 card  10 a hillside
   11 floorboards  12 a spotted tablecloth  13 wallpaper  14 a sandy path
   20 brick  21 marble  22 the stone of Yerushalayim  23 a band of gold  24 paving
   25 the crust of a challah  26 a road */
const SOLID_F = LOOK + LIGHT + `
in vec3 vP, vN, vO; flat in vec4 vC, vM; out vec4 o;
uniform vec3 uG1, uG2, uWater; uniform vec4 uTrack, uBrook; uniform float uRoll, uSea, uUnit; uniform sampler2D uInk;
void main(){
  vec3 n = normalize(vN), c = lin(vC.rgb), view = normalize(vec3(uCam.xy, -uCam.z) - vP);
  float gloss = vM.x, glow = vM.y, kind = vC.a; bool flat_ = false;
  if(kind == 1.){
    vec2 g = vec2(vP.x + uRoll, vP.z) / uUnit;
    float far = vP.z / uCam.z;
    float big = noise(g * vec2(.35, .22)), mid = noise(g * vec2(1.7, .8)), fine = noise(g * vec2(9., 4.));
    c = mix(lin(uG1), lin(uG2), clamp(big * .7 + mid * .35 - .05, 0., 1.));
    c *= 1. + (fine - .5) * .16 * exp(-far * .7);
    float t = abs(vP.z - uTrack.x) / uTrack.y;                     /* the stones the rails lie on */
    float bed = smoothstep(1.12, .92, t + (noise(g * 5.) - .5) * .22);
    vec3 grit = lin(vec3(.70, .66, .60)) * (.72 + .5 * noise(g * vec2(16., 7.)));
    c = mix(c, grit, bed);
    if(uBrook.y > 0.){                                             /* a brook running along beside the rails: where its middle is, half how wide, how fast it runs (0: it is frozen) */
      float run = uT * uBrook.z, q = abs((vP.z - uBrook.x) / uBrook.y - (noise(vec2(g.x * .55, 4.)) - .5) * .95), in_ = smoothstep(1., .96, q + (noise(g * 7.) - .5) * .05), deep = smoothstep(1., .15, q);
      float a = noise(vec2(g.x * 1.2 + run * .5, g.y * 4.5)), b = noise(vec2(g.x * 2.3 + run * .9 + a, g.y * 15.)), s = noise(vec2(g.x * 4.6 + run * 1.3, g.y * 33. + a * 3.));
      vec3 wet = mix(lin(uWater) * 1.12 + vec3(.05, .09, .06), lin(uWater) * .74, deep) * (.90 + .20 * a) * (.95 + .10 * b); wet += vec3(1., .99, .94) * smoothstep(.70, .92, b * .72 + s * .34) * .40;
      wet = mix(wet, vec3(.90, .96, .97), smoothstep(.84, .98, q + (s - .5) * .16) * .60);
      c = mix(c, lin(vec3(.74, .66, .47)) * (.80 + .30 * noise(g * 26.)), smoothstep(1.20, 1.06, q + (noise(g * 9.) - .5) * .10) * (1. - in_)); c = mix(c, wet, in_); gloss = mix(gloss, .55, in_ * uBrook.z); n = normalize(n + vec3(b - .5, 0., s - .5) * .24 * in_ * uBrook.z);
    }
    if(uSea > .5){
      float shore = vP.z - uTrack.z - (noise(vec2(g.x * .22, 1.)) - .5) * uTrack.y * 2.6 - sin(uT * .8) * uTrack.y * .10;
      float wet = smoothstep(-uTrack.y * .5, 0., shore), sea = smoothstep(0., uTrack.y * .10, shore);
      c = mix(c, c * .72, wet);
      vec2 w = vec2(g.x * .9, g.y * .35);
      float rip = noise(w * 3. + uT * .5) + noise(w * 6.3 - uT * .4) * .5;
      vec3 blue = mix(lin(vec3(.38, .84, .86)), lin(vec3(.13, .52, .78)), smoothstep(0., uTrack.y * 9., shore));
      blue += vec3(1., .98, .9) * smoothstep(1.12, 1.3, rip) * .5;
      float foam = smoothstep(.0, .04, shore / uTrack.y) * smoothstep(.42, .16, shore / uTrack.y + (mid - .5) * .3);
      c = mix(c, mix(blue, vec3(.95), foam), sea);
    }
  } else if(kind == 2.){
    vec2 g = vP.xy / uUnit, f = abs(fract(g) - .5), id = floor(g);
    float grout = smoothstep(.465, .485, max(f.x, f.y));
    vec2 b = (fract(g) - .5); vec2 rise = sign(b) * smoothstep(.40, .47, abs(b));
    n = normalize(vec3(rise * .55 + (vec2(noise(id * 3.1), noise(id * 5.7)) - .5) * .05, -1.));
    c *= .95 + .10 * hash(id); c = mix(c, lin(vec3(.93, .97, .96)), grout); gloss *= 1. - grout;
  } else if(kind == 3.){
    vec2 g = vM.z > .5 ? vO.yx : vO.xy; g *= vM.w;
    float ring = noise(vec2(g.x * 9. + noise(g * vec2(2., .8)) * 3., g.y * .9)), grain = noise(vec2(g.x * 46., g.y * 2.2));
    c *= .80 + .30 * ring + .12 * grain;
  } else if(kind == 4.){
    vec2 g = vP.xz / uUnit;
    float a = noise(g * vec2(1.1, 2.2) + uT * .35), b = noise(g * vec2(2.3, 4.6) - uT * .3);
    n = normalize(n + vec3((a - .5) * .5, 0., (b - .5) * .5));
    c = mix(c, lin(vec3(.80, .95, .99)), smoothstep(.62, .82, a * .6 + b * .5) * .8);
  } else if(kind == 5.){
    float a = noise(vO.xy * 7. + vP.z * .01), b = noise(vO.zy * 11. + 3.);
    n = normalize(n + (vec3(a, b, noise(vO.xz * 9.)) - .5) * .75);
    c *= .80 + .42 * a * b * 1.6;
  } else if(kind == 10.){                                          /* a grassy hillside: how many tufts across and up */
    vec2 g = vec2(vO.x * vM.z + vO.z * vM.w * .8, vO.y * vM.w);
    float a = noise(g * vec2(1.1, .7)), b = noise(g * vec2(9., 3.2)), e = noise(g * vec2(26., 6.));
    n = normalize(n + (vec3(b, a, noise(g * 2.3 + 7.)) - .5) * .55);
    c *= (.72 + .50 * a) * (.86 + .28 * mix(b, e, .5));
  } else if(kind == 11.){                                          /* floorboards, running away from him */
    vec2 g = vec2(vP.x / uUnit * 1.5, vP.z / uUnit * .42); float id = floor(g.x), f = abs(fract(g.x) - .5); g.y += hash(vec2(id, 3.)) * 5.;
    float end = abs(fract(g.y * .5) - .5) * 2.;
    c *= (.84 + .22 * hash(vec2(id, floor(g.y * .5)))) * (.84 + .24 * noise(vec2(g.x * 9. + noise(g * 1.5) * 2., g.y * 1.2)) + .10 * noise(vec2(g.x * 50., g.y * 3.)));
    c *= mix(1., .55, max(smoothstep(.475, .492, f), smoothstep(.988, .996, end)));
  } else if(kind == 6.){
    vec2 g = (abs(n.y) > .7 ? vO.xz : vO.xy) * 5.5; vec2 id = floor(g), f = fract(g) - .5 - (vec2(hash(id), hash(id + 7.)) - .5) * .5;
    float hole = smoothstep(.16 + .16 * hash(id + 3.), .04, length(f));
    c *= 1. - hole * .52; c *= .92 + .16 * noise(g * 6.);
  } else if(kind == 7.){
    vec2 g = vO.xy * vM.w; g.x += mod(floor(g.y), 2.) * .5; vec2 f = abs(fract(g) - .5);
    c *= mix(1., .55, smoothstep(.40, .49, max(f.x, f.y))) * (.82 + .32 * hash(floor(g)));
  } else if(kind == 12.){                                          /* a tablecloth with spots */
    vec2 g = vP.xz / uUnit; g.x += mod(floor(g.y), 2.) * .5; float l = length(fract(g) - .5), w = fwidth(g.y) * .8;
    c = mix(c, c * 1.32 + .04, smoothstep(.20 + w, .20 - w, l) * smoothstep(.9, .2, w)); c *= .97 + .05 * noise(vP.xz / uUnit * 16.);
  } else if(kind == 14.){                                          /* a sandy path */
    vec2 g = vec2(vP.x + uRoll, vP.z) / uUnit; c *= .86 + .16 * noise(g * 5.) + .10 * noise(g * 21.);
  } else if(kind == 13.){                                          /* striped paper on the wall */
    float l = abs(fract(vP.x / uUnit * .8) - .5); c *= mix(1., .90, smoothstep(.24, .26, l)) * (.98 + .04 * noise(vP.xy / uUnit * 12.));
  } else if(kind == 16.){                                          /* a polished horn: dark at the end that is blown, light where it opens, and streaks all along it */
    float t = clamp((vO.x + .50) / .86 - vO.y * .10, 0., 1.), a = noise(vec2(vO.x * 6. - vO.y * 5., (vO.z * 1.4 + vO.y - vO.x * .45) * 30.)), b = noise(vec2(vO.x * 21. - vO.y * 17., (vO.z * 1.4 + vO.y - vO.x * .45) * 74.));
    c = mix(lin(vec3(.17, .10, .06)), lin(vec3(.63, .39, .18)), smoothstep(.06, .34, t + (a - .5) * .20)); c = mix(c, lin(vec3(.93, .80, .57)), smoothstep(.36, .98, t + (a - .5) * .34)); c *= .74 + .34 * a + .18 * b;
  } else if(kind == 17.){                                          /* matzah baked by hand: pale, toasted in patches, burnt where it bubbled up, and rows of little holes across it */
    vec2 g = vO.xy + vM.z; float up = -vO.z, a = noise(g * 2.3), b = noise(g * 6.1 + 4.), e = noise(g * 27.), l = length(vO.xy);
    float toast = smoothstep(.46, .82, a * .62 + b * .42) * .62 + smoothstep(.80, 1.02, l + (b - .5) * .30) * .60 + smoothstep(.055, .110, up) * .45;
    c = mix(c, lin(vec3(.80, .55, .28)), clamp(toast, 0., .88)); c = mix(c, lin(vec3(.36, .20, .10)), smoothstep(.095, .165, up + (b - .5) * .075) * (.55 + .45 * e));
    vec2 q = vec2(vO.x * 17., vO.y * 7.5 + sin(vO.x * 2.6 + vM.z) * .35); q.x += mod(floor(q.y), 2.) * .5; vec2 f = (fract(q) - .5) * vec2(1., 2.27);
    c *= (.90 + .16 * e) * mix(1., .48, smoothstep(.21, .11, length(f)) * smoothstep(.95, .88, l));
  } else if(kind == 18.){                                          /* parchment, with the beginning of Megillas Esther on it (tools/writing.mjs), in three columns */
    c *= .93 + .10 * noise(vO.xy * 9.) + .05 * noise(vO.xy * 41.); vec2 q = vec2((vO.x + .32) / .81, (vO.y + .680) / .6075);
    c = mix(c, lin(vec3(.15, .10, .07)), step(0., q.x) * step(q.x, 1.) * step(0., q.y) * step(q.y, 1.) * texture(uInk, vec2(q.x, q.y * .75)).r * .95);
  } else if(kind == 19.){                                          /* the luchos: blue stone, and what is cut into the front of it. vM.z: the right one or the left one */
    c *= .78 + .30 * noise(vO.xy * 3.1 + vM.z * 9.) + .22 * noise(vO.xy * 8. + 3.);
    vec2 w = vO.xy * 1.16 + .5, q = vec2(vM.z > .5 ? 0. : .25, .75) + clamp(w, .012, .988) * .25; float mine = step(vO.z, -.44) * step(max(abs(w.x - .5), abs(w.y - .5)), .488);
    float cut = texture(uInk, q).r * mine, over = texture(uInk, q - vec2(.0022, .0022)).r * mine; c *= 1. - .55 * clamp(over - cut, 0., 1.); c = mix(c, lin(vec3(1., .95, .78)), cut); gloss *= 1. - cut * .6;
  } else if(kind == 20.){                                          /* brick: how many across and up, and no two quite alike */
    vec2 g = vec2(abs(n.x) > .7 ? vO.z : vO.x, vO.y) * vM.zw; g.x += mod(floor(g.y), 2.) * .5; vec2 f = fract(g), w = clamp(fwidth(g) * 1.3, .0, .5); float h = hash(floor(g) + 3.);
    float line = max(1. - smoothstep(.0, .06 + w.x, min(f.x, 1. - f.x)), 1. - smoothstep(.0, .12 + w.y, min(f.y, 1. - f.y))); float near = 1. - smoothstep(.35, .9, max(w.x, w.y));
    c *= mix(1., .80 + .36 * h, near); c = mix(c, c * .5 + lin(vec3(.80, .74, .66)) * .42, line * .62 * near); c *= .94 + .10 * noise(vP.xy / uUnit * 2.);
  } else if(kind == 21.){                                          /* marble: how many slabs across and up (none across: a round pillar). Every other row is a little bluer, like the waves of the sea */
    bool ring = vM.z < .01; vec2 p = abs(n.x) > .7 ? vO.zy : abs(n.y) > .7 ? vO.xz : vO.xy, q = ring ? vec2(atan(vO.x, -vO.z) * .42, vO.y * vM.w) : p * vM.zw + .5, id = floor(q), f = fract(q), w = clamp(fwidth(q) * 1.2, .0, .5);
    vec2 g = q * .8 + (ring ? floor(vP.x / uUnit * 3.) * 5.3 : hash(id + 2.) * 17.); float s = noise(g * 1.5), b = noise(g * 4.3 + 3.), v = 1. - abs(sin((g.x * 1.1 + g.y * 1.9) * 2.7 + s * 5.4 + b * 2.4)), u = 1. - abs(sin((g.x * -1.6 + g.y * 1.1) * 3.1 + b * 4.2 + s * 3.)), near = 1. - smoothstep(.22, .75, max(w.x, w.y));
    c *= .92 + .10 * s + .05 * b; if(!ring) c = mix(c, c * vec3(.90, .96, 1.04), mod(id.y, 2.) * .9);
    c = mix(c, c * (ring ? vec3(.88, .70, .66) : vec3(.66, .72, .82)), clamp(pow(v, 26.) * .62 + pow(u, 34.) * .34 + pow(v, 3.) * .20, 0., 1.) * near);
    if(!ring) c *= 1. - .22 * near * max(1. - smoothstep(.0, .010 + w.x, min(f.x, 1. - f.x)), 1. - smoothstep(.0, .010 + w.y, min(f.y, 1. - f.y)));
  } else if(kind == 22.){                                          /* the stone of Yerushalayim: big blocks, each with a smooth edge round it, as in the Kosel */
    vec2 g = vec2(abs(n.x) > .7 ? vO.z : vO.x, abs(n.y) > .7 ? vO.z : vO.y) * vM.zw + .5; g.x += hash(vec2(floor(g.y), 5.)); vec2 f = fract(g), w = clamp(fwidth(g) * 1.1, .0, .5), e = min(f, 1. - f); float h = hash(floor(g) + 3.), near = 1. - smoothstep(.28, .80, max(w.x, w.y));
    float cut = max(1. - smoothstep(.0, .030 + w.x, e.x), 1. - smoothstep(.0, .055 + w.y, e.y)), edge = max(1. - smoothstep(.08, .11 + w.x, e.x), 1. - smoothstep(.14, .19 + w.y, e.y));
    c *= mix(1., .91 + .15 * h, near); c = mix(c, c * vec3(1.03, .96, .87), step(.68, h) * .7 * near); c *= (1. + .06 * edge * near) * (1. - .30 * cut * near) * (.93 + .13 * noise(vP.xy / uUnit * 8. + h * 9.));
  } else if(kind == 23.){                                          /* a golden band with a vine curling along it: how many turns it takes, and how high the band is for one of them */
    float along = (abs(n.x) > .7 ? vO.z : vO.x) * vM.z, side = mod(floor(along), 2.) * 2. - 1.; vec2 q = vec2(fract(along) - .5, vO.y * vM.w) * 2.; q.y *= side; float l = length(q * vec2(1., .96)), a = atan(q.y, q.x), w = fwidth(along) * 2., near = 1. - smoothstep(.30, .90, w);
    float curl = smoothstep(-.10 - w, .35 + w, sin(a + l * 8.5)) * smoothstep(.98, .86, l), bud = smoothstep(.25, .15, l), leaf = smoothstep(.22, .10, length(vec2(abs(q.x) - .92, q.y + .62))), rim = smoothstep(.41, .44, abs(vO.y));
    c *= mix(1., mix(.46, 1.24, max(max(curl, rim), max(bud, leaf))), near);
  } else if(kind == 24.){                                          /* paving: how many squares across and away, in two colours */
    vec2 g = vO.xz * vM.zw, f = fract(g), w = clamp(fwidth(g) * 1.1, .0, .5), e = min(f, 1. - f); float near = 1. - smoothstep(.22, .60, max(w.x, w.y)), h = hash(floor(g) + 1.);
    c *= mix(.96, mix(1.02, .91, mod(floor(g.x) + floor(g.y), 2.)) * (.96 + .08 * h), near); c *= (1. - .22 * near * max(1. - smoothstep(.0, .02 + w.x, e.x), 1. - smoothstep(.0, .02 + w.y, e.y))) * (.95 + .09 * noise(g * 3.));
  } else if(kind == 26.){                                          /* the road: fine grit, worn a little lighter where the wheels go. vM.zw: where the two lanes have their middles, from 0 to 1 across it */
    vec2 g = vec2(vP.x + uRoll, vP.z) / uUnit; float near = exp(-vP.z / uCam.z * .55), a = noise(g * vec2(.7, 1.9)), b = noise(g * 23.), e = noise(g * 57.), w = min(abs(vO.z - vM.z), abs(vO.z - vM.w));
    c *= .93 + .12 * a + ((b - .5) * .13 + (e - .5) * .15) * near; c *= 1. + .055 * smoothstep(.13, .03, abs(w - .085));
  } else if(kind == 25.){                                          /* the crust of a challah. One plait of it, vO.z along it and vO.x across: brown and shining on top, golden down its sides, and pale where the dough has pulled apart next to it. vM.z: no two alike */
    vec2 q = vec2(vO.x + vM.z * 3.1, vO.z + vM.z * 1.7); float a = noise(q * vec2(2.6, 1.3)), b = noise(q * vec2(7., 3.4) + 5.), e = noise(q * vec2(44., 5.)), f = noise(q * 30.);
    float side = abs(vO.x) + (b - .5) * .30, up = smoothstep(.25, -1.05, vO.y - .55 * vO.z * vO.z) + (a - .5) * .42;
    c = mix(c, lin(vec3(.52, .23, .065)), smoothstep(.34, 1.02, up) * .80); c = mix(c, lin(vec3(.97, .77, .43)), smoothstep(.66, .97, side) * .82);
    c *= (.86 + .13 * e + .12 * f) * (1. - .35 * smoothstep(.93, 1.06, side)); n = normalize(n + (vec3(e, b, f) - .5) * .10); gloss *= 1. - .75 * smoothstep(.62, .92, side);
  } else if(kind == 8.){
    c *= .955 + .06 * noise(vP.xy / uUnit * 3.) + .03 * noise(vP.xy / uUnit * 19.);
  }
  if(dot(n, view) < -.2) n = -n;                                    /* ribbon and paper have two sides */
  float sh = shaded(vP + n * uUnit * .018 + uSun * uUnit * .02);
  float d = dot(n, uSun), sun = max(d * .88 + .12, 0.) * sh;
  float rim = pow(1. - max(dot(n, view), 0.), 3.);
  vec3 amb = mix(uGndC, uSkyC, .5 - .5 * n.y);
  vec3 r = reflect(-view, n), h = normalize(uSun + view);
  vec3 L = c * (amb + uSunC * sun);
  L += mix(uGndC, uSkyC, smoothstep(.35, -.45, r.y)) * gloss * (.05 + .55 * rim);
  L += uSunC * pow(max(dot(n, h), 0.), mix(10., 130., gloss)) * gloss * 1.1 * sh;
  L += vec3(1.) * smoothstep(.925, .965, dot(r, vec3(.612, -.408, -.677))) * smoothstep(.55, .95, gloss) * .20;      /* and a window on the other side of the room */
  L += c * uSkyC * rim * .35;
  if(kind == 15.){                                                  /* polished silver or gold: the sky in it, the edge of the land, and the ground */
    float y = r.y + sin(r.x * 4.) * .05;
    vec3 up = mix(vec3(.50, .60, .74), vec3(1.25, 1.22, 1.15), smoothstep(.05, -.80, y)), low = mix(vec3(.10, .10, .12), vec3(.62, .56, .44), smoothstep(.05, .85, y));
    vec3 env = mix(up, low, smoothstep(-.05, .10, y)) + vec3(1.5) * smoothstep(.90, .97, dot(r, vec3(.612, -.408, -.677))) + uSunC * pow(max(dot(n, h), 0.), 90.) * 1.6 * sh;
    float s = atan(r.x, -r.z), flat1 = 1. - smoothstep(.25, .75, abs(r.y));                                  /* and the room beside it: a dark strip and a bright one, as on anything round and polished */
    env *= 1. - .46 * flat1 * smoothstep(.30, .55, s) * smoothstep(1.55, 1.15, s); env += vec3(.62, .62, .58) * flat1 * smoothstep(-1.75, -1.45, s) * smoothstep(-.55, -.85, s);
    L = mix(c, vec3(1.), rim * .35) * env * (.62 + .38 * sh) + c * amb * .22;
  }
  L = mix(L, c * 1.6, glow);
  float fog = 1. - exp(-max(vP.z - uFogAt.y, 0.) * uFogAt.x);
  o = vec4(show(mix(L, lin(uFog.rgb), fog * uFog.a)), 1.);
}`;

const BACK_V = `#version 300 es
layout(location=0) in vec2 aP; void main(){ gl_Position = vec4(aP, 0., 1.); }`;
/* the sky, or the wall of a room */
const BACK_F = LOOK + LIGHT + `
out vec4 o; uniform vec3 uS1, uS2, uS3; uniform vec4 uOrb; uniform vec3 uOrbC; uniform float uStars, uPx, uRoom;
void main(){
  vec2 q = vec2(gl_FragCoord.x, uRes.y * uPx - gl_FragCoord.y) / uPx; float k = q.y / max(uCam.y, 1.);
  vec3 c = uRoom > .5
    ? mix(lin(uS2), lin(uS1), smoothstep(.0, .85, length((q - uOrb.xy) / uRes * vec2(1.25, 1.))))
    : mix(mix(lin(uS1), lin(uS2), smoothstep(0., .85, k)), lin(uS3), smoothstep(.72, 1.02, k));
  if(uOrb.z > 0.){
    float d = length(q - uOrb.xy) / uOrb.z;
    float low = 1. - smoothstep(.55, 1., k);                                 /* none of it at the horizon, or the edge of the ground shows as a line */
    c += lin(uOrbC) * (.42 * exp(-d * .85) + .22 * exp(-d * d * .10)) * low;
    vec2 u = (q - uOrb.xy) / uOrb.z; float z = sqrt(max(0., 1. - dot(u, u)));
    vec3 face = lin(uOrbC) * (.80 + .35 * z);
    if(uStars < .5){                                                         /* a sun: round, and with soft beams going slowly by */
      float ang = atan(u.y, u.x), ray = .5 + .5 * cos(ang * 9. + uT * .10), wide = .5 + .5 * cos(ang * 5. - uT * .07 + 1.);
      c += lin(uOrbC) * (.16 * ray + .10 * wide) * exp(-(d - 1.) * .55) * smoothstep(1., 1.35, d) * low;
      vec3 bn = vec3(u, z), ls = normalize(vec3(-.45, -.60, .66));
      face = mix(lin(vec3(1., .66, .16)), lin(vec3(1., .90, .42)), smoothstep(-.35, .75, dot(bn, ls)));
      face += vec3(1., .95, .8) * pow(max(dot(reflect(-ls, bn), vec3(0., 0., 1.)), 0.), 18.) * .45 + lin(vec3(1., .85, .4)) * pow(1. - z, 2.) * .25;
    }
    if(uStars > .5){ vec2 m = u * 2.6; face *= 1. - .13 * smoothstep(.35, .80, noise(m + 4.) * .7 + noise(m * 2.7) * .3); }
    c = mix(c, face, smoothstep(1.02, .97, d));
  }
  if(uStars > .5){
    vec2 g = q / 34.; vec2 id = floor(g); vec2 f = fract(g) - .5 - (vec2(hash(id), hash(id + 9.)) - .5) * .7;
    float s = hash(id + 3.); c += vec3(1., .97, .86) * step(.62, s) * smoothstep(.10 * s, .0, length(f)) * (.6 + .4 * sin(uT * 1.6 + s * 60.)) * smoothstep(1., .6, k);
  }
  o = vec4(show(c), 1.);
}`;

/* ---------- a letter that is somebody ----------
 * In the same coordinates as friend() in art.js: 100 wide, 130 high, and all of
 * it drawn on one square that faces him. */
const FACE_V = LOOK + `
layout(location=0) in vec2 aP; uniform vec4 uAt; uniform float uZ, uCast; uniform vec4 uAll;   /* corner and size of a unit; the part it covers */
out vec2 vU; out vec3 vP;
void main(){
  vU = mix(uAll.xy, uAll.zw, aP * .5 + .5);
  vP = vec3(uAt.xy + vU * uAt.zw, uZ);
  gl_Position = uCast > .5 ? uShade * vec4(vP, 1.) : project(vP);
}`;
const PARTS = `
in vec2 vU; in vec3 vP; uniform vec4 uAll, uAt;
uniform sampler2D uGlyph, uUnderD, uOverD;       /* how far to the edge, in units */
uniform vec4 uHas;                                /* letter, behind it, in front of it, on two feet */
uniform vec2 uFeet;                               /* and how far across each of them is */
uniform float uEyes, uEyeX, uEyeY, uDress;
vec2 tc(vec2 u){ return (u - uAll.xy) / (uAll.zw - uAll.xy); }
float dG(vec2 u){ return texture(uGlyph, tc(u)).r; }
float dU(vec2 u){ return texture(uUnderD, tc(u)).r; }
float dO(vec2 u){ return texture(uOverD, tc(u)).r; }
`;
const FACE_CAST_F = LOOK + PARTS + `
void main(){
  bool on = uHas.x > .5 && dG(vU) > -3.5;
  on = on || (uHas.y > .5 && uDress > .5 && dU(vU) > 0.) || (uHas.z > .5 && uDress > .5 && dO(vU) > 0.);
  if(uEyes > .5) on = on || min(length(vU - vec2(uEyeX - 12.5, uEyeY)), length(vU - vec2(uEyeX + 12.5, uEyeY))) < 11.5;
  if(uHas.w > .5) on = on || min(length((vU - vec2(uFeet.x, 120.)) / vec2(12., 6.5)), length((vU - vec2(uFeet.y, 120.)) / vec2(12., 6.5))) < 1.;
  if(!on) discard;
}`;
const FACE_F = LOOK + LIGHT + PARTS + `
out vec4 o;
uniform sampler2D uUnder, uPaint, uOver, uMud;
uniform vec3 uCol; uniform vec2 uLean, uGaze; uniform float uLid, uShut, uA, uMuddy, uPlain, uPxU, uThick, uWarm, uRim, uFree; uniform sampler2D uBare; uniform vec2 uPale;      /* how pale the letter is just now, and how pale its nekudah: tell.js */
uniform float uNek;      /* it has a nekudah, and that is a deeper colour than the letter */
vec3 L3; float sh;
vec3 lit(vec3 c, vec3 n, float gloss){
  float d = max(dot(n, L3) * .85 + .15, 0.);
  vec3 r = c * (mix(uGndC, uSkyC, .5 - .5 * n.y) + uSunC * d * sh);
  r += uSunC * pow(max(dot(reflect(-L3, n), vec3(0., 0., 1.)), 0.), 26.) * gloss * (.35 + .65 * sh);
  return r;
}
void over(inout vec4 a, vec3 c, float k){ a = vec4(mix(a.rgb, c, k), a.a + (1. - a.a) * k); }
/* a flat picture given some thickness: a soft edge, and sides */
void cut(inout vec4 acc, sampler2D pic, sampler2D dist, float deep, float a){
  vec2 u = vU; float s = -99., d = texture(dist, tc(u)).r, e = 1.1;
  if(d < -deep) return;                                              /* nothing of it near here */
  if(d < 1.) for(int i = 1; i <= 6; i++) s = max(s, texture(dist, tc(u - uLean * deep * float(i) / 6.)).r);
  vec2 g = vec2(texture(dist, tc(u + vec2(e, 0.))).r - texture(dist, tc(u - vec2(e, 0.))).r, texture(dist, tc(u + vec2(0., e))).r - texture(dist, tc(u - vec2(0., e))).r) / (2. * e);
  vec4 t = texture(pic, tc(u)); vec3 c = lin(t.rgb / max(t.a, .02));
  vec4 b = texture(pic, tc(u - uLean * deep)); vec3 cb = lin(b.rgb / max(b.a, .02));
  vec3 n = normalize(vec3(-g * (1. - smoothstep(0., 4.5, d)) * .95, 1.));
  over(acc, lit(mix(c, cb, step(t.a, .3)) * .45, vec3(0., 0., 1.), 0.), smoothstep(-uPxU, uPxU, s) * a);
  over(acc, lit(c, n, uPlain > .5 ? 0. : .22), smoothstep(-uPxU, uPxU, d) * a);
}
void ballOf(inout vec4 acc, vec2 at, vec2 r, vec3 c, float gloss){
  vec2 d = (vU - at) / r; float l = dot(d, d); if(l > 1.1) return;
  vec3 n = normalize(vec3(d / r * r.x, sqrt(max(0., 1. - l))));
  over(acc, lit(c, n, gloss), smoothstep(1. + uPxU / r.y, 1. - uPxU / r.y, sqrt(l)));
}
void eye(inout vec4 acc, float x){
  vec2 d = (vU - vec2(x, uEyeY)) / 11.5; float l = length(d); if(l > 1.12) return;
  float a = smoothstep(1. + uPxU / 11.5, 1. - uPxU / 11.5, l);
  vec3 n = vec3(d, sqrt(max(0., 1. - min(l * l, 1.))));
  vec3 look = normalize(vec3(uGaze * .42 + vec2(.02, .06), 1.));
  float p = dot(n, look), w = uPxU / 11.5 * 1.2;
  vec3 c = mix(vec3(.97), lin(vec3(.16, .13, .11)), smoothstep(.862 - w * .5, .862 + w * .5, p));
  c = lit(c, n, .55);
  c = mix(c, vec3(1.), smoothstep(.985 - w * .16, .985 + w * .16, dot(n, normalize(look + vec3(.17, -.22, 0.)))));
  float shut = max(uLid, uShut), lidAt = -1.05 + 2.1 * shut * mix(1., .62, uShut);
  vec3 lid = lit(uCol * 1.25 + .03, n, .2);
  float under = smoothstep(lidAt + .04, lidAt - .04, d.y - .10 * (1. - d.x * d.x));
  c = mix(c, lid, under);
  if(uShut > .01){                                    /* asleep: a lid right down, with a line where it closes */
    c = mix(c, lid, uShut);
    float line = abs(d.y - .16 - .34 * (1. - d.x * d.x / .62));
    c = mix(c, lin(vec3(.2, .17, .15)), uShut * smoothstep(.17, .10, line) * step(abs(d.x), .76));
  }
  c *= mix(.42, 1., smoothstep(1.02, .86, l));                          /* a soft dark edge, so white shows on white */
  over(acc, c, a);
}
/* how near the wall of a cell of honeycomb: 0 inside, 1 on it */
float comb(vec2 p){ const vec2 s = vec2(1., 1.7320508); vec2 a = mod(p, s) - s * .5, b = mod(p + s * .5, s) - s * .5, q = abs(dot(a, a) < dot(b, b) ? a : b); return smoothstep(.36, .46, max(dot(q, s * .5), q.x)); }
void main(){
  L3 = normalize(vec3(uSun.xy, max(.35, -uSun.z)));
  sh = mix(shaded(vec3(vP.xy, vP.z) + uSun * uAt.z * 16.), 1., uFree);   /* some rooms are too shady to read in */
  vec4 acc = vec4(0.);
  if(uHas.w > .5){ ballOf(acc, vec2(uFeet.x, 120.), vec2(12., 6.5), uCol * .42, .25); ballOf(acc, vec2(uFeet.y, 120.), vec2(12., 6.5), uCol * .42, .25); }
  if(uHas.y > .5 && uDress > .01) cut(acc, uUnder, uUnderD, 5., uDress);
  float d = uHas.x > .5 ? dG(vU) : -99.;
  if(d > -uRim - uThick * .62 - 2.){                                 /* most of the square is nowhere near the letter */
    vec2 u = vU; float side = -99., at = 0.;
    if(d < 1. - uRim) for(int i = 1; i <= 18; i++){ float k = float(i) / 18., b = dG(u - uLean * uThick * k); if(b > side){ side = b; at = k; } }
    const float e = 1.4;
    vec2 g = vec2(dG(u + vec2(e, 0.)) - dG(u - vec2(e, 0.)), dG(u + vec2(0., e)) - dG(u - vec2(0., e))) / (2. * e);
    vec3 base = uCol;
    /* the thickness, then a white edge, then the letter itself standing up out of it */
    vec3 out_ = normalize(vec3(uLean * 2.6, .30));                /* the side we can see is the one that looks our way */
    over(acc, lit(mix(uCol, vec3(dot(uCol, vec3(.33))), .12) * (.62 - .14 * at), out_, 0.), smoothstep(-uRim - uPxU, -uRim + uPxU, side));
    float r0 = 1. - smoothstep(-uRim, -uRim * .35, d);
    over(acc, lit(vec3(.96, .95, .92), normalize(vec3(-g * r0 * 1.1, 1.)), .25), smoothstep(-uRim - uPxU, -uRim + uPxU, d) * step(.1, uRim));
    if(uDress > .01) base = mix(base, lin(texture(uPaint, tc(u)).rgb), uDress);
    if(uNek > .5){ bool letter = texture(uBare, tc(u)).r > d - .4; if(!letter) base *= .23; if(uPale.x + uPale.y > .004) base = mix(base, vec3(.80, .77, .70), letter ? .88 * uPale.x : .70 * uPale.y); /* a nekudah is small: as pale as the letter it would be gone */ }
    float puff = 1. - smoothstep(0., 7.5, d);
    vec3 n = normalize(vec3(-g * puff * puff * 1.55, 1.));
    float cell = 0.; vec2 dip = vec2(0.);
    if(uMuddy > .001){ vec2 q = vU / 9.5; cell = comb(q); dip = vec2(comb(q + vec2(.06, 0.)) - comb(q - vec2(.06, 0.)), comb(q + vec2(0., .06)) - comb(q - vec2(0., .06)));      /* an empty comb, waiting */
      base = mix(base * .74, mix(base, vec3(1.), .30), cell); n = normalize(n + vec3(-dip * .55, 0.)); }
    vec3 c = lit(base, n, .42);
    c *= mix(.62, 1., smoothstep(-.4, 1.1, d));
    float in_ = smoothstep(-uPxU, uPxU, d);
    if(uMuddy > .001){                                 /* honey: thick, golden and wet, wherever he has been */
      vec2 m = vec2(vU.x / 100., vU.y / 130.); vec4 M = texture(uMud, m); if(m.x < 0. || m.x > 1. || m.y > 1.) M = vec4(0.);
      float f = 1. / 260.; float hx = texture(uMud, m + vec2(f, 0.)).a - texture(uMud, m - vec2(f, 0.)).a, hy = texture(uMud, m + vec2(0., f)).a - texture(uMud, m - vec2(0., f)).a;
      float la = noise(vU * .16), lb = noise(vU * .16 + vec2(.35, 0.)), lc = noise(vU * .16 + vec2(0., .35));
      vec3 mn = normalize(vec3(-vec2(hx, hy) * 1.7 + (la - vec2(lb, lc)) * .40 - g * puff * 1.25 - dip * .10, 1.));
      vec3 mc = lin(mix(vec3(.93, .47, .02), vec3(1., .74, .12), clamp(noise(vU * .07 + 5.) * .55 + .45 * smoothstep(0., 13., d) + cell * .16, 0., 1.)));      /* darker where it is deep, at the edges, and the comb shines through */
      float ma = smoothstep(.25, .75, M.a) * uMuddy;
      vec3 wet = lit(mc, mn, 1.) + vec3(1., .93, .70) * (pow(max(dot(mn, normalize(vec3(-.42, -.60, .68))), 0.), 26.) * .75 + pow(max(dot(mn, normalize(vec3(.50, .55, .68))), 0.), 14.) * .16);
      over(acc, c, in_); over(acc, wet, ma * .97);
    } else over(acc, c, in_);
  }
  if(uHas.z > .5 && uDress > .01) cut(acc, uOver, uOverD, 3., uDress);
  if(uEyes > .5){ eye(acc, uEyeX - 12.5); eye(acc, uEyeX + 12.5); }
  if(acc.a < .004) discard;
  float fog = 1. - exp(-max(vP.z - uFogAt.y, 0.) * uFogAt.x);
  acc.rgb = mix(acc.rgb, lin(uFog.rgb), fog * uFog.a * uWarm);
  o = vec4(show(acc.rgb), acc.a * uA);
}`;

/* steam, suds, drops, sparkles: round, and nothing more to them than that */
const PUFF_V = LOOK + `
layout(location=0) in vec2 aP; layout(location=1) in vec4 aAt; layout(location=2) in vec4 aCol; layout(location=3) in vec4 aHow;
out vec2 vU; flat out vec4 vC, vH; out vec3 vP;
void main(){ vU = aP; vC = aCol; vH = aHow; vP = aHow.x > 3.5 && aHow.x < 4.5 ? vec3(aAt.x + aP.x * aAt.w, aAt.y - .4, aAt.z + aP.y * aAt.w * aHow.y) : vec3(aAt.xy + aP * vec2(aAt.w, aAt.w * aHow.y), aAt.z); gl_Position = project(vP); }`;
const PUFF_F = LOOK + LIGHT + `
in vec2 vU; flat in vec4 vC, vH; in vec3 vP; out vec4 o;
void main(){
  float l = length(vU); if(l > 1.) discard;
  vec3 n = vec3(vU, sqrt(1. - l * l)), S = normalize(vec3(uSun.xy, max(.3, -uSun.z))); vec3 c = lin(vC.rgb); float a = vC.a;
  if(vH.x < .5){                                             /* steam */
    float w = noise(vU * 2.2 + vH.zz) * .35;
    a *= smoothstep(1., .35, l + w); c *= uSkyC * .55 + uSunC * (.45 + .45 * dot(n, S)) + .12;
  } else if(vH.x < 1.5){                                     /* a soap bubble */
    float rim = pow(1. - n.z, 1.8), hi = smoothstep(.30, .0, length(vU - vec2(-.36, -.40)));
    a *= (.20 + .62 * rim + hi) * smoothstep(1., .94, l);
    c = mix(c, .5 + .5 * cos(6.28 * (n.z * 1.4 + vec3(0., .33, .67))), rim * .35) + hi;
  } else if(vH.x < 2.5){                                     /* a drop of water */
    float hi = smoothstep(.5, .0, length(vU - vec2(-.25, -.3))); a *= smoothstep(1., .8, l); c = c * (.7 + .5 * dot(n, S)) + hi * .8;
  } else if(vH.x < 3.5){ a *= exp(-l * l * 4.) * smoothstep(1., .7, l);   /* a glow */
  } else if(vH.x < 4.5){ a *= (1. - l) * (1. - l) * (1. + 2. * l);      /* the dark under something's feet */
  } else {                                                   /* rays of light, going slowly round */
    float an = atan(vU.y, vU.x), r = .5 + .5 * cos(an * 11. + uT * .09), q = .5 + .5 * cos(an * 7. - uT * .06 + 1.3), z = .5 + .5 * cos(an * 23. + uT * .05);
    a *= (pow(r, 3.) * .62 + pow(q, 4.) * .55 + pow(z, 5.) * .22) * pow(1. - l, 1.35) * smoothstep(.02, .14, l) + exp(-l * l * 26.) * .8;
  }
  o = vec4(show(c), a);
}`;

/* ---------- small sums ---------- */

export const rgb = h => { h = h.replace("#", ""); if(h.length === 3) h = [...h].map(c => c + c).join(""); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255); };
export function hsl(h, s, l){
  const f = n => { const k = (n + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [f(0), f(8), f(4)];
}
export const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* the same every time */
export const dice = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* where a thing is: three rows of four */
export const M = {
  at: (x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) => [sx, 0, 0, x, 0, sy, 0, y, 0, 0, sz, z],
  x: (a, b) => { const o = []; for(let r = 0; r < 12; r += 4){ for(let c = 0; c < 4; c++) o.push(a[r] * b[c] + a[r + 1] * b[c + 4] + a[r + 2] * b[c + 8] + (c === 3 ? a[r + 3] : 0)); } return o; },
  rx: a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]; },
  ry: a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]; },
  rz: a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]; }
};
export const chain = (...m) => m.reduce(M.x);

/* ---------- shapes ----------
 * Each gives back triangles as corner positions; corners closer in direction than
 * a crease are smoothed together. */
function smooth(tris, crease = .72){
  const key = p => p.map(v => Math.round(v * 4096)).join(), near = new Map(), out = [];
  const fn = tris.map(([a, b, c]) => {
    const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]);
    return [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  });
  tris.forEach((t, i) => t.forEach(p => { const k = key(p); near.has(k) ? near.get(k).push(i) : near.set(k, [i]); }));
  const len = fn.map(n => Math.hypot(...n) || 1);
  tris.forEach((t, i) => t.forEach(p => {
    const n = [0, 0, 0];
    for(const j of near.get(key(p))){
      const d = (fn[i][0] * fn[j][0] + fn[i][1] * fn[j][1] + fn[i][2] * fn[j][2]) / (len[i] * len[j]);
      if(d > crease) for(let k = 0; k < 3; k++) n[k] += fn[j][k];
    }
    const l = Math.hypot(...n) || 1; out.push(...p, n[0] / l, n[1] / l, n[2] / l);
  }));
  return out;
}
/* make every face point outwards from the middle of the shape */
const outward = tris => tris.map(t => {
  const [a, b, c] = t, u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  return n[0] * (a[0] + b[0] + c[0]) + n[1] * (a[1] + b[1] + c[1]) + n[2] * (a[2] + b[2] + c[2]) < 0 ? [a, c, b] : t;
});
const FACES = [[0, 1, 2, 1], [0, 1, 2, -1], [1, 2, 0, 1], [1, 2, 0, -1], [2, 0, 1, 1], [2, 0, 1, -1]];

export const shape = {
  ball(N = 12, warp){
    const out = [];
    for(const [a, b, c, s] of FACES){
      const P = (i, j) => { const p = []; p[a] = Math.tan((i / N * 2 - 1) * .7854); p[b] = Math.tan((j / N * 2 - 1) * .7854); p[c] = s; const l = Math.hypot(...p); let q = p.map(v => v / l); return warp ? warp(q) : q; };
      for(let j = 0; j < N; j++) for(let i = 0; i < N; i++){ const p = P(i, j), q = P(i + 1, j), r = P(i + 1, j + 1), t = P(i, j + 1); out.push([p, q, r], [p, r, t]); }
    }
    return smooth(outward(out), -1);
  },
  /* a box with soft edges. `lean` makes the top wider or narrower than the bottom */
  box(w, h, d, r, lean = 1, fine = true){
    const G = fine ? [[-1, -1], [-.62, -1], [-.29, -1], [0, -1], [0, 1], [.29, 1], [.62, 1], [1, 1]] : [[-1, -1], [-.30, -1], [.30, 1], [1, 1]], N = G.length - 1, H = [w / 2, h / 2, d / 2], pos = [], out = [];
    for(const [a, b, c, s] of FACES){
      const P = (i, j) => {
        const p = [], g = []; p[a] = G[i][0]; g[a] = G[i][1]; p[b] = G[j][0]; g[b] = G[j][1]; p[c] = s; g[c] = s;
        const l = Math.hypot(...p), n = p.map(v => v / l), q = n.map((v, k) => g[k] * (H[k] - r) + r * v);
        const k = 1 + (lean - 1) * (.5 - q[1] / h);
        return [q[0] * k, q[1], q[2], ...n];
      };
      for(let j = 0; j < N; j++) for(let i = 0; i < N; i++) for(const t of [[P(i, j), P(i + 1, j), P(i + 1, j + 1)], [P(i, j), P(i + 1, j + 1), P(i, j + 1)]]) for(const v of t) out.push(...v);
    }
    return out;
  },
  /* spun round the y axis: [how wide, how high] all the way up */
  spin(line, N = 28, crease = .72){
    const out = [], P = ([r, y], i) => [Math.cos(i / N * 6.28318) * r, y, Math.sin(i / N * 6.28318) * r];
    for(let k = 0; k < line.length - 1; k++) for(let i = 0; i < N; i++){
      const a = P(line[k], i), b = P(line[k], (i + 1) % N), c = P(line[k + 1], (i + 1) % N), d = P(line[k + 1], i);
      if(line[k][0] > 1e-5) out.push([a, b, c]); if(line[k + 1][0] > 1e-5) out.push([a, c, d]);
    }
    /* the line runs either way up; the faces must still look out */
    let v = 0; for(const [a, b, c] of out) v += a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
    return smooth(v < 0 ? out.map(([a, b, c]) => [a, c, b]) : out, crease);
  },
  /* a pipe along a line */
  tube(path, r, N = 10, closed = false){
    const n = path.length, sub = (a, b) => a.map((v, i) => v - b[i]), unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    let up = null; const rings = path.map((p, i) => {
      const t = unit(sub(path[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], path[closed ? (i + n - 1) % n : Math.max(0, i - 1)]));
      if(!up) up = Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0];
      const s = unit(cross(t, up)); up = unit(cross(s, t));
      const R = typeof r === "function" ? r(i / (n - 1)) : r;
      return Array.from({ length: N }, (_, k) => { const a = k / N * 6.28318, c = Math.cos(a), q = Math.sin(a); return p.map((v, j) => v + (s[j] * c + up[j] * q) * R); });
    });
    const out = [];
    for(let i = 0; i < n - (closed ? 0 : 1); i++) for(let k = 0; k < N; k++){ const A = rings[i], B = rings[(i + 1) % n], l = (k + 1) % N; out.push([A[k], B[l], B[k]], [A[k], A[l], B[l]]); }
    if(!closed) for(const [R, p, f] of [[rings[0], path[0], 1], [rings[n - 1], path[n - 1], -1]]) for(let k = 0; k < N; k++) out.push(f > 0 ? [p, R[(k + 1) % N], R[k]] : [p, R[k], R[(k + 1) % N]]);
    return smooth(out, .4);
  },
  /* a flat outline (going round once) with thickness and a soft front edge */
  slab(line, deep, soft){
    const n = line.length, out = [], mid = line.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]);
    const norm = line.map((p, i) => { const a = line[(i + n - 1) % n], b = line[(i + 1) % n], t = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...t) || 1; let m = [t[1] / l, -t[0] / l]; if(m[0] * (p[0] - mid[0]) + m[1] * (p[1] - mid[1]) < 0) m = m.map(v => -v); return m; });
    const ring = (inn, z) => line.map((p, i) => [p[0] - norm[i][0] * inn, p[1] - norm[i][1] * inn, z]);
    const rings = [ring(0, deep / 2)]; for(const a of [0, .4, .8, 1.2, 1.5708]) rings.push(ring(soft * (1 - Math.cos(a)), -deep / 2 + soft * (1 - Math.sin(a))));
    for(let k = 0; k < rings.length - 1; k++) for(let i = 0; i < n; i++){ const j = (i + 1) % n; out.push([rings[k][i], rings[k][j], rings[k + 1][j]], [rings[k][i], rings[k + 1][j], rings[k + 1][i]]); }
    for(const [R, z] of [[rings[rings.length - 1], -deep / 2], [rings[0], deep / 2]]) for(let i = 0; i < n; i++) out.push([[...mid, z], R[i], R[(i + 1) % n]]);
    return smooth(outward(out), .6);
  },
  raw: tris => smooth(tris, .8),
  /* several shapes as one: [shape, where] */
  join(list){
    const out = [];
    for(const [v, m] of list){
      const c = [0, 1, 2].map(i => [m[i], m[i + 4], m[i + 8]]), q = c.map(a => a[0] * a[0] + a[1] * a[1] + a[2] * a[2] || 1);
      for(let i = 0; i < v.length; i += 6){
        for(let r = 0; r < 12; r += 4) out.push(m[r] * v[i] + m[r + 1] * v[i + 1] + m[r + 2] * v[i + 2] + m[r + 3]);
        const n = [0, 1, 2].map(k => c[0][k] * v[i + 3] / q[0] + c[1][k] * v[i + 4] / q[1] + c[2][k] * v[i + 5] / q[2]), l = Math.hypot(...n) || 1; out.push(n[0] / l, n[1] / l, n[2] / l);
      }
    }
    return out;
  }
};

/* ---------- how far to the edge ---------- */

const ALL = [-30, -8, 130, 140], DOTS = 2;      /* the part of friend()'s picture a square covers, and dots to a unit. A little above it too: a yud that has hopped up for its nekudah has its eyes there */
function distance(cv){
  const w = cv.width, h = cv.height, a = cv.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, w, h).data, INF = 1e9, m = Math.max(w, h);
  const f = new Float64Array(m), v = new Int32Array(m), z = new Float64Array(m + 1), out = new Float64Array(w * h), inn = new Float64Array(w * h);
  for(let i = 0; i < w * h; i++){ const k = a[i * 4 + 3] / 255; out[i] = k >= 1 ? 0 : k <= 0 ? INF : Math.max(0, .5 - k) ** 2; inn[i] = k >= 1 ? INF : k <= 0 ? 0 : Math.max(0, k - .5) ** 2; }
  const line = (d, o, st, n) => {
    for(let i = 0; i < n; i++) f[i] = d[o + i * st];
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for(let q = 1; q < n; q++){ let s; do { s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); } while(s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
    k = 0; for(let q = 0; q < n; q++){ while(z[k + 1] < q) k++; d[o + q * st] = (q - v[k]) ** 2 + f[v[k]]; }
  };
  for(const d of [out, inn]){ for(let i = 0; i < w; i++) line(d, i, w, h); for(let j = 0; j < h; j++) line(d, j * w, 1, w); }
  return Float32Array.from(out, (d, i) => Math.max(-24, Math.min(24, (Math.sqrt(inn[i]) - Math.sqrt(d)) / DOTS)));
}

/* ---------- the letters, for whoever has a screen to draw them on ----------
 * The stage below has them, and so have the bubbles (deep.js), so he meets the same
 * friends everywhere. */
export function people(gl, program){
  const T = gl.TEXTURE_2D, P = program(FACE_V, FACE_F);
  /* ---------- pictures and letters ---------- */
  function texture(fill){
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(T, t); fill();
    for(const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(T, k, gl.CLAMP_TO_EDGE);
    return t;
  }
  const field = cv => texture(() => {
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texImage2D(T, 0, gl.R16F, cv.width, cv.height, 0, gl.RED, gl.FLOAT, distance(cv));
    for(const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(T, k, gl.LINEAR);
  });
  const colour = cv => texture(() => {
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(T, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(T); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  });
  const paper = k => { const c = document.createElement("canvas"); c.width = Math.round((ALL[2] - ALL[0]) * k); c.height = Math.round((ALL[3] - ALL[1]) * k); const g = c.getContext("2d", { willReadFrequently: true }); g.setTransform(k, 0, 0, k, -ALL[0] * k, -ALL[1] * k); return [c, g]; };
  const none = colour(Object.assign(document.createElement("canvas"), { width: 1, height: 1 }));

  const glyphs = new Map();
  function glyph(ch, big = false){                   /* big: its nekudah as it is on something small */
    const key = big ? ch + "+" : ch; if(!glyphs.has(key)){ const [c, g] = paper(DOTS); ink(g, ch, true, 0, big); glyphs.set(key, field(c)); }
    return glyphs.get(key);
  }
  /* the same letter in the same place, with its nekudah left out: what is there and not here is the nekudah */
  function without(ch){
    const key = ch + "-"; if(!glyphs.has(key)){ const [c, g] = paper(DOTS); ink(g, ch, false); glyphs.set(key, field(c)); }
    return glyphs.get(key);
  }
  /* a drawing, once the browser has read it. Until then there is nothing to show */
  const drawings = new Map();
  const HIGH = ALL[3] - ALL[1];
  function drawing(id, svg, top = 0){      /* top: how much further up its picture begins */
    let d = drawings.get(id);
    if(!d){
      drawings.set(id, d = {});
      const im = new Image();
      im.onload = () => {
        if(gl.isContextLost()) return;
        const [c, g] = paper(3); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(im, 0, 0, c.width, c.height); d.pic = colour(c);
        const [e, h] = paper(DOTS); h.setTransform(1, 0, 0, 1, 0, 0); h.drawImage(im, 0, 0, e.width, e.height); d.dist = field(e);
      };
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="${3 * HIGH}" viewBox="${ALL[0]} ${ALL[1] + top} ${ALL[2] - ALL[0]} ${HIGH}">${svg}</svg>`);
    }
    return d;
  }
  /* a photograph of one of the solid things (things.js), for where they can't stand themselves: among the bubbles */
  function photo(src){
    let d = drawings.get(src);
    if(!d){
      drawings.set(src, d = {}); const im = new Image();
      im.onload = () => { if(!gl.isContextLost()) for(const [k, name, make] of [[3, "pic", colour], [DOTS, "dist", field]]){ const [c, g] = paper(k); g.drawImage(im, 0, 24, 100, 100); d[name] = make(c); } };
      im.src = src;
    }
    return d;
  }
  function emoji(ch){
    let d = drawings.get(ch);
    if(!d){
      drawings.set(ch, d = {});
      for(const [k, name, make] of [[3, "pic", colour], [DOTS, "dist", field]]){
        const [c, g] = paper(k); g.font = '86px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, 50, 74); d[name] = make(c);
      }
    }
    return d;
  }

  /* what friend() in art.js was asked for, read back off the picture itself */
  function read(svg, text){
    const h = /hsl\((\d+)/.exec(text.getAttribute("fill") || ""), eye = svg.querySelectorAll(".eyes circle"), whites = [...eye].filter(c => +c.getAttribute("r") > 11), xs = whites.map(c => +c.getAttribute("cx"));
    const parts = svg.querySelectorAll(".suit"), ch = svg.dataset.ch, m = {
      ch, glyph: glyph(ch), col: hsl(h ? +h[1] : 28, .78, .50 * deep(h ? +h[1] : 28)), eye: xs.length ? (xs[0] + xs[1]) / 2 : 50, eyeY: whites.length ? +whites[0].getAttribute("cy") : 40, legless: !svg.querySelector(".feet"), steps: [...svg.querySelectorAll(".feet ellipse")].map(e => +e.getAttribute("cx")), beat: Math.random() * 4.6, dress: 0, shut: +svg.classList.contains("asleep"), gaze: [0, 0],
      faced: svg.classList.contains("faced"), barefoot: svg.classList.contains("barefoot") };
    if(parts.length === 2){
      const [paint, ...rest] = parts[1].children;
      m.under = parts[0].innerHTML.trim() ? drawing("u" + ch, parts[0].innerHTML) : null;
      m.paint = drawing("p" + ch, paint.innerHTML);
      const over = rest.map(e => e.outerHTML).join(""); m.over = over.trim() ? drawing("o" + ch, over) : null;
    }
    return m;
  }

  /* A letter as it is this moment: awake or asleep, dressed or not, and who it is
     looking at. r is where it is on the glass; X, Y and s are the same, further back. */
  function pose(svg, r, X, Y, s, z, { t, dt, calm, touched }, o = {}){
    const text = svg.querySelector(".ch"); if(!text) return null;
    const kx = r.w / 100 * s, ky = r.h / 130 * s, memo = svg._3d || (svg._3d = read(svg, text)), on = svg.classList.contains("dressed"), move = dt && !calm;
    memo.dress = move ? clamp(memo.dress + (on ? 1 : -1) * dt * 3.2, 0, 1) : +on;
    memo.shut = move ? clamp(memo.shut + (svg.classList.contains("asleep") ? 1 : -1) * dt * 5, 0, 1) : +svg.classList.contains("asleep");
    let gaze = o.gaze;
    if(!gaze && touched && touched.left > 0){ const dx = touched.x - r.cx, dy = touched.y - r.y - r.h * .3, l = Math.max(60, Math.hypot(dx, dy)); gaze = [dx / l, dy / l]; }
    const says = svg.dataset.lit, pale = memo.pale || (memo.pale = [0, 0]), to = says === "mark" ? [1, 0] : says === "letter" ? [0, 1] : [0, 0]; for(const i of [0, 1]) pale[i] = move ? clamp(pale[i] + Math.sign(to[i] - pale[i]) * Math.min(Math.abs(to[i] - pale[i]), dt * 9), 0, 1) : to[i];
    if(!memo.bare && memo.ch !== bare(memo.ch)) memo.bare = without(memo.ch);
    const g = memo.gaze; gaze = gaze || [Math.sin(t * .4 + memo.beat) * .25, 0]; const q = dt ? Math.min(1, dt * 9) : 1; g[0] += (gaze[0] - g[0]) * q; g[1] += (gaze[1] - g[1]) * q;
    const b = (t + memo.beat) % 4.6;
    return { ...memo, X, Y, kx, ky, z, a: o.a == null ? 1 : o.a, lid: b < .16 && !calm ? Math.sin(b / .16 * 3.14) : 0, gaze: g, mud: o.mud, muddy: o.fade == null ? 1 : o.fade, eyes: 1 - (memo.faced && memo.dress > .5 ? 1 : 0),
             feet: o.feet !== false && !memo.legless && !(memo.barefoot && memo.dress > .5), warm: o.warm == null ? 1 : o.warm, thick: o.thick || 11, free: o.free || 0 };
  }
  /* a picture, standing up; x, y is its middle */
  const pictured = (d, x, y, z, unit, plain = true, a = 1) => d && d.pic && d.dist ? { under: d, X: x - 50 * unit, Y: y - 74 * unit, kx: unit, ky: unit, z, a, col: [1, 1, 1], eyes: 0, feet: false, dress: 1, shut: 0, lid: 0, gaze: [0, 0], eye: 50, warm: 1, thick: 4, plain } : null;
  const tex = (n, texture_) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(T, texture_ || none); };
  const UNITS = { uGlyph: 1, uUnderD: 2, uOverD: 3, uUnder: 4, uPaint: 5, uOver: 6, uMud: 7, uBare: 9 };
  function draw(f, q, casting, see){
    const u = f.under && f.under.dist, o = f.over && f.over.dist, paint = f.paint && f.paint.pic, dress = f.dress * (f.glyph && !paint ? 0 : 1);
    q("uAt", f.X, f.Y, f.kx, f.ky); q("uZ", f.z); q("uAll", ...ALL); q("uHas", f.glyph ? 1 : 0, u ? 1 : 0, o ? 1 : 0, f.feet ? 1 : 0); if(f.feet) q("uFeet", ...f.steps);
    q("uEyes", f.eyes); q("uEyeX", f.eye); q("uEyeY", f.eyeY || 40); q("uDress", dress);
    tex(1, f.glyph); tex(2, u); tex(3, o);
    if(!casting){
      tex(9, f.bare); q("uNek", f.bare ? 1 : 0); q("uPale", ...(f.bare ? f.pale : [0, 0]));
      tex(4, u && f.under.pic); tex(5, paint); tex(6, o && f.over.pic); tex(7, f.mud);
      const c = f.col.map(v => Math.pow(v, 2.2)), cxw = f.X + 50 * f.kx, cyw = f.Y + 80 * f.ky, z = see.F + f.z;
      q("uCol", ...c); q("uGaze", ...f.gaze); q("uLid", f.lid); q("uShut", f.shut); q("uA", f.a); q("uMuddy", f.mud ? f.muddy : 0); q("uPlain", f.plain ? 1 : 0); q("uWarm", f.warm); q("uThick", f.thick); q("uFree", f.free || 0); q("uRim", f.rim == null ? 3.5 : f.rim);
      /* its back is further off, so it sits a little nearer the middle of the view */
      q("uLean", clamp((see.cx - cxw) / z * 1.15, -.42, .42), clamp((see.cy - cyw) / z * 1.15, -.42, .42) || .1);
      q("uPxU", Math.max(.12, .75 * (1 + f.z / see.F) / (f.kx * see.px)));
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  const ready = p => { for(const n in UNITS) p.u[n] && gl.uniform1i(p.u[n], UNITS[n]); };
  return { P, none, texture, tex, glyph, drawing, photo, emoji, pose, pictured, draw, ready };
}

/* ---------- the stage ---------- */

let only = null, built = null;
export function makeStage(){
  if(!only) only = begin().then(s => built = s).catch(e => { console.warn("3D is off:", e && e.message || e); return null; });
  return only;
}

async function begin(){
  const canvas = document.createElement("canvas");
  canvas.className = "real3d"; canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "low-power" });
  if(!gl) throw new Error("no WebGL 2");
  await document.fonts.load('800 100px "Baloo 2"', "7");      /* 770 has its number over the door */

  const program = (vs, fs) => {
    const p = gl.createProgram();
    for(const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]){
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
      if(!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for(let i = 0; i < n; i++){ const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  };
  const P = { solid: program(SOLID_V, SOLID_F), cast: program(SOLID_V, CAST_F), back: program(BACK_V, BACK_F),
              faceCast: program(FACE_V, FACE_CAST_F), puff: program(PUFF_V, PUFF_F) };

  const T = gl.TEXTURE_2D;
  const quadB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quadB);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const who = people(gl, program), { none, texture, tex, glyph, drawing, emoji } = who;

  /* what the sun can see */
  const SH = Math.min(1536, gl.getParameter(gl.MAX_TEXTURE_SIZE)), shadow = gl.createTexture(), shadowF = gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T, shadow); gl.texStorage2D(T, 1, gl.DEPTH_COMPONENT24, SH, SH);
  gl.texParameteri(T, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(T, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  for(const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(T, k, gl.LINEAR);
  for(const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(T, k, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, T, shadow, 0);
  gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  /* ---------- solid things ---------- */
  const meshes = new Map(), EACH = 20;
  function mesh(name, make){
    let m = meshes.get(name);
    if(!m){
      const v = new Float32Array(make()), vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer();
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
      gl.bindBuffer(gl.ARRAY_BUFFER, ib);
      for(let i = 0; i < 5; i++){ gl.enableVertexAttribArray(2 + i); gl.vertexAttribPointer(2 + i, 4, gl.FLOAT, false, EACH * 4, i * 16); gl.vertexAttribDivisor(2 + i, 1); }
      meshes.set(name, m = { vao, ib, vb, n: v.length / 6, list: new Float32Array(EACH * 8), used: 0, still: 0 });
    }
    return m;
  }
  /* the same name with another shape: the last one goes */
  function remesh(name, make){ const m = meshes.get(name); if(m){ gl.deleteBuffer(m.vb); gl.deleteBuffer(m.ib); gl.deleteVertexArray(m.vao); meshes.delete(name); } return mesh(name, make); }
  /* one more of these, there. The colour is what is painted on it; see SOLID_F for the kinds */
  function put(m, at, col, { kind = 0, gloss = .12, glow = 0, a = 0, b = 1, cast = true } = {}){
    if(m.used * EACH === m.list.length){ const l = new Float32Array(m.list.length * 2); l.set(m.list); m.list = l; }
    if((kind === 18 || kind === 19) && !written) write();
    const o = m.used++ * EACH, l = m.list;
    for(let i = 0; i < 12; i++) l[o + i] = at[i]; l[o + 3] += st.dx;
    l[o + 12] = col[0]; l[o + 13] = col[1]; l[o + 14] = col[2]; l[o + 15] = kind; l[o + 16] = gloss; l[o + 17] = glow; l[o + 18] = a; l[o + 19] = b;
    if(!cast) m.still = Math.max(m.still, 1);
  }

  let faces = [], puffs = [];
  const puffV = gl.createVertexArray(), puffB = gl.createBuffer();
  gl.bindVertexArray(puffV); gl.bindBuffer(gl.ARRAY_BUFFER, quadB); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, puffB); for(let i = 0; i < 3; i++){ gl.enableVertexAttribArray(1 + i); gl.vertexAttribPointer(1 + i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(1 + i, 1); }

  let W = 0, H = 0, px = 0, cap = 2, lost = false, t = 0, host = null, scene = null, raf = 0, prev = 0, slow = 0, seen = 0, box = { left: 0, top: 0 };
  let touched = { x: 0, y: 0, left: 0 };
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); lost = true; only = null; quit(); });

  const st = {
    W: 0, H: 0, t: 0, dt: 0, F: 1, cx: 0, cy: 0, dx: 0 /* everything stands this much further to the right: how a scene goes along a road */, mesh, remesh, put, glyph, drawing, emoji, canvas,
    sun: [-.45, -.80, -.40], sunC: [1.05, .98, .84], skyC: [.50, .58, .68], gndC: [.34, .33, .28],
    fog: [1, 1, 1, 1], fogAt: [0, 0], sky: [[.6, .8, 1], [.9, .95, 1], [.9, .95, 1]], orb: [0, 0, 0, 0], orbC: [1, .9, .6], stars: 0, room: 0,
    look: { c: [0, 0, 0], w: 1000, d: 2000 }, soft: 1.2, ground: { a: [0, 0, 0], b: [0, 0, 0], track: [0, 1, 0, 0], roll: 0, sea: 0 }, unit: 100,
    /* from the screen to a place z behind it, and how much bigger things are there */
    k: z => (st.F + z) / st.F,
    wx: (x, z) => st.cx + (x - st.cx) * st.k(z), wy: (y, z) => st.cy + (y - st.cy) * st.k(z),
    /* an element, in the host's own pixels */
    rect: el => { const r = el.getBoundingClientRect(); return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height, cx: r.left - box.left + r.width / 2, cy: r.top - box.top + r.height / 2, b: r.top - box.top + r.height }; },
    /* A letter with eyes, exactly where its picture is on the page, z behind the glass. */
    friend(svg, z, o = {}){
      const r = o.rect || st.rect(svg); if(r.w < 2 || r.h < 2) return;
      const f = who.pose(svg, r, st.wx(r.x, z), st.wy(r.y, z), st.k(z), z, { t, dt: st.dt, calm: st.calm, touched }, o); if(!f) return;
      f.still = o.cast === false; faces.push(f);
      if(o.on != null) st.touch(f.X + 51 * f.kx - st.dx, o.on, z + 5 * f.kx, 44 * f.kx, .50 * clamp(1 - (o.on - f.Y - 126 * f.ky) / (60 * f.ky), 0, 1));
    },
    /* The dark where a thing stands on something: without it everything floats. Flat on the ground at y. */
    touch(x, y, z, r, a = .5, deep = .55){ if(a > .02) puffs.push([x + st.dx, y, z, r, .05, .07, .13, a, 4, deep, 0, 0]); },
    /* a letter painted on something: no eyes, no feet. x, y is its middle; size is its height in letter units */
    stamp(ch, x, y, z, unit, col, thick = 4){
      faces.push({ glyph: glyph(ch), X: x - 50 * unit, Y: y - middle(ch) * unit, kx: unit, ky: unit, z, a: 1, col, eyes: 0, feet: false, dress: 0, shut: 0, lid: 0, gaze: [0, 0], eye: 50, warm: 1, thick, rim: 0, flat: true });
    },
    /* one with its nekudah on a board: x, y is the middle of the board, kx and ky a unit of it, and `p` how it sits there (sits() in art.js) */
    board(ch, x, y, z, kx, ky, p, col, thick = 4){
      faces.push({ glyph: glyph(ch, true), X: x + p.x * kx, Y: y + p.y * ky, kx: kx * p.u, ky: ky * p.u, z, a: 1, col, eyes: 0, feet: false, dress: 0, shut: 0, lid: 0, gaze: [0, 0], eye: 50, warm: 1, thick, rim: 0, flat: true });
    },
    /* a letter of the game's name: fat, with a white edge. x is its middle and y what it stands on; no eyes, no feet, and it never turns */
    letter(ch, x, y, z, ux, uy, col, thick = 20){
      ux /= GLYPH.size / 100; uy /= GLYPH.size / 100;
      faces.push({ glyph: glyph(ch), X: x - 50 * ux, Y: y - lineOf(ch) * uy, kx: ux, ky: uy, z, a: 1, col, eyes: 0, feet: false, dress: 0, shut: 0, lid: 0, gaze: [0, 0], eye: 50, warm: 1, thick, rim: 5, flat: true });
    },
    /* a picture, standing up. `up`: it is in the air, so it has a light behind it and no shadow */
    picture(d, x, y, z, unit, plain = true, a = 1, up = false){
      const f = who.pictured(d, x, y, z, unit, plain, a); if(!f) return;
      if(up){ f.flat = true; st.puff(x, y, z + 1, unit * 88, [1, .97, .80], .95 * a, 3); }
      faces.push(f);
    },
    /* how: 0 steam, 1 soap, 2 water, 3 glow, 5 rays of light */
    puff(x, y, z, r, col, a, how = 0, tall = 1){ puffs.push([x + st.dx, y, z, r, ...col, a, how, tall, (x * .013 + r) % 7, 0]); }
  };

  function size(){
    const w = host.clientWidth, h = host.clientHeight, p = Math.min(cap, window.devicePixelRatio || 1);
    if(w < 10 || h < 10) return false;
    if(w !== W || h !== H || p !== px){ W = st.W = w; H = st.H = h; px = p; canvas.width = Math.round(W * px); canvas.height = Math.round(H * px); scene.size && scene.size(st); }
    return true;
  }

  let shade = new Float32Array(16);
  function aim(){                                   /* the sun's own view, square on, just big enough */
    const s = st.sun, l = Math.hypot(...s), z = s.map(v => -v / l), a = Math.abs(z[1]) > .95 ? [1, 0, 0] : [0, 1, 0];
    const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], x = cr(a, z), xl = Math.hypot(...x); for(let i = 0; i < 3; i++) x[i] /= xl; const y = cr(z, x);
    const { c, w, h = w, d } = st.look, dot = v => v[0] * c[0] + v[1] * c[1] + v[2] * c[2];
    shade = new Float32Array([x[0] / w, y[0] / h, z[0] / d, 0, x[1] / w, y[1] / h, z[1] / d, 0, x[2] / w, y[2] / h, z[2] / d, 0, -dot(x) / w, -dot(y) / h, -dot(z) / d, 1]);
  }
  function use(p){
    gl.useProgram(p.p); const u = p.u, f = (n, ...v) => u[n] && gl["uniform" + v.length + "f"](u[n], ...v);
    f("uRes", W, H); f("uCam", st.cx, st.cy, st.F); f("uT", t); f("uPx", px); const l = Math.hypot(...st.sun); f("uSun", ...st.sun.map(v => v / l)); f("uSunC", ...st.sunC); f("uSkyC", ...st.skyC); f("uGndC", ...st.gndC);
    f("uFog", ...st.fog); f("uFogAt", ...st.fogAt); f("uSoft", st.soft / SH); f("uUnit", st.unit);
    u.uShade && gl.uniformMatrix4fv(u.uShade, false, shade); u.uShadow && gl.uniform1i(u.uShadow, 0);
    return f;
  }
  /* the real words on the megillah and on the luchos (tools/writing.mjs), fetched the first time there is something to write on */
  const ink = texture(() => { gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(T, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array(1)); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR); }); let written = false;
  function write(){
    written = true; const im = new Image(), sharp = gl.getExtension("EXT_texture_filter_anisotropic");
    im.onload = () => { if(gl.isContextLost()) return; gl.activeTexture(gl.TEXTURE7); gl.bindTexture(T, ink); gl.texImage2D(T, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, im); gl.generateMipmap(T); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if(sharp) gl.texParameterf(T, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4); };
    im.src = "art/writing.webp";
  }
  function solids(p, casting){
    const f = use(p); f("uCast", casting ? 1 : 0); if(p.u.uInk){ tex(6, ink); gl.uniform1i(p.u.uInk, 6); }
    const g = st.ground; f("uG1", ...g.a); f("uG2", ...g.b); f("uTrack", ...g.track); f("uRoll", g.roll); f("uSea", g.sea); f("uBrook", ...(g.brook || [0, 0, 0, 0])); f("uWater", ...(g.water || [0, 0, 0]));
    for(const m of meshes.values()) if(m.used && !(casting && m.still)){ gl.bindVertexArray(m.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, m.n, m.used); }
  }
  function render(){
    const see = { F: st.F, cx: st.cx, cy: st.cy, px };
    aim();
    for(const m of meshes.values()) if(m.used){ gl.bindBuffer(gl.ARRAY_BUFFER, m.ib); gl.bufferData(gl.ARRAY_BUFFER, m.list.subarray(0, m.used * EACH), gl.DYNAMIC_DRAW); }
    faces.sort((a, b) => b.z - a.z);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowF); gl.viewport(0, 0, SH, SH); gl.clear(gl.DEPTH_BUFFER_BIT);
    tex(0, none); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
    solids(P.cast, true);
    { gl.bindVertexArray(quad); const q = use(P.faceCast); who.ready(P.faceCast); q("uCast", 1); for(const f of faces) if(!f.flat && !f.still && f.a > .5) who.draw(f, q, true, see); }
    gl.disable(gl.POLYGON_OFFSET_FILL);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.DEPTH_BUFFER_BIT);
    tex(0, shadow);
    gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(quad);
    { const f = use(P.back); f("uS1", ...st.sky[0]); f("uS2", ...st.sky[1]); f("uS3", ...st.sky[2]); f("uOrb", ...st.orb); f("uOrbC", ...st.orbC); f("uStars", st.stars); f("uRoom", st.room); if(st.skyline) f("uCam", st.cx, st.skyline, st.F); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.enable(gl.DEPTH_TEST);
    solids(P.solid, false);

    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE); gl.depthMask(false);
    puffs.sort((a, b) => b[2] - a[2]);
    let i = 0; const flush = z => {
      const from = i; while(i < puffs.length && puffs[i][2] >= z) i++; if(i === from) return;
      gl.bindVertexArray(puffV); gl.bindBuffer(gl.ARRAY_BUFFER, puffB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(puffs.slice(from, i).flat()), gl.DYNAMIC_DRAW); use(P.puff); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, i - from);
    };
    for(const f of faces){
      flush(f.z); gl.bindVertexArray(quad); const q = use(who.P);
      who.ready(who.P); q("uCast", 0); who.draw(f, q, false, see);
    }
    flush(-1e9); gl.depthMask(true);
  }

  function frame(dt){
    if(lost || !host || !size()) return;
    const r = host.getBoundingClientRect(); box = { left: r.left + host.clientLeft, top: r.top + host.clientTop };
    st.dt = dt; t += dt; st.room = 0; st.stars = 0; st.skyline = 0;      /* where the sky ends, when it is not at the height of his eyes */
    st.t = t; touched.left -= dt;
    for(const m of meshes.values()){ m.used = 0; m.still = 0; } faces = []; puffs = [];
    st.dx = 0; scene.frame(st, dt); render();
  }
  function loop(ts){
    raf = 0; if(!host) return;
    const dt = prev ? Math.min(.05, (ts - prev) / 1000) : 0; const real = prev ? (ts - prev) / 1000 : 0; prev = ts;
    try { frame(dt); } catch(e){ console.warn("3D stopped:", e); return quit(); }
    seen += dt;
    if(seen > 1.5 && real < .5 && !st.calm){                    /* the same rule as in deep.js: fewer pixels first, then flat */
      slow = slow * .97 + (real > .042 ? .03 : 0);
      if(slow > .5){ if(cap <= 1) return quit(); cap = Math.max(1, Math.min(cap, window.devicePixelRatio || 1) - .5); slow = 0; seen = 0; }
    }
    next();
  }
  /* nothing moves for someone who has motion off, so a few looks a second is plenty */
  let idle = 0;
  const next = () => { if(!host || raf) return; if(st.calm){ clearTimeout(idle); idle = setTimeout(() => { if(host && !raf) raf = requestAnimationFrame(loop); }, 110); } else raf = requestAnimationFrame(loop); };
  const poke = e => { touched = { x: e.clientX - box.left, y: e.clientY - box.top, left: 2.2 }; };

  /* Take over a screen. `calm`: he has motion switched off. */
  function open(where, what, calm){
    if(lost) return false;
    if(host && host !== where) close();
    host = where; scene = what; st.calm = !!calm; W = H = 0; prev = 0; slow = 0; seen = 0; t = 40;
    host.prepend(canvas); host.addEventListener("pointerdown", poke, true); host.addEventListener("pointermove", poke, true);
    try { frame(0); } catch(e){ console.warn("3D stopped:", e); quit(); return false; }
    if(!host) return false;
    host.classList.add("real"); next();
    return true;
  }
  function close(){
    if(raf) cancelAnimationFrame(raf); raf = 0; clearTimeout(idle);
    if(host){ host.classList.remove("real"); host.removeEventListener("pointerdown", poke, true); host.removeEventListener("pointermove", poke, true); }
    canvas.remove(); host = null; scene = null;
  }
  /* The flat pictures were there all along, so there is always something to see. */
  function quit(){ close(); }

  const mud = texture(() => {});
  return { open, close, st, where: () => host, on: () => !!host && !lost, ready: letters => { for(const c of letters) glyph(c); },
    /* the honey he is putting on, straight from the canvas honey.js draws it on */
    honeyFrom(cv){ gl.activeTexture(gl.TEXTURE7); gl.bindTexture(T, mud); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(T, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      for(const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(T, k, gl.LINEAR); for(const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(T, k, gl.CLAMP_TO_EDGE); return mud; },
    once: (dt = .016) => frame(dt), stats: () => ({ px, cap, size: canvas.width + "x" + canvas.height, error: gl.getError(), corners: [...meshes].filter(([, m]) => m.used).map(([n, m]) => [n, m.n * m.used, m.used]).sort((a, b) => b[1] - a[1]) }) };
}

export const stageNow = () => built;

/* Draw this screen for real if we can. What comes back takes it down again.
   It may arrive a moment after the screen does; the flat pictures are there till then. */
export function real(app, which, host, scene){
  if(app.state.flat) return () => {};
  let gone = false, stage = null;
  makeStage().then(s => { if(s && !gone && app.current === which && s.open(host, scene, app.reduced)) stage = s; });
  return () => { gone = true; if(stage && stage.where() === host) stage.close(); stage = null; };
}
