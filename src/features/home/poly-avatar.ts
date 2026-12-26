// The low-poly portrait: a flat-shaded head and shoulders, drawn with a small
// z-buffered rasteriser so the page needs no 3D library for one character.

type Vec = [number, number, number];
type Rgb = [number, number, number];
type Part = 'body' | 'head' | 'eye' | 'blink' | 'happy' | 'smile' | 'mouth';
type Face = { points: Vec[]; color: Rgb; part: Part; alpha: number; flat: boolean };
export type Outfit = 'kimono' | 'hoodie';

/** Change the character here. */
const LOOK = {
  skin: '#ffd9bd',
  hair: '#6b4a3c',
  glasses: '#b9803a',
  iris: '#3a2723',
  kimono: { cloth: '#28344f', collar: '#fbf1df', trim: '#c9363a' },
  hoodie: { cloth: '#3f6286', collar: '#6d93b8', trim: '#f3eee4' },
};

const SIZE = 320;
const FPS = 30;
const TAU = Math.PI * 2;
const SEGMENTS = 14;
const LIGHT = normalize([-0.45, 0.62, 0.72]);

const hex = (value: string): Rgb => [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16)) as Rgb;

function normalize(v: Vec): Vec {
  const length = Math.hypot(...v) || 1;
  return [v[0] / length, v[1] / length, v[2] / length];
}

/** Head cross-sections, chin to crown: height, half width, half depth, shift. */
const HEAD = [
  [-0.88, 0.34, 0.34, 0.12], [-0.74, 0.64, 0.62, 0.08], [-0.42, 0.92, 0.87, 0.03], [0.05, 1.0, 0.95, 0],
  [0.48, 0.95, 0.94, -0.02], [0.84, 0.7, 0.74, -0.04], [1.06, 0.3, 0.34, -0.05],
];

function headAt(y: number) {
  const top = HEAD.length - 1;
  let i = 0;
  while (i < top - 1 && y > HEAD[i + 1][0]) i += 1;
  const t = Math.max(0, Math.min(1, (y - HEAD[i][0]) / (HEAD[i + 1][0] - HEAD[i][0])));
  return [1, 2, 3].map(k => HEAD[i][k] + (HEAD[i + 1][k] - HEAD[i][k]) * t);
}

