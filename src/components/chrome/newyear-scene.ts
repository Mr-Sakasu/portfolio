import { startCanvasScene, type SceneOptions } from './canvas-scene';

/** Plum petals and gold leaf drifting over a band of 青海波 waves. */
type Drift = { x: number; y: number; depth: number; phase: number; kind: 'red' | 'white' | 'gold' };

const INTRO_DURATION = 2600;
const EDGE = 16;
const TAU = Math.PI * 2;

export function startNewYearScene(canvas: HTMLCanvasElement, options: SceneOptions = {}) {
  return startCanvasScene(canvas, options, INTRO_DURATION, (ctx) => createNewYearScene(ctx, options.intro));
}

function createNewYearScene(ctx: CanvasRenderingContext2D, intro = false) {
  let width = 0;
  let height = 0;
  let drifts: Drift[] = [];

  const petal = new Path2D();
  petal.moveTo(0, 1);
  petal.bezierCurveTo(-1.15, 0.35, -0.95, -0.95, 0, -0.85);
  petal.bezierCurveTo(0.95, -0.95, 1.15, 0.35, 0, 1);

  function makeDrift(initial: boolean): Drift {
    const pick = Math.random();
    return {
      x: Math.random() * (width + 2 * EDGE) - EDGE,
      y: initial ? Math.random() * height : -EDGE - Math.random() * 24,
      depth: Math.random(),
      phase: Math.random() * TAU,
      kind: pick < 0.36 ? 'red' : pick < 0.62 ? 'white' : 'gold',
    };
  }

  function resize(nextWidth: number, nextHeight: number) {
    width = nextWidth;
    height = nextHeight;
    // The focus layout asks for quiet: half the petals, fewer still on a phone.
    const area = document.documentElement.dataset.homeLayout === 'focus' ? 36000 : 17000;
    const count = Math.min(90, Math.max(area > 17000 ? 12 : 30, Math.round(width * height / area)));
    drifts = Array.from({ length: intro ? Math.ceil(count * 1.2) : count }, () => makeDrift(true));
  }

  function drawWaves(light: boolean) {
    const radius = width < 640 ? 24 : 34;
    const step = radius / 2;
    const depth = Math.max(26, Math.min(58, height * 0.065));
    // On a phone the page's text scrolls over the waves, so they turn faint.
    const faint = width < 768;
    const [crest, trough, line] = light
      ? (faint ? ['#f3dfcd', '#faf3e6', '#e6cda6'] : ['#e9b9a4', '#fdf3e2', '#c98f4a'])
      : (faint ? ['#3d2230', '#241d29', '#6b5237'] : ['#7c2a33', '#2b1f2c', '#d9ab5c']);
    // Rows overlap downward, so each one hides the lower half of the last.
    for (let row = 0, y = height - depth + radius; y < height + radius; row += 1, y += step) {
      for (let x = row % 2 ? 0 : -radius; x < width + radius; x += radius * 2) {
        // The crest swells toward both sides and stays low under the page.
        const edge = Math.abs((x / Math.max(1, width)) * 2 - 1);
        const cy = y + (1 - edge) * depth * 0.42;
        for (let ring = 0; ring < 4; ring += 1) {
          ctx.beginPath();
          ctx.arc(x, cy, radius * (1 - ring * 0.25), Math.PI, TAU);
          ctx.fillStyle = ring % 2 ? trough : crest;
          ctx.fill();
          if (ring === 0) {
            ctx.strokeStyle = line;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        }
      }
    }
  }

  /** 初日の出: a flat vermilion sun climbs through bands of gold 霞 mist.
   *  Never rays: a red disc with rays reads as the Rising Sun flag. */
  function drawSunrise(elapsed: number, light: boolean, fade: number) {
    const rise = 1 - (1 - Math.min(1, elapsed / 1500)) ** 3;
    const radius = Math.min(width, height) * 0.2;
    const x = width / 2;
    const y = height + radius - rise * (height * 0.5 + radius);
    ctx.globalAlpha = fade * 0.94;
    ctx.fillStyle = '#d9382f';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#ecc678';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, radius + 9, 0, TAU);
    ctx.stroke();

    const bar = radius * 0.17;
    const drift = (elapsed / INTRO_DURATION - 0.5) * radius * 0.5;
    ctx.fillStyle = light ? '#e6bd6a' : '#dcb060';
    for (const [dx, dy, length, way] of [
      [-0.75, 0.12, 1.7, 1], [-1.15, 0.29, 1.5, 1], [0.6, 0.46, 1.9, -1], [0.95, 0.63, 1.3, -1], [-0.5, 0.8, 1.4, 1],
    ]) {
      ctx.globalAlpha = fade * rise * 0.9;
      ctx.beginPath();
      ctx.roundRect(x + dx * radius - (length * radius) / 2 + drift * way, y + dy * radius, length * radius, bar, bar / 2);
      ctx.fill();
    }
  }

  function draw(elapsed: number, delta: number, light: boolean) {
    const fade = intro ? Math.max(0, Math.min(1, elapsed / 250, (INTRO_DURATION - elapsed) / 800)) : 1;
    ctx.save();
    if (intro) drawSunrise(elapsed, light, fade);
    else drawWaves(light);

    for (let i = 0; i < drifts.length; i += 1) {
      let drift = drifts[i];
      drift.y += (11 + drift.depth * 26) * delta * (intro ? 2.4 : 1);
      drift.x += (5 + Math.sin(drift.phase + elapsed * 0.0009) * 18) * delta;
      if (drift.x > width + EDGE) drift.x = -EDGE;
      if (drift.y > height + EDGE) drift = drifts[i] = makeDrift(false);

      const turn = drift.phase + elapsed * (0.0008 + drift.depth * 0.0007);
      ctx.globalAlpha = (0.42 + drift.depth * 0.5) * fade;
      ctx.save();
      ctx.translate(drift.x, drift.y);
      ctx.rotate(turn);
      // Turning over in the air narrows a petal and flashes the leaf.
      const facing = Math.cos(turn * 1.9);
      if (drift.kind === 'gold') {
        const size = 1.6 + drift.depth * 2.8;
        ctx.fillStyle = facing > 0.5 ? (light ? '#d9a441' : '#ffeab0') : (light ? '#bd8731' : '#d3a24e');
        ctx.fillRect(-size / 2, -size / 2, size, size * (0.45 + Math.abs(facing) * 0.55));
      } else {
        const size = 3 + drift.depth * 3.4;
        ctx.scale(size * (0.4 + Math.abs(facing) * 0.6), size);
        ctx.fillStyle = drift.kind === 'red' ? (light ? '#cf4550' : '#d9505a') : (light ? '#f0b9b4' : '#fbeae4');
        ctx.fill(petal);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  return { resize, draw };
}
