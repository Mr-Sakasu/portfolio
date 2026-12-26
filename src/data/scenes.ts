export type LayerKind = 'city' | 'peaks' | 'hills' | 'trees' | 'roofs';

export interface SceneLayer {
    kind: LayerKind;
    /** Horizon height, 0 (top) to 1 (bottom). */
    y: number;
    /** Peak height as a fraction of the canvas. */
    amp: number;
    color: string;
    /** Lit windows, canopy highlights, blossoms. */
    accent?: string;
    /** Density of blossoms scattered through a canopy, 0 to 1. */
    bloom?: number;
    /** 0 = crisp, 1 = fully washed into the horizon haze. */
    haze?: number;
}

export interface SceneLandmark {
    kind:
        | 'pearl' | 'twist' | 'opener' | 'stepped'
        | 'boc' | 'crown' | 'pyramid' | 'slab' | 'spire'
        | 'skytree' | 'tokyotower' | 'fuji'
        | 'canopy' | 'statue' | 'hall' | 'wall' | 'sakura' | 'maple'
        | 'junk' | 'ferry' | 'promenade' | 'billboard'
        | 'sail' | 'jinwan' | 'jiefang' | 'clock'
        | 'peak' | 'ifc' | 'center' | 'convention'
        | 'erxiaomen' | 'avenue' | 'cypress' | 'fir' | 'christmasTree' | 'snowman';
    /** Centre position, 0 (left) to 1 (right). */
    x: number;
    /** Ground row, 0 (top) to 1 (bottom). */
    base: number;
    /** Height as a fraction of the canvas. */
    h: number;
    /** Width as a fraction of the canvas; walls and the promenade use it. */
    w?: number;
    body: string;
    light: string;
    accent?: string;
    /** Fraction of Mount Fuji's height covered in snow. */
    snowCover?: number;
    /** Colour bands along a canopy roof, or the light show's palette. */
    colors?: string[];
    /** Drawn after the water, so it floats instead of being submerged. */
    onWater?: boolean;
    /** Drawn before the skyline, so the city stands in front of it. */
    behind?: boolean;
    /** Takes part in the light show: a searchlight off the roof and a band of
     *  colour running up the facade. Traced as it is drawn, whatever it is. */
    show?: boolean;
}

export interface SceneSprite {
    /** More than one image is a flapping cycle, run there and back. */
    src: string[];
    /** Centre and foot of the sprite, as fractions of the canvas. */
    x: number;
    base: number;
    /** Glides on a slow loop of this size, in fractions of the canvas. */
    glide?: { x: number; y: number };
}

export interface ScenePixels {
    /** Sky bands, top to bottom. Rendered with ordered dithering between bands. */
    sky: string[];
    /** Warm glow sitting on the horizon. */
    haze?: { color: string; y: number; strength: number };
    clouds?: { count: number; color: string; shade?: string; y: number; spread: number };
    celestial?: { kind: 'sun' | 'moon'; x: number; y: number; r: number; color: string; glow: string };
    stars?: number;
    layers: SceneLayer[];
    /** Named buildings drawn on top of the generic skyline. */
    landmarks?: SceneLandmark[];
    water?: { y: number; colors: string[]; shimmer: string; reflect: number };
    weather?: 'fireflies' | 'petals' | 'leaves' | 'snow' | 'plum';
    /** Pixel art laid over the finished scene at its own size. */
    sprites?: SceneSprite[];
    /** Deterministic terrain seed. */
    seed: number;
}

