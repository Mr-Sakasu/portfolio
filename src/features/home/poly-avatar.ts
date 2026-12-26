// The low-poly portrait: a small robot in glasses, flat-shaded and drawn with a small
// z-buffered rasteriser so the page needs no 3D library for one character.

type Vec = [number, number, number];
type Rgb = [number, number, number];
type Part = 'body' | 'head' | 'eye' | 'blink' | 'happy' | 'smile' | 'mouth' | 'lamp';
type Face = { points: Vec[]; color: Rgb; part: Part; alpha: number; flat: boolean };
export type Outfit = 'kimono' | 'hoodie';

/** Change the character here. */
const LOOK = {
  shell: '#f4f1ea',
  joint: '#8c93a3',
  screen: '#1b2233',
  led: '#7ff0e4',
  accent: '#d8433c',
  glasses: '#e9b54e',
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

/** Head cross-sections, bottom to top: height, half width, half depth. */
const HEAD = [
  [-0.82, 0.6, 0.5], [-0.68, 0.9, 0.74], [-0.1, 1.0, 0.82], [0.5, 0.98, 0.81], [0.74, 0.86, 0.7], [0.85, 0.56, 0.44],
];

/** A smooth look from one pose to the next, then a hold, like a servo. */
function servo(t: number, seconds: number, seed: number) {
  const pose = (n: number) => {
    const v = Math.sin(n * 12.9898 + seed) * 43758.5453;
    return (v - Math.floor(v)) * 2 - 1;
  };
  const step = Math.floor(t / seconds);
  const f = Math.min(1, (t / seconds - step) * 4.5);
  return pose(step) + (pose(step + 1) - pose(step)) * f * f * (3 - 2 * f);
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

  const squared = (v: number) => Math.sign(v) * Math.abs(v) ** 0.55;
  /** A rounded rectangle facing the viewer; the power of 1 gives an oval. */
  const panel = (cx: number, cy: number, rx: number, ry: number, z: number, square = false, sides = 20): Vec[] =>
    Array.from({ length: sides }, (_, i) => {
      const a = ((i + 0.5) / sides) * TAU;
      const [x, y] = [Math.sin(a), Math.cos(a)];
      return [cx + (square ? squared(x) : x) * rx, cy + (square ? squared(y) : y) * ry, z];
    });
  /** A curve of short bars: `bow` above zero arches, below zero smiles. */
  const curve = (part: Part, color: string, cx: number, cy: number, half: number, bow: number, z: number, w: number) => {
    const at = (t: number): Vec => [cx + t * half, cy + (1 - t * t) * bow, z];
    for (let i = 0; i < 4; i += 1) bar(part, color, at(i / 2 - 1), at((i + 1) / 2 - 1), w, 0.01);
  };
  const wall = (color: string, front: Vec[], back: Vec[]) => front.forEach((p, i) => {
    const j = (i + 1) % front.length;
    add('head', color, [p, front[j], back[j], back[i]]);
  });

  // Shell: a rounded box with the corners cut into facets.
  const shell = HEAD.map(([y, rx, rz]) => ring(y, 1, 1, 0).map(([x, , z]): Vec => [squared(x) * rx, y, squared(z) * rz]));
  skin('head', LOOK.shell, shell);
  add('head', LOOK.shell, shell[0]);
  add('head', LOOK.shell, shell[shell.length - 1]);
  // The face is a screen set in a raised bezel.
  wall('#cfd0d2', panel(0, -0.06, 0.84, 0.56, 0.87, true), panel(0, -0.06, 0.84, 0.56, 0.5, true));
  add('head', '#dcdcdb', panel(0, -0.06, 0.84, 0.56, 0.87, true));
  add('head', LOOK.screen, panel(0, -0.06, 0.77, 0.49, 0.88, true), 1, true);
  add('head', '#ffffff', [[-0.6, 0.38, 0.885], [-0.34, 0.38, 0.885], [-0.62, 0.06, 0.885], [-0.72, 0.16, 0.885]], 0.09, true);

  for (const s of [-1, 1]) {
    const x = s * 0.36;
    // LED eyes: lit blocks, a line for a blink, arches for a laugh.
    add('eye', LOOK.led, panel(x, 0.02, 0.095, 0.165, 0.89, true, 12), 1, true);
    add('eye', '#e9fffc', panel(x - 0.03, 0.1, 0.034, 0.045, 0.9, true, 8), 1, true);
    bar('blink', LOOK.led, [x - 0.11, 0.0, 0.89], [x + 0.11, 0.0, 0.89], 0.024, 0.005);
    curve('happy', LOOK.led, x, -0.05, 0.13, 0.14, 0.89, 0.032);
    add('head', '#ff7f86', panel(s * 0.6, -0.27, 0.075, 0.035, 0.89, true, 12), 0.75, true);

    // Ear caps, turned on the side axis.
    const disc = (radius: number, at: number): Vec[] => Array.from({ length: 10 }, (_, i) => {
      const a = ((i + 0.5) / 10) * TAU;
      return [s * at, -0.04 + Math.cos(a) * radius, Math.sin(a) * radius];
    });
    wall(LOOK.accent, disc(0.29, 1.13), disc(0.32, 0.9));
    add('head', LOOK.accent, disc(0.29, 1.13));
    wall(LOOK.shell, disc(0.14, 1.19), disc(0.16, 1.1));
    add('head', LOOK.shell, disc(0.14, 1.19));
  }
  curve('smile', LOOK.led, 0, -0.32, 0.11, -0.06, 0.89, 0.022);
  // Talking turns the mouth into a level meter.
  [0.05, 0.09, 0.13, 0.09, 0.05].forEach((h, i) => {
    const x = (i - 2) * 0.075;
    add('mouth', LOOK.led, [[x - 0.024, h, 0.89], [x + 0.024, h, 0.89], [x + 0.024, -h, 0.89], [x - 0.024, -h, 0.89]], 1, true);
  });

  // Glasses: two round frames standing off the screen, hooked on the ear caps.
  for (const s of [-1, 1]) {
    const frame = panel(s * 0.37, 0.02, 0.29, 0.28, 1.04, false, 16);
    frame.forEach((p, i) => bar('head', LOOK.glasses, p, frame[(i + 1) % frame.length], 0.03, 0.025));
    add('head', '#ffffff', frame, 0.07, true);
    const [x0, x1] = [s * 0.66, s * 1.05];
    add('head', LOOK.glasses, [[x0, 0.07, 1.04], [x1, 0.05, 0.2], [x1, -0.01, 0.2], [x0, 0.01, 1.04]]);
  }
  curve('head', LOOK.glasses, 0, 0.04, 0.09, 0.03, 1.04, 0.028);

  // Antenna with a lamp, and a coloured seam over the crown.
  bar('head', LOOK.joint, [0, 0.84, 0], [0, 1.2, 0], 0.035);
  skin('head', LOOK.joint, [ring(0.84, 0.2, 0.2, 0), ring(0.93, 0.13, 0.13, 0)]);
  add('head', LOOK.joint, ring(0.93, 0.13, 0.13, 0));
  const bulb = (part: Part, color: string, radius: number) => skin(part, color, [-1, -0.5, 0.5, 1].map((k) => {
    const around = Math.sqrt(1 - k * k) * radius;
    return ring(1.28 + k * radius, around, around, 0);
  }));
  bulb('head', LOOK.accent, 0.125);
  bulb('lamp', '#ffd76a', 0.135);

  // Neck and shoulders.
  const cloth = LOOK[outfit];
  for (let i = 0; i < 4; i += 1) {
    const y = -1.22 + i * 0.12;
    skin('body', i % 2 ? LOOK.joint : '#6c7385', [ring(y, 0.27, 0.25, -0.04), ring(y + 0.12, 0.27, 0.25, -0.04)]);
  }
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
    add('body', LOOK.shell, [[-0.28, -1.0, 0.3], [0.28, -1.0, 0.3], [0, -1.45, 0.6]]);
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
    const yaw = -0.12 + servo(t, 2.6, 1) * 0.24 + look.x * 0.3;
    const pitch = 0.04 + servo(t, 3.4, 7) * 0.06 + look.y * 0.18 + (talking && !still ? Math.sin(t * 9) * 0.035 : 0);
    const roll = servo(t, 4.1, 3) * 0.07 + pop * 0.1;
    const breathe = Math.sin(t * 1.7) * 0.022;
    const blink = !still && (t % 3.9 < 0.13 || (t + 0.4) % 11 < 0.13);
    const happy = talking && since < 1.1;
    const hidden: Record<string, boolean> = {
      eye: blink || happy, blink: !blink || happy, happy: !happy, smile: talking, mouth: !talking,
      lamp: !(talking || (!still && t % 2.4 < 0.35)),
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
          if (face.part === 'mouth') y = -0.35 + y * mouth;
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
          shade = 0.72 + 0.34 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
        }
        const screen = world.map(([x, y, z]): Vec => {
          const scale = (SIZE * 0.275 * 7) / (7 - z);
          return [SIZE / 2 + x * scale, SIZE * 0.51 - y * scale, z];
        });
        fill(screen, face.color.map(c => Math.min(255, c * shade)) as Rgb, face.alpha);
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
