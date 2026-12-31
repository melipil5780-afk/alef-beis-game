/* The little game noises, made in code. No files, no downloads, and a grown-up
 * can switch the lot off to leave only Mum's voice. */

let AC = null, dead = false, on = true;

export function enable(v){ on = !!v; }

/* The one audio context, shared with her voice. An iPhone parks it as
   "interrupted" after a phone call or a locked screen, not only "suspended", so
   anything that is not running gets asked to run. And sometimes it comes back saying
   "running" with its clock stopped, and then nothing is ever heard again: so every
   finished tap looks whether the clock is moving, and if not the next one makes a new
   one. Her recordings are decoded apart from it and simply carry on in the new one. */
/* Only waking up is not stuck: Safari can take most of a second over it. The next tap used
   to throw that one away and start again, so a boy who kept tapping heard nothing at all. */
const WAKING = 3000;
let stuck = false, looking = false, asked = 0;
export function tapped(){
  if(stuck && AC){ try { AC.close().catch(() => {}); } catch {} AC = null; asked = 0; }
  stuck = false;
  const c = context(); if(!c || looking) return;
  looking = true;
  const was = c.currentTime, going = c.state === "running";
  if(going) asked = 0; else asked = asked || performance.now();
  setTimeout(() => { looking = false; if(c.currentTime !== was) asked = 0; stuck = c === AC && !document.hidden && c.currentTime === was && (going || performance.now() - asked > WAKING); }, 400);
}
export function context(){
  if(!AC && !dead){
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { dead = true; }
  }
  if(AC && AC.state !== "running"){ try { AC.resume().catch(() => {}); } catch {} }
  return AC;
}
/* The same one, but only if it is already going: this never makes or wakes it. */
export const running = () => AC && AC.state === "running" ? AC : null;
/* Nothing makes a noise from a tab nobody is looking at. */
const ctx = () => (on && !document.hidden ? context() : null);

function noise(c, dur){
  const n = Math.max(1, c.sampleRate * dur | 0);
  const b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for(let i=0;i<n;i++) d[i] = (Math.random()*2 - 1) * (1 - i/n);
  return b;
}