/** Each scene is drawn procedurally at low resolution, then scaled up with hard pixel edges. */
export const scenePixels: Record<string, ScenePixels> = {
    bund: {
        // Composed after the night view across the Huangpu: black sky, the
        // Pearl tower on the left, Shanghai Tower and the bottle opener on the
        // right, and long ribbons of colour dragged across the water.
        sky: ['#04050e', '#070a1c', '#0d1130', '#161a44', '#241f4e'],
        haze: { color: '#3a2a5e', y: 0.68, strength: 0.5 },
        stars: 26,
        layers: [
            { kind: 'city', y: 0.6, amp: 0.14, color: '#2a2a58', accent: '#ffd98a', haze: 0.3 },
            { kind: 'city', y: 0.63, amp: 0.2, color: '#1b1d44', accent: '#ffe0a0', haze: 0.12 },
            { kind: 'city', y: 0.66, amp: 0.12, color: '#101232', accent: '#ffe6b0', haze: 0.02 },
        ],
        landmarks: [
            {
                kind: 'pearl',
                x: 0.14,
                base: 0.68,
                h: 0.66,
                body: '#43295e',
                light: '#ffc2e6',
                accent: '#f2569f',
                // Two ends of the tower's own colour cycle. The first is where
                // the spheres wash as they climb, a pink violet, so the tower
                // stays pink the whole way up; the second is the cold light
                // that only some of it carries — the aerial, a run of the
                // shaft bands, and every third bead of the string.
                colors: ['#d466c8', '#4f6ee0'],
            },
            { kind: 'stepped', x: 0.62, base: 0.68, h: 0.4, body: '#2a2c60', light: '#ffe6a8' },
            { kind: 'billboard', x: 0.71, base: 0.68, h: 0.26, body: '#1d1f4a', light: '#e03434' },
            { kind: 'opener', x: 0.79, base: 0.68, h: 0.5, body: '#232a5c', light: '#ffd98a' },
            { kind: 'twist', x: 0.87, base: 0.68, h: 0.62, body: '#28306a', light: '#9ad4ff' },
            { kind: 'ferry', x: 0.4, base: 0.79, h: 0.045, body: '#0d1230', light: '#ffd98a', onWater: true },
            { kind: 'promenade', x: 0.5, base: 1, h: 0.11, w: 1, body: '#07091c', light: '#f0c98a', onWater: true },
        ],
        water: { y: 0.68, colors: ['#121a3e', '#0d1430', '#080d22'], shimmer: '#ffd98a', reflect: 0.9 },
        seed: 11,
    },
    gugong: {
        // Composed after the view down from Jingshan: hazy gold sky, ranks of
        // tiled roofs receding into the smog, the gate hall standing in front.
        sky: ['#c9a074', '#e6c398', '#f4dcb8', '#faeacf', '#fdf3e0'],
        haze: { color: '#f7e2c0', y: 0.42, strength: 0.75 },
        celestial: { kind: 'sun', x: 0.72, y: 0.12, r: 8, color: '#fffaea', glow: '#ffe0a8' },
        layers: [
            { kind: 'city', y: 0.34, amp: 0.04, color: '#9a8a7c', haze: 0.88 },
            { kind: 'roofs', y: 0.38, amp: 0.05, color: '#a86a4a', accent: '#d2a058', haze: 0.55 },
            { kind: 'roofs', y: 0.5, amp: 0.075, color: '#a4553a', accent: '#d9a441', haze: 0.32 },
            { kind: 'trees', y: 0.56, amp: 0.07, color: '#5c6b3c', accent: '#7f9450', haze: 0.22 },
            { kind: 'roofs', y: 0.63, amp: 0.1, color: '#9e4530', accent: '#e0aa42', haze: 0.12 },
            { kind: 'trees', y: 0.8, amp: 0.09, color: '#3f5230', accent: '#647d3c' },
        ],
        landmarks: [
            { kind: 'hall', x: 0.5, base: 0.84, h: 0.26, body: '#b0402f', light: '#dda23f' },
            { kind: 'wall', x: 0.5, base: 1.0, h: 0.16, w: 1.02, body: '#a83c2c', light: '#e0aa42' },
        ],
        seed: 71,
    },
    tsinghua: {
        // Composed after the walk up to 二校門 on a clear afternoon in October:
        // the marble gate at the end of the avenue, cypresses standing over it
        // on both sides, and the paving running down out of the frame.
        sky: ['#3f86cc', '#68a4dc', '#9ac4ea', '#c2dbf2', '#e2edf8'],
        haze: { color: '#e2edf8', y: 0.55, strength: 0.4 },
        clouds: { count: 7, color: '#ffffff', shade: '#9fbcd8', y: 0.17, spread: 0.2 },
        layers: [
            { kind: 'trees', y: 0.66, amp: 0.035, color: '#687c58', accent: '#88a455', haze: 0.62 },
            { kind: 'trees', y: 0.76, amp: 0.1, color: '#33512e', accent: '#5f8038' },
        ],
        landmarks: [
            { kind: 'avenue', x: 0.5, base: 1, h: 0.19, w: 1, body: '#5d7c3c', light: '#cdc3ac' },
            { kind: 'cypress', x: 0.05, base: 0.92, h: 0.62, body: '#22401d', light: '#6f9440' },
            { kind: 'cypress', x: 0.14, base: 0.89, h: 0.46, body: '#2a4a24', light: '#6f9440' },
            { kind: 'cypress', x: 0.87, base: 0.9, h: 0.5, body: '#2a4a24', light: '#6f9440' },
            { kind: 'cypress', x: 0.95, base: 0.92, h: 0.6, body: '#22401d', light: '#6f9440' },
            {
                kind: 'erxiaomen',
                x: 0.5,
                base: 0.88,
                h: 0.5,
                body: '#6e6a63',
                light: '#fffaf0',
                accent: '#2f2a26',
            },
        ],
        seed: 88,
    },
    tianjin: {
        // Composed after the night view up the Haihe from the Dagu bridge: the
        // 1927 bascule lying across the frame, the lit crescent of Jinwan Plaza
        // on the far bank wearing the river's projection show, and Jin Tower
        // standing over the whole of it.
        sky: ['#050716', '#090e26', '#12173a', '#1d2052', '#33265e'],
        haze: { color: '#57306e', y: 0.66, strength: 0.55 },
        celestial: { kind: 'moon', x: 0.85, y: 0.12, r: 4, color: '#fff2d8', glow: '#dcbcf0' },
        stars: 22,
        layers: [
            { kind: 'city', y: 0.6, amp: 0.12, color: '#262a56', accent: '#ffd98a', haze: 0.32 },
            { kind: 'city', y: 0.645, amp: 0.18, color: '#191c46', accent: '#ffe0a0', haze: 0.14 },
            { kind: 'city', y: 0.685, amp: 0.1, color: '#0f1130', accent: '#ffe6b0', haze: 0.02 },
        ],
        landmarks: [
            { kind: 'crown', x: 0.08, base: 0.7, h: 0.27, body: '#1d2450', light: '#ffd98a' },
            { kind: 'sail', x: 0.315, base: 0.7, h: 0.5, body: '#232a5e', light: '#bfe4ff', accent: '#7ab4ff' },
            { kind: 'slab', x: 0.45, base: 0.7, h: 0.33, body: '#1b2150', light: '#ffe0a0' },
            { kind: 'slab', x: 0.61, base: 0.7, h: 0.24, body: '#161c44', light: '#ffd98a' },
            { kind: 'crown', x: 0.74, base: 0.7, h: 0.3, body: '#1e2452', light: '#ffe0a0' },
            { kind: 'billboard', x: 0.89, base: 0.7, h: 0.22, body: '#171d46', light: '#e0364e' },
            {
                kind: 'jinwan',
                x: 0.29,
                base: 0.7,
                h: 0.17,
                w: 0.56,
                body: '#4a3a34',
                light: '#ffdcab',
                accent: '#2b2130',
                // The Haihe show's palette: hot pink and cyan through gold and
                // violet, the whole crescent turning colour at once.
                colors: ['#ff3d86', '#2ad0ff', '#ffd24a', '#8f5cff', '#ff7a3c'],
            },
            {
                kind: 'jiefang',
                x: 0.5,
                base: 0.79,
                h: 0.16,
                w: 1.06,
                body: '#3a4570',
                light: '#cfe6ff',
                accent: '#ffd98a',
                onWater: true,
            },
            { kind: 'promenade', x: 0.5, base: 1, h: 0.09, w: 1, body: '#080b20', light: '#f0c98a', onWater: true },
            { kind: 'clock', x: 0.87, base: 0.95, h: 0.12, body: '#0a0d24', light: '#ffc46a', onWater: true },
        ],
        water: { y: 0.7, colors: ['#101a40', '#0c1432', '#070c22'], shimmer: '#a8d0ff', reflect: 0.85 },
        seed: 27,
    },
    shenzhen: {
        // Composed after the view from Lianhua Hill Park: blue sky over the
        // Futian axis, the banded Civic Center roof, bougainvillea in front.
        sky: ['#2f7fc8', '#5aa2dc', '#8cc4ea', '#bcdcf2', '#dcecf7'],
        haze: { color: '#dcecf7', y: 0.52, strength: 0.5 },
        clouds: { count: 9, color: '#ffffff', shade: '#9ab8d4', y: 0.22, spread: 0.24 },
        layers: [
            { kind: 'hills', y: 0.52, amp: 0.06, color: '#7f9ab4', haze: 0.6 },
            { kind: 'city', y: 0.56, amp: 0.16, color: '#8fa4bc', accent: '#e8f2fa', haze: 0.42 },
            { kind: 'city', y: 0.6, amp: 0.2, color: '#5f7893', accent: '#dcecf8', haze: 0.16 },
            { kind: 'trees', y: 0.78, amp: 0.09, color: '#3f6b34', accent: '#6f9c42' },
            { kind: 'trees', y: 1.02, amp: 0.26, color: '#24512a', accent: '#e0417f', bloom: 0.1 },
        ],
        landmarks: [
            { kind: 'spire', x: 0.63, base: 0.64, h: 0.58, body: '#9db5cf', light: '#f8fcff' },
            { kind: 'crown', x: 0.26, base: 0.64, h: 0.3, body: '#7d95b0', light: '#eaf4fc' },
            { kind: 'slab', x: 0.12, base: 0.64, h: 0.26, body: '#8ba3bd', light: '#eaf4fc' },
            {
                kind: 'canopy',
                x: 0.5,
                base: 0.73,
                h: 0.1,
                body: '#4c6a86',
                light: '#4a8cae',
                colors: ['#c53a30', '#efc132'],
            },
        ],
        seed: 61,
    },
    tokyo: {
        // Composed after the dusk view out over the city: the last of the sun
        // along the horizon, rank behind rank of blocks running off into the
        // haze, Tokyo Tower lit orange, the Skytree standing off to the right.
        sky: ['#182450', '#4a3f7e', '#9c5f80', '#e08a5e', '#ffc890'],
        haze: { color: '#f4a878', y: 0.56, strength: 0.6 },
        clouds: { count: 7, color: '#e8a97e', shade: '#5c4a7a', y: 0.24, spread: 0.22 },
        layers: [
            { kind: 'city', y: 0.58, amp: 0.09, color: '#7a6a9a', accent: '#ffd8a0', haze: 0.6 },
            { kind: 'city', y: 0.63, amp: 0.15, color: '#5a4f7e', accent: '#ffd8a0', haze: 0.34 },
            { kind: 'city', y: 0.68, amp: 0.2, color: '#38335e', accent: '#ffd08a', haze: 0.12 },
            { kind: 'city', y: 1.06, amp: 0.3, color: '#171a34', accent: '#ffdc9a' },
        ],
        landmarks: [
            { kind: 'slab', x: 0.14, base: 0.7, h: 0.32, body: '#413a68', light: '#ffd08a' },
            { kind: 'tokyotower', x: 0.42, base: 0.76, h: 0.5, body: '#d2542e', light: '#ffe0a8' },
            { kind: 'skytree', x: 0.8, base: 0.72, h: 0.6, body: '#3f4a78', light: '#a8d8ff' },
        ],
        seed: 33,
    },
    fuji: {
        // Clear autumn air, a snowy summit, and red maple in the foreground.
        sky: ['#537fa3', '#80a2b9', '#b5c5cc', '#ded9cc', '#eddbc1'],
        haze: { color: '#eddbc1', y: 0.62, strength: 0.6 },
        clouds: { count: 6, color: '#fff7e7', shade: '#bcc6cc', y: 0.18, spread: 0.16 },
        layers: [
            { kind: 'hills', y: 0.68, amp: 0.06, color: '#8b8c91', haze: 0.6 },
            { kind: 'trees', y: 0.75, amp: 0.05, color: '#666646', haze: 0.4 },
            { kind: 'trees', y: 0.88, amp: 0.09, color: '#805735', accent: '#d6a048', bloom: 0.18 },
            { kind: 'trees', y: 1.1, amp: 0.34, color: '#673e2d', accent: '#cf6d36', bloom: 0.3 },
        ],
        landmarks: [
            {
                kind: 'fuji', x: 0.5, base: 0.72, h: 0.46, w: 2,
                body: '#7c899e', light: '#fff4e4', accent: '#f2f4fb', behind: true,
            },
            {
                kind: 'maple', x: 0.16, base: 1.14, h: 0.92,
                body: '#51372b', light: '#8d6541', accent: '#bd4e2c',
            },
        ],
        weather: 'leaves',
        seed: 24,
    },
    victoria: {
        // Composed after the harbour from the Tsim Sha Tsui promenade: the
        // island's towers standing against the black bulk of the Peak, the
        // mid-levels climbing it, and the Symphony throwing its searchlights
        // out over the water the way it does every night at eight.
        sky: ['#03060f', '#080f26', '#12193c', '#221f52', '#3d2a5e'],
        haze: { color: '#b8704e', y: 0.63, strength: 0.32 },
        celestial: { kind: 'moon', x: 0.12, y: 0.13, r: 5, color: '#fff2d8', glow: '#ffe0b0' },
        stars: 54,
        layers: [
            { kind: 'city', y: 0.655, amp: 0.13, color: '#1b2450', accent: '#ffcf6b', haze: 0.22 },
            { kind: 'city', y: 0.685, amp: 0.2, color: '#121b42', accent: '#ffd98a', haze: 0.07 },
            { kind: 'city', y: 0.71, amp: 0.12, color: '#0a1030', accent: '#fff0c0', haze: 0 },
        ],
        landmarks: [
            {
                kind: 'peak',
                x: 0.4,
                base: 0.72,
                h: 0.6,
                w: 2.3,
                body: '#121a3c',
                light: '#7e8ec4',
                accent: '#ffcf6b',
                behind: true,
            },
            {
                kind: 'center',
                x: 0.18,
                base: 0.72,
                h: 0.42,
                body: '#1b2554',
                light: '#ff8ad0',
                // The Symphony's palette: it runs jade and gold through rose,
                // ice blue and violet, and every tower takes its turn.
                colors: ['#6ee7c0', '#ffd24a', '#ff6a90', '#63b0ff', '#c98cff'],
                show: true,
            },
            { kind: 'ifc', x: 0.31, base: 0.72, h: 0.52, body: '#243063', light: '#ffe0a0', show: true },
            { kind: 'boc', x: 0.45, base: 0.72, h: 0.5, body: '#24375f', light: '#a8e0ff', show: true },
            { kind: 'slab', x: 0.55, base: 0.72, h: 0.44, body: '#182549', light: '#ffd98a' },
            { kind: 'pyramid', x: 0.67, base: 0.72, h: 0.46, body: '#1c2b52', light: '#ffcf6b', show: true },
            { kind: 'crown', x: 0.83, base: 0.72, h: 0.36, body: '#1c2b52', light: '#ffe0a0' },
            {
                kind: 'convention',
                x: 0.73,
                base: 0.745,
                h: 0.08,
                w: 0.3,
                body: '#0e1738',
                light: '#a8bcd8',
                onWater: true,
            },
            { kind: 'junk', x: 0.41, base: 0.88, h: 0.095, body: '#2a1d22', light: '#c85434', onWater: true },
            { kind: 'ferry', x: 0.2, base: 0.82, h: 0.05, body: '#0a1024', light: '#ffe0a0', onWater: true },
        ],
        water: { y: 0.72, colors: ['#0f1c44', '#0b1636', '#070e26'], shimmer: '#ffcf6b', reflect: 0.75 },
        seed: 47,
    },
};

