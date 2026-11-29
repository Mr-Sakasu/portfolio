// A pixel-art Christmas tree rendered as real 3D geometry: each frame ray-casts
// stacked cones onto a sprite-sized canvas, which CSS scales up pixelated.

const W = 69;
const H = 153;
const CX = W / 2;
const TAU = Math.PI * 2;
const FPS = 24;
const SPIN_SECONDS = 32;

type Tier = { apex: number; base: number; slope: number };
type Bauble = { tier: number; theta: number; y: number; color: RGB };
type Gift = { angle: number; radius: number; w: number; h: number; box: RGB; ribbon: RGB };
type RGB = [number, number, number];

const hex = (value: string): RGB => [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16)) as RGB;

const TIERS: Tier[] = [
  { apex: 16, base: 63, slope: 0.35 },
  { apex: 45, base: 89, slope: 0.49 },
  { apex: 76, base: 113, slope: 0.77 },
  { apex: 103, base: 138, slope: 0.98 },
];
const TRUNK = { top: 134, bottom: 151, radius: 3.6 };

const GREENS = ['#0f2a22', '#164030', '#1f5a3c', '#2c774b', '#46985a', '#79c26e'].map(hex);
const SNOW = ['#8ea8bf', '#c4d8e8', '#f2f9ff'].map(hex);
const BARK = ['#3a2116', '#5a3522', '#7d4f31'].map(hex);
const CORD = hex('#d4ad57');
const BULBS = ['#ffcb6b', '#ff7187', '#7ee0b2', '#8fd0ff'].map(hex);
const BAUBLES = ['#e0454f', '#f2c14e', '#6fb7ff', '#d77ee8'].map(hex);
const STAR = { Y: hex('#f7c948'), W: hex('#fff4c2'), D: hex('#b9862a') };
const STAR_MASK = [
  '........WW........',
  '........YY........',
  '......YYYYYY......',
  'WWWWYYYYYYYYYYWWWW',
  '..YYYYYYYYYYYYYY..',
  '....YYYYYYYYYY....',
  '....YYYY..YYYY....',
  '..YY........YY....',
];
const LIGHT = normalize([-0.5, -0.55, 0.68]);

function normalize(v: number[]) {
  const length = Math.hypot(...v);
  return v.map(n => n / length);
}

