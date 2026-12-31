/* The letters themselves, drawn here, the way a siddur prints them.
 *
 * Until 31 December 2026 they were whatever plain lettering the device had. There a vov, a yud and a long nun are three
 * bars, and only how long they are tells them apart: in a bubble, where each is as big as goes in, nothing does. In a
 * siddur every one of them has a head, and what a child learns here he has to find again there. Shape is the main cause
 * of mix-ups (Treiman, Kessler and Pollo, 2006). And on a tablet that isn't Apple's they would have been other letters
 * again. Now they are the same everywhere.
 *
 * What to look for in each, and what is drawn so that it can't be missed:
 *   ב has a heel at the back, כ is round there        ד has a corner that sticks out, ר is round
 *   ה has a gap over its left leg, ח has none, ת has a foot      ו has a head to one side, ז to both, י is short, ן long
 *   ס is round below, ם is square                      ט is open at the top, מ at the bottom
 *
 * Every letter is drawn in a space 100 high: 0 is the top of it, and 100 the line it stands on. Lamed's neck goes up
 * over it, and what hangs down goes to 135. A corner is [x, y, r]: how far from the corner its bend begins. Around the
 * outside clockwise, and what is cut out of the middle (samech, final mem) after that. */

const S = 3;       /* no corner is sharp */
const RAW = {
  "א": [[0, -4, S], [22, -4, 6], [55, 39, 3], [62, 27, 10], [58, -4, S], [82, -4, 5], [84, 26, 18], [69, 57, 6], [92, 87, 8], [92, 100, S], [66, 100, 6], [31, 55, 4], [24, 72, 12], [27, 100, S], [3, 100, S], [2, 72, 20], [19, 40, 6]],
  "ב": [[2, -6, S], [12, 0, 5], [76, 0, 22], [76, 75, S], [89, 75, S], [89, 100, S], [0, 100, 4], [0, 75, 4], [55, 75, 3], [55, 25, 8], [8, 25, 6]],
  "ג": [[8, -6, S], [18, 0, 5], [45, 0, 14], [48, 40, 30], [60, 100, S], [39, 100, S], [33, 75, 6], [27, 78, 8], [21, 100, S], [0, 100, S], [5, 76, 14], [27, 55, 10], [26, 25, 5], [13, 25, 6]],
  "ד": [[0, -6, S], [10, 0, 5], [88, 0, S], [88, 25, 5], [77, 25, 3], [77, 100, S], [55, 100, S], [55, 25, 4], [6, 25, 6]],
  "ה": [[0, -6, S], [10, 0, 5], [84, 0, 10], [84, 100, S], [62, 100, S], [62, 25, 4], [6, 25, 6]],
  "ו": [[0, -6, S], [10, 0, 5], [36, 0, 8], [40, 16, 10], [38, 100, S], [17, 100, S], [17, 25, 6], [6, 25, 6]],
  "ז": [[0, -5, S], [12, 1, 6], [56, -3, 5], [55, 20, 6], [42, 25, 5], [38, 48, 14], [41, 100, S], [20, 100, S], [17, 50, 16], [20, 25, 5], [5, 25, 6]],
  "ח": [[0, -6, S], [10, 0, 5], [86, 0, 10], [86, 100, S], [64, 100, S], [64, 25, 4], [32, 25, 4], [32, 100, S], [10, 100, S], [10, 25, 4], [5, 25, 5]],
  "ט": [[0, -5, S], [22, -5, 5], [24, 76, 12], [66, 76, 18], [66, 25, 14], [55, 24, 4], [50, 38, S], [38, 34, S], [44, 0, 14], [88, 0, 34], [88, 100, 34], [2, 100, 30]],
  "י": [[0, -6, S], [10, 0, 5], [36, 0, 8], [40, 18, 10], [37, 42, 10], [27, 58, S], [19, 50, 4], [21, 25, 5], [6, 25, 6]],
  "כ": [[2, -6, S], [12, 0, 5], [82, 0, 48], [82, 100, 48], [0, 100, 4], [0, 75, 4], [60, 75, 24], [60, 25, 24], [8, 25, 6]],
  "ל": [[4, -36, S], [12, -30, 4], [26, -30, 4], [23, 0, 4], [78, 0, 14], [80, 34, 22], [56, 76, 18], [54, 100, S], [31, 100, S], [34, 72, 18], [57, 46, 14], [56, 25, 4], [2, 25, 4], [4, 0, 4]],
  "מ": [[0, -5, S], [22, -5, 6], [32, 18, 5], [50, 0, 20], [92, 0, 36], [92, 100, S], [48, 100, S], [48, 76, S], [70, 76, 3], [70, 25, 14], [55, 24, 12], [42, 36, 8], [34, 52, 12], [28, 100, S], [5, 100, S], [13, 55, 16], [17, 36, 10]],
  "נ": [[8, -6, S], [18, 0, 5], [48, 0, 12], [50, 100, S], [0, 100, 4], [0, 75, 4], [28, 75, 3], [28, 25, 6], [14, 25, 6]],
  "ס": [[0, -6, S], [10, 0, 5], [90, 0, 36], [90, 101, 47], [6, 101, 47], [6, 25, 4]],
  "ע": [[0, -5, S], [22, -5, 5], [40, 62, 5], [56, 44, 14], [54, -5, S], [78, -5, 5], [80, 40, 30], [52, 84, 26], [6, 108, S], [2, 86, S], [26, 77, 8], [12, 34, 20]],
  "פ": [[4, 0, 18], [91, 0, 38], [91, 100, 38], [0, 100, 4], [0, 76, 4], [69, 76, 20], [69, 25, 18], [26, 25, 6], [26, 35, 5], [38, 37, S], [35, 57, S], [4, 55, 16]],
  "צ": [[0, -5, S], [23, -5, 6], [50, 34, 4], [58, 22, 10], [55, -5, S], [79, -5, 5], [80, 26, 18], [65, 51, 6], [84, 76, 8], [84, 100, S], [2, 100, 4], [2, 75, 4], [51, 75, 4]],
  "ק": [[0, -6, S], [10, 0, 5], [84, 0, 20], [84, 46, 26], [62, 82, 12], [60, 100, S], [39, 100, S], [41, 74, 16], [62, 45, 12], [62, 25, 4], [6, 25, 6]],
  "ר": [[0, -6, S], [10, 0, 5], [80, 0, 38], [80, 100, S], [58, 100, S], [58, 25, 14], [6, 25, 6]],
  "ש": [[0, -5, S], [22, -5, 5], [26, 62, 8], [40, 58, 10], [49, 38, 12], [47, -5, S], [69, -5, 5], [71, 40, 20], [56, 76, 5], [72, 73, 10], [91, 48, 20], [92, -5, S], [115, -5, 5], [113, 52, 30], [92, 100, 30], [26, 100, 22], [6, 74, 20]],
  "ת": [[6, -6, S], [16, 0, 5], [94, 0, 12], [94, 100, S], [72, 100, S], [72, 25, 4], [40, 25, 4], [40, 74, 18], [28, 100, 14], [0, 100, S], [0, 78, 5], [13, 76, 6], [18, 62, 10], [18, 25, 4], [12, 25, 5]],
  "ך": [[0, -6, S], [10, 0, 5], [80, 0, 34], [80, 135, S], [58, 135, S], [58, 25, 12], [6, 25, 6]],
  "ם": [[0, -6, S], [10, 0, 5], [84, 0, 10], [84, 100, 5], [6, 100, 5], [6, 25, 4]],
  "ן": [[0, -6, S], [10, 0, 5], [36, 0, 8], [40, 16, 10], [38, 135, S], [17, 135, S], [17, 25, 6], [6, 25, 6]],
  "ף": [[4, 0, 18], [84, 0, 34], [84, 135, S], [62, 135, S], [62, 25, 14], [26, 25, 6], [26, 36, 5], [43, 38, S], [40, 58, S], [4, 56, 16]],
  "ץ": [[0, -5, S], [23, -5, 6], [38, 36, 5], [52, 20, 12], [50, -5, S], [74, -5, 5], [75, 26, 20], [51, 60, 14], [50, 135, S], [28, 135, S], [28, 62, 14]]
};
/* what is cut out of the middle, and what stands by itself */
const MORE = {
  "ה": [[[12, 51, S], [32, 43, S], [33, 100, S], [11, 100, S]]],
  "ק": [[[8, 50, S], [28, 42, S], [29, 135, S], [8, 135, S]]],
  "ס": [[[28, 25, 5], [28, 77, 24], [68, 77, 24], [68, 25, 15]]],
  "ם": [[[28, 25, S], [28, 75, S], [62, 75, S], [62, 25, 5]]]
};
/* the ones with a dot of their own: where it is */
const DOTS = { "\uFB31": ["ב", 31, 50], "\uFB3B": ["כ", 32, 50], "\uFB44": ["פ", 52, 51.5], "\uFB4A": ["ת", 57, 58], "\uFB2A": ["ש", 103, -20], "\uFB2B": ["ש", 11, -20] };