function buildModel(outfit: Outfit) {
  const faces: Face[] = [];
  const add = (part: Part, color: string, points: Vec[], alpha = 1, flat = false) => {
    faces.push({ points, color: hex(color), part, alpha, flat });
  };
  const ring = (y: number, rx: number, rz: number, dz: number): Vec[] =>
    Array.from({ length: SEGMENTS }, (_, i) => {
      const a = ((i + 0.5) / SEGMENTS) * TAU;
      return [Math.sin(a) * rx, y, Math.cos(a) * rz + dz];
    });
  const skin = (part: Part, color: string, rings: Vec[][]) => {
    for (let r = 0; r + 1 < rings.length; r += 1) {
      for (let i = 0; i < SEGMENTS; i += 1) {
        const j = (i + 1) % SEGMENTS;
        const [a, b, c, d] = [rings[r][i], rings[r][j], rings[r + 1][j], rings[r + 1][i]];
        // Alternate the diagonal so the facets read as cut, not as stripes.
        if ((i + r) % 2) { add(part, color, [a, b, c]); add(part, color, [a, c, d]); }
        else { add(part, color, [a, b, d]); add(part, color, [b, c, d]); }
      }
    }
  };
  const bar = (part: Part, color: string, a: Vec, b: Vec, w: number, depth = w) => {
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const length = Math.hypot(dx, dy) || 1;
    const n: Vec = [(-dy / length) * w, (dx / length) * w, 0];
    // Run past both ends a little, so joined bars leave no notch.
    const e: Vec = [(dx / length) * w * 0.4, (dy / length) * w * 0.4, 0];
    const at = (p: Vec, s: number, z: number): Vec => {
      const out = p === a ? -1 : 1;
      return [p[0] + n[0] * s + e[0] * out, p[1] + n[1] * s + e[1] * out, p[2] + z];
    };
    add(part, color, [at(a, 1, depth), at(b, 1, depth), at(b, -1, depth), at(a, -1, depth)]);
    add(part, color, [at(a, 1, -depth), at(b, 1, -depth), at(b, 1, depth), at(a, 1, depth)]);
    add(part, color, [at(a, -1, -depth), at(b, -1, -depth), at(b, -1, depth), at(a, -1, depth)]);
  };

  // Face.
  skin('head', LOOK.skin, HEAD.map(([y, rx, rz, dz]) => ring(y, rx, rz, dz)));
  add('head', LOOK.skin, ring(-0.88, 0.34, 0.34, 0.12));
  const oval = (cx: number, cy: number, rx: number, ry: number, z: number): Vec[] =>
    Array.from({ length: 10 }, (_, i) => [cx + Math.sin((i / 10) * TAU) * rx, cy + Math.cos((i / 10) * TAU) * ry, z]);
  /** A curve of short bars: `bow` above zero arches, below zero smiles. */
  const curve = (part: Part, color: string, cx: number, cy: number, half: number, bow: number, z: number, w: number) => {
    const at = (t: number): Vec => [cx + t * half, cy + (1 - t * t) * bow, z];
    for (let i = 0; i < 4; i += 1) bar(part, color, at(i / 2 - 1), at((i + 1) / 2 - 1), w, 0.01);
  };
  add('head', '#f3b698', [[-0.045, -0.3, 0.955], [0.045, -0.3, 0.955], [0, -0.35, 1.0]]);
  for (const s of [-1, 1]) {
    const ear: Vec[] = [[s * 0.95, 0.08, 0.02], [s * 1.13, 0.05, -0.08], [s * 1.1, -0.2, -0.08], [s * 0.93, -0.28, 0.04]];
    add('head', LOOK.skin, ear);
    // Eyes: big and dark with two lights, closed to a line, or arched in a laugh.
    const x = s * 0.4;
    add('eye', LOOK.iris, oval(x, -0.1, 0.115, 0.175, 0.94), 1, true);
    add('eye', '#8a5a44', oval(x, -0.18, 0.075, 0.07, 0.948), 1, true);
    add('eye', '#ffffff', oval(x - 0.035, -0.02, 0.046, 0.058, 0.956), 1, true);
    add('eye', '#ffffff', oval(x + 0.045, -0.17, 0.022, 0.026, 0.956), 1, true);
    curve('blink', LOOK.iris, x, -0.1, 0.13, -0.05, 0.95, 0.022);
    curve('happy', LOOK.iris, x, -0.16, 0.14, 0.13, 0.95, 0.028);
    curve('head', LOOK.hair, x + s * 0.02, 0.3, 0.12, 0.045, 0.96, 0.022);
    add('head', '#ff9d8c', oval(s * 0.6, -0.4, 0.13, 0.075, 0.87), 0.6, true);
  }
  curve('smile', '#a5524b', 0, -0.47, 0.12, -0.075, 0.95, 0.02);
  add('mouth', '#a23c41', [[-0.15, 0, 0.945], [0, 0.015, 0.955], [0.15, 0, 0.945], [0.11, -0.14, 0.93], [0, -0.2, 0.93], [-0.11, -0.14, 0.93]], 1, true);
  add('mouth', '#ff9a90', [[-0.08, -0.12, 0.95], [0.08, -0.12, 0.95], [0.05, -0.17, 0.95], [-0.05, -0.17, 0.95]], 1, true);

  // Glasses: two thin round frames, a bridge and temples running to the ears.
  for (const s of [-1, 1]) {
    const cx = s * 0.41;
    const frame: Vec[] = Array.from({ length: 16 }, (_, i) => {
      const a = ((i + 0.5) / 16) * TAU;
      return [cx + Math.sin(a) * 0.3, -0.1 + Math.cos(a) * 0.29, 1.08];
    });
    frame.forEach((p, i) => bar('head', LOOK.glasses, p, frame[(i + 1) % frame.length], 0.021, 0.02));
    add('head', '#ffffff', frame, 0.1, true);
    add('head', '#ffffff', [[cx - 0.2, 0.05, 1.09], [cx - 0.13, 0.11, 1.09], [cx - 0.2, -0.13, 1.09], [cx - 0.24, -0.1, 1.09]], 0.5, true);
    const [x0, x1] = [s * 0.71, s * 1.04];
    add('head', LOOK.glasses, [[x0, -0.05, 1.08], [x1, -0.03, 0.05], [x1, -0.075, 0.05], [x0, -0.095, 1.08]]);
  }
  curve('head', LOOK.glasses, 0, -0.08, 0.115, 0.035, 1.08, 0.02);

  // Hair: a shell over the skull, long at the nape, open at the face.
  const hairRings = Array.from({ length: 6 }, (_, level) => Array.from({ length: SEGMENTS }, (_, i): Vec => {
    const a = ((i + 0.5) / SEGMENTS) * TAU;
    const front = Math.cos(a);
    const low = front > 0.6 ? 0.6 : front > 0.1 ? 0.16 : front > -0.35 ? -0.3 : -0.55;
    const y = low + (1.04 - low) * (level / 5);
    const [rx, rz, dz] = headAt(y);
    const puff = 1.15 + (i % 2 ? 0.07 : 0) * (level < 5 ? 1 : 0);
    return [Math.sin(a) * rx * puff, y + level * 0.028, front * rz * puff + dz];
  }));
  skin('head', LOOK.hair, hairRings);
  const crown: Vec = [0.08, 1.34, -0.06];
  hairRings[5].forEach((p, i) => add('head', LOOK.hair, [p, hairRings[5][(i + 1) % SEGMENTS], crown]));
  // Soft locks swept across from a side parting, and one that will not lie flat.
  const front = (x: number, lift: number) => Math.sqrt(Math.max(0.04, 1 - (x / 1.14) ** 2)) * 1.08 + lift;
  for (const [x0, x1, tx, ty] of [
    [-1.0, -0.6, -1.02, 0.0], [-0.84, -0.22, -0.92, 0.2], [-0.5, 0.2, -0.62, 0.33],
    [-0.1, 0.46, -0.2, 0.42], [0.3, 0.8, 0.86, 0.3], [0.6, 1.0, 1.03, 0.02],
  ]) {
    const mid = (x0 + x1) / 2;
    const [a, b, c, t, up]: Vec[] = [
      [x0, 0.74, front(x0, -0.04)], [x1, 0.8, front(x1, -0.04)], [mid, 0.62, front(mid, 0.12)],
      [tx, ty, front(tx, 0.02)], [mid * 0.75, 1.1, front(mid, -0.42)],
    ];
    add('head', LOOK.hair, [a, c, t]);
    add('head', LOOK.hair, [c, b, t]);
    add('head', LOOK.hair, [a, c, up]);
    add('head', LOOK.hair, [c, b, up]);
  }
  for (const [x, tx, ty] of [[0.02, 0.34, 1.62], [-0.08, -0.2, 1.5]]) {
    add('head', LOOK.hair, [[x - 0.1, 1.22, 0.02], [x + 0.12, 1.22, 0.02], [tx, ty, 0.0]]);
    add('head', LOOK.hair, [[x, 1.22, 0.14], [x + 0.12, 1.22, -0.08], [tx, ty, 0.0]]);
  }

  // Neck and shoulders.
  const cloth = LOOK[outfit];
  skin('body', '#dfa684', [ring(-1.3, 0.3, 0.28, -0.04), ring(-0.7, 0.28, 0.26, -0.02)]);
  skin('body', cloth.cloth, [ring(-2.7, 1.12, 0.74, -0.05), ring(-1.75, 0.98, 0.64, -0.08), ring(-1.34, 0.76, 0.52, -0.1), ring(-1.08, 0.38, 0.36, -0.1)]);
  if (outfit === 'kimono') {
    // Left over right, as it is worn; the reverse is for the dead.
    const lapel = (color: string, inner: number, outer: number, z: number, over: number) => {
      for (const s of [-1, 1]) {
        const lift = s === 1 ? over : 0;
        const end = -s * 0.24;
        add('body', color, [
          [s * (0.27 + inner), -0.98, 0.24 + z], [s * (0.27 + outer), -1.02, 0.2 + z],
          [end + s * outer * 1.5, -1.72, 0.76 + z + lift], [end + s * inner * 1.5, -1.72, 0.76 + z + lift],
        ]);
      }
    };
    add('body', '#e9b795', [[-0.28, -1.0, 0.3], [0.28, -1.0, 0.3], [0, -1.45, 0.6]]);
    lapel(cloth.collar, 0, 0.12, 0.05, 0.03);
    lapel(cloth.trim, 0.1, 0.17, 0.07, 0.03);
    lapel(cloth.cloth, 0.16, 0.34, 0.09, 0.03);
  } else {
    skin('body', cloth.collar, [ring(-1.34, 0.62, 0.54, -0.08), ring(-1.02, 0.5, 0.46, -0.1), ring(-1.12, 0.36, 0.34, -0.08)]);
    for (const s of [-1, 1]) bar('body', cloth.trim, [s * 0.15, -1.34, 0.5], [s * 0.18, -1.75, 0.66], 0.03);
  }
  return faces;
}

