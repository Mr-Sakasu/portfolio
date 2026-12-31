import type { RecapArt } from '../../data/recap';
import { clamp, createScene, ease, waves, type Scene } from './recap-art';

export interface StoryYear {
  year: number;
  headline: string;
  bg: string;
  fg: string;
  events: { month: string; title: string; desc: string; art: RecapArt; stat?: { value: string; note: string } }[];
}

interface Slide { seconds: number; bg: string; fg: string; panel: HTMLElement; paint: (c: CanvasRenderingContext2D, t: number, W: number, H: number) => void }

const WIPE = 0.6;

function el(tag: string, className: string, text = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

/** Plays a year over the whole page: slides move on by themselves, a tap skips, a hold pauses. */
function initStory(dialog: HTMLDialogElement) {
  const abort = new AbortController();
  const { signal } = abort;
  // Oldest first, so the story travels forward through the years.
  const years: StoryYear[] = JSON.parse(dialog.querySelector('[data-story-data]')!.textContent!).reverse();
  const canvas = dialog.querySelector('canvas')!;
  const c = canvas.getContext('2d')!;
  const panels = dialog.querySelector<HTMLElement>('[data-story-panels]')!;
  const bars = dialog.querySelector<HTMLElement>('[data-story-bars]')!;
  const pauseButton = dialog.querySelector<HTMLButtonElement>('[data-story-pause]')!;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');

  let story = years[0];
  let slides: Slide[] = [];
  let index = 0;
  let before: { slide: Slide; t: number } | null = null;
  let time = 0;
  let last = 0;
  let frame = 0;
  let paused = false;
  let held = false;

  const scenePaint = (scene: Scene): Slide['paint'] => (ctx, t, W, H) => {
    // Words on the left and the drawing on the right, or one above the other.
    const wide = W > H * 1.05;
    const [x, y, w, h] = wide ? [W * .46, H * .15, W * .49, H * .74] : [W * .07, H * .47, W * .86, H * .46];
    const k = Math.min(w / 560, h / 500);
    const [ox, oy] = [x + (w - 560 * k) / 2, y + (h - 500 * k) / 2];
    ctx.translate(ox, oy);
    ctx.scale(k, k);
    scene.draw(ctx, t, { l: -ox / k, t: -oy / k, r: (W - ox) / k, b: (H - oy) / k });
  };

  function buildSlides() {
    panels.replaceChildren();
    const add = (panel: HTMLElement) => { panels.append(panel); return panel; };

    const intro = add(el('div', 'story-panel story-intro'));
    const year = el('p', 'story-year');
    const previous = String(story.year - 1);
    [...String(story.year)].forEach((digit, i) => {
      const slot = el('span', digit === previous[i] ? '' : 'rolls');
      slot.append(el('i', '', previous[i]), el('i', '', digit));
      slot.setAttribute('aria-hidden', 'true');
      year.append(slot);
    });
    year.append(el('span', 'story-hidden', String(story.year)));
    const track = el('p', 'story-track');
    track.setAttribute('aria-hidden', 'true');
    const here = years.indexOf(story);
    years.forEach((item, i) => {
      if (i) track.append(el('i', i < here ? 'is-past' : i === here ? 'is-travelled' : ''));
      track.append(el('b', i === here ? 'is-here' : '', String(item.year)));
    });
    intro.append(track, year, el('p', 'story-headline', story.headline));

    const scenes = story.events.map((event): Slide => {
      const panel = add(el('div', 'story-panel story-scene'));
      panel.append(el('p', 'story-month', event.month), el('p', 'story-title', event.title), el('p', 'story-desc', event.desc));
      if (event.stat) {
        const stat = el('p', 'story-stat');
        stat.append(el('b', '', event.stat.value), el('span', '', event.stat.note));
        panel.append(stat);
      }
      const scene = createScene(event.art);
      return { seconds: scene.seconds ?? 5, bg: scene.bg, fg: scene.fg, panel, paint: scenePaint(scene) };
    });

    const end = add(el('div', 'story-panel story-end'));
    const list = el('ul', 'story-list');
    story.events.forEach((event, i) => {
      const row = el('li', '');
      row.style.setProperty('--i', String(i));
      const title = el('span', '', event.title);
      if (event.stat) title.append(el('small', '', event.stat.value));
      row.append(el('span', '', event.month), title);
      list.append(row);
    });
    const actions = el('div', 'story-actions');
    const replay = el('button', '', dialog.dataset.replay);
    replay.addEventListener('click', () => go(0));
    actions.append(replay);
    const [earlier, later] = [years[here - 1], years[here + 1]];
    if (earlier) {
      const button = el('button', '', `← ${earlier.year}`);
      button.addEventListener('click', () => open(earlier.year));
      actions.append(button);
    }
    if (later) {
      const button = el('button', 'story-primary', `${story.year} → ${later.year}`);
      button.addEventListener('click', () => open(later.year));
      actions.append(button);
    }
    end.append(el('p', 'story-end-year', String(story.year)), list, actions);

    const { bg, fg } = story;
    slides = [
      { seconds: 4, bg, fg, panel: intro, paint: (ctx, t, W, H) => waves(ctx, t, W, H, fg, W > H ? .16 : .3) },
      ...scenes,
      { seconds: 4, bg, fg, panel: end, paint: (ctx, t, W, H) => waves(ctx, t, W, H, fg, .12) },
    ];
    bars.replaceChildren(...slides.map(() => { const bar = el('span', ''); bar.append(el('i', '')); return bar; }));
  }

  function paint() {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const [W, H] = [dialog.clientWidth, dialog.clientHeight];
    if (canvas.width !== Math.round(W * ratio) || canvas.height !== Math.round(H * ratio)) {
      canvas.width = Math.round(W * ratio);
      canvas.height = Math.round(H * ratio);
    }
    const layer = (slide: Slide, t: number) => {
      c.save();
      c.fillStyle = slide.bg;
      c.fillRect(0, 0, W, H);
      canvas.dataset.ground = slide.bg;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      slide.paint(c, t, W, H);
      c.restore();
    };
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    const slide = slides[index];
    const t = still.matches ? slide.seconds : time;
    if (before && time < WIPE && !still.matches) {
      layer(before.slide, before.t);
      c.save();
      c.beginPath();
      c.arc(W * .72, H * .62, Math.hypot(W, H) * ease(time / WIPE), 0, 7);
      c.clip();
      layer(slide, t);
      c.restore();
    } else {
      layer(slide, t);
    }
    [...bars.children].forEach((bar, i) => {
      const share = i < index ? 1 : i > index ? 0 : still.matches ? 1 : clamp(time / slide.seconds);
      (bar.firstElementChild as HTMLElement).style.transform = `scaleX(${share})`;
    });
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const step = Math.min(.1, (now - last) / 1000);
    last = now;
    if (!paused && !held) time += step;
    const slide = slides[index];
    if (!still.matches && time >= slide.seconds && index < slides.length - 1) go(index + 1);
    paint();
  }

  function go(target: number) {
    if (target < 0 || target >= slides.length) return;
    if (dialog.contains(document.activeElement) && slides[index]?.panel.contains(document.activeElement)) dialog.focus();
    before = target === index ? null : { slide: slides[index], t: still.matches ? slides[index].seconds : time };
    index = target;
    time = 0;
    slides.forEach(({ panel }, i) => { panel.classList.toggle('is-on', i === index); panel.inert = i !== index; });
    dialog.style.setProperty('--fg', slides[index].fg);
    dialog.style.setProperty('--ground', slides[index].bg);
    setPaused(false);
  }

  function setPaused(value: boolean) {
    paused = value;
    dialog.classList.toggle('is-paused', paused);
    pauseButton.setAttribute('aria-label', (paused ? dialog.dataset.resume : dialog.dataset.pause)!);
  }

  function open(year: number) {
    const found = years.find((item) => item.year === year);
    if (!found) return;
    story = found;
    buildSlides();
    index = 0;
    go(0);
    dialog.setAttribute('aria-label', String(year));
    if (!dialog.open) { dialog.showModal(); dialog.focus(); }
    history.replaceState(history.state, '', `#recap-${year}`);
    document.documentElement.style.overflow = 'hidden';
    cancelAnimationFrame(frame);
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function stop() {
    cancelAnimationFrame(frame);
    document.documentElement.style.overflow = '';
  }

  dialog.addEventListener('close', () => {
    stop();
    history.replaceState(history.state, '', location.pathname + location.search);
  }, { signal });
  document.querySelectorAll<HTMLElement>('[data-story-open]').forEach((button) => {
    button.addEventListener('click', (event) => { event.preventDefault(); open(Number(button.dataset.storyOpen)); }, { signal });
  });
  pauseButton.addEventListener('click', () => setPaused(!paused), { signal });
  dialog.querySelector('[data-story-close]')!.addEventListener('click', () => dialog.close(), { signal });
  dialog.querySelector('[data-story-prev]')!.addEventListener('click', () => go(index - 1), { signal });
  dialog.querySelector('[data-story-next]')!.addEventListener('click', () => go(index + 1), { signal });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') go(index + 1);
    else if (event.key === 'ArrowLeft') go(index - 1);
    else if (event.key === ' ' && !(event.target as HTMLElement).closest('button')) { event.preventDefault(); setPaused(!paused); }
  }, { signal });

  let pressedAt = 0;
  dialog.addEventListener('pointerdown', (event) => {
    if (event.button || (event.target as HTMLElement).closest('button')) return;
    pressedAt = performance.now();
    held = true;
  }, { signal });
  window.addEventListener('pointerup', (event) => {
    if (!held) return;
    held = false;
    if (performance.now() - pressedAt < 300) go(index + (event.clientX < window.innerWidth * .3 ? -1 : 1));
  }, { signal });
  window.addEventListener('pointercancel', () => { held = false; }, { signal });

  const fromHash = () => { const year = location.hash.match(/^#recap-(\d+)$/)?.[1]; if (year) open(Number(year)); };
  window.addEventListener('hashchange', fromHash, { signal });
  fromHash();

  return () => { stop(); abort.abort(); };
}

let cleanup: (() => void) | undefined;
document.addEventListener('astro:before-swap', () => { cleanup?.(); cleanup = undefined; });
document.addEventListener('astro:page-load', () => {
  cleanup?.();
  const dialog = document.querySelector<HTMLDialogElement>('[data-story]');
  cleanup = dialog ? initStory(dialog) : undefined;
});