export const winterFuji: ScenePixels = {
    sky: ['#293d65', '#48668d', '#7494b5', '#a4bed5', '#d7e4ec'],
    haze: { color: '#d7e4ec', y: 0.64, strength: 0.56 },
    celestial: { kind: 'moon', x: 0.74, y: 0.24, r: 9, color: '#f3f1f7', glow: '#c6d9f4' },
    clouds: { count: 4, color: '#b5cbe1', shade: '#819abb', y: 0.32, spread: 0.19 },
    layers: [
        { kind: 'hills', y: 0.69, amp: 0.07, color: '#a3b7cc', haze: 0.4 },
        { kind: 'trees', y: 0.76, amp: 0.07, color: '#667f9a', accent: '#abbfd2', haze: 0.14 },
        { kind: 'hills', y: 0.86, amp: 0.07, color: '#adc2d8' },
        { kind: 'hills', y: 1.06, amp: 0.15, color: '#c7d7e7' },
    ],
    landmarks: [
        {
            kind: 'fuji', x: 0.5, base: 0.72, h: 0.49, w: 2,
            body: '#557299', light: '#f8f9ff', accent: '#dbe9fa', snowCover: 0.73, behind: true,
        },
        { kind: 'fir', x: 0.01, base: 1.04, h: 0.67, body: '#253e57', light: '#c0d4e9' },
        { kind: 'fir', x: 0.10, base: 0.96, h: 0.47, body: '#364f69', light: '#b4cbe2' },
        { kind: 'fir', x: 0.97, base: 0.89, h: 0.35, body: '#49647e', light: '#bed4e7' },
        { kind: 'christmasTree', x: 0.83, base: 0.95, h: 0.54, body: '#1e4b40', light: '#bedaca' },
        { kind: 'snowman', x: 0.22, base: 0.95, h: 0.29, body: '#d9e8f3', light: '#f7fbff', accent: '#c83c52' },
    ],
    weather: 'snow',
    seed: 31,
};

