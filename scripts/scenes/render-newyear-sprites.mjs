// Draws the New Year pixel art to public/scenes/newyear/*.png, one art pixel
// per image pixel. The page scales the sprites up with image-rendering:
// pixelated, and the Fuji scene draws them at their own size.
//
//   node scripts/scenes/render-newyear-sprites.mjs
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const OUT_DIR = new URL('../../public/scenes/newyear/', import.meta.url);

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const noise = (x, y) => {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
};

function art(w, h) {
    const data = Buffer.alloc(w * h * 4);
    const filled = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 0;
    const put = (x, y, hex) => {
        x = Math.round(x);
        y = Math.round(y);
        if (x < 0 || y < 0 || x >= w || y >= h) return;
        data.set([...rgb(hex), 255], (y * w + x) * 4);
    };
    const box = (x, y, bw, bh, hex) => {
        for (let j = 0; j < bh; j += 1) for (let i = 0; i < bw; i += 1) put(x + i, y + j, hex);
    };
    /** An ellipse shaded in flat bands from a light at the upper left. */
    const ball = (cx, cy, rx, ry, tones, tilt = 0.45) => {
        for (let y = Math.floor(cy - ry); y <= cy + ry; y += 1) {
            for (let x = Math.floor(cx - rx); x <= cx + rx; x += 1) {
                const u = (x - cx) / rx;
                const v = (y - cy) / ry;
                if (u * u + v * v > 1) continue;
                const shade = 0.5 + (u * tilt + v * 0.62) * 0.62;
                put(x, y, tones[Math.max(0, Math.min(tones.length - 1, Math.floor(shade * tones.length)))]);
            }
        }
    };
    const line = (x0, y0, x1, y1, hex, thick = 1) => {
        const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
        for (let i = 0; i <= steps; i += 1) {
            box(Math.round(x0 + ((x1 - x0) * i) / steps), Math.round(y0 + ((y1 - y0) * i) / steps), thick, thick, hex);
        }
    };
    const rows = (x, y, map, colors) => map.forEach((row, j) => [...row].forEach((c, i) => { if (colors[c]) put(x + i, y + j, colors[c]); }));
    /** One dark pixel around everything drawn so far. */
    const outline = (hex) => {
        const edge = [];
        for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
            if (!filled(x, y) && (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1))) edge.push([x, y]);
        }
        edge.forEach(([x, y]) => put(x, y, hex));
    };
    const save = (name) => sharp(data, { raw: { width: w, height: h, channels: 4 } }).png().toFile(fileURLToPath(new URL(`${name}.png`, OUT_DIR)));
    return { put, box, ball, line, rows, outline, save };
}

const BLOSSOM = ['.PP.PP.', 'PLPPLPP', 'PPPYPPP', '.PYYYP.', 'PPPYPPP', 'PLP.PLP', '.P...P.'];
const RED = { P: '#d63a4a', L: '#f07a80', Y: '#ffd978' };
const WHITE = { P: '#fbeeea', L: '#ffffff', Y: '#e8b34a' };

