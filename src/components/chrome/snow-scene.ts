import { startCanvasScene, type SceneOptions } from './canvas-scene';

type Flake = {
  x: number;
  y: number;
  depth: number;
  phase: number;
};

const INTRO_DURATION = 2200;
const EDGE = 14;

export function startSnowScene(canvas: HTMLCanvasElement, options: SceneOptions = {}) {
  return startCanvasScene(canvas, options, INTRO_DURATION, (ctx) => createSnowScene(ctx, options.intro));
}

function createSnowScene(ctx: CanvasRenderingContext2D, intro = false) {
  const crystal = new Path2D();
  for (let arm = 0; arm < 6; arm++) {
    const angle = arm * Math.PI / 3;
    const x = Math.cos(angle);
    const y = Math.sin(angle);
    crystal.moveTo(0, 0);
    crystal.lineTo(x, y);
    crystal.moveTo(x * 0.73 - y * 0.24, y * 0.73 + x * 0.24);
    crystal.lineTo(x * 0.5, y * 0.5);
    crystal.lineTo(x * 0.73 + y * 0.24, y * 0.73 - x * 0.24);
  }

  let width = 0;
  let height = 0;
  let flakes: Flake[] = [];

  function makeFlake(initial: boolean): Flake {
    return {
      x: Math.random() * (width + 2 * EDGE) - EDGE,
      y: initial ? Math.random() * height : -EDGE - Math.random() * 24,
      depth: Math.random(),
      phase: Math.random() * 2 * Math.PI,
    };
  }

  function resize(nextWidth: number, nextHeight: number) {
    width = nextWidth;
    height = nextHeight;
    const count = Math.min(160, Math.max(50, Math.round(width * height / 10500)));
    flakes = Array.from({ length: intro ? Math.ceil(count * 0.6) : count }, () => makeFlake(true));
  }

  function draw(elapsed: number, delta: number, light: boolean) {
    const fade = intro ? Math.min(1, elapsed / 300, (INTRO_DURATION - elapsed) / 900) : 1;
    const wind = Math.sin(elapsed * 0.00065) * 5;
    const color = light ? '#7888ad' : '#f1f4ff';
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';

    for (let i = 0; i < flakes.length; i++) {
      let flake = flakes[i];
      flake.y += (12 + flake.depth * 39) * delta * (intro ? 2 : 1);
      flake.x += (wind + Math.sin(flake.phase + elapsed * 0.0012) * 13) * delta;
      if (flake.y > height + EDGE) flake = flakes[i] = makeFlake(false);
      if (flake.x > width + EDGE) flake.x = -EDGE;
      if (flake.x < -EDGE) flake.x = width + EDGE;

      const edge = Math.min(1, Math.abs(flake.x / Math.max(1, width) - 0.5) * 2);
      const opacity = intro ? 0.68 : (0.39 + edge * 0.43) * (light ? 0.76 : 1);
      ctx.globalAlpha = (0.35 + flake.depth * 0.65) * opacity * fade;

      if (flake.depth > 0.91) {
        const radius = (intro ? 9 : 4.5) + (flake.depth - 0.91) * 45;
        ctx.save();
        ctx.translate(flake.x, flake.y);
        ctx.rotate(flake.phase + elapsed * 0.0003);
        ctx.scale(radius, radius);
        ctx.lineWidth = 0.9 / radius;
        ctx.stroke(crystal);
        ctx.restore();
      } else {
        const radius = 0.65 + flake.depth ** 2 * 2.15;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, radius, 0, 2 * Math.PI);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  return { resize, draw };
}
