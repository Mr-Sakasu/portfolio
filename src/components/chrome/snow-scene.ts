import { startCanvasScene, type SceneOptions } from './canvas-scene';

type Flake = {
  x: number;
  y: number;
  depth: number;
  phase: number;
};

const INTRO_DURATION = 2200;
const EDGE = 14;

function makeSnowbank(width: number, height: number) {
  const columns = Math.max(1, Math.ceil(width / (width < 640 ? 5 : 8)));
  const depth = Math.max(18, Math.min(48, height * 0.055));

  function trace(profile: number[]) {
    const path = new Path2D();
    const ridge: number[] = [];
    path.moveTo(0, height);

    for (let column = 0; column < columns; column++) {
      const sample = column / columns * (profile.length - 1);
      const left = Math.floor(sample);
      const mix = sample - left;
      const level = profile[left] * (1 - mix) + profile[left + 1] * mix;
      const y = height - Math.round(depth * level);
      ridge.push(y);
      path.lineTo(column * width / columns, y);
      path.lineTo((column + 1) * width / columns, y);
    }

    path.lineTo(width, height);
    path.closePath();
    return { path, ridge };
  }

  const back = trace([1, 0.76, 0.88, 0.57, 0.48, 0.35, 0.46, 0.32, 0.44, 0.72, 0.61, 0.87]);
  const front = trace([0.62, 0.5, 0.59, 0.34, 0.3, 0.21, 0.33, 0.2, 0.28, 0.4, 0.37, 0.63]);
  const surfaceY = (x: number) => {
    const column = Math.floor(x / Math.max(1, width) * columns);
    return back.ridge[Math.min(columns - 1, Math.max(0, column))];
  };

  return { back: back.path, front: front.path, surfaceY };
}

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
  let snowbank: ReturnType<typeof makeSnowbank> | undefined;
  let flakes: Flake[] = [];

  function makeFlake(initial: boolean): Flake {
    const x = Math.random() * (width + 2 * EDGE) - EDGE;
    return {
      x,
      y: initial ? Math.random() * (snowbank?.surfaceY(x) ?? height) : -EDGE - Math.random() * 24,
      depth: Math.random(),
      phase: Math.random() * 2 * Math.PI,
    };
  }

  function resize(nextWidth: number, nextHeight: number) {
    width = nextWidth;
    height = nextHeight;
    snowbank = intro ? undefined : makeSnowbank(width, height);
    const count = Math.min(190, Math.max(68, Math.round(width * height / 8300)));
    flakes = Array.from({ length: intro ? Math.ceil(count * 0.6) : count }, () => makeFlake(true));
  }

  function draw(elapsed: number, delta: number, light: boolean) {
    const fade = intro ? Math.min(1, elapsed / 300, (INTRO_DURATION - elapsed) / 900) : 1;
    const wind = Math.sin(elapsed * 0.00065) * 5;
    const color = light ? '#7888ad' : '#f1f4ff';
    ctx.save();
    if (snowbank) {
      ctx.fillStyle = light ? '#d3e2f4' : '#3b516d';
      ctx.fill(snowbank.back);
      ctx.fillStyle = light ? '#f9fcff' : '#89a5c2';
      ctx.fill(snowbank.front);
    }
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';

    for (let i = 0; i < flakes.length; i++) {
      let flake = flakes[i];
      flake.y += (12 + flake.depth * 39) * delta * (intro ? 2 : 1);
      flake.x += (wind + Math.sin(flake.phase + elapsed * 0.0012) * 13) * delta;
      if (flake.x > width + EDGE) flake.x = -EDGE;
      if (flake.x < -EDGE) flake.x = width + EDGE;
      if (flake.y > (snowbank?.surfaceY(flake.x) ?? height + EDGE)) flake = flakes[i] = makeFlake(false);

      const edge = Math.min(1, Math.abs(flake.x / Math.max(1, width) - 0.5) * 2);
      const opacity = intro ? 0.68 : (0.39 + edge * 0.43) * (light ? 0.76 : 1);
      ctx.globalAlpha = (0.35 + flake.depth * 0.65) * opacity * fade;

      if (flake.depth > 0.91) {
        const radius = (intro ? 10 : 5.5) + (flake.depth - 0.91) * 45;
        ctx.save();
        ctx.translate(flake.x, flake.y);
        ctx.rotate(flake.phase + elapsed * 0.0003);
        ctx.scale(radius, radius);
        ctx.lineWidth = 0.9 / radius;
        ctx.stroke(crystal);
        ctx.restore();
      } else {
        const radius = 0.85 + flake.depth ** 2 * 2.75;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, radius, 0, 2 * Math.PI);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  return { resize, draw };
}