/** 未: the zodiac animal of 2027, with a festival cord and a bell. */
function sheep() {
    const a = art(48, 46);
    const wool = ['#ffffff', '#fff8ec', '#f3e6d6', '#d9c5b6'];
    for (const x of [14, 20, 26, 31]) {
        a.box(x, 37, 4, 7, x === 14 || x === 31 ? '#4b3a3d' : '#6a5150');
        a.box(x, 42, 4, 2, '#2e2529');
    }
    for (const [x, y, r] of [[11, 31, 7], [37, 31, 7], [15, 36, 6], [33, 36, 6], [24, 37, 6], [12, 24, 6], [36, 24, 6], [24, 28, 12]]) a.ball(x, y, r, r * 0.92, wool);
    a.outline('#5a4449');
    // Horns curl out behind the cheeks.
    for (const side of [-1, 1]) {
        const x = 24 + side * 12;
        a.ball(x, 16, 6, 6, ['#ffd98a', '#e9ae4d', '#c5812f']);
        a.ball(x + side * 0.5, 17, 3, 3, ['#a8652a', '#8a4f25']);
        a.ball(x + side * 1, 17, 1.4, 1.4, ['#ffd98a']);
        a.line(24 + side * 9, 23, 24 + side * 14, 25, '#eab3a0', 2);
    }
    a.ball(24, 20, 9.4, 10.4, ['#ffe9d6', '#ffe0c8', '#fbd3b8', '#eab99f']);
    for (const [x, y, r] of [[17, 11, 4], [31, 11, 4], [21, 8, 5], [27, 8, 5], [24, 11, 5]]) a.ball(x, y, r, r * 0.9, wool);
    a.box(19, 19, 2, 3, '#33262c');
    a.box(27, 19, 2, 3, '#33262c');
    a.put(19, 19, '#ffffff');
    a.put(27, 19, '#ffffff');
    a.box(16, 23, 3, 2, '#f59a94');
    a.box(29, 23, 3, 2, '#f59a94');
    a.box(23, 23, 2, 1, '#a45a55');
    a.rows(21, 24, ['..##..', '#.##.#', '.#..#.'], { '#': '#a45a55' });
    // Kohaku cord and bell.
    for (let x = 14; x <= 34; x += 1) {
        const y = 30 + Math.round(2.6 * (1 - ((x - 24) / 10) ** 2));
        for (let k = 0; k < 3; k += 1) a.put(x, y + k, (x + k) % 5 < 3 ? '#d6323f' : '#fff6ea');
    }
    a.ball(24, 37, 3.4, 3.4, ['#fff1ae', '#f7c948', '#c98a24']);
    a.box(21, 37, 7, 1, '#8c5a1c');
    a.put(24, 39, '#5a3813');
    a.outline('#5a4449');
    return a.save('sheep');
}

/** 鏡餅 on its sanbo stand. */
function kagamiMochi() {
    const a = art(48, 56);
    const mochi = ['#ffffff', '#fffaf0', '#f4ebdf', '#d8cabd'];
    a.box(13, 41, 22, 13, '#c98d55');
    a.box(13, 41, 3, 13, '#e2ad72');
    a.box(32, 41, 3, 13, '#a56c3e');
    a.box(13, 53, 22, 1, '#8a5630');
    a.ball(24, 47, 3.6, 3.6, ['#5b3520']);
    a.box(5, 36, 38, 5, '#d99f63');
    a.box(5, 36, 38, 1, '#f4cd95');
    a.box(5, 40, 38, 1, '#9b6338');
    // Red-edged paper hanging over the front.
    for (let y = 0; y < 13; y += 1) {
        const half = 13 - y;
        for (let x = -half; x <= half; x += 1) a.put(24 + x, 35 + y, half - Math.abs(x) < 2 ? '#d6323f' : '#fff9ef');
    }
    a.ball(24, 30, 17, 6.6, mochi, 0.08);
    a.outline('#b39c90');
    a.ball(24, 19, 12, 5.8, mochi, 0.08);
    a.outline('#6b4c45');
    a.ball(24, 10.5, 5.4, 5, ['#ffc35c', '#f79a2e', '#e67a1f', '#b9551a']);
    a.box(23, 4, 2, 2, '#6a4a24');
    a.rows(25, 1, ['...GGG', '.GGLLG', 'GLLGG.', 'GGG...'], { G: '#2f7a4a', L: '#69b06a' });
    a.outline('#6b4c45');
    // Shide either side.
    for (const side of [-1, 1]) {
        const x = 24 + side * 15;
        [[0, 34, 4], [side * 2, 38, 4], [0, 42, 4], [side * 2, 46, 3]].forEach(([dx, y, h]) => {
            a.box(x + dx - 2, y, 5, h, '#fffdf6');
            a.box(x + dx - 2, y + h - 1, 5, 1, '#d9ccc2');
        });
    }
    return a.save('kagami-mochi');
}