function hash(a: number, b: number) {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function wrap(angle: number) {
  return angle - TAU * Math.round(angle / TAU);
}

function mix(a: RGB, b: RGB, t: number): RGB {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

const baubles: Bauble[] = TIERS.flatMap((tier, t) =>
  Array.from({ length: 4 + t * 2 }, (_, i) => ({
    tier: t,
    theta: (i / (4 + t * 2)) * TAU + hash(t, i) * 0.8,
    y: tier.apex + (tier.base - tier.apex) * (0.4 + 0.45 * hash(i, t + 9)),
    color: BAUBLES[(i + t) % BAUBLES.length],
  })),
);

const gifts: Gift[] = [
  { angle: 0.4, radius: 14, w: 11, h: 9, box: hex('#c2394a'), ribbon: hex('#f6d77a') },
  { angle: 2.5, radius: 15, w: 9, h: 11, box: hex('#3f7ccf'), ribbon: hex('#f2f6ff') },
  { angle: 4.4, radius: 13, w: 8, h: 7, box: hex('#e0a83c'), ribbon: hex('#c2394a') },
];

function renderTree(image: ImageData, seconds: number) {
  const data = image.data;
  data.fill(0);
  const rotation = (seconds / SPIN_SECONDS) * TAU;
  const bulbsLit: [number, number, RGB][] = [];

  const put = (px: number, py: number, color: RGB, shade = 1) => {
    if (px < 0 || py < 0 || px >= W || py >= H) return;
    const i = (py * W + px) * 4;
    data[i] = Math.min(255, color[0] * shade);
    data[i + 1] = Math.min(255, color[1] * shade);
    data[i + 2] = Math.min(255, color[2] * shade);
    data[i + 3] = 255;
  };

  const drawGift = (gift: Gift) => {
    const a = gift.angle + rotation;
    const x = CX + Math.sin(a) * gift.radius;
    const depth = Math.cos(a);
    const width = Math.max(3, Math.round(gift.w * (0.7 + 0.3 * Math.abs(Math.cos(a)))));
    const left = Math.round(x - width / 2);
    const top = TRUNK.bottom + 1 - gift.h;
    const shade = 0.62 + 0.38 * (depth * 0.5 + 0.5);
    for (let py = top; py <= TRUNK.bottom; py++) {
      for (let px = left; px < left + width; px++) {
        const ribbon = px === left + (width >> 1) || py === top + 2;
        const edge = px === left || py === top;
        put(px, py, ribbon ? gift.ribbon : gift.box, shade * (edge ? 1.18 : px === left + width - 1 ? 0.78 : 1));
      }
    }
    put(left + (width >> 1) - 1, top - 1, gift.ribbon, shade);
    put(left + (width >> 1) + 1, top - 1, gift.ribbon, shade);
  };

  const sorted = [...gifts].sort((a, b) => Math.cos(a.angle + rotation) - Math.cos(b.angle + rotation));
  sorted.filter(g => Math.cos(g.angle + rotation) < 0).forEach(drawGift);

  for (let py = 0; py < H; py++) {
    const y = py + 0.5;
    for (let px = 0; px < W; px++) {
      const x = px + 0.5 - CX;
      let bestZ = -Infinity;
      let hit = -1;
      let hitR = 0;

      for (let t = 0; t < TIERS.length; t++) {
        const { apex, base, slope } = TIERS[t];
        if (y < apex || y > base + 2.5) continue;
        const r = slope * (Math.min(y, base) - apex);
        if (Math.abs(x) >= r) continue;
        const z = Math.sqrt(r * r - x * x);
        if (y > base) {
          // Scalloped bottom lip: branches droop between their tips.
          const theta = Math.atan2(x, z) + rotation;
          if (y > base + 2.5 * Math.abs(Math.sin(theta * 3.5 + t))) continue;
        }
        if (z > bestZ) { bestZ = z; hit = t; hitR = r; }
      }

      if (hit < 0) {
        if (y >= TRUNK.top && y <= TRUNK.bottom && Math.abs(x) < TRUNK.radius) {
          const z = Math.sqrt(TRUNK.radius ** 2 - x * x);
          const lambert = Math.max(0, (x / TRUNK.radius) * LIGHT[0] + (z / TRUNK.radius) * LIGHT[2]);
          const grain = Math.sin((Math.atan2(x, z) + rotation) * 5) > 0.6 ? 0 : 1;
          put(px, py, BARK[Math.min(2, Math.round(lambert * 2.2))], grain ? 1 : 0.8);
        }
        continue;
      }

      const { apex, base, slope } = TIERS[hit];
      const theta = Math.atan2(x, bestZ) + rotation;
      const n = normalize([x / hitR, -slope * 0.9, bestZ / hitR]);
      const lambert = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      const rim = bestZ / hitR;

      // Layered branch scallops in surface space, so they turn with the tree.
      const band = ((y - apex + 2.6 * Math.abs(Math.sin(theta * 4 + hit))) % 7) / 7;
      let level = 0.05 + lambert * 1.05 - band * 0.38 + (rim - 0.5) * 0.3;
      level += (hash(Math.floor(wrap(theta) * hitR * 0.6), py) - 0.5) * 0.12;
      if (y > base - 0.3) level -= 0.25;

      // Garland: a gently waving strand around each tier, with chasing bulbs.
      const garlandY = apex + (base - apex) * (0.62 + 0.14 * Math.sin(theta * 2 + hit * 1.7));
      const bulbCount = 8 + hit * 4;
      const slot = theta / TAU * bulbCount;
      const nearest = Math.round(slot);
      const along = (slot - nearest) * (TAU / bulbCount) * hitR;
      const across = y - garlandY;
      if (Math.abs(along) < 1.25 && Math.abs(across) < 1.25) {
        const index = ((nearest % bulbCount) + bulbCount) % bulbCount;
        const chase = 0.5 + 0.5 * Math.sin(seconds * 4 - index * 0.9 - hit * 1.3);
        const color = BULBS[(index + hit) % BULBS.length];
        put(px, py, color, 0.45 + chase * 0.75);
        if (chase > 0.55 && rim > 0.25) bulbsLit.push([px, py, color]);
        continue;
      }
      if (Math.abs(across) < 0.5) {
        put(px, py, CORD, 0.55 + lambert * 0.6);
        continue;
      }

      // Baubles stuck to the surface, with a specular glint.
      let bauble: Bauble | undefined;
      let bx = 0;
      let by = 0;
      for (const b of baubles) {
        if (b.tier !== hit) continue;
        bx = wrap(theta - b.theta) * hitR;
        by = y - b.y;
        if (bx * bx + by * by < 3.4) { bauble = b; break; }
      }
      if (bauble) {
        const glint = bx < -0.2 && by < -0.2;
        put(px, py, glint ? [255, 255, 255] : bauble.color, glint ? 1 : 0.55 + lambert * 0.6);
        continue;
      }

      // Snow settles on branch tips and the lit upper edges of each scallop.
      const cell = Math.floor((wrap(theta) + Math.PI) * hitR / 2.5);
      const snowy = (band < 0.12 && hash(cell, Math.floor((y - apex) / 7) + hit * 5) > 0.72)
        || (y > base - 0.6 && hash(cell, hit) > 0.45);
      if (snowy && lambert > 0.3) {
        put(px, py, SNOW[Math.max(0, Math.min(2, Math.round(lambert * 2.4)))]);
        continue;
      }

      put(px, py, GREENS[Math.max(0, Math.min(GREENS.length - 1, Math.round(level * (GREENS.length - 1))))]);
    }
  }

  sorted.filter(g => Math.cos(g.angle + rotation) >= 0).forEach(drawGift);

  // Star turns with the tree: squash its width by the view angle.
  const facing = Math.cos(rotation);
  const scale = Math.max(0.18, Math.abs(facing));
  STAR_MASK.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      const key = row[c] as 'Y' | 'W';
      if (key !== 'Y' && key !== 'W') continue;
      const sx = Math.round(CX + (c - row.length / 2 + 0.5) * scale - 0.5);
      const color = facing < 0 && key === 'Y' ? STAR.D : STAR[key];
      put(sx, r * 2, color);
      put(sx, r * 2 + 1, color);
    }
  });

  return bulbsLit;
}

export function startTree3d(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  canvas.width = W;
  canvas.height = H;
  const image = ctx.createImageData(W, H);
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let last = 0;
  let disposed = false;
  const start = performance.now();

  function paint(seconds: number) {
    const glows = renderTree(image, seconds);
    ctx!.putImageData(image, 0, 0);
    ctx!.globalCompositeOperation = 'lighter';
    for (const [x, y, [r, g, b]] of glows) {
      ctx!.fillStyle = `rgba(${r}, ${g}, ${b}, 0.22)`;
      ctx!.fillRect(x - 1, y - 1, 3, 3);
    }
    ctx!.globalCompositeOperation = 'source-over';
  }

  function tick(now: number) {
    if (disposed) return;
    frame = requestAnimationFrame(tick);
    if (now - last < 1000 / FPS || document.hidden || canvas.getClientRects().length === 0) return;
    last = now;
    paint((now - start) / 1000);
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (motion.matches) paint(SPIN_SECONDS * 0.04);
    else frame = requestAnimationFrame(tick);
  }

  motion.addEventListener('change', sync);
  sync();
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    motion.removeEventListener('change', sync);
  };
}
