import type { RecapArt } from '../../data/recap';

/**
 * Full-page drawings for the recap story. Each works in a 560×500 box that
 * the story scales into the free part of the screen; `view` is the whole
 * screen in the same units, for whatever runs off the edges.
 */
export interface View { l: number; t: number; r: number; b: number }
export type Draw = (c: CanvasRenderingContext2D, t: number, view: View) => void;
export interface Scene { bg: string; fg: string; draw: Draw; /** How long it stays, if not the usual five. */ seconds?: number }
type Point = [number, number];

const [CREAM, INK, GOLD, RED, INDIGO, GREEN] = ['#fbf4e6', '#1d1a26', '#ecc678', '#d8483a', '#26315c', '#245c46'];
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (x: number) => { const p = clamp(x); return p * p * (3 - 2 * p); };
export const out = (x: number) => 1 - (1 - clamp(x)) ** 3;
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const random = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** Where the drawing's side of the page starts: right of the words on a wide screen, below them on a tall one. */
const clear = (v: View) => (v.l < v.t ? { l: -30, t: v.t } : { l: v.l, t: -30 });

type C = CanvasRenderingContext2D;
const line = (c: C, points: Point[], color: string, width = 3) => { c.beginPath(); points.forEach(([x, y]) => c.lineTo(x, y)); c.strokeStyle = color; c.lineWidth = width; c.stroke(); };
const dot = (c: C, x: number, y: number, r: number, color: string) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fillStyle = color; c.fill(); };
const box = (c: C, x: number, y: number, w: number, h: number, r: number, fill?: string | null, stroke?: string) => {
  c.beginPath(); c.roundRect(x, y, Math.max(0, w), Math.max(0, h), r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); }
};

/** AtCoder's colours as stairs, climbed from one to another. */
function stairs(from: number, to: number): Scene {
  const colors = ['#a3a3a3', '#b5773f', '#4fbf6b', '#38d6dc', '#6c8cff', '#d9d04a', '#ff9d45', '#ff6058'];
  const top = (i: number) => 430 - i * 50;
  const climb = .5 * (to - from);
  return { bg: INK, fg: CREAM, draw(c, t, view) {
    const at = mix(from, to, ease((t - .8) / climb));
    colors.forEach((color, i) => {
      const lit = i <= at + .02;
      const y = mix(view.b, top(i), out((t - .1 - i * .05) / .5));
      c.globalAlpha = lit ? 1 : .16;
      c.fillStyle = color;
      c.fillRect(i * 70, y, i === 7 ? view.r : 70.5, view.b - y);
    });
    c.globalAlpha = 1;
    const step = Math.floor(at);
    const y = mix(top(step), top(Math.min(7, step + 1)), at - step) - 26;
    const x = 35 + at * 70;
    const landed = t - .8 - climb;
    if (landed > 0) for (const wait of [0, .25]) { const p = out((landed - wait) / 1.1); c.globalAlpha = (1 - p) * .7; c.beginPath(); c.arc(x, y, 24 + p * 260, 0, 7); c.strokeStyle = colors[to]; c.lineWidth = 6; c.stroke(); }
    c.globalAlpha = out((t - .5) / .3);
    dot(c, x, y - Math.abs(Math.sin((at - from) * Math.PI)) * 44, 22, CREAM);
    c.globalAlpha = 1;
  } };
}

/** A random tour, untangled by real 2-opt moves. */
function tour(): Scene {
  const r = random(77);
  const n = 38;
  let route = Array.from({ length: n }, (): Point => [10 + r() * 540, 5 + r() * 490]);
  const points = route;
  const steps = [route];
  const gap = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  for (;;) {
    let best = { gain: 1e-6, i: -1, j: -1 };
    for (let i = 0; i < n - 1; i += 1) for (let j = i + 1; j < n; j += 1) {
      const [a, b, d, e] = [route[i], route[i + 1], route[j], route[(j + 1) % n]];
      const gain = gap(a, b) + gap(d, e) - gap(a, d) - gap(b, e);
      if (gain > best.gain) best = { gain, i, j };
    }
    if (best.i < 0) break;
    route = [...route.slice(0, best.i + 1), ...route.slice(best.i + 1, best.j + 1).reverse(), ...route.slice(best.j + 1)];
    steps.push(route);
  }
  return { bg: '#0f5563', fg: CREAM, draw(c, t) {
    const p = clamp((t - .8) / 2);
    const now = steps[Math.floor(p * (steps.length - 1))];
    c.globalAlpha = out((t - .4) / .4);
    line(c, [...now, now[0]], p === 1 ? GOLD : '#7fb9c0', p === 1 ? 7 : 3.5);
    c.globalAlpha = 1;
    // Once the tour is settled, someone walks it.
    if (p === 1) { const s = ((t - 2.8) * 7) % n; const i = Math.floor(s); const [a, b] = [now[i], now[(i + 1) % n]]; dot(c, mix(a[0], b[0], s - i), mix(a[1], b[1], s - i), 15, RED); }
    points.forEach(([x, y], i) => dot(c, x, y, 9 * out((t - .1 - i * .012) / .3), CREAM));
  } };
}

/** Points on a street map fall into three kinds of people. */
function map(): Scene {
  const r = random(5);
  const hubs: [number, number, string][] = [[140, 130, '#8ec5ff'], [430, 200, GOLD], [210, 385, '#ff9a8a']];
  const points = Array.from({ length: 84 }, (_, i) => {
    const [x, y, color] = hubs[i % 3];
    const a = r() * 6.28;
    const d = 100 * Math.sqrt(r());
    return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, color, wait: r() };
  });
  return { bg: GREEN, fg: CREAM, draw(c, t, v) {
    const p = out(t / 1.1);
    for (let x = -1500; x < 2000; x += 150) line(c, [[x, v.t], [x + (v.b - v.t) * .08, mix(v.t, v.b, p)]], '#2f6d55', 14);
    for (let y = -1500; y < 2500; y += 170) line(c, [[v.l, y], [mix(v.l, v.r, p), y - (v.r - v.l) * .06 * p]], '#2f6d55', 14);
    line(c, [[v.l, 560], [mix(v.l, v.r, p), mix(560, -60, p)]], '#2f6d55', 32);
    hubs.forEach(([x, y, color], i) => {
      const q = out((t - 2 - i * .18) / .6);
      c.globalAlpha = .28 * q; dot(c, x, y, 124 * q, color);
      c.globalAlpha = q; c.beginPath(); c.arc(x, y, 124 * q, 0, 7); c.strokeStyle = color; c.lineWidth = 5; c.stroke();
    });
    c.globalAlpha = 1;
    points.forEach(({ x, y, color, wait }) => dot(c, x, y, 8.5 * out((t - .4 - wait * .9) / .3), t > 1.6 + wait * .5 ? color : CREAM));
  } };
}