/** 門松: three cut bamboos in pine, plum and nandina. */
function kadomatsu() {
    const a = art(72, 124);
    const bamboo = (cx, top, bottom, half) => {
        const tones = ['#cfe79a', '#9ccb6d', '#6faa52', '#4b8544', '#336a3c'];
        for (let dx = -half; dx <= half; dx += 1) {
            const f = (dx + half) / (half * 2);
            const cut = top + Math.round(f * half * 2.8);
            for (let y = cut; y < bottom; y += 1) {
                const node = (y - top - 25 + 200) % 25;
                let c = tones[Math.min(4, Math.floor(Math.abs(f - 0.22) * 6))];
                if (node === 0) c = '#e4f0b4';
                if (node === 1) c = '#2b5a35';
                a.put(cx + dx, y, c);
            }
        }
        // The slanted cut shows the pale wall and the hollow.
        for (let dx = -half; dx <= half; dx += 1) {
            const cut = top + Math.round(((dx + half) / (half * 2)) * half * 2.8);
            const reach = Math.round(Math.sqrt(1 - (dx / (half + 0.4)) ** 2) * half * 1.05);
            for (let k = 0; k <= reach; k += 1) a.put(cx + dx, cut + k, k < 2 || k > reach - 2 || Math.abs(dx) > half - 2 ? '#fbf2c4' : '#c9b878');
        }
    };
    bamboo(23, 26, 92, 7);
    bamboo(49, 36, 92, 7);
    a.outline('#1f3a2c');
    bamboo(36, 3, 92, 8);
    a.outline('#1f3a2c');

    // Pine: fans of needles, dark at the back.
    const fan = (cx, cy, r, tone) => {
        for (let i = 0; i <= 16; i += 1) {
            const t = Math.PI + (i / 16) * Math.PI;
            const len = r * (0.82 + noise(cx + i, cy) * 0.22);
            a.line(cx, cy, cx + Math.cos(t) * len, cy + Math.sin(t) * len, tone[i % tone.length]);
        }
    };
    const back = ['#17402f', '#1f543a'];
    const near = ['#236243', '#38804f', '#63a862'];
    [[12, 82, 13], [60, 82, 13], [25, 78, 13], [48, 78, 13]].forEach(([x, y, r]) => fan(x, y, r, back));
    [[9, 91, 11], [22, 90, 13], [36, 88, 12], [51, 90, 13], [63, 91, 11]].forEach(([x, y, r]) => fan(x, y, r, near));

    // Straw drum, bound three times.
    const straw = ['#f3d48b', '#dfb665', '#c79a4c', '#a97b3a'];
    for (let y = 90; y < 121; y += 1) {
        const half = 24 - Math.round(((y - 90) / 31) * 3) + (y > 117 ? 2 : 0);
        for (let dx = -half; dx <= half; dx += 1) {
            const f = (dx + half) / (half * 2);
            const tone = Math.min(3, Math.floor(Math.abs(f - 0.25) * 3.6 + noise(dx, 3) * 1.1));
            a.put(36 + dx, y, straw[tone]);
        }
    }
    for (const y of [96, 106, 115]) {
        for (let dx = -23; dx <= 23; dx += 1) for (let k = 0; k < 3; k += 1) a.put(36 + dx, y + k, (dx + k + 60) % 5 < 2 ? '#7c5427' : k === 0 ? '#fae3a4' : '#d3a551');
    }
    a.outline('#4b3420');

    // Kohaku mizuhiki tied over the front.
    for (const side of [-1, 1]) {
        const red = side < 0 ? '#d6323f' : '#fff6ea';
        const lo = side < 0 ? '#9d2230' : '#dcc9b8';
        for (let i = 0; i <= 40; i += 1) {
            const t = (i / 40) * Math.PI * 2;
            const x = 36 + side * (7 - Math.cos(t) * 7);
            const y = 106 + Math.sin(t) * 5;
            a.box(x, y, 2, 2, red);
            a.put(x + 1, y + 1, lo);
        }
        a.line(36, 107, 36 + side * 9, 118, red, 2);
    }
    a.ball(36.5, 106.5, 3, 3, ['#fff1ae', '#f7c948', '#c98a24']);

    a.rows(15, 82, BLOSSOM, RED);
    a.rows(49, 80, BLOSSOM, WHITE);
    a.rows(27, 86, BLOSSOM, WHITE);
    a.rows(40, 86, BLOSSOM, RED);
    for (const [x, y] of [[8, 85], [11, 88], [7, 89], [61, 86], [64, 89], [60, 90]]) a.ball(x, y, 1.6, 1.6, ['#ff7a70', '#d42f38']);
    return a.save('kadomatsu');
}