const newYearArt = (name: string) => `/scenes/newyear/${name}.png`;

/** 一富士二鷹三茄子: the first sunrise behind Fuji, a hawk, and aubergines. */
export const newYearFuji: ScenePixels = {
    sky: ['#2b2a5c', '#6a4078', '#bb5a74', '#f0946a', '#ffd596'],
    haze: { color: '#ffd9a0', y: 0.62, strength: 0.6 },
    celestial: { kind: 'sun', x: 0.5, y: 0.25, r: 30, color: '#f2503c', glow: '#ffb865' },
    clouds: { count: 6, color: '#ffd3b0', shade: '#c87484', y: 0.3, spread: 0.2 },
    layers: [
        { kind: 'hills', y: 0.69, amp: 0.07, color: '#b98a9c', haze: 0.5 },
        { kind: 'trees', y: 0.76, amp: 0.07, color: '#6f5f80', accent: '#d8a9ac', haze: 0.2 },
        { kind: 'hills', y: 0.86, amp: 0.07, color: '#d9b6bd' },
        { kind: 'hills', y: 1.06, amp: 0.15, color: '#f3dcd6' },
    ],
    landmarks: [
        {
            kind: 'fuji', x: 0.5, base: 0.72, h: 0.46, w: 2,
            body: '#5c5a90', light: '#fffaf4', accent: '#f8e2e0', snowCover: 0.58, behind: true,
        },
    ],
    sprites: [
        { src: [newYearArt('pine')], x: 0.09, base: 1.02 },
        { src: ['hawk-0', 'hawk-1', 'hawk-2'].map(newYearArt), x: 0.27, base: 0.29, glide: { x: 0.035, y: 0.04 } },
        { src: [newYearArt('nasu')], x: 0.8, base: 0.95 },
    ],
    weather: 'plum',
    seed: 31,
};

