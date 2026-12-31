/* Someone who lives outside 770.
 *
 * Everything in this game so far has been things to do. There was nobody in
 * it. That is the difference between the games a three-year-old asks for
 * again and the ones he puts down: something that notices him. The dove is
 * not a target, it teaches nothing, and popping it is not a thing you can do.
 * It flies about, it looks at whatever he just touched, and it is pleased
 * when something pops. That is all, and that is the point.
 *
 * A dove because the rule for this game is kosher creatures only, and because it is
 * the bird of Noach, and of the Jewish people in Shir HaShirim. No claws, no scowl, nothing
 * that could read as frightening to someone who is three. (Until 31 December 2026 it was
 * a fish, and the bubbles were under water.)
 *
 * It draws itself once as SVG and is moved with transforms only. The solid one is in deep.js.
 */

const SVG = `
<svg viewBox="0 0 120 80" width="120" height="80" aria-hidden="true" focusable="false">
  <path d="M34 44 6 34q-4 6 1 11-4 5 2 9l28 0z" fill="#dfe7f2"/>
  <path d="M30 46q14-20 40-16 10-14 24-12 12 3 12 15 0 8-6 13-6 18-32 18-26 0-38-18z" fill="#fff" stroke="#d5deea" stroke-width="1.5"/>
  <path d="M44 56q20 9 42 0-8 9-22 9-12 0-20-9z" fill="#e6edf6"/>
  <path d="M105 30l11 4-11 4z" fill="#ff9d3c"/>
  <!-- the wing: up and down, from the shoulder -->
  <g class="tail"><path d="M74 40Q58 10 26 12q2 7 8 10-7 0-10 3 5 6 12 8-5 2-6 5 18 14 44 2z" fill="#f3f7fc" stroke="#cfd9e6" stroke-width="1.5" stroke-linejoin="round"/></g>
  <circle cx="86" cy="38" r="4" fill="#ffb3a0" opacity=".6"/>
  <!-- eye: the white stays put, the pupil looks where he touched -->
  <circle cx="95" cy="29" r="6" fill="#fff" stroke="#d5deea" stroke-width="1"/>
  <circle class="pupil" cx="96" cy="29" r="3.6" fill="#2b2118"/>
  <circle class="shine" cx="97.4" cy="27.4" r="1.2" fill="#fff"/>
  <!-- eyelid, dropped only to blink -->
  <path class="lid" d="M89 29a6 6 0 0 1 12 0z" fill="#e6edf6" opacity="0"/>
</svg>`;

/* `bubbles` is a function giving back whatever is in the water right now, so he
 * can get out of the way of a letter rather than sit on top of it. */