/** 鷹, wings raised (0), level (1) and lowered (2). */
function hawk(frame) {
    const a = art(58, 36);
    const cx = 29;
    const lift = [-11, -5, 4][frame];
    for (const side of [-1, 1]) {
        for (let i = 0; i <= 25; i += 1) {
            const f = i / 25;
            const lead = 16 + lift * Math.sin(f * Math.PI * 0.62) + f * f * 2;
            const chord = 10 * (1 - f * 0.55) - (f > 0.55 && i % 4 === 0 ? 4 : 0);
            for (let k = 0; k < chord; k += 1) {
                const g = k / chord;
                let c = g < 0.2 ? '#4a2f28' : g < 0.5 ? '#8a5a3a' : (i + k) % 3 === 0 ? '#f0d9ae' : '#c89560';
                if (f > 0.8) c = g < 0.6 ? '#3a2624' : '#6b4532';
                a.put(cx + side * (3 + i), lead + k, c);
            }
        }
    }
    // Fanned, barred tail.
    for (let y = 0; y < 10; y += 1) {
        const half = 2 + Math.round(y * 0.45);
        for (let x = -half; x <= half; x += 1) a.put(cx + x, 24 + y, y % 4 === 2 ? '#4a2f28' : '#d8ab74');
    }
    a.ball(cx, 19, 4, 8, ['#fff3d8', '#f4dfb8', '#dcb27c', '#a87447']);
    for (const [x, y] of [[-1, 17], [1, 19], [-2, 21], [1, 23], [0, 15]]) a.put(cx + x, y, '#7a4c34');
    a.ball(cx, 11, 3.4, 3.4, ['#7a4c34', '#5d3a2c', '#4a2f28']);
    a.put(cx - 2, 11, '#ffd95a');
    a.put(cx + 2, 11, '#ffd95a');
    a.box(cx - 1, 12, 3, 2, '#f7c040');
    a.put(cx, 14, '#4a2f28');
    a.outline('#2b1c22');
    return a.save(`hawk-${frame}`);
}

/** 茄子, three to a bamboo tray. */
function nasu() {
    const a = art(60, 44);
    const skin = ['#a58be0', '#6b4bb0', '#4a2f8c', '#35206b', '#24154d'];
    const fruit = (x, y, lean) => {
        a.ball(x + lean * 3, y + 9, 8.5, 9, skin);
        a.ball(x + lean, y + 2, 6, 8, skin);
        for (let k = 0; k < 7; k += 1) a.put(x - 3 + lean * (1 + k * 0.3), y + k, k < 5 ? '#efe6ff' : '#a58be0');
        a.rows(x - 6, y - 8, ['.....GG......', '.....LG......', '...LGGGGG....', '..LGGGGGGGD..', '.LGGGGGGGGGD.', '.G.GG.GG.GD..', '...G..G...D..'], { G: '#3f8a4c', L: '#8fcf72', D: '#256139' });
    };
    fruit(15, 14, -0.6);
    fruit(44, 14, 0.6);
    a.outline('#1a1033');
    fruit(29, 10, 0);
    a.outline('#1a1033');
    for (let y = 30; y < 42; y += 1) {
        const half = Math.round(28 - ((y - 30) / 12) ** 1.7 * 9);
        for (let dx = -half; dx <= half; dx += 1) {
            const weave = (Math.floor((dx + 60) / 3) + Math.floor(y / 2)) % 2;
            a.put(30 + dx, y, y < 32 ? '#f6dc9a' : weave ? '#dbb062' : '#a97a3c');
        }
    }
    a.outline('#3c2618');
    return a.save('nasu');
}