export interface AvatarControls { talk: (ms: number) => void; dispose: () => void }

export function startPolyAvatar(canvas: HTMLCanvasElement, outfit: Outfit): AvatarControls {
  const context = canvas.getContext('2d');
  if (!context) return { talk() {}, dispose() {} };
  const ctx = context;
  canvas.width = SIZE;
  canvas.height = SIZE;
  const model = buildModel(outfit);
  const image = ctx.createImageData(SIZE, SIZE);
  const depth = new Float32Array(SIZE * SIZE);
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const aim = { x: 0, y: 0 };
  const look = { x: 0, y: 0 };
  let talkFrom = -Infinity;
  let talkUntil = -Infinity;
  let frame = 0;
  let last = 0;
  let visible = false;
  let stillTimer = 0;

  function fill(p: Vec[], [r, g, b]: Rgb, alpha: number) {
    const data = image.data;
    for (let k = 1; k + 1 < p.length; k += 1) {
      const [a, c, d] = [p[0], p[k], p[k + 1]];
      const area = (c[0] - a[0]) * (d[1] - a[1]) - (c[1] - a[1]) * (d[0] - a[0]);
      if (Math.abs(area) < 0.01) continue;
      const x0 = Math.max(0, Math.floor(Math.min(a[0], c[0], d[0])));
      const x1 = Math.min(SIZE - 1, Math.ceil(Math.max(a[0], c[0], d[0])));
      const y0 = Math.max(0, Math.floor(Math.min(a[1], c[1], d[1])));
      const y1 = Math.min(SIZE - 1, Math.ceil(Math.max(a[1], c[1], d[1])));
      for (let y = y0; y <= y1; y += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const v = ((x - a[0]) * (d[1] - a[1]) - (y - a[1]) * (d[0] - a[0])) / area;
          const w = ((c[0] - a[0]) * (y - a[1]) - (c[1] - a[1]) * (x - a[0])) / area;
          if (v < -0.001 || w < -0.001 || v + w > 1.001) continue;
          const z = a[2] + (c[2] - a[2]) * v + (d[2] - a[2]) * w;
          const i = y * SIZE + x;
          if (z <= depth[i]) continue;
          const o = i * 4;
          if (alpha === 1) {
            depth[i] = z;
            data[o] = r; data[o + 1] = g; data[o + 2] = b; data[o + 3] = 255;
          } else if (data[o + 3]) {
            data[o] += (r - data[o]) * alpha;
            data[o + 1] += (g - data[o + 1]) * alpha;
            data[o + 2] += (b - data[o + 2]) * alpha;
          }
        }
      }
    }
  }

  function paint(now: number) {
    const still = motion.matches;
    const t = still ? 0 : now / 1000;
    const talking = now < talkUntil;
    const since = (now - talkFrom) / 1000;
    const pop = !still && since < 0.7 ? Math.sin((since / 0.7) * Math.PI) : 0;
    const yaw = -0.1 + Math.sin(t * 0.7) * 0.15 + look.x * 0.28;
    const pitch = 0.03 + Math.sin(t * 1.1) * 0.035 + look.y * 0.2 + (talking && !still ? Math.sin(t * 9) * 0.045 : 0);
    const roll = Math.sin(t * 0.53) * 0.04 + pop * 0.1;
    const breathe = Math.sin(t * 1.7) * 0.022;
    const blink = !still && (t % 3.9 < 0.13 || (t + 0.4) % 11 < 0.13);
    const happy = talking && since < 1.1;
    const hidden: Record<string, boolean> = {
      eye: blink || happy, blink: !blink || happy, happy: !happy, smile: talking, mouth: !talking,
    };
    const mouth = talking ? (still ? 0.8 : 0.35 + Math.abs(Math.sin(t * 13)) * 0.85) : 0;

    image.data.fill(0);
    depth.fill(-Infinity);
    for (const pass of [false, true]) {
      for (const face of model) {
        if ((face.alpha < 1) !== pass) continue;
        if (hidden[face.part]) continue;
        const body = face.part === 'body';
        const [cy, sy] = [Math.cos(body ? yaw * 0.35 : yaw), Math.sin(body ? yaw * 0.35 : yaw)];
        const [cp, sp] = body ? [1, 0] : [Math.cos(pitch), Math.sin(pitch)];
        const [cr, sr] = body ? [1, 0] : [Math.cos(roll), Math.sin(roll)];
        const world = face.points.map(([x, y, z]): Vec => {
          if (face.part === 'mouth') y = -0.45 + y * mouth;
          const px = x * cy + z * sy;
          const pz = z * cy - x * sy;
          // Nod and tilt from the neck, not from the middle of the head.
          const up = y + 0.75;
          const ny = up * cp - pz * sp;
          return [px * cr - ny * sr, px * sr + ny * cr - 0.75 + breathe + pop * 0.2, pz * cp + up * sp];
        });
        let shade = 1;
        if (!face.flat) {
          const [a, b, c] = world;
          const u: Vec = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
          const v: Vec = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          let n = normalize([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]);
          if (n[2] < 0) n = [-n[0], -n[1], -n[2]];
          shade = 0.84 + 0.24 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
        }
        // Shadows keep their red, or skin turns grey under the chin.
        const tint = [shade < 1 ? shade ** 0.35 : shade, shade, shade];
        const screen = world.map(([x, y, z]): Vec => {
          const scale = (SIZE * 0.275 * 7) / (7 - z);
          return [SIZE / 2 + x * scale, SIZE * 0.51 - y * scale, z];
        });
        fill(screen, face.color.map((c, i) => Math.min(255, c * tint[i])) as Rgb, face.alpha);
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    if (now - last < 1000 / FPS - 2) return;
    last = now;
    look.x += (aim.x - look.x) * 0.12;
    look.y += (aim.y - look.y) * 0.12;
    paint(now);
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (motion.matches) paint(performance.now());
    else if (visible && !document.hidden) frame = requestAnimationFrame(tick);
  }

  // The head turns a little toward a mouse; touch leaves it to its own idling.
  function follow(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return;
    const box = canvas.getBoundingClientRect();
    aim.x = Math.max(-1, Math.min(1, (event.clientX - box.left - box.width / 2) / (innerWidth / 2)));
    aim.y = Math.max(-1, Math.min(1, (event.clientY - box.top - box.height / 2) / (innerHeight / 2)));
  }

  const watcher = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  watcher.observe(canvas);
  window.addEventListener('pointermove', follow, { passive: true });
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
  paint(performance.now());

  return {
    talk(ms) {
      talkFrom = performance.now();
      talkUntil = talkFrom + ms;
      if (!motion.matches) return;
      paint(talkFrom);
      clearTimeout(stillTimer);
      stillTimer = window.setTimeout(() => paint(performance.now()), ms + 20);
    },
    dispose() {
      cancelAnimationFrame(frame);
      clearTimeout(stillTimer);
      watcher.disconnect();
      window.removeEventListener('pointermove', follow);
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener('change', sync);
    },
  };
}
