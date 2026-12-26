import { startCanvasScene, type SceneOptions } from './canvas-scene';

// 初日の出: before dawn, a torii stands in a still sea. The horizon warms, the
// sun comes up behind the gate, its light crosses the water, and the page
// appears out of the brightness. Nothing moves quickly, and the light has no
// drawn rays: a red disc with rays reads as the Rising Sun flag.

const DURATION = 5600;
const LIFT = 4300;
const TAU = Math.PI * 2;

type Rgb = [number, number, number];
const hex = (value: string): Rgb => [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16)) as Rgb;

/** Sky from zenith to horizon, then the sea from horizon to shore. */
const HOURS = [
  { at: 0, tones: ['#080a14', '#0d1122', '#171a30', '#24203a', '#10131f', '#07090f'] },
  { at: 0.3, tones: ['#0e1430', '#232750', '#5b3a5c', '#b0604f', '#2c2438', '#0b0d17'] },
  { at: 0.62, tones: ['#1f2f5c', '#5a5480', '#c47a6a', '#f6b272', '#7a4d4c', '#151624'] },
  { at: 1, tones: ['#4a6592', '#a88f9c', '#f0b78c', '#ffe3ad', '#c98d6a', '#33303f'] },
].map(({ at, tones }) => ({ at, tones: tones.map(hex) }));

