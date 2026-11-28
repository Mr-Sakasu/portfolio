export type SceneOptions = { intro?: boolean; onFinish?: () => void };

type CanvasScene = {
  resize: (width: number, height: number) => void;
  draw: (elapsed: number, delta: number, light: boolean) => void;
};

export function startCanvasScene(
  canvas: HTMLCanvasElement,
  options: SceneOptions,
  introDuration: number,
  createScene: (ctx: CanvasRenderingContext2D) => CanvasScene,
) {
  const context = canvas.getContext('2d');
  if (!context) {
    options.onFinish?.();
    return () => {};
  }

  const ctx = context;
  const scene = createScene(ctx);
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0;
  let height = 0;
  let frame = 0;
  let previous = 0;
  let elapsed = 0;
  let disposed = false;

  function paint(delta = 0) {
    ctx.clearRect(0, 0, width, height);
    scene.draw(elapsed, delta, document.documentElement.dataset.theme === 'light');
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    scene.resize(width, height);
    paint();
  }

  function animate(now: number) {
    if (disposed || document.hidden || motion.matches) return;
    const delta = previous ? Math.min(now - previous, 50) : 0;
    previous = now;
    elapsed += delta;
    if (options.intro && elapsed >= introDuration) {
      finish();
      return;
    }
    paint(delta / 1000);
    frame = requestAnimationFrame(animate);
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (options.intro && (motion.matches || document.hidden)) {
      finish();
      return;
    }
    if (!motion.matches && !document.hidden) frame = requestAnimationFrame(animate);
  }

  function redraw() { paint(); }

  function dispose() {
    disposed = true;
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', resize);
    window.removeEventListener('portfolio-theme-change', redraw);
    document.removeEventListener('visibilitychange', syncMotion);
    motion.removeEventListener('change', syncMotion);
  }

  function finish() {
    dispose();
    options.onFinish?.();
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('portfolio-theme-change', redraw);
  document.addEventListener('visibilitychange', syncMotion);
  motion.addEventListener('change', syncMotion);
  resize();
  syncMotion();
  return dispose;
}
