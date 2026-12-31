/* The Jewish year going round: what stands beside the path today. Only rules in here, no pictures
 * (things.js has them, land.js puts them down).
 *
 * On Shabbos and on Yom Tov itself nobody is playing on a tablet, so its things come in the days
 * before, when a child hears about it in cheder and at home, and stay for the days when he does
 * play: Chanukah, Purim, Chol HaMoed. On a Friday the candles and the challah are out.
 *
 * The Hebrew date comes from the device's own calendar: nothing is asked of the internet, and a
 * device that can't do it simply has the plain path. It turns over at midnight here and not at
 * nightfall, which is close enough for "it is coming".
 */
let fmt = null;
export function hebrew(date){
  try {
    fmt = fmt || new Intl.DateTimeFormat("en-u-ca-hebrew", { day: "numeric", month: "long" });
    const p = Object.fromEntries(fmt.formatToParts(date).map(x => [x.type, x.value])); return { day: +p.day, month: p.month };
  } catch { return { day: 0, month: "" }; }
}

/* id, when it begins, how many days before it the things come out, how many days it lasts, what
   stands there (the most important first), what lies about in the grass (name, how many, how big),
   `fruit` when every tree has some, and what she says. The first one that fits is the one, so the short ones stand before the long. */
export const YEAR = [
  { id: "torah",      name: "Simchas Torah",  on: ["Tishri 22"],            before: 1,  days: 2, clip: "yomtov-yomtov",    things: ["torah", "flag"],               more: [["flag", 5, .20]] },
  { id: "sukkos",     name: "Sukkos",         on: ["Tishri 15"],            before: 4,  days: 7, clip: "yomtov-yomtov",    things: ["sukkah", "lulav", "esrog"],    more: [["sukkah", 2, .34]] },
  { id: "year",       name: "Rosh Hashana",   on: ["Tishri 1"],             before: 14, days: 2, clip: "yomtov-year",      things: ["shofar", "apple", "rimon"],    more: [], fruit: true },
  { id: "chanukah",   name: "Chanukah",       on: ["Kislev 25"],            before: 7,  days: 8, clip: "yomtov-chanukah",  things: ["menorah", "dreidel"],          more: [["dreidel", 7, .15]] },
  { id: "tubishvat",  name: "Tu BiShvat",     on: ["Shevat 15"],            before: 7,  days: 1, clip: "yomtov-tubishvat", things: ["fruit", "fruittree"],          more: [], fruit: true },
  /* from the day Adar comes in, there is more simcha */
  { id: "purim",      name: "Purim",          on: ["Adar II 14", "Adar 14"], before: 13, days: 2, clip: "yomtov-purim",    things: ["megillah", "mishloach", "grogger"], more: [["grogger", 5, .17]] },
  { id: "pesach",     name: "Pesach",         on: ["Nisan 15"],             before: 14, days: 8, clip: "yomtov-pesach",    things: ["matzah", "kiddush"],           more: [["bloom", 40, 1]] },
  { id: "lagbaomer",  name: "Lag BaOmer",     on: ["Iyar 18"],              before: 5,  days: 1, clip: "yomtov-lagbaomer", things: ["flag", "fire"],                more: [["flag", 6, .20]] },
  { id: "shavuos",    name: "Shavuos",        on: ["Sivan 6"],              before: 5,  days: 2, clip: "yomtov-yomtov",    things: ["luchos", "torah"],             more: [["bloom", 40, 1]] }
];
export const SHABBOS = { id: "shabbos", name: "Shabbos", clip: "yomtov-shabbos", things: ["candles", "challah", "kiddush"], more: [] };

const DAY = 864e5, noon = d => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
const begins = (y, d) => { const h = hebrew(d); return y.on.includes(h.month + " " + h.day); };

/* `in`: how many days until it begins, 0 on the first day, less than nothing after that. */
export function season(date){
  const today = noon(date), friday = today.getDay() === 5; let is = null;
  for(const y of YEAR){
    for(let k = y.before; k > -y.days && !is; k--) if(begins(y, new Date(+today + k * DAY))) is = { ...y, in: k };
    if(is) break;
  }
  /* the menorah has as many lights as there have been nights */
  if(is && is.id === "chanukah") is.lit = is.in > 0 ? 0 : 1 - is.in;
  if(!friday) return is;
  /* Friday: Shabbos comes first, unless it is Yom Tov tonight */
  if(!is) return { ...SHABBOS, in: 1 };
  return is.in === 1 ? is : { ...is, things: [is.things[0], "candles", "challah"], clip: SHABBOS.clip };
}
/* one of them, whatever the day is: for a grown-up who wants to see it (the settings) */
export const look = id => { const y = [SHABBOS, ...YEAR].find(y => y.id === id); return y ? { ...y, in: 0 } : null; };

/* what each thing is called, for a grown-up's screen reader */
export const CALLED = { esrog: "Esrog", lulav: "Lulav", menorah: "Menorah", kiddush: "Kiddush cup", shofar: "Shofar", sukkah: "Sukkah", challah: "Challah", rimon: "Pomegranate", torah: "Sefer Torah", candles: "Shabbos candles", fruit: "Fruits of the Land of Israel", fruittree: "Fruit tree", megillah: "Megillah", grogger: "Grogger", mishloach: "Mishloach manos", matzah: "Matzah", fire: "Lag BaOmer fire", flag: "Flag", luchos: "The luchos", apple: "Apple and honey", dreidel: "Dreidel" };