const smooth = (from: number, to: number, value: number) => {
  const t = Math.max(0, Math.min(1, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

function tonesAt(p: number) {
  const next = Math.max(1, HOURS.findIndex(hour => hour.at >= p));
  const [a, b] = [HOURS[next - 1], HOURS[next]];
  const t = (p - a.at) / (b.at - a.at);
  return a.tones.map((tone, i) => `rgb(${tone.map((c, k) => Math.round(c + (b.tones[i][k] - c) * t)).join(' ')})`);
}

export function startSunriseIntro(canvas: HTMLCanvasElement, options: SceneOptions) {
  return startCanvasScene(canvas, options, DURATION, createSunrise);
}

function createSunrise(ctx: CanvasRenderingContext2D) {
  let width = 0;
  let height = 0;
  const cover = ctx.canvas.parentElement;
  const glints = Array.from({ length: 90 }, () => ({
    depth: Math.random(), side: Math.random() * 2 - 1, phase: Math.random() * TAU, length: Math.random(),
  }));
  const stars = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random() ** 1.5, size: 0.5 + Math.random() * 0.8 }));

  /** A myojin gate: curved lintel, tie beam, tapering pillars that lean in. */
  function drawTorii(x: number, base: number, size: number, color: string) {
    const at = (dx: number, dy: number): [number, number] => [x + dx * size, base - dy * size];
    ctx.fillStyle = color;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(...at(s * 0.385, 0));
      ctx.lineTo(...at(s * 0.325, 0));
      ctx.lineTo(...at(s * 0.29, 0.9));
      ctx.lineTo(...at(s * 0.335, 0.9));
      ctx.fill();
    }
    ctx.fillRect(x - size * 0.44, base - size * 0.72, size * 0.88, size * 0.052);
    ctx.fillRect(x - size * 0.024, base - size * 0.9, size * 0.048, size * 0.2);
    ctx.beginPath();
    ctx.moveTo(...at(-0.58, 1.035));
    ctx.quadraticCurveTo(...at(0, 0.945), ...at(0.58, 1.035));
    ctx.lineTo(...at(0.545, 0.925));
    ctx.quadraticCurveTo(...at(0, 0.845), ...at(-0.545, 0.925));
    ctx.fill();
  }

  /** The rock the gate stands on, low and uneven. */
  function drawRock(x: number, base: number, size: number, color: string) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - size * 0.95, base + size * 0.07);
    for (const [dx, dy] of [[-0.74, 0.01], [-0.6, 0.03], [-0.47, -0.035], [-0.3, -0.02], [-0.12, 0.018], [0.1, 0.01], [0.28, -0.03], [0.46, -0.02], [0.62, 0.028], [0.8, 0.02], [1.02, 0.07]]) {
      ctx.lineTo(x + dx * size, base + dy * size);
    }
    ctx.lineTo(x + size * 0.5, base + size * 0.11);
    ctx.lineTo(x - size * 0.6, base + size * 0.105);
    ctx.fill();
  }

  function draw(elapsed: number) {
    const p = Math.min(1, elapsed / LIFT);
    const tones = tonesAt(p);
    const horizon = Math.round(height * 0.64);
    const size = Math.min(height * 0.36, width * 0.62);
    const x = width / 2;
    const radius = size * 0.17;
    const rise = smooth(0.24, 1, p);
    const sunY = horizon + radius * 1.15 - rise * (radius * 1.15 + size * 0.3);
    const light = smooth(0.2, 0.95, p);

    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    [0, 0.45, 0.8, 1].forEach((stop, i) => sky.addColorStop(stop, tones[i]));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, horizon);
    ctx.fillStyle = '#e8ecff';
    for (const star of stars) {
      ctx.globalAlpha = 0.6 * (1 - smooth(0.12, 0.5, p));
      ctx.fillRect(star.x * width, star.y * horizon * 0.8, star.size, star.size);
    }
    ctx.globalAlpha = 1;

    // The glow gathers on the horizon first, then follows the sun up.
    const glow = (cx: number, cy: number, reach: number, flat: number, strength: number, color: string) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, flat);
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, reach);
      gradient.addColorStop(0, `rgba(${color}, ${strength})`);
      gradient.addColorStop(0.35, `rgba(${color}, ${strength * 0.38})`);
      gradient.addColorStop(1, `rgba(${color}, 0)`);
      ctx.fillStyle = gradient;
      ctx.fillRect(-reach, -reach, reach * 2, reach * 2);
      ctx.restore();
    };
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, horizon);
    ctx.clip();
    glow(x, horizon, width * 0.6, 0.3, 0.75 * smooth(0.08, 0.45, p), '255, 150, 92');
    glow(x, sunY, size * (0.7 + light * 1.3), 1, 0.85 * light, '255, 208, 138');
    const disc = ctx.createRadialGradient(x, sunY, 0, x, sunY, radius);
    disc.addColorStop(0, '#fffdf2');
    disc.addColorStop(0.7, '#fff0c4');
    disc.addColorStop(1, '#ffcf85');
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(x, sunY, radius, 0, TAU);
    ctx.fill();
    // Thin cloud lying across the dawn, lit from below as the sun arrives.
    for (const [cx, cy, length, thick] of [[0.2, 0.7, 0.44, 5], [0.79, 0.62, 0.5, 4], [0.34, 0.5, 0.36, 3], [0.7, 0.42, 0.3, 3], [0.62, 0.8, 0.4, 4]]) {
      const drift = (p - 0.5) * width * 0.012;
      const cloud = ctx.createLinearGradient((cx - length / 2) * width, 0, (cx + length / 2) * width, 0);
      const tone = `255, ${Math.round(150 + light * 70)}, ${Math.round(120 + light * 60)}`;
      cloud.addColorStop(0, `rgba(${tone}, 0)`);
      cloud.addColorStop(0.5, `rgba(${tone}, ${0.32 * smooth(0.1, 0.6, p)})`);
      cloud.addColorStop(1, `rgba(${tone}, 0)`);
      ctx.fillStyle = cloud;
      ctx.beginPath();
      ctx.ellipse(cx * width + drift, cy * horizon, (length * width) / 2, thick * (height / 800), 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    const sea = ctx.createLinearGradient(0, horizon, 0, height);
    sea.addColorStop(0, tones[4]);
    sea.addColorStop(1, tones[5]);
    ctx.fillStyle = sea;
    ctx.fillRect(0, horizon, width, height - horizon);

    // The road of light on the water, widening toward the viewer.
    const reach = smooth(0.34, 0.95, p);
    const depth = height - horizon;
    ctx.fillStyle = '#ffdc9c';
    for (const glint of glints) {
      if (glint.depth > reach * 1.05) continue;
      const y = horizon + 2 + glint.depth ** 1.4 * depth;
      const spread = radius * (0.5 + glint.depth * 2.1);
      const long = radius * (0.12 + glint.length * 0.4) * (0.5 + glint.depth * 1.5);
      const shimmer = 0.5 + 0.5 * Math.sin(elapsed * 0.0016 + glint.phase);
      ctx.globalAlpha = reach * (0.16 + shimmer * 0.5) * (1 - Math.abs(glint.side) * 0.6) * (1 - glint.depth * 0.45);
      ctx.fillRect(x + glint.side * spread - long / 2, y, long, 1 + glint.depth * 2.2);
    }
    ctx.globalAlpha = 1;

    const base = horizon + size * 0.1;
    const shadow = `rgb(${Math.round(6 + light * 24)} ${Math.round(6 + light * 10)} ${Math.round(12 + light * 10)})`;
    drawRock(x, base, size, shadow);
    drawTorii(x, base, size, shadow);
    // Light spills round the pillars once the sun stands in the gate.
    glow(x, sunY, size * 0.75, 1, 0.42 * smooth(0.6, 1, p), '255, 222, 160');

    const dark = 1 - smooth(0, 0.12, p);
    if (dark > 0) {
      ctx.globalAlpha = dark;
      ctx.fillStyle = '#080a14';
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;
    }
    if (cover) cover.style.opacity = String(1 - smooth(LIFT, DURATION - 60, elapsed));
  }

  return { resize(w: number, h: number) { width = w; height = h; }, draw };
}