/** Build jobs queued in one lane move into four, and finish sooner. */
function build(): Scene {
  const sizes = [70, 46, 58, 38, 64, 44, 52, 40, 56, 48];
  const ends = [0, 0, 0, 0];
  let total = 0;
  const jobs = sizes.map((w) => {
    const lane = ends.indexOf(Math.min(...ends));
    const job = { w, from: total, to: ends[lane], lane };
    total += w; ends[lane] += w;
    return job;
  });
  const longest = Math.max(...ends);
  return { bg: GOLD, fg: INK, draw(c, t, v) {
    const p = ease((t - 1.5) / 1.1);
    const k = 545 / total;
    for (let i = 0; i < 4; i += 1) { c.fillStyle = 'rgba(29, 26, 38, 0.09)'; c.fillRect(0, 30 + i * 116, v.r * out((t - i * .06) / .7), 100); }
    jobs.forEach(({ w, from, to, lane }, i) => {
      const a = out((t - .3 - i * .08) / .3);
      c.globalAlpha = a;
      box(c, mix(from, to * 1.7, p) * k + 2, 38 + lane * 116 * p + (1 - a) * -40, w * k * mix(1, 1.7, p) - 4, 84, 8, i % 2 ? '#4a3c46' : INK);
    });
    c.globalAlpha = out((t - 1) / .3);
    const end = mix(total, longest * 1.7, p) * k;
    line(c, [[end, clear(v).t], [end, v.b]], '#a92d33', 7);
    c.globalAlpha = 1;
  } };
}

/** Articles from all over the page become the lines of one sheet. */
function digest(): Scene {
  const r = random(21);
  const cards = Array.from({ length: 18 }, (_, i) => ({ u: r(), v: r(), tilt: (r() - .5) * 1.1, w: 200 + r() * 110, color: i % 3 ? '#8d97c4' : RED, wait: r() }));
  return { bg: INDIGO, fg: CREAM, draw(c, t, view) {
    const page = out((t - 1.2) / .6);
    c.globalAlpha = page; box(c, 90, mix(80, 0, page), 380, 500, 12, CREAM); c.globalAlpha = 1;
    cards.forEach((card, i) => {
      const p = ease((t - 1.3 - i * .07) / .7);
      const enter = out((t - card.wait * .5) / .6);
      // They stay off the words: from the right and the edges only.
      const x = mix(view.r + 60, mix(0, view.r - 150, card.u), enter);
      const y = mix(view.t + 20, view.b - 130, (i + card.v) / 18);
      c.save();
      c.translate(mix(x, 130, p), mix(y, 38 + i * 24.5, p)); c.rotate(card.tilt * (1 - p));
      const [w, h] = [mix(150, card.w, p), mix(108, 11, p)];
      box(c, 0, 0, w, h, mix(8, 4, p), card.color);
      c.globalAlpha = 1 - p;
      [24, 48, 72].forEach((dy, j) => box(c, 18, dy, j === 2 ? 60 : 112, 10, 3, CREAM));
      c.restore();
    });
  } };
}

/** The level, written on practice paper, over that many marks. */
function hanzi(level: number): Scene {
  return { bg: '#f7eedb', fg: '#2a2027', draw(c, t, v) {
    const [x, y, s] = [70, 0, 420];
    c.setLineDash([12, 10]);
    const grow = out(t / .9);
    const { l, t: top } = clear(v);
    line(c, [[l, y + s / 2], [mix(l, v.r, grow), y + s / 2]], 'rgba(216, 72, 58, 0.35)', 2);
    line(c, [[x + s / 2, top], [x + s / 2, mix(top, v.b, grow)]], 'rgba(216, 72, 58, 0.35)', 2);
    c.setLineDash([]);
    c.globalAlpha = grow; box(c, x, y, s, s, 0, null, RED); c.globalAlpha = 1;
    c.save(); c.beginPath();
    const p = ease((t - .5) / 1.6) * 2.4 * s;
    c.moveTo(x - 9, y - 9); c.lineTo(x + p * .5, y - 9); c.lineTo(x - 9, y + p); c.closePath(); c.clip();
    c.fillStyle = '#2a2027'; c.font = "600 370px 'Noto Serif SC', 'Songti SC', serif"; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('〇一二三四五六七八九'[level], x + s / 2, y + s / 2 - 6);
    c.restore();
    for (let i = 0; i < level; i += 1) {
      const cx = 280 + (i - (level - 1) / 2) * 66;
      dot(c, cx, 470, 22, 'rgba(42, 32, 39, 0.12)');
      dot(c, cx, 470, 22 * out((t - .7 - i * .22) / .3), RED);
    }
  } };
}

/**
 * The orienteering problem, solved here by dynamic discretization discovery:
 * collect the best prizes and be back within the time budget. Each place starts
 * with one time point, arrivals round down to the nearest one, and the times the
 * best route gets wrong are added until its clock is right.
 */
function solveOrienteering() {
  const budget = 24;
  const places = [[0, 0], [1, 4], [4, 5], [6, 2], [4, -2], [-3, 4], [-2, -4]];
  const prizes = [0, 4, 6, 7, 5, 3, 4];
  const travel = places.map(([x, y]) => places.map(([u, v]) => Math.ceil(Math.hypot(x - u, y - v))));
  const times = places.map(() => [0]);
  const steps: { times: number[][]; route: [place: number, time: number][] }[] = [];
  for (;;) {
    let best = { prize: -1, route: [] as [number, number][] };
    const visit = (at: number, now: number, seen: number, prize: number, route: [number, number][]) => {
      const home = now + travel[at][0];
      if (home <= budget && prize > best.prize) best = { prize, route: [...route, [0, home]] };
      for (let next = 1; next < places.length; next += 1) {
        const arrival = now + travel[at][next];
        if (seen & (1 << next) || arrival > budget) continue;
        const rounded = Math.max(...times[next].filter((time) => time <= arrival));
        visit(next, rounded, seen | (1 << next), prize + prizes[next], [...route, [next, rounded]]);
      }
    };
    visit(0, 0, 1, 0, [[0, 0]]);
    steps.push({ times: times.map((list) => [...list]), route: best.route });
    let exact = true;
    for (let i = 1; i < best.route.length - 1; i += 1) {
      const [[from, left], [to, reached]] = [best.route[i - 1], best.route[i]];
      const arrival = left + travel[from][to];
      if (arrival !== reached) { times[to].push(arrival); exact = false; }
    }
    if (exact) return { budget, prizes, steps };
  }
}