/** Display order; nothing is labelled on the page itself. */
export const sceneOrder = ['bund', 'gugong', 'tsinghua', 'tianjin', 'shenzhen', 'victoria', 'tokyo', 'fuji'];

export const sceneNames: Record<string, Record<string, { name: string; place: string }>> = {
    en: {
        bund: { name: 'The Bund', place: 'Shanghai' },
        gugong: { name: 'The Forbidden City', place: 'Beijing' },
        tsinghua: { name: 'Tsinghua Second Gate', place: 'Beijing' },
        tianjin: { name: 'Jiefang Bridge', place: 'Tianjin' },
        shenzhen: { name: 'Lianhua Hill Park', place: 'Shenzhen' },
        victoria: { name: 'Victoria Harbour', place: 'Hong Kong' },
        tokyo: { name: 'The Skyline', place: 'Tokyo' },
        fuji: { name: 'Mount Fuji', place: 'Yamanashi' },
    },
    zh: {
        bund: { name: '外滩', place: '上海' },
        gugong: { name: '故宫', place: '北京' },
        tsinghua: { name: '清华二校门', place: '北京' },
        tianjin: { name: '解放桥', place: '天津' },
        shenzhen: { name: '莲花山公园', place: '深圳' },
        victoria: { name: '维多利亚港', place: '香港' },
        tokyo: { name: '东京天际线', place: '东京' },
        fuji: { name: '富士山', place: '山梨' },
    },
    ja: {
        bund: { name: '外灘', place: '上海' },
        gugong: { name: '故宮', place: '北京' },
        tsinghua: { name: '清華大学二校門', place: '北京' },
        tianjin: { name: '解放橋', place: '天津' },
        shenzhen: { name: '蓮花山公園', place: '深圳' },
        victoria: { name: 'ビクトリア・ハーバー', place: '香港' },
        tokyo: { name: '東京の街並み', place: '東京' },
        fuji: { name: '富士山', place: '山梨' },
    },
};
