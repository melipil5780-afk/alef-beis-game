/* What the little ones' Mitzvah Tank brings to a home: which mitzvah it is this time. Only rules in here,
 * no pictures (visit.js draws the home, train.js is the game).
 *
 * Every trip ends in a home, and never with the same mitzvah twice in a row. When a Yom Tov is coming,
 * every other trip brings what belongs to it, and on a Friday what belongs to Shabbos. */
export const ALWAYS = ["candles", "mezuzah", "challah", "siddur", "kiddush"];
/* what of the time of year (year.js) can be brought to somebody's home */
export const SEASON = ["menorah", "matzah", "mishloach", "megillah", "shofar", "apple", "lulav", "esrog", "fruit", "kiddush", "candles", "challah"];
/* these happen at the front door. The menorah stands in the doorway, across from the mezuzah */
export const DOOR = ["mezuzah", "menorah", "mishloach"], atDoor = t => DOOR.includes(t);

/* The tank and the train take turns, a round each: two homes with the one, and then two with the other. n is how many homes he has been to */
export const ROUND = 2, byRail = n => Math.floor((n || 0) / ROUND) % 2 === 1;

/* n: how many homes he has been to. last: what the last one was */
export function deed(n, season = null, last = ""){
  const now = season ? season.things.filter(t => SEASON.includes(t)) : [], row = ALWAYS.filter(t => !now.includes(t));
  const first = now.length && n % 2 === 0 ? now[(n >> 1) % now.length] : row[(now.length ? n >> 1 : n) % row.length];
  return first !== last ? first : [...now, ...row].find(t => t !== last);
}