/* ---------- from corners to an outline ---------- */
/* as big as a letter is in the pictures: 65 from the line to the top. x is measured from the middle of it, y from its line */
export const TALL = 65; const K = TALL / 100, two = v => +v.toFixed(2);
function trace(points, mid){
  const P = points.map(([x, y, r = S]) => [(x - mid) * K, (y - 100) * K, r * K]), n = P.length, len = P.map((p, i) => { const q = P[(i + 1) % n]; return Math.hypot(q[0] - p[0], q[1] - p[1]); });
  let d = "";
  P.forEach((p, i) => {
    const a = P[(i + n - 1) % n], b = P[(i + 1) % n], la = len[(i + n - 1) % n], lb = len[i];
    const r = Math.min(p[2], p[2] * la / (p[2] + a[2]), p[2] * lb / (p[2] + b[2])) || 0, u = [(a[0] - p[0]) / la, (a[1] - p[1]) / la], v = [(b[0] - p[0]) / lb, (b[1] - p[1]) / lb];
    /* the bend is part of a circle: h is how far its two handles reach towards the corner */
    const turn = Math.PI - Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))), h = turn < .02 ? r * .33 : r * 4 / 3 * Math.tan(turn / 4) / Math.tan(turn / 2), at = (w, t) => two(p[0] + w[0] * t) + " " + two(p[1] + w[1] * t);
    d += `${i ? "L" : "M"}${at(u, r)}C${at(u, r - h)} ${at(v, r - h)} ${at(v, r)}`;
  });
  return d + "Z";
}
/* What each stands on, so that its feet are under its legs: the middle of each leg. One with a single leg has both feet together
   there, and one with a flat or a round bottom has them under that. From the middle of the letter */
