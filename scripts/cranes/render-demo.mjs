// Renders the Competitive Programming card's clip: AHC033 seed 0, played from plan.txt.
//
//   PLAYWRIGHT_CORE=<dir> CHROME=<binary> FFMPEG=<binary> node scripts/cranes/render-demo.mjs
//
// plan.txt holds one line of operations per crane, crane 0 being the large one:
// U D L R move, P picks up, Q puts down, "." waits. solve.cpp makes it.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(`${process.env.PLAYWRIGHT_CORE ?? process.cwd()}/`)('playwright-core');
const root = new URL('../../', import.meta.url).pathname;
const incoming = [[24, 10, 17, 15, 13], [14, 11, 2, 1, 5], [7, 9, 6, 21, 20], [8, 4, 19, 3, 16], [18, 23, 22, 0, 12]];
const plan = readFileSync(new URL('./plan.txt', import.meta.url), 'utf8').trim().split('\n');
const [FPS, PER_TURN, REST] = [30, 7, 50];

/** The board at the start of each turn, with the containers arriving that turn in place. */
function replay() {
  const pos = incoming.map((_, i) => [i, 0]);
  const hold = Array(5).fill(null);
  const used = Array(5).fill(0);
  const out = Array(5).fill(0);
  const grid = new Map();
  const states = [];
  const snap = () => states.push(structuredClone({ pos, hold, used, out, grid: [...grid] }));
  for (let t = 0; t < plan[0].length; t += 1) {
    for (let i = 0; i < 5; i += 1) {
      const carried = pos.some(([y, x], k) => y === i && x === 0 && hold[k] !== null);
      if (used[i] < 5 && !grid.has(i * 5) && !carried) { grid.set(i * 5, incoming[i][used[i]]); used[i] += 1; }
    }
    snap();
    plan.forEach((ops, k) => {
      const [y, x] = pos[k];
      const at = y * 5 + x;
      const op = ops[t];
      if (op === 'P') { hold[k] = grid.get(at); grid.delete(at); }
      if (op === 'Q') { grid.set(at, hold[k]); hold[k] = null; }
      pos[k] = [y + (op === 'D') - (op === 'U'), x + (op === 'R') - (op === 'L')];
    });
    for (let i = 0; i < 5; i += 1) if (grid.delete(i * 5 + 4)) out[i] += 1;
  }
  snap();
  return states;
}