function tone(c, t, f0, f1, dur, vol, type = "sine"){
  const o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(c.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

function hiss(c, t, dur, vol, type, freq, q = 1){
  const s = c.createBufferSource(); s.buffer = noise(c, dur);
  const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(c.destination); s.start(t);
}

/* The bubble burst: a wet little snap. Pitched by size, so small bubbles
   pop higher than big ones — the sort of detail that makes a tap feel real. */
export function pop(size = 1){
  const c = ctx(); if(!c) return; const t = c.currentTime;
  const k = 1 / Math.max(0.5, size);
  hiss(c, t, 0.07, 0.3, "bandpass", 1500 * k, 1.1);
  tone(c, t, 880 * k, 230 * k, 0.1, 0.26);
}

/* A wooden shape-sorter clunk. */
export function clunk(){
  const c = ctx(); if(!c) return; const t = c.currentTime;
  tone(c, t, 190, 58, 0.18, 0.4);
  hiss(c, t, 0.05, 0.24, "lowpass", 760);
}

/* The card did not fit. Soft, blunt, not a buzzer — the material says no,
   nobody tells him off. */
export function bonk(){
  const c = ctx(); if(!c) return; const t = c.currentTime;
  tone(c, t, 300, 210, 0.12, 0.16, "triangle");
}

export function drop(){
  const c = ctx(); if(!c) return;
  tone(c, c.currentTime, 620, 940, 0.09, 0.15, "triangle");
}

/* A dot lights up under his finger. Tiny, so hundreds of them do not grate. */
export function tick(step = 0){
  const c = ctx(); if(!c) return;
  const f = 560 + (step % 9) * 55;
  tone(c, c.currentTime, f, f, 0.045, 0.05, "sine");
}

/* A little bell, up and down the same five notes however he drums: they always go together. */
export function chime(step = 0){
  const c = ctx(); if(!c) return; const f = [523, 587, 659, 784, 880, 784, 659, 587][step % 8];
  tone(c, c.currentTime, f, f, 0.32, 0.10, "sine"); tone(c, c.currentTime, f * 2, f * 2, 0.18, 0.035, "sine");
}

export function sparkle(){
  const c = ctx(); if(!c) return; const t = c.currentTime;
  [523, 659, 784, 1047].forEach((f,i) => tone(c, t + i*0.09, f, f, 0.25, 0.16, "triangle"));
}

/* A bubble that nobody caught, fizzing out at the top. */
export function fizz(){
  const c = ctx(); if(!c) return;
  hiss(c, c.currentTime, 0.11, 0.07, "highpass", 2600);
}

export function scrub(){
  const c = ctx(); if(!c) return;
  hiss(c, c.currentTime, 0.08, 0.06, "bandpass", 1700 + Math.random() * 900, 1.4);
}
export function splash(){
  const c = ctx(); if(!c) return;
  hiss(c, c.currentTime, 0.7, 0.16, "bandpass", 1300, .6);
}
export function squeak(){
  const c = ctx(); if(!c) return; const t = c.currentTime;
  tone(c, t, 700, 1250, 0.09, 0.14, "triangle"); tone(c, t + .11, 1150, 640, 0.12, 0.12, "triangle");
}

/* The sheep takes off, and comes down among the bubbles, on the tank, and so on. */
export function hop(){
  const c = ctx(); if(!c) return;
  tone(c, c.currentTime, 260, 620, 0.22, 0.13, "triangle");
}
export function landed(where){
  if(where === "pop"){ plop(0); fizz(); }
  else if(where === "train") honk();
  else if(where === "honey"){ plop(3); gloop(); }
  else if(where === "blast") boing();
  else if(where === "in") sparkle();
  else clunk();
}

/* the party: a layer landing, sprinkles, a match, a breath, and a good bite */
export function plop(n = 0){
  const c = ctx(); if(!c) return; const t = c.currentTime;
  tone(c, t, 150 + n * 45, 70 + n * 25, 0.2, 0.34); hiss(c, t, 0.09, 0.12, "lowpass", 520);
}
export function shake(){
  const c = ctx(); if(!c) return; const t = c.currentTime;
  for(let i = 0; i < 3; i++) hiss(c, t + i * .06, 0.05, 0.05, "highpass", 5200);
}
export function light(){
  const c = ctx(); if(!c) return; const t = c.currentTime;
  hiss(c, t, 0.24, 0.10, "bandpass", 2400, .7); tone(c, t + .10, 520, 880, 0.22, 0.09, "triangle");
}
export function blow(){
  const c = ctx(); if(!c) return;
  hiss(c, c.currentTime, 0.34, 0.20, "bandpass", 620, .5);
}
export function munch(){
  const c = ctx(); if(!c) return; const t = c.currentTime;
  hiss(c, t, 0.06, 0.20, "bandpass", 900, .9); hiss(c, t + .07, 0.05, 0.13, "bandpass", 640, .9);
}

/* honey coming off the spoon: slow, round and low */
export function gloop(){
  const c = ctx(); if(!c) return; const t = c.currentTime;
  tone(c, t, 230, 105, 0.20, 0.13); tone(c, t + .13, 290, 140, 0.17, 0.08);
}
/* the things of the Jewish year, when they are touched: a grogger rattles, a shofar gives a tekiah, a flame is lit, a dreidel hums as it goes round */
export function toy(name){
  const c = ctx(); if(!c) return; const t = c.currentTime;
  if(name === "grogger") for(let i = 0; i < 16; i++) hiss(c, t + i * .085, 0.035, 0.17, "bandpass", 1500 + (i % 3) * 420, 1.6);
  else if(name === "shofar"){ tone(c, t, 233, 236, 0.24, 0.09, "sawtooth"); tone(c, t + .20, 349, 352, 1.05, 0.10, "sawtooth"); tone(c, t + .20, 349, 354, 1.05, 0.10, "triangle"); }
  else if(name === "dreidel"){ for(let i = 0; i < 9; i++) tone(c, t + i * .15, 330 - i * 14, 390 - i * 16, 0.17, 0.05, "triangle"); hiss(c, t + 1.4, 0.05, 0.10, "bandpass", 1700); }
  else if(["menorah", "candles", "fire"].includes(name)) light();
  else { hop(); sparkle(); }
}
/* sweets coming down, and one going in the bowl */
export function patter(){
  const c = ctx(); if(!c) return; const t = c.currentTime;
  for(let i = 0; i < 9; i++) tone(c, t + i * .11 + Math.random() * .05, 900 + Math.random() * 900, 700, 0.06, 0.07, "triangle");
}
export function caught(n = 0){
  const c = ctx(); if(!c) return; const t = c.currentTime, f = [523, 587, 659, 784, 880, 1047][n % 6];
  tone(c, t, f, f * 1.5, 0.12, 0.17, "triangle"); hiss(c, t, 0.03, 0.10, "highpass", 3000);
}
/* up out of the siddur: a breath of air, and little bells that climb with it. (It was the roar of a rocket) */
export function rising(){
  const c = ctx(); if(!c) return; const t = c.currentTime;
  hiss(c, t, 1.3, 0.09, "bandpass", 1500, .5); tone(c, t, 196, 784, 1.35, 0.09, "sine");
  [392, 494, 587, 784, 988, 1175, 1568].forEach((f, i) => tone(c, t + .06 + i * .15, f, f, .42, .085 - i * .006, "sine"));
}
export function boing(){
  const c = ctx(); if(!c) return; const t = c.currentTime;
  tone(c, t, 180, 420, 0.10, 0.18, "triangle"); tone(c, t + .10, 420, 240, 0.16, 0.12, "triangle");
}

/* the tank's horn, a doorbell, a coin in the pushka, and the light that goes on in a window */
/* the train's whistle, and its steam */
export function toot(){ const c = ctx(); if(!c) return; const t = c.currentTime; for(const [at, dur] of [[0, .2], [.27, .5]]) for(const f of [466, 587]) tone(c, t + at, f, f * .98, dur, .13, "triangle"); }
export function chug(){ const c = ctx(); if(!c) return; hiss(c, c.currentTime, .11, .11, "lowpass", 900); }
export function honk(){ const c = ctx(); if(!c) return; const t = c.currentTime; for(const [at, d] of [[0, .11], [.16, .22]]) for(const f of [392, 494]) tone(c, t + at, f, f * .99, d, .075, "sawtooth"); }
export function bell(n = 0){ const c = ctx(); if(!c) return; const t = c.currentTime, k = [1, 1.122, .891, 1.26][n % 4]; tone(c, t, 988 * k, 984 * k, .42, .11); tone(c, t + .15, 784 * k, 780 * k, .55, .10); }
export function coin(){ const c = ctx(); if(!c) return; const t = c.currentTime; for(const [at, f, v] of [[0, 2350, .09], [.05, 3140, .06], [.13, 2100, .06], [.19, 2790, .04]]) tone(c, t + at, f, f * .995, .16, v, "triangle"); }
export function glow(n = 0){ const c = ctx(); if(!c) return; const t = c.currentTime, f = 523 * Math.pow(2, [0, 2, 4, 7, 9, 12][n % 6] / 12); tone(c, t, f, f, .50, .12); tone(c, t + .09, f * 1.5, f * 1.5, .60, .07); }
export function motor(){ const c = ctx(); if(!c) return; const t = c.currentTime; for(let i = 0; i < 9; i++) hiss(c, t + i * .10, .07, .055, "lowpass", 420 + (i % 2) * 90); }
export function quack(){ const c = ctx(); if(!c) return; const t = c.currentTime; for(const at of [0, .17]) tone(c, t + at, 520, 330, .12, .09, "sawtooth"); }