export function makeBird(field, bubbles){
  const host = document.createElement("div");
  host.className = "bird";
  host.innerHTML = SVG;
  host.style.visibility = "hidden";        /* until he has somewhere to be */
  field.appendChild(host);

  const svg   = host.querySelector("svg");
  const pupil = host.querySelector(".pupil");
  const lid   = host.querySelector(".lid");
  const tail  = host.querySelector(".tail");

  const W = () => field.clientWidth;
  const H = () => field.clientHeight;

  /* How big he is drawn.
   *
   * The bubbles are sized from the short side of the screen, so on a wide screen
   * they come out twice as big — and he stayed a fixed 120px, which turned him
   * from someone who lives here into a minnow flying among beach balls. He is
   * sized off the same measurement now, which puts him at about one middling
   * bubble wherever the game is opened. The 0.0024 works out as roughly 100px
   * across on a phone and 190px on a desktop. */
  const K = () => Math.max(0.8, Math.min(1.9, Math.min(W(), H()) * 0.0024));

  /* Not W() * 0.3 here: enter() builds this before the browser has laid the
     field out, so clientWidth is still 0 and he started life flying out of
     the left-hand wall. His place is worked out on the first frame, when the
     field has a real size. */
  let x = 0, y = 0, placed = false;
  let dir = 1;                     /* 1 = facing right */
  let speed = 26;                  /* px per second: slow enough to watch */
  let t = 0;
  let aim = null;                  /* where he last touched */
  let aimFor = 0;
  let happy = 0;                   /* counts down after a pop */
  let blink = 2 + Math.random() * 4;
  let lidOpen = 1;
  let duck = 0;                    /* how far off his lane a bubble has pushed him */
  let at = { x: 0, y: 0, tilt: 0, look: [0, 0] };     /* the same, for whoever draws him in 3D */

  /* He touched something: look at it. */
  function look(px, py){
    aim = { x: px, y: py };
    aimFor = 2.2;
  }

  /* Something popped: a wiggle and a wider smile. */
  function pleased(){ happy = 0.9; }

  function step(dt){
    if(!placed){
      /* Wait for a field with a believable size. 10px was too forgiving: mid
         layout the field briefly measures a couple of hundred pixels tall, and
         he latched onto that and spent the rest of his life near the ceiling. */
      /* but half the window is enough: a phone on its side never has 240, and
         he sat in the corner for good */
      if(W() < 120 || H() < Math.min(240, window.innerHeight * .4)) return;
      x = W() * 0.3; y = H() * 0.74; placed = true; host.style.visibility = "";
    }
    t += dt;

    /* fly, and turn round before the edge */
    x += dir * speed * (1 + happy * 1.4) * dt;
    /* measured from his own nose and tail, not his middle, so he never clips
       through the side of the picture — and he is drawn bigger on a big screen,
       so the margin has to grow with him */
    const half = 66 * K();
    if(x > W() - half){ x = W() - half; dir = -1; }
    if(x < half){ x = half; dir = 1; }

    /* drift up and down, never into the top half where the letters are */
    const lane = H() * 0.74 + Math.sin(t * 0.55) * Math.min(42, H() * 0.07);
    /* He is drawn in FRONT of the bubbles now — behind them he spent half his
       life as an orange sliver poking out from under a letter, which reads as a
       rendering fault rather than as a bird. In front he is never hidden; the
       price is that he could park on top of the letter being looked for, so he
       gives way instead, smoothly, and comes back to his lane the moment the
       bubble has gone by. */
    const want = Math.max(-H() * 0.16, Math.min(H() * 0.16, clearance(x, lane)));
    duck += (want - duck) * Math.min(1, dt * 4);
    /* and never through the floor, which a short screen used to allow */
    y = Math.min(lane + duck, H() - 46 * K());

    /* the wings go faster when it is pleased */
    const wag = Math.sin(t * (happy > 0 ? 17 : 9)) * (happy > 0 ? 30 : 20) - 8;
    tail.setAttribute("transform", `rotate(${wag} 72 40)`);

    /* the pupil goes where he touched, then drifts back to straight ahead */
    let px = 96, py = 29;
    if(aim && aimFor > 0){
      aimFor -= dt;
      /* aim is in field coordinates; turn it into a small offset in the eye */
      const dx = (aim.x - x) * dir, dy = aim.y - y;
      const len = Math.max(1, Math.hypot(dx, dy));
      px = 96 + (dx / len) * 1.8;
      py = 29 + (dy / len) * 1.8;
    }
    pupil.setAttribute("cx", px.toFixed(2));
    pupil.setAttribute("cy", py.toFixed(2));

    /* a blink now and then, so he is never a staring thing */
    blink -= dt;
    if(blink <= 0){ lidOpen = 0; blink = 2.5 + Math.random() * 5; }
    if(lidOpen < 1){ lidOpen = Math.min(1, lidOpen + dt * 7); }
    lid.setAttribute("opacity", (1 - lidOpen).toFixed(2));

    happy = Math.max(0, happy - dt * 1.4);

    const bob = Math.sin(t * 2.1) * 2;
    const tilt = dir * Math.sin(t * 0.9) * 3;
    const k = K();
    at = { x, y: y + bob, tilt: tilt * Math.PI / 180, look: [(px - 96) / 1.8, (py - 29) / 1.8] };
    host.style.transform =
      `translate3d(${(x - 60).toFixed(1)}px, ${(y - 40 + bob).toFixed(1)}px, 0)`;
    svg.style.transform =
      `rotate(${tilt.toFixed(2)}deg) scale(${(dir * k).toFixed(3)}, ${k.toFixed(3)})`;
  }

  /* How far he should move to stop covering a letter at this spot. Positive is
     downwards, which is preferred: the letters are all on their way up. */
  function clearance(fx, fy){
    const near = bubbles ? bubbles() : [];
    let most = 0;
    for(const b of near){
      if(Math.abs(b.bx + b.dx - fx) > b.r + 48 * K()) continue;
      /* He keeps well clear of a letter, because covering one is the whole
         problem. A clear bubble hides nothing, so he only moves when he is
         properly inside it: otherwise he looks shut up in it. */
      /* He gives a letter a wide berth, because covering one is the whole
         problem. He clears a clear bubble too, but only just: half-inside one
         he looked shut up in it, while a wide berth from everything left him pinned
         against the ground on a crowded screen. */
      const room = b.ch ? b.r + 32 * K() : b.r + 6 * K();
      const dy = fy - b.y;
      if(Math.abs(dy) > room) continue;
      const push = (dy >= 0 ? 1 : -1) * (room - Math.abs(dy));
      if(Math.abs(push) > Math.abs(most)) most = push;
    }
    return most;
  }

  /* Reduced motion: he is still there, still looks at things, but he stops
     swimming about. Someone in the water matters more than the swimming. */
  function stepStill(){
    if(W() < 10 || H() < 10) return;
    host.style.visibility = "";
    const fx = W() * 0.5;
    const lane = H() * 0.74;
    /* held still he gets no frames to ease out of the way, so take the whole
       step at once — otherwise the paused screen keeps him under a letter */
    duck = Math.max(-H() * 0.16, Math.min(H() * 0.16, clearance(fx, lane)));
    host.style.transform =
      `translate3d(${(fx - 60).toFixed(1)}px, ${(lane + duck - 40).toFixed(1)}px, 0)`;
    svg.style.transform = `scale(${K().toFixed(3)})`;
    dir = 1; happy = 0; lidOpen = 1;
    at = { x: fx, y: lane + duck, tilt: 0, look: [0, 0] };
  }
  const pose = () => at.x ? { ...at, dir, happy, lid: 1 - lidOpen, k: K() } : null;

  return { pose, step, stepStill, look, pleased, el: host };
}