const states = replay();
const turns = plan[0].length;
const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.setContent('<body style="margin:0"><canvas width="1280" height="720"></canvas>');
await page.evaluate(({ states, plan, incoming, turns }) => {
  const ctx = document.querySelector('canvas').getContext('2d');
  const colors = ['#93c5fd', '#facc69', '#86d7a8', '#f79ba7', '#67d8e9'];
  const [pitch, size, left, top] = [128, 120, 324, 26];
  const center = (y, x) => [left + x * pitch + size / 2, top + y * pitch + size / 2];
  const ease = t => t * t * (3 - 2 * t);
  const box = (cx, cy, s, r) => { ctx.beginPath(); ctx.roundRect(cx - s / 2, cy - s / 2, s, s, r); };
  const crate = (cx, cy, id, s, alpha = 1) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = colors[Math.floor(id / 5)];
    box(cx, cy, s, s * 0.16); ctx.fill();
    ctx.fillStyle = '#18213c';
    ctx.font = `700 ${s * 0.42}px "DejaVu Sans", sans-serif`;
    ctx.fillText(id, cx, cy + s * 0.02);
    ctx.globalAlpha = 1;
  };
  window.draw = (turn, part) => {
    const now = states[turn];
    const next = states[Math.min(turn + 1, turns)];
    const e = ease(part);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#1f2a44';
    ctx.fillRect(0, 0, 1280, 720);
    for (let y = 0; y < 5; y += 1) {
      for (let x = 0; x < 5; x += 1) {
        const [cx, cy] = center(y, x);
        box(cx, cy, size, 14);
        ctx.fillStyle = x === 0 || x === 4 ? '#313a53' : '#27304b';
        ctx.fill();
        ctx.lineWidth = 1.5; ctx.strokeStyle = '#3a4462'; ctx.stroke();
      }
      const cy = center(y, 0)[1];
      incoming[y].slice(now.used[y]).forEach((id, i) => { ctx.fillStyle = colors[Math.floor(id / 5)]; box(left - 38 - i * 46, cy, 36, 6); ctx.fill(); });
      ctx.fillStyle = colors[y];
      ctx.fillRect(left + 4 * pitch + size + 2, cy - 44, 5, 88);
      for (let i = 0; i < now.out[y]; i += 1) { box(left + 5 * pitch + 36 + i * 46, cy, 36, 6); ctx.fill(); }
    }
    const had = turn ? new Set(states[turn - 1].grid.map(([at]) => at)) : new Set();
    const pickup = new Set(plan.flatMap((ops, k) => (ops[turn] === 'P' ? [now.pos[k][0] * 5 + now.pos[k][1]] : [])));
    for (const [at, id] of now.grid) {
      if (pickup.has(at)) continue;
      const [cx, cy] = center(Math.floor(at / 5), at % 5);
      // A container new at its gate slides in.
      const fresh = at % 5 === 0 && !had.has(at);
      crate(cx - (fresh ? 40 * (1 - e) : 0), cy, id, 100, fresh ? e : 1);
    }
    [1, 2, 3, 4, 0].forEach(k => {
      const op = plan[k][turn];
      const [a, b] = [center(...now.pos[k]), center(...next.pos[k])];
      const cx = a[0] + (b[0] - a[0]) * e;
      const cy = a[1] + (b[1] - a[1]) * e;
      const id = op === 'P' ? next.hold[k] : now.hold[k];
      const lift = op === 'P' ? e : op === 'Q' ? 1 - e : 1;
      if (id !== null) {
        ctx.save();
        ctx.shadowColor = 'rgba(8, 12, 28, 0.6)'; ctx.shadowBlur = 16 * lift; ctx.shadowOffsetY = 9 * lift;
        crate(cx, cy, id, 100 - 14 * lift);
        ctx.restore();
      }
      ctx.lineWidth = k ? 5 : 8;
      ctx.strokeStyle = k ? '#c3d0e8' : '#ffd98a';
      box(cx, cy, 114, 18); ctx.stroke();
      ctx.fillStyle = ctx.strokeStyle;
      ctx.beginPath(); ctx.arc(cx + 45, cy - 45, k ? 7 : 9, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#b4c1dc';
    ctx.font = '22px "DejaVu Sans Mono", monospace';
    ctx.fillText(`turn ${turn} / ${turns} · shipped ${now.out.reduce((s, n) => s + n)} / 25`, left + 2.5 * pitch - 4, 688);
  };
}, { states, plan, incoming, turns });

const shoot = async (turn, part) => {
  await page.evaluate(([t, p]) => window.draw(t, p), [turn, part]);
  return page.screenshot({ type: 'jpeg', quality: 95 });
};
const { writeFileSync } = await import('node:fs');
writeFileSync(`${root}public/images/projects/ahc033-cranes-demo-poster.jpg`, await shoot(Math.round(turns * 0.3), 0.5));

const ffmpeg = spawn(process.env.FFMPEG ?? 'ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(FPS), '-i', '-', '-an', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '25', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${root}public/videos/projects/ahc033-cranes-demo.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
const send = async image => { if (!ffmpeg.stdin.write(image)) await new Promise(done => ffmpeg.stdin.once('drain', done)); };
for (let turn = 0; turn < turns; turn += 1) for (let i = 0; i < PER_TURN; i += 1) await send(await shoot(turn, i / PER_TURN));
const last = await shoot(turns, 0);
for (let i = 0; i < REST; i += 1) await send(last);
ffmpeg.stdin.end();
await new Promise(done => ffmpeg.on('close', done));
await browser.close();