function feetOf(all, mid){
  const legs = all.flatMap(p => p.map((a, i) => [a, p[(i + 1) % p.length]]).filter(([a, b]) => a[1] > 96 && b[1] > 96 && a[0] !== b[0]).map(([a, b]) => [Math.min(a[0], b[0]), Math.max(a[0], b[0])])).sort((a, b) => a[0] - b[0]);
  const m = ([a, b]) => ((a + b) / 2 - mid) * K, first = legs[0] || [6, 62], last = legs[legs.length - 1] || first; if(legs.length > 1) return [m(first), m(last)];
  const half = Math.max(11.5, Math.min(16, (first[1] - first[0]) / 2 * K - 9)); return [m(first) - half, m(first) + half];
}
const made = new Map();
/* { d: its outline, l, r: how far it reaches to the left and the right of its middle, top: how high over its line, low: how far under it, less than nothing for a yud, which ends above it, dot: [x, y] or null, feet: where its two feet are } */
export function shape(c){
  if(made.has(c)) return made.get(c); const [root, x, y] = DOTS[c] || [c], raw = RAW[root]; if(!raw) return null;
  const all = [raw, ...(MORE[root] || [])], xs = all.flat().map(p => p[0]), ys = all.flat().map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), mid = (a + b) / 2;
  const out = { d: all.map(p => trace(p, mid)).join(""), l: (mid - a) * K, r: (b - mid) * K, top: (100 - Math.min(...ys)) * K, low: (Math.max(...ys) - 100) * K, dot: x == null ? null : [(x - mid) * K, (y - 100) * K], feet: feetOf(all, mid) };
  made.set(c, out); return out;
}