/** 富士, small enough to sit beside the hawk and the aubergines. */
function fuji() {
    const a = art(60, 36);
    a.ball(30, 13, 12, 12, ['#f0604a', '#e24a3c', '#d23c36']);
    for (let dx = -28; dx <= 28; dx += 1) {
        const top = Math.round(34 - 24 * Math.max(0, 1 - (Math.max(0, Math.abs(dx) - 4)) / 25) ** 1.35);
        const snow = 19 + [0, 2, 4, 1, 3, 0, 5, 2][(dx + 32) % 8];
        for (let y = top; y < 35; y += 1) a.put(30 + dx, y, y < snow ? (dx < 1 ? '#ffffff' : '#dbe3f3') : dx < 1 ? '#5a78ad' : '#40598b');
    }
    a.outline('#26324f');
    return a.save('fuji');
}

/** A garden pine: a leaning trunk carrying flat pads of needles. */
function pine() {
    const a = art(120, 132);
    const trunk = [[34, 131], [38, 112], [48, 94], [46, 76], [56, 58], [62, 38], [60, 22]];
    for (let i = 0; i + 1 < trunk.length; i += 1) {
        const w = Math.max(3, 10 - i * 1.4);
        const [x0, y0] = trunk[i];
        const [x1, y1] = trunk[i + 1];
        a.line(x0, y0, x1, y1, '#3a2530', Math.round(w));
        a.line(x0 + 1, y0, x1 + 1, y1, '#6d4640', Math.max(1, Math.round(w * 0.5)));
        a.line(x0 + 1, y0, x1 + 1, y1, '#a8705a', 1);
    }
    for (const [x0, y0, x1, y1] of [[46, 94, 92, 86], [46, 80, 14, 72], [54, 62, 98, 56], [58, 48, 26, 42]]) a.line(x0, y0, x1, y1, '#4c3036', 3);
    const pad = (cx, cy, rx, ry) => {
        for (let x = -rx; x <= rx; x += 1) {
            const lump = 1 + 0.16 * Math.sin((x + cx) * 0.62);
            const rise = Math.sqrt(Math.max(0, 1 - (x / rx) ** 2)) * ry * lump;
            const drop = rise * 0.34;
            for (let y = Math.round(-rise); y <= drop; y += 1) {
                const f = (y + rise) / (rise + drop + 0.01);
                const n = noise(cx + x, cy + y);
                let c = f < 0.24 ? '#6fa56a' : f < 0.55 ? '#357553' : f < 0.8 ? '#1f5344' : '#163a38';
                if (n > 0.82) c = f < 0.5 ? '#8fc07a' : '#2b6650';
                if (y <= -rise + 2 && n > 0.3) c = n > 0.62 ? '#fff4ec' : '#f3d9d6';
                a.put(cx + x, cy + y, c);
            }
        }
    };
    pad(92, 86, 25, 12);
    pad(16, 73, 15, 10);
    pad(98, 57, 20, 11);
    pad(26, 43, 20, 11);
    pad(50, 66, 18, 10);
    pad(62, 25, 27, 14);
    pad(66, 41, 18, 8);
    return a.save('pine');
}

await mkdir(OUT_DIR, { recursive: true });
await Promise.all([sheep(), kagamiMochi(), kadomatsu(), hawk(0), hawk(1), hawk(2), nasu(), fuji(), pine()]);