function orienteering(): Scene {
  const { budget, prizes, steps } = solveOrienteering();
  const at = ([place, time]: [number, number]): Point => [100 + (time / budget) * 420, 465 - place * 72];
  return { bg: '#3d2456', fg: CREAM, draw(c, t, v) {
    const p = clamp((t - .8) / 2.3);
    const { times, route } = steps[Math.min(steps.length - 1, Math.floor(p * steps.length))];
    const solved = p === 1;
    const path = route.map(at);
    const visited = route.map(([place]) => place);
    prizes.forEach((prize, place) => {
      const [, y] = at([place, 0]);
      const grow = out((t - place * .06) / .5);
      line(c, [[100, y], [mix(100, v.r, grow), y]], '#6a4c86', 3);
      const lit = solved && visited.includes(place);
      if (place) {
        dot(c, 40, y, (15 + prize * 2) * grow, lit ? GOLD : '#6a4c86');
        if (grow === 1) { c.fillStyle = lit ? INK : CREAM; c.font = "600 24px 'Space Grotesk', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(prize), 40, y + 2); }
      } else {
        c.fillStyle = CREAM; c.beginPath(); c.moveTo(40, y - 24 * grow); c.lineTo(40 + 25 * grow, y); c.lineTo(40 + 16 * grow, y); c.lineTo(40 + 16 * grow, y + 20 * grow); c.lineTo(40 - 16 * grow, y + 20 * grow); c.lineTo(40 - 16 * grow, y); c.lineTo(40 - 25 * grow, y); c.fill();
      }
    });
    c.globalAlpha = out((t - .4) / .4);
    line(c, [[at([0, budget])[0], 5], [at([0, budget])[0], 495]], RED, 6);
    if (t > .8) line(c, path, solved ? GOLD : '#8ec5ff', solved ? 9 : 4);
    times.forEach((list, place) => place && list.forEach((time) => { const [x, y] = at([place, time]); dot(c, x, y, 8, CREAM); }));
    c.globalAlpha = 1;
    // The route found, walked once more.
    if (!solved) return;
    const along = Math.min(path.length - 1.001, ((t - 3.1) / 1.6) * (path.length - 1));
    const i = Math.floor(along);
    dot(c, mix(path[i][0], path[i + 1][0], along - i), mix(path[i][1], path[i + 1][1], along - i), 17, RED);
  } };
}

/** Robocon 2023 was won by throwing rings onto poles. */
function rings(): Scene {
  const poles: Point[] = [[130, 220], [300, 90], [470, 220]];
  const throws = [1, 0, 2, 1, 2, 1, 0, 1];
  const count = [0, 0, 0];
  const plan = throws.map((pole) => { count[pole] += 1; return { pole, end: 452 - (count[pole] - 1) * 32 }; });
  const ring = (c: C, x: number, y: number, color: string, front = false) => { c.beginPath(); c.ellipse(x, y, 62, 19, 0, 0, front ? Math.PI : 7); c.strokeStyle = color; c.lineWidth = 16; c.stroke(); };
  return { bg: '#a92d33', fg: CREAM, draw(c, t, v) {
    c.fillStyle = '#8d2229'; c.fillRect(v.l, 470, (v.r - v.l) * out(t / .6), v.b - 470);
    const flights = plan.map(({ pole, end }, i) => ({ x: poles[pole][0], top: poles[pole][1], end, color: i % 2 ? CREAM : GOLD, p: clamp((t - .6 - i * .3) / .8) }));
    flights.filter(({ p }) => p === 1).forEach(({ x, end, color }) => ring(c, x, end, color));
    poles.forEach(([x, y], i) => line(c, [[x, 474], [x, mix(474, y, out((t - i * .1) / .6))]], '#f3b9a6', 18));
    flights.forEach(({ x, top, end, color, p }) => {
      if (p <= 0) return;
      if (p === 1) { ring(c, x, end, color, true); return; }
      const q = Math.min(1, p / .7);
      const drop = clamp((p - .7) / .3);
      if (!drop) { ring(c, mix(v.l - 80, x, q), mix(v.b, top - 30, q) - Math.sin(q * Math.PI) * 160, color); return; }
      const y = mix(top - 30, end, drop * drop);
      ring(c, x, y, color);
      line(c, [[x, Math.max(top, y - 22)], [x, Math.max(top, y)]], '#f3b9a6', 18);
      ring(c, x, y, color, true);
    });
  } };
}

/** A Sobel filter passes over the page and leaves a sprite's edges. */
function edges(): Scene {
  let plain: HTMLCanvasElement | undefined;
  let traced: HTMLCanvasElement | undefined;
  const image = new Image();
  image.onload = () => {
    const [W, H] = [560, 500];
    const make = () => Object.assign(document.createElement('canvas'), { width: W, height: H });
    plain = make(); traced = make();
    const s = plain.getContext('2d', { willReadFrequently: true })!;
    const scale = Math.min(W / image.width, H / image.height);
    s.imageSmoothingEnabled = false;
    s.drawImage(image, (W - image.width * scale) / 2, (H - image.height * scale) / 2, image.width * scale, image.height * scale);
    const { data } = s.getImageData(0, 0, W, H);
    const lum = (x: number, y: number) => { const i = (y * W + x) * 4; return (data[i] * .3 + data[i + 1] * .59 + data[i + 2] * .11) * data[i + 3] / 255; };
    const edge = new ImageData(W, H);
    for (let y = 1; y < H - 1; y += 1) for (let x = 1; x < W - 1; x += 1) {
      const gx = lum(x + 1, y - 1) + 2 * lum(x + 1, y) + lum(x + 1, y + 1) - lum(x - 1, y - 1) - 2 * lum(x - 1, y) - lum(x - 1, y + 1);
      const gy = lum(x - 1, y + 1) + 2 * lum(x, y + 1) + lum(x + 1, y + 1) - lum(x - 1, y - 1) - 2 * lum(x, y - 1) - lum(x + 1, y - 1);
      edge.data.set([142, 197, 255, Math.min(255, Math.hypot(gx, gy))], (y * W + x) * 4);
    }
    traced.getContext('2d')!.putImageData(edge, 0, 0);
  };
  image.src = '/scenes/newyear/kadomatsu.png';
  return { bg: GREEN, fg: CREAM, draw(c, t, v) {
    const x = mix(v.l, v.r, ease((t - .9) / 1.9));
    c.imageSmoothingEnabled = false;
    if (plain) { c.globalAlpha = out((t - .1) / .4); c.drawImage(plain, 0, mix(60, 0, out(t / .6))); c.globalAlpha = 1; }
    if (x <= v.l) return;
    c.save(); c.beginPath(); c.rect(v.l, v.t, x - v.l, v.b - v.t); c.clip();
    c.fillStyle = '#14111b'; c.fillRect(v.l, v.t, v.r - v.l, v.b - v.t);
    if (traced) c.drawImage(traced, 0, 0);
    c.restore();
    if (x < v.r) line(c, [[x, v.t], [x, v.b]], GOLD, 7);
  } };
}

/** A binary search tree, looked up from the root. */
function tree(): Scene {
  const keys = [8, 4, 12, 2, 6, 10, 14];
  const at: Point[] = [[280, 60], [135, 235], [425, 235], [55, 430], [205, 430], [355, 430], [505, 430]];
  const path = [0, 2, 5];
  return { bg: INDIGO, fg: CREAM, draw(c, t) {
    const step = (t - 1.1) / .65;
    at.slice(1).forEach((q, i) => { const a = at[i >> 1]; const p = out((t - .2 - i * .07) / .4); line(c, [a, [mix(a[0], q[0], p), mix(a[1], q[1], p)]], '#5a68a3', 8); });
    path.slice(1).forEach((n, i) => { const p = ease(step - i - .4); const [a, b] = [at[path[i]], at[n]]; if (p > 0) line(c, [a, [mix(a[0], b[0], p), mix(a[1], b[1], p)]], GOLD, 14); });
    at.forEach(([x, y], i) => {
      const grow = out((t - .1 - i * .08) / .4);
      const lit = path.includes(i) && step > path.indexOf(i);
      const pulse = i === 5 && step > 2.2 ? 1 + .06 * Math.sin((step - 2.2) * 5) : 1;
      dot(c, x, y, 54 * grow * pulse, lit ? GOLD : '#3b4980');
      if (grow < .6) return;
      c.fillStyle = lit ? INK : CREAM; c.font = "600 46px 'Space Grotesk', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(String(keys[i]), x, y + 3);
    });
  } };
}

/** ICPC: three people, one computer. */
function team(): Scene {
  const r = random(9);
  const rows = Array.from({ length: 8 }, (_, i) => ({ indent: [0, 1, 2, 2, 1, 1, 2, 0][i] * 30, w: 90 + r() * 150 }));
  const people: [string, number, number][] = [[INDIGO, 85, 120], [GREEN, 475, 120], ['#a92d33', 280, 60]];
  return { bg: GOLD, fg: INK, draw(c, t, v) {
    people.forEach(([color, x, y], i) => {
      const lift = (1 - out((t - .1 - i * .13) / .6)) * 500 + Math.sin(t * 3.2 + i * 2) * 5;
      dot(c, x, y + lift, 62, color);
      box(c, x - 112, y + 78 + lift, 224, v.b - y + 400, 96, color);
    });
    const up = (1 - out((t - .5) / .6)) * 600;
    box(c, 75, 205 + up, 410, 270, 16, '#14111b', CREAM);
    box(c, 245, 475 + up, 70, v.b - 475 + 600, 0, CREAM);
    let left = (t - 1.1) * 620;
    rows.forEach(({ indent, w }, i) => { const shown = clamp(left, 0, w); left -= w; if (shown > 0) box(c, 105 + indent, 228 + up + i * 28, shown, 14, 4, ['#8ec5ff', GOLD, '#7fd3a2', CREAM][i % 4]); });
  } };
}

/** The East Gate of the same campus: a steel arch before the round glass building. */
function eastGate(c: C, t: number, v: View) {
  c.fillStyle = GOLD; c.fillRect(v.l, v.t, v.r - v.l, v.b - v.t);
  c.fillStyle = '#cdb98d'; c.fillRect(v.l, 432, v.r - v.l, v.b);
  for (const [x, y, r] of [[405, 320, 46], [455, 300, 58], [520, 315, 62], [590, 320, 60]]) dot(c, x, y, r, '#2f6b45');
  // The stair tower, then the round building and its windows.
  box(c, 62, 172, 72, 262, 0, '#f3efe6'); for (let i = 0; i < 3; i += 1) box(c, 68, 180 + i * 72, 50, 66, 0, '#6fb0a6');
  box(c, 134, 196, 232, 238, 0, '#a9a69f'); c.beginPath(); c.ellipse(250, 198, 116, 24, 0, 0, 7); c.fillStyle = '#bdbab2'; c.fill();
  for (let i = 0; i < 7; i += 1) for (let j = 0; j < 6; j += 1) box(c, 182 + i * 24, 232 + j * 32, 22, 29, 0, (i + j) % 3 ? '#5f8fb3' : '#8fb8d2');
  // The walkway roof on its posts, and the dark walls either side.
  for (const x of [170, 238, 306, 374]) box(c, x, 318, 14, 116, 0, '#d5d1c8');
  box(c, 140, 304, 290, 9, 0, '#f3efe6'); box(c, 140, 315, 290, 4, 0, '#d5d1c8');
  box(c, clear(v).l, 358, 118 - clear(v).l, 78, 0, '#3b3f47'); box(c, 440, 340, Math.max(120, v.r - 440), 96, 0, '#3b3f47');
  // The arch swings up into place.
  const p = ease(t / .9);
  const metal = c.createLinearGradient(20, 0, 540, 0);
  metal.addColorStop(0, '#6d6f75'); metal.addColorStop(.45, '#f0f1f3'); metal.addColorStop(1, '#7d8087');
  c.lineCap = 'butt';
  for (const [color, width, shift] of [['#55575e', 34, 0], [metal, 25, -2]] as const) { c.beginPath(); c.ellipse(280, 446 + shift, 232, 330, 0, Math.PI, Math.PI + Math.PI * p); c.strokeStyle = color; c.lineWidth = width; c.stroke(); }
  c.lineCap = 'round';
  for (const x of [48, 512]) for (let i = -3; i <= 3; i += 1) dot(c, x + i * 15, 444 - (i % 2 ? 5 : 0), 15, i % 2 ? '#7fae3f' : '#93c04c');
  for (let i = 0; i < 4; i += 1) for (const way of [-1, 1]) { const x = 280 + way * (120 + i * 46); const y = 456 + i * 16; box(c, x - 9, y, 18, 28 + i * 3, 4, '#4a4d55'); }
}

/** Graduation: caps over the main gate of TUAT's Koganei campus, home of its Faculty of Engineering, then its East Gate. */
function graduation(): Scene {
  const r = random(31);
  const caps = Array.from({ length: 7 }, (_, i) => ({ x: 40 + i * 80, peak: [120, 20, 95, -5, 90, 15, 125][i], size: .72 + r() * .25, wait: r() * .6, spin: (r() - .5) * 5, tassel: [RED, GREEN, INDIGO][i % 3] }));
  const confetti = Array.from({ length: 80 }, () => ({ u: r(), v: r(), fall: 70 + r() * 90, turn: r() * 6, color: [RED, GREEN, INDIGO, CREAM][Math.floor(r() * 4)] }));
  const [BRICK, STONE] = ['#8c3b36', '#7d7266'];
  const turn = 3.4;
  return { bg: GOLD, fg: INK, seconds: 8, draw(c, t, v) {
    const side = clear(v);
    const up = (1 - out(t / .8)) * 460;
    c.save(); c.translate(0, up);
    c.fillStyle = '#d9b05c'; c.fillRect(v.l, 440, v.r - v.l, v.b);
    // The ginkgo avenue, far to near.
    for (let i = 0; i < 6; i += 1) {
      const k = (i / 5) ** 1.7;
      const [reach, h] = [mix(26, 235, k), mix(50, 255, k)];
      const foot = mix(404, 440, k);
      for (const way of [-1, 1]) {
        const x = 280 + way * reach;
        line(c, [[x, foot], [x, foot - h * .4]], '#5b4032', mix(3, 13, k));
        c.beginPath(); c.moveTo(x, foot - h); c.quadraticCurveTo(x + h * .34, foot - h * .5, x + h * .27, foot - h * .2); c.quadraticCurveTo(x, foot - h * .08, x - h * .27, foot - h * .2); c.quadraticCurveTo(x - h * .34, foot - h * .5, x, foot - h); c.fillStyle = i % 2 ? '#3f7d4e' : '#2f6b45'; c.fill();
      }
    }
    // The road through.
    c.fillStyle = '#5a5560'; c.beginPath(); c.moveTo(266, 404); c.lineTo(294, 404); c.lineTo(400, 446); c.lineTo(400 + (v.b - 446) * 1.9, v.b + 2); c.lineTo(160 - (v.b - 446) * 1.9, v.b + 2); c.lineTo(160, 446); c.fill();
    c.fillStyle = CREAM; c.beginPath(); c.moveTo(279, 412); c.lineTo(281, 412); c.lineTo(286 + (v.b - 446) * .06, v.b + 2); c.lineTo(274 - (v.b - 446) * .06, v.b + 2); c.fill();
    // The wall with the name plate, then the two brick-red posts.
    box(c, 445, 380, Math.max(150, v.r - 445), 68, 0, '#8a6f68');
    box(c, 477, 396, 84, 28, 2, INDIGO); c.fillStyle = CREAM; c.font = "600 12px 'Noto Sans JP', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('東京農工大学', 519, 411);
    for (const x of [130, 430]) {
      box(c, x - 40, 366, 80, 90, 2, STONE); line(c, [[x - 40, 396], [x + 40, 396]], '#685e54', 2); line(c, [[x - 40, 426], [x + 40, 426]], '#685e54', 2);
      box(c, x - 33, 236, 66, 130, 0, BRICK); box(c, x - 7, 240, 14, 126, 0, '#d8c9b8');
      line(c, [[x - 20, 240], [x - 20, 366]], '#6f2b28', 2); line(c, [[x + 20, 240], [x + 20, 366]], '#6f2b28', 2);
      box(c, x - 40, 228, 80, 10, 1, '#b8ada0'); c.fillStyle = '#9d9287'; c.beginPath(); c.moveTo(x - 40, 228); c.lineTo(x, 206); c.lineTo(x + 40, 228); c.fill();
    }
    c.restore();
    if (t > turn) {
      c.save(); c.beginPath(); c.arc(280, 300, Math.hypot(v.r - v.l, v.b - v.t) * ease((t - turn) / .8), 0, 7); c.clip();
      eastGate(c, t - turn - .2, v);
      c.restore();
    }
    const height = v.b - side.t;
    if (t > .8) confetti.forEach(({ u, v: start, fall, turn, color }) => {
      const y = (t - .8) * fall * 1.6 - start * height * .8;
      if (y < 0) return;
      c.save(); c.translate(mix(side.l, v.r, u) + Math.sin(t * 2 + turn) * 14, side.t + y % height); c.rotate(turn + t * 2); c.scale(1, Math.cos(t * 5 + turn)); c.fillStyle = color; c.fillRect(-8, -5, 16, 10); c.restore();
    });
    caps.forEach(({ x, peak, size, wait, spin, tassel }) => {
      const p = out((t - .6 - wait) / 1.2);
      if (!p) return;
      const y = mix(v.b + 120, peak, p) + Math.sin(t * 1.8 + wait * 9) * 9 * p;
      c.save(); c.translate(x, y); c.rotate(spin * (1 - p) + Math.sin(t * 1.4 + wait * 7) * .14); c.scale(size, size);
      c.fillStyle = '#3a3040'; c.beginPath(); c.moveTo(-38, 8); c.lineTo(-38, 40); c.quadraticCurveTo(0, 62, 38, 40); c.lineTo(38, 8); c.fill();
      c.fillStyle = INK; c.beginPath(); c.moveTo(0, -34); c.lineTo(82, 0); c.lineTo(0, 34); c.lineTo(-82, 0); c.fill();
      const swing = Math.sin(t * 3 + wait * 8) * 8;
      line(c, [[0, 0], [58, 10], [58 + swing, 52]], tassel, 5); c.fillStyle = tassel; c.fillRect(51 + swing, 50, 14, 24);
      c.restore();
    });
  } };
}

/** Entrance day in April: Science Tokyo's Main Building at Ookayama, between cherry trees. */
function blossoms(): Scene {
  const r = random(12);
  const flowers = Array.from({ length: 110 }, (_, i) => { const a = r() * 6.28; const d = Math.sqrt(r()); const left = i % 2; return { x: (left ? 22 : 545) + Math.cos(a) * d * 88, y: (left ? 262 : 245) + Math.sin(a) * d * 105, size: 18 + r() * 20, color: ['#f7b6c8', '#fbd3dd', '#f29fb7'][Math.floor(r() * 3)], wait: r() }; });
  const petals = Array.from({ length: 60 }, () => ({ u: r(), v: r(), speed: 60 + r() * 70, turn: r() * 6 }));
  const [WALL, SHADE, GLASS, STONE] = ['#f8f0df', '#e6d9c1', '#46526b', '#99a0a8'];
  return { bg: '#a9d4ee', fg: INK, draw(c, t, v) {
    const side = clear(v);
    const rise = (from: number) => (1 - out((t - from) / .8)) * 520;
    c.fillStyle = '#8fbf8a'; c.fillRect(v.l, 440 + rise(0), v.r - v.l, v.b);
    const pane = (x: number, y: number, w = 11, h = 19) => box(c, x, y, w, h, 0, GLASS);
    const arch = (x: number, w: number, top: number, foot: number, color: string) => { c.beginPath(); c.moveTo(x - w / 2, foot); c.lineTo(x - w / 2, top + w / 2); c.arc(x, top + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w / 2, foot); c.fillStyle = color; c.fill(); };
    // The clock tower rises after the building it stands on.
    c.save(); c.translate(0, rise(.35)); c.beginPath(); c.rect(v.l, v.t - 600, v.r - v.l, 215 - v.t + 600); c.clip();
    line(c, [[280, 40], [280, 5]], INK, 2);
    box(c, 214, 36, 132, 60, 0, WALL); box(c, 224, 48, 112, 50, 0, SHADE);
    for (const x of [247, 269, 291, 313]) arch(x, 11, 56, 80, GLASS);
    box(c, 195, 92, 170, 130, 0, WALL);
    pane(214, 122, 7, 15); pane(339, 122, 7, 15); pane(263, 172, 13, 32); pane(284, 172, 13, 32);
    dot(c, 280, 130, 25, SHADE); dot(c, 280, 130, 21, '#fffdf6');
    for (let i = 0; i < 12; i += 1) { const a = i * Math.PI / 6; line(c, [[280 + Math.cos(a) * 16, 130 + Math.sin(a) * 16], [280 + Math.cos(a) * 19, 130 + Math.sin(a) * 19]], INK, 1.5); }
    const turn = ease((t - 1) / 2.4) * Math.PI * 2;
    line(c, [[280, 130], [280 + Math.sin(turn) * 16, 130 - Math.cos(turn) * 16]], INK, 2.5);
    const hour = Math.PI * 1.5 + turn / 12;
    line(c, [[280, 130], [280 + Math.sin(hour) * 10, 130 - Math.cos(hour) * 10]], INK, 3.5);
    c.restore();
    c.save(); c.translate(0, rise(0));
    box(c, 60, 215, 440, 228, 0, WALL); box(c, 54, 208, 452, 9, 0, '#7a5a48');
    box(c, 158, 236, 244, 104, 0, SHADE);
    for (let i = 0; i < 5; i += 1) for (const y of [252, 294]) { pane(172 + i * 48, y, 11, 22); pane(188 + i * 48, y, 11, 22); }
    for (const y of [252, 294, 338, 386]) for (const x of [88, 104, 445, 461]) pane(x, y);
    // The stone porch and its five arches.
    box(c, 146, 342, 268, 101, 0, STONE); box(c, 140, 336, 280, 9, 0, '#7f868f');
    for (let i = 0; i < 5; i += 1) { arch(176 + i * 52, 37, 364, 443, '#5d646f'); if (i % 4) arch(176 + i * 52, 20, 384, 443, '#2f3542'); }
    c.fillStyle = '#d9c7ab'; c.beginPath(); c.moveTo(170, 443); c.lineTo(390, 443); c.lineTo(390 + (v.b - 443) * .9, v.b + 2); c.lineTo(170 - (v.b - 443) * .9, v.b + 2); c.fill();
    c.strokeStyle = '#6b4a45'; c.lineWidth = 20;
    for (const [x, way] of [[8, 1], [556, -1]]) { c.beginPath(); c.moveTo(x, 462); c.quadraticCurveTo(x + 4 * way, 380, x + 16 * way, 270); c.stroke(); }
    c.restore();
    flowers.forEach(({ x, y, size, color, wait }) => dot(c, x, y + Math.sin(t * 1.5 + wait * 6) * 3, size * out((t - .7 - wait * .9) / .6), color));
    const height = v.b - side.t;
    if (t > 1) petals.forEach(({ u, v: start, speed, turn: spin }) => {
      const fall = (t - 1) * speed * 1.7 - start * height * .8;
      if (fall < 0) return;
      c.save(); c.translate(mix(side.l, v.r, u) + Math.sin(t * 1.6 + spin) * 34, side.t + fall % height); c.rotate(spin + t * 1.4); c.beginPath(); c.ellipse(0, 0, 11, 6, 0, 0, 7); c.fillStyle = '#f29fb7'; c.fill(); c.restore();
    });
  } };
}

/** Tsinghua's Second Gate, with fireworks over it. */
function gate(): Scene {
  const r = random(44);
  const bursts = Array.from({ length: 7 }, (_, i) => ({ x: 30 + r() * 500, y: -10 + r() * 130, at: 1.2 + i * .55, color: [GOLD, '#ff9a8a', CREAM, '#8ec5ff'][i % 4], size: 90 + r() * 70 }));
  const [WHITE, SHADE] = ['#fbf6ec', '#d9cbe0'];
  return { bg: '#5c1a6e', fg: CREAM, draw(c, t, v) {
    bursts.forEach(({ x, y, at, color, size }) => {
      const s = (t - at) % 3.85;
      if (s < 0) return;
      if (s < .4) { line(c, [[x, mix(300, y, s / .4)], [x, mix(330, y + 26, s / .4)]], color, 4); return; }
      const p = out((s - .4) / 1.1);
      c.globalAlpha = clamp(1.7 - s);
      for (let i = 0; i < 18; i += 1) { const a = (i / 18) * Math.PI * 2; const [dx, dy] = [Math.cos(a) * size, Math.sin(a) * size]; line(c, [[x + dx * p * .55, y + dy * p * .55 + p * 10], [x + dx * p, y + dy * p + p * 18]], color, 5); }
      c.globalAlpha = 1;
    });
    const up = (1 - out((t - .1) / .9)) * 560;
    c.save(); c.translate(0, up);
    c.fillStyle = '#43114f'; c.fillRect(v.l, 470, v.r - v.l, v.b);
    const arch = (x: number, w: number, top: number, color: string) => { c.beginPath(); c.moveTo(x - w / 2, 470); c.lineTo(x - w / 2, top + w / 2); c.arc(x, top + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w / 2, 470); c.closePath(); c.fillStyle = color; c.fill(); };
    // Side wings, then the taller middle with its attic.
    box(c, 20, 260, 520, 210, 0, SHADE); box(c, 8, 244, 544, 20, 2, WHITE);
    box(c, 135, 190, 290, 280, 0, WHITE); box(c, 118, 172, 324, 22, 2, WHITE); box(c, 165, 128, 230, 46, 2, SHADE); box(c, 150, 114, 260, 16, 2, WHITE);
    arch(78, 62, 320, '#43114f'); arch(482, 62, 320, '#43114f');
    arch(280, 142, 262, SHADE); arch(280, 124, 272, '#43114f');
    const glow = ease((t - 1) / 1.2);
    c.globalAlpha = glow; arch(280, 124, 272, GOLD); arch(78, 62, 320, '#c99a4c'); arch(482, 62, 320, '#c99a4c'); c.globalAlpha = 1;
    for (const x of [148, 176, 372, 400]) { box(c, x, 208, 13, 254, 0, SHADE); box(c, x - 4, 202, 21, 8, 1, SHADE); box(c, x - 4, 460, 21, 10, 1, SHADE); }
    // Light spills out over the way in.
    c.globalAlpha = .4 * glow; c.fillStyle = GOLD; c.beginPath(); c.moveTo(218, 470); c.lineTo(342, 470); c.lineTo(342 + (v.b - 470) * .8, v.b); c.lineTo(218 - (v.b - 470) * .8, v.b); c.fill(); c.globalAlpha = 1;
    c.restore();
  } };
}

/**
 * A three-player cooperative game. Together they earn 100; the pairs could
 * earn 50, 40 and 30 on their own. Every point of the triangle is a way to
 * share it, and the shaded part is the core, where no pair would rather leave.
 * Raising everyone's margin, one linear program after another, narrows it to a
 * line and then to a single point: the nucleolus, (42.5, 32.5, 25).
 */
function game(): Scene {
  const corners: Point[] = [[280, 70], [70, 425], [490, 425]];
  const colors = [GOLD, '#ff9a8a', '#8ec5ff'];
  const most = [70, 60, 50];
  const fair = [42.5, 32.5, 25];
  const place = (share: number[]): Point => [0, 1].map((k) => share.reduce((sum, x, i) => sum + (x / 100) * corners[i][k], 0)) as Point;
  /** What is left of the triangle once player i's share is kept within [low, high]. */
  const keep = (shape: number[][], i: number, sign: number, bound: number) => shape.flatMap((a, k) => {
    const b = shape[(k + 1) % shape.length];
    const [da, db] = [sign * (a[i] - bound), sign * (b[i] - bound)];
    const cut = a.map((x, j) => mix(x, b[j], da / (da - db)));
    return [...(da >= -1e-9 ? [a] : []), ...((da > 1e-9 && db < -1e-9) || (da < -1e-9 && db > 1e-9) ? [cut] : [])];
  });
  const core = (margin: number) => {
    let shape = [[100, 0, 0], [0, 100, 0], [0, 0, 100]];
    for (let i = 0; i < 3; i += 1) { shape = keep(shape, i, 1, margin); shape = keep(shape, i, -1, most[i] - margin); }
    return shape.map(place);
  };
  return { bg: INDIGO, fg: CREAM, seconds: 6.5, draw(c, t) {
    const open = out(t / .7);
    c.globalAlpha = open;
    c.beginPath(); corners.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fillStyle = '#34427a'; c.fill(); c.strokeStyle = '#8d97c4'; c.lineWidth = 5; c.stroke();
    // Each pair's claim caps what the third player can take.
    const margin = 24.9 * ease((t - 1.6) / 1.8);
    const drawn = out((t - .7) / .7);
    c.globalAlpha = 1 - ease((t - 3.4) / .5);
    most.forEach((high, i) => {
      const [j, k] = [(i + 1) % 3, (i + 2) % 3];
      const at = (side: number) => { const share = [0, 0, 0]; share[i] = high - margin; share[side] = 100 - share[i]; return place(share); };
      const [a, b] = [at(j), at(k)];
      if (drawn > 0) line(c, [a, [mix(a[0], b[0], drawn), mix(a[1], b[1], drawn)]], colors[i], 5);
    });
    c.globalAlpha = drawn;
    const shape = core(margin);
    const shut = ease((t - 3.5) / .7);
    const middle = place(fair);
    c.beginPath(); shape.forEach(([x, y]) => c.lineTo(mix(x, middle[0], shut), mix(y, middle[1], shut))); c.closePath();
    c.fillStyle = 'rgba(251, 244, 230, 0.85)'; c.fill(); c.strokeStyle = CREAM; c.lineWidth = 6; c.stroke();
    c.globalAlpha = 1;
    const settled = t - 4.2;
    if (settled > 0) {
      const p = ease(settled / .6);
      corners.forEach(([x, y], i) => line(c, [middle, [mix(middle[0], x, p), mix(middle[1], y, p)]], colors[i], 4 + fair[i] / 5));
      for (const wait of [0, .3]) { const q = out((settled - wait) / 1.2); c.globalAlpha = 1 - q; c.beginPath(); c.arc(middle[0], middle[1], 20 + q * 220, 0, 7); c.strokeStyle = CREAM; c.lineWidth = 5; c.stroke(); }
      c.globalAlpha = 1;
      dot(c, middle[0], middle[1], 18, CREAM);
    }
    // The players, who end up as big as their share.
    corners.forEach(([x, y], i) => {
      const r = mix(46, 26 + fair[i] * .85, ease((settled - .4) / .6)) * out((t - .15 - i * .12) / .5);
      dot(c, x, y, r, colors[i]);
      if (r < 5) return;
      dot(c, x, y - r * .24, r * .27, INK); c.beginPath(); c.arc(x, y + r * .56, r * .46, Math.PI, 0); c.fillStyle = INK; c.fill();
    });
  } };
}

/** Feelings read from EEG: scalp electrodes as a graph, the waves beneath, and the face they add up to. */
function eeg(): Scene {
  const [hx, hy, hr] = [235, 185, 165];
  const sites: Point[] = [
    ...Array.from({ length: 10 }, (_, i): Point => { const a = (i + .5) * Math.PI / 5; return [hx + Math.sin(a) * hr * .8, hy - Math.cos(a) * hr * .8]; }),
    ...([[0, 0], [-.4, 0], [.4, 0], [0, -.4], [0, .4], [-.36, -.42], [.36, -.42], [-.36, .42], [.36, .42]] as Point[]).map(([x, y]): Point => [hx + x * hr, hy + y * hr]),
  ];
  const pairs = (list: number[]) => list.flatMap((a, i) => list.slice(i + 1).map((b) => [a, b]));
  const mesh = pairs(sites.map((_, i) => i)).filter(([a, b]) => Math.hypot(sites[a][0] - sites[b][0], sites[a][1] - sites[b][1]) < hr * .53);
  const moods = [
    { color: GOLD, smile: 1, lit: [0, 9, 15, 13, 16] },
    { color: '#8ec5ff', smile: .25, lit: [4, 5, 14, 17, 18] },
    { color: '#ff9a8a', smile: -.9, lit: [1, 2, 12, 16, 10] },
  ];
  const waves: [cycles: number, size: number][] = [[1.1, 15], [2.3, 12], [4.2, 12], [8, 8]];
  return { bg: '#0f3d3e', fg: CREAM, seconds: 7, draw(c, t, v) {
    const grow = out(t / .7);
    const beat = Math.max(0, t - 1.4) / 1.7;
    const mood = moods[Math.floor(beat) % 3];
    const last = moods[(Math.floor(beat) + 2) % 3];
    const on = t > 1.4 ? ease((beat % 1) / .3) : 0;
    c.globalAlpha = grow;
    line(c, [[hx - 20, hy - hr + 2], [hx, hy - hr - 24], [hx + 20, hy - hr + 2]], '#8fb5ae', 5);
    for (const way of [-1, 1]) { c.beginPath(); c.ellipse(hx + way * hr, hy, 13, 30, 0, 0, 7); c.strokeStyle = '#8fb5ae'; c.lineWidth = 5; c.stroke(); }
    dot(c, hx, hy, hr, '#17504f'); c.strokeStyle = '#8fb5ae'; c.lineWidth = 5; c.stroke();
    mesh.forEach(([a, b]) => line(c, [sites[a], sites[b]], '#3f7f7a', 2.5));
    if (t > 1.4) {
      c.globalAlpha = on;
      c.setLineDash([14, 8]); c.lineDashOffset = -t * 50;
      pairs(mood.lit).forEach(([a, b]) => line(c, [sites[a], sites[b]], mood.color, 5));
      c.setLineDash([]);
    }
    c.globalAlpha = 1;
    sites.forEach(([x, y], i) => { const lit = t > 1.4 && mood.lit.includes(i); if (lit) { c.globalAlpha = .3 * on; dot(c, x, y, 24, mood.color); c.globalAlpha = 1; } dot(c, x, y, (lit ? 9 + 4 * on : 9) * out((t - .3 - i * .03) / .3), lit ? mood.color : CREAM); });
    // The waves run off the page to the right.
    const from = clear(v).l;
    const reach = mix(from, v.r, out((t - .3) / 1.1));
    waves.forEach(([cycles, size], row) => {
      const points: Point[] = [];
      for (let x = from; x < reach; x += 4) { const a = (x / 150 + t * .5) * cycles; points.push([x, 392 + row * 34 + (Math.sin(a * 2.4) * .75 + Math.sin(a * 3.9 + row) * .35) * size * (.7 + .3 * Math.sin(x / 90 + t + row * 2))]); }
      line(c, points, t > 1.4 ? mood.color : '#8fb5ae', 3.5);
    });
    // The feeling itself.
    const face = out((t - 1.4) / .5);
    if (!face) return;
    const smile = beat < 1 ? mood.smile : mix(last.smile, mood.smile, on);
    c.save(); c.translate(492, 74); c.scale(face, face);
    dot(c, 0, 0, 62, mood.color); dot(c, -21, -13, 7, INK); dot(c, 21, -13, 7, INK);
    c.beginPath(); c.moveTo(-27, 20 - smile * 6); c.quadraticCurveTo(0, 20 + smile * 26, 27, 20 - smile * 6); c.strokeStyle = INK; c.lineWidth = 7; c.stroke();
    c.restore();
  } };
}

function icon(emoji: string): Scene {
  return { bg: INDIGO, fg: CREAM, draw(c, t) {
    const p = out(t / .7);
    c.globalAlpha = p; c.font = `${320 * p}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(emoji, 280, 250); c.globalAlpha = 1;
  } };
}

export function createScene(art: RecapArt): Scene {
  switch (art.name) {
    case 'stairs': return stairs(art.from, art.to);
    case 'hanzi': return hanzi(art.level);
    case 'icon': return icon(art.icon);
    default: return { game, eeg, graduation, blossoms, gate, tour, map, build, digest, orienteering, rings, edges, tree, team }[art.name]();
  }
}

/** 青海波 rising from the bottom of the page, for a year's first and last slide. */
export function waves(c: C, t: number, W: number, H: number, fg: string, share: number) {
  const r = Math.max(46, Math.min(W, H) * .1);
  const rows = Math.ceil((H * share) / (r / 2)) + 1;
  c.save();
  for (let row = 0; row < rows; row += 1) {
    const rise = out((t - (rows - row) * .05) / .8);
    const y = H - (rows - 1 - row) * r / 2 + r + (1 - rise) * H * share * 1.4;
    for (let x = (row % 2) * r - r + Math.sin(t * .8 + row * .5) * 5; x < W + r; x += r * 2) {
      dot(c, x, y, r, c.canvas.dataset.ground ?? '');
      c.strokeStyle = fg; c.globalAlpha = .34; c.lineWidth = r * .07;
      for (const k of [.96, .7, .44]) { c.beginPath(); c.arc(x, y, r * k, Math.PI, 0); c.stroke(); }
      c.globalAlpha = 1;
    }
  }
  c.restore();
}
