// Linear programming as a moving solid. Half-spaces snap a block into a convex
// polytope, then a simplex walk pops from corner to corner along its edges to
// the highest one, the optimum. Then another problem begins.

type Vec = [number, number, number];
type Plane = { n: Vec; d: number };
type Corner = { p: Vec; on: number[] };
type Solid = { corners: Corner[]; faces: { plane: number; loop: number[] }[]; edges: [number, number][] };

const CUTS = 11;
const CUT_MS = 230;
const SLICE_MS = 120;
const STEP_MS = 430;
const SNAP_MS = 130;
const REST_MS = 500;
const HOLD_MS = 2200;
const EPS = 1e-6;

const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const unit = (a: Vec): Vec => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const easeOut = (t: number) => 1 - (1 - Math.max(0, Math.min(1, t))) ** 3;

function random(seed: number) {
  let s = seed * 2654435761 >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

/** Every corner where three planes meet inside all the others. */
function intersect(planes: Plane[]): Solid {
  const corners: Corner[] = [];
  for (let i = 0; i < planes.length; i += 1) for (let j = i + 1; j < planes.length; j += 1) {
    const ij = cross(planes[i].n, planes[j].n);
    for (let k = j + 1; k < planes.length; k += 1) {
      const det = dot(ij, planes[k].n);
      if (Math.abs(det) < 1e-4) continue;
      const jk = cross(planes[j].n, planes[k].n);
      const ki = cross(planes[k].n, planes[i].n);
      const p = [0, 1, 2].map(a => (planes[i].d * jk[a] + planes[j].d * ki[a] + planes[k].d * ij[a]) / det) as Vec;
      if (planes.every(({ n, d }) => dot(n, p) <= d + EPS)) corners.push({ p, on: [i, j, k] });
    }
  }
  const faces = planes.map(({ n }, plane) => {
    const loop = corners.flatMap((corner, i) => corner.on.includes(plane) ? [i] : []);
    const middle = [0, 1, 2].map(a => loop.reduce((sum, i) => sum + corners[i].p[a], 0) / (loop.length || 1)) as Vec;
    const u = unit(cross(n, Math.abs(n[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0]));
    const v = cross(n, u);
    const angle = (i: number) => { const r = sub(corners[i].p, middle); return Math.atan2(dot(r, v), dot(r, u)); };
    return { plane, loop: loop.sort((a, b) => angle(a) - angle(b)) };
  }).filter(face => face.loop.length > 2);
  const edges: [number, number][] = [];
  for (let i = 0; i < corners.length; i += 1) for (let j = i + 1; j < corners.length; j += 1) {
    if (corners[i].on.filter(plane => corners[j].on.includes(plane)).length === 2) edges.push([i, j]);
  }
  return { corners, faces, edges };
}

/** A block set askew, so no face is level and the top corner is unique. */
function makeProblem(seed: number) {
  const next = random(seed);
  const a = unit([0.78, 0.42, 0.46]);
  const b = unit(cross(a, [0.1, 1, -0.35]));
  const c = cross(a, b);
  const planes: Plane[] = [a, b, c].flatMap(n => [{ n, d: 0.98 }, { n: n.map(x => -x) as Vec, d: 0.98 }]);
  for (let i = 0; i < CUTS; i += 1) {
    // Spread the cuts round the block, each with some wander.
    const y = 1 - (2 * (i + 0.5)) / CUTS;
    const turn = i * 2.39996 + seed;
    const r = Math.sqrt(1 - y * y);
    const n = unit([Math.cos(turn) * r + next() * 0.5 - 0.25, y + next() * 0.4 - 0.2, Math.sin(turn) * r + next() * 0.5 - 0.25]);
    planes.push({ n, d: 0.94 + next() * 0.14 });
  }
  const order = planes.slice(6).map(plane => ({ plane, key: next() })).sort((p, q) => p.key - q.key).map(({ plane }) => plane);
  const all = [...planes.slice(0, 6), ...order];
  const solid = intersect(all);

  // Climb by the smallest worthwhile gain, which makes for a longer walk.
  const height = (i: number) => solid.corners[i].p[1];
  let at = solid.corners.reduce((low, _, i) => (height(i) < height(low) ? i : low), 0);
  const walk = [at];
  for (;;) {
    const better = solid.edges.flatMap(([i, j]) => (i === at ? [j] : j === at ? [i] : []))
      .filter(i => height(i) > height(at) + EPS).sort((i, j) => height(i) - height(j));
    if (!better.length) break;
    at = better.find(i => height(i) > height(at) + 0.16) ?? better[better.length - 1];
    walk.push(at);
  }
  return { planes: all, solid, walk };
}

export function startPolytope(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) return () => {};
  const ctx = context;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let seed = 3;
  let problem = makeProblem(seed);
  let clock = 0;
  let spin = 0;
  let last = 0;
  let frame = 0;
  let visible = false;
  let width = 0;
  let height = 0;
  let ink = { accent: '', hot: '', muted: '' };

  function readInk() {
    const style = getComputedStyle(canvas);
    const read = (name: string) => style.getPropertyValue(name).trim();
    ink = { accent: read('--site-accent'), hot: read('--site-caret'), muted: read('--site-muted') };
  }

  const cutsEnd = CUTS * CUT_MS + REST_MS;
  const total = () => cutsEnd + (problem.walk.length - 1) * STEP_MS + HOLD_MS;

  function paint() {
    ctx.clearRect(0, 0, width, height);
    const scale = height * 0.27;
    const [cs, sn] = [Math.cos(spin), Math.sin(spin)];
    const [ct, st] = [Math.cos(0.3), Math.sin(0.3)];
    const turn = ([x, y, z]: Vec): Vec => {
      const [rx, rz] = [x * cs + z * sn, z * cs - x * sn];
      return [rx, y * ct - rz * st, rz * ct + y * st];
    };
    const project = (p: Vec): [number, number] => {
      const [x, y, z] = turn(p);
      const near = 5.5 / (5.5 - z);
      return [width / 2 + x * scale * near, height * 0.5 - y * scale * near];
    };

    // The block as cut so far; the newest plane is still sliding in.
    const cutting = clock < CUTS * CUT_MS;
    const cut = Math.floor(clock / CUT_MS);
    const since = clock - cut * CUT_MS;
    let solid = problem.solid;
    if (cutting) {
      const planes = problem.planes.slice(0, 7 + cut);
      const newest = planes[planes.length - 1];
      planes[planes.length - 1] = { n: newest.n, d: newest.d + 0.55 * (1 - easeOut(since / SLICE_MS)) };
      solid = intersect(planes);
    }
    const spots = solid.corners.map(corner => project(corner.p));
    const front = new Set<number>();
    const trace = (loop: number[]) => {
      ctx.beginPath();
      loop.forEach((i, k) => (k ? ctx.lineTo(...spots[i]) : ctx.moveTo(...spots[i])));
      ctx.closePath();
    };
    const facing = solid.faces.filter(({ plane, loop }) => {
      const n = turn(problem.planes[plane].n);
      const eye = sub([0, 0, 5.5], turn(solid.corners[loop[0]].p));
      return dot(n, eye) > 0;
    });
    facing.forEach(({ plane }) => front.add(plane));
    const shown = ([i, j]: [number, number]) => solid.corners[i].on.some(plane => solid.corners[j].on.includes(plane) && front.has(plane));

    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const stroke = (edge: [number, number], color: string, alpha: number, thick: number) => {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = thick;
      ctx.beginPath();
      ctx.moveTo(...spots[edge[0]]);
      ctx.lineTo(...spots[edge[1]]);
      ctx.stroke();
    };
    const line = Math.max(1, height / 150);
    solid.edges.filter(edge => !shown(edge)).forEach(edge => stroke(edge, ink.muted, 0.35, line * 0.7));
    for (const { plane, loop } of facing) {
      const n = turn(problem.planes[plane].n);
      const lit = Math.max(0, dot(n, unit([-0.5, 0.75, 0.6])));
      trace(loop);
      ctx.fillStyle = ink.accent;
      ctx.globalAlpha = 0.07 + lit * 0.3;
      ctx.fill();
      if (cutting && plane === 6 + cut) {
        ctx.fillStyle = ink.hot;
        ctx.globalAlpha = 0.75 * (1 - since / CUT_MS);
        ctx.fill();
      }
    }
    solid.edges.filter(shown).forEach(edge => stroke(edge, ink.accent, 0.95, line * 1.2));

    if (clock >= cutsEnd - REST_MS / 2) {
      const { walk } = problem;
      const progress = Math.max(0, (clock - cutsEnd) / STEP_MS);
      const step = Math.min(walk.length - 1, Math.floor(progress));
      const arrived = step === walk.length - 1;
      const reach = arrived ? 0 : easeOut(((progress - step) * STEP_MS) / SNAP_MS);
      const spot = (k: number) => spots[walk[k]];
      const [from, to] = [spot(step), spot(Math.min(step + 1, walk.length - 1))];
      const head: [number, number] = [from[0] + (to[0] - from[0]) * reach, from[1] + (to[1] - from[1]) * reach];
      ctx.globalAlpha = 1;
      ctx.strokeStyle = ink.hot;
      ctx.fillStyle = ink.hot;
      ctx.lineWidth = line * 2.8;
      ctx.beginPath();
      ctx.moveTo(...spot(0));
      for (let k = 1; k <= step; k += 1) ctx.lineTo(...spot(k));
      ctx.lineTo(...head);
      ctx.stroke();
      const disc = (x: number, y: number, r: number) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
      for (let k = 0; k <= step; k += 1) disc(...spot(k), line * 2.2);

      // Each landing throws a few sparks; the optimum throws more and glows.
      const landed = arrived ? clock - cutsEnd - (walk.length - 1) * STEP_MS : (progress - step) * STEP_MS - SNAP_MS * 0.7;
      const burst = landed / (arrived ? 650 : 280);
      if (burst > 0 && burst < 1 && progress > 0) {
        const count = arrived ? 14 : 7;
        ctx.lineWidth = line * 1.4;
        ctx.globalAlpha = 1 - burst;
        for (let k = 0; k < count; k += 1) {
          const angle = (k / count) * Math.PI * 2 + step;
          const far = height * (arrived ? 0.11 : 0.07) * easeOut(burst);
          ctx.beginPath();
          ctx.moveTo(head[0] + Math.cos(angle) * far * 0.6, head[1] + Math.sin(angle) * far * 0.6);
          ctx.lineTo(head[0] + Math.cos(angle) * far, head[1] + Math.sin(angle) * far);
          ctx.stroke();
        }
      }
      if (arrived) {
        ctx.globalAlpha = 0.24;
        disc(...head, line * (8 + Math.sin(clock / 220) * 1.4));
      }
      ctx.globalAlpha = 1;
      disc(...head, line * 3.8);
    }
    ctx.globalAlpha = 1;
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const delta = last ? Math.min(50, now - last) : 0;
    last = now;
    clock += delta;
    spin += delta * 0.00042;
    if (clock > total()) { clock = 0; seed += 1; problem = makeProblem(seed); }
    paint();
  }

  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (motion.matches) { clock = total() - 200; paint(); }
    else if (visible && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    paint();
  }
  const recolor = () => { readInk(); paint(); };

  const watcher = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  const sizer = new ResizeObserver(resize);
  readInk();
  watcher.observe(canvas);
  sizer.observe(canvas);
  addEventListener('portfolio-theme-change', recolor);
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
  return () => {
    cancelAnimationFrame(frame);
    watcher.disconnect();
    sizer.disconnect();
    removeEventListener('portfolio-theme-change', recolor);
    document.removeEventListener('visibilitychange', sync);
    motion.removeEventListener('change', sync);
  };
}
