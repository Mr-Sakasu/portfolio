export interface Project {
    title: string;
    desc: string;
    image: string;
    video?: string;
    poster?: string;
    /**
     * A YouTube recording the project's card plays in place of its image,
     * muted, from `start` seconds. Embedded so it plays right there instead
     * of sending phones off to the YouTube app.
     */
    youtube?: { id: string; start?: number; title: string };
    link: string;
    tags: string[];
}

/**
 * The embed a card shows for `Project.youtube`: muted, because browsers only
 * start a video on their own without sound; no controls, because the card is
 * a link; and the JS API on, so home-client.js can pause it off-screen.
 */
export const projectClipEmbedSrc = ({ id, start = 0 }: NonNullable<Project['youtube']>) =>
    `https://www.youtube-nocookie.com/embed/${id}?${new URLSearchParams({
        start: String(start),
        autoplay: '1',
        mute: '1',
        controls: '0',
        disablekb: '1',
        playsinline: '1',
        rel: '0',
        iv_load_policy: '3',
        enablejsapi: '1',
    })}`;

/** Where clicking a card's clip goes: the video on YouTube, from the same moment. */
export const projectClipWatchUrl = ({ id, start = 0 }: NonNullable<Project['youtube']>) =>
    `https://www.youtube.com/watch?v=${id}${start ? `&t=${start}s` : ''}`;

export const projectSlugs = [
    'nhk-student-robocon',
    'competitive-programming',
    'typing-game',
    'ai-commerce-agent',
    'virtual-contest-bot',
    'web-development-portfolio',
] as const;

export const projectData: Record<string, Project[]> = {
    en: [
        {
            title: "NHK Student Robocon",
            desc: "Runner-up at NHK Student Robocon. Designed control program for ER injection mechanism, etc.",
            image: "/er.png",
            youtube: { id: "hSWufAEh3zQ", start: 18131, title: "NHK Student Robocon 2023 semifinal: TUAT vs UTokyo" },
            link: "https://www.tuat.ac.jp/NEWS/activity/20230713_01.html",
            tags: ["C++", "ROS", "Embedded", "Robotics", "Python"]
        },
        {
            title: "Competitive Programming",
            desc: "Reached cyan in both AtCoder algorithm and heuristic contests. Competed at the ICPC 2023 Asia Yokohama Regional.",
            image: "/kyopro.avif",
            video: "/videos/projects/ahc033-cranes-demo.mp4",
            poster: "/images/projects/ahc033-cranes-demo-poster.jpg",
            link: "https://atcoder.jp/users/Sakasu",
            tags: ["C++", "Algorithms", "Python"]
        },
        {
            title: "Typing Game",
            desc: "Vue and Rust typing game with time tracking, sound feedback, and a ranking API design.",
            image: "/css.avif",
            video: "/videos/projects/type-game-demo.mp4",
            poster: "/images/projects/type-game-demo-poster.jpg",
            link: "https://github.com/Mr-Sakasu/typing-game",
            tags: ["Vue", "Rust", "Actix Web", "PostgreSQL"]
        },
        {
            title: "AI Commerce Agent",
            desc: "Chrome extension prototype that assists JD.com shopping with product extraction, multilingual queries, voice input, and image input.",
            image: "/css.avif",
            video: "/videos/projects/jd-global-demo.mp4",
            poster: "/images/projects/jd-global-demo-poster.jpg",
            link: "https://github.com/Mr-Sakasu/Ergonomics",
            tags: ["Chrome Extension", "JavaScript", "OpenAI API", "JD.com"]
        },
        {
            title: "Virtual Contest Bot",
            desc: "X/Twitter bot that notifies AtCoder Problems virtual contests.",
            image: "/images/projects/virtual-contest-bot.png",
            link: "https://x.com/contest_bot_mcc",
            tags: ["Python", "Selenium", "BeautifulSoup", "X API"]
        },
        {
            title: "Web Development Portfolio",
            desc: "This site: Astro static build in three languages, with a canvas star map, YouTube Music playlists, 8-bit scenes and small optimization demos.",
            image: "/css.avif",
            link: "https://github.com/Mr-Sakasu/portfolio",
            tags: ["Astro", "TypeScript", "Tailwind"]
        }
    ],
    zh: [
        {
            title: "NHK 学生机器人大赛",
            desc: "NHK 学生机器人大赛亚军。负责 ER 发射机构的控制程序设计等。",
            image: "/er.png",
            youtube: { id: "hSWufAEh3zQ", start: 18131, title: "NHK 学生机器人大赛 2023 半决赛：东京农工大学 vs 东京大学" },
            link: "https://www.tuat.ac.jp/NEWS/activity/20230713_01.html",
            tags: ["C++", "ROS", "嵌入式", "机器人", "Python"]
        },
        {
            title: "竞技编程 (算法竞赛)",
            desc: "AtCoder 算法竞赛和启发式竞赛均达到青名。参加过 ICPC 2023 亚洲横滨赛区。",
            image: "/kyopro.avif",
            video: "/videos/projects/ahc033-cranes-demo.mp4",
            poster: "/images/projects/ahc033-cranes-demo-poster.jpg",
            link: "https://atcoder.jp/users/Sakasu",
            tags: ["C++", "算法", "Python"]
        },
        {
            title: "Typing Game",
            desc: "使用 Vue 和 Rust/Actix Web 制作的打字游戏，包含计时、音效反馈和排行榜 API 设计。",
            image: "/css.avif",
            video: "/videos/projects/type-game-demo.mp4",
            poster: "/images/projects/type-game-demo-poster.jpg",
            link: "https://github.com/Mr-Sakasu/typing-game",
            tags: ["Vue", "Rust", "Actix Web", "PostgreSQL"]
        },
        {
            title: "AI 电商助手",
            desc: "辅助 JD.com 购物的 Chrome 扩展原型，支持商品信息抽取、多语言查询、语音输入和图像输入。",
            image: "/css.avif",
            video: "/videos/projects/jd-global-demo.mp4",
            poster: "/images/projects/jd-global-demo-poster.jpg",
            link: "https://github.com/Mr-Sakasu/Ergonomics",
            tags: ["Chrome Extension", "JavaScript", "OpenAI API", "JD.com"]
        },
        {
            title: "Virtual Contest Bot",
            desc: "通知 AtCoder Problems 虚拟比赛信息的 X/Twitter bot。",
            image: "/images/projects/virtual-contest-bot.png",
            link: "https://x.com/contest_bot_mcc",
            tags: ["Python", "Selenium", "BeautifulSoup", "X API"]
        },
        {
            title: "Web 开发作品集",
            desc: "本网站：用 Astro 静态生成的三语站点，包含 Canvas 星空图、YouTube Music 歌单、8-bit 风景和小型优化演示。",
            image: "/css.avif",
            link: "https://github.com/Mr-Sakasu/portfolio",
            tags: ["Astro", "TypeScript", "Tailwind"]
        }
    ],
    ja: [
        {
            title: "NHK学生ロボコン",
            desc: "NHK学生ロボコン 準優勝。ER射出機構の制御プログラム設計など",
            image: "/er.png",
            youtube: { id: "hSWufAEh3zQ", start: 18131, title: "NHK学生ロボコン2023 準決勝 東京農工大学 vs 東京大学" },
            link: "https://www.tuat.ac.jp/NEWS/activity/20230713_01.html",
            tags: ["C++", "ROS", "組み込み", "Robotics", "Python"]
        },
        {
            title: "競技プログラミング",
            desc: "AtCoder Algorithm・Heuristic ともに水色。ICPC 2023 Asia Yokohama Regional 出場",
            image: "/kyopro.avif",
            video: "/videos/projects/ahc033-cranes-demo.mp4",
            poster: "/images/projects/ahc033-cranes-demo-poster.jpg",
            link: "https://atcoder.jp/users/Sakasu",
            tags: ["C++", "Algorithms", "Python"]
        },
        {
            title: "Typing Game",
            desc: "Vue 3 と Rust/Actix Webで作成したタイピングゲーム。タイム計測、効果音、ランキングAPI設計を実装",
            image: "/css.avif",
            video: "/videos/projects/type-game-demo.mp4",
            poster: "/images/projects/type-game-demo-poster.jpg",
            link: "https://github.com/Mr-Sakasu/typing-game",
            tags: ["Vue", "Rust", "Actix Web", "PostgreSQL"]
        },
        {
            title: "AI Commerce Agent",
            desc: "JD.comでの商品検索・比較を支援するChrome拡張プロトタイプ。多言語入力、音声、画像から検索語を生成",
            image: "/css.avif",
            video: "/videos/projects/jd-global-demo.mp4",
            poster: "/images/projects/jd-global-demo-poster.jpg",
            link: "https://github.com/Mr-Sakasu/Ergonomics",
            tags: ["Chrome Extension", "JavaScript", "OpenAI API", "JD.com"]
        },
        {
            title: "Virtual Contest Bot",
            desc: "AtCoder Problemsのバーチャルコンテスト情報をX/Twitterへ通知するbot",
            image: "/images/projects/virtual-contest-bot.png",
            link: "https://x.com/contest_bot_mcc",
            tags: ["Python", "Selenium", "BeautifulSoup", "X API"]
        },
        {
            title: "Web開発ポートフォリオ",
            desc: "このサイト。Astroで静的生成した3言語対応サイトで、Canvasの星空、YouTube Musicプレイリスト、8bit風景、最適化デモを載せています",
            image: "/css.avif",
            link: "https://github.com/Mr-Sakasu/portfolio",
            tags: ["Astro", "TypeScript", "Tailwind"]
        }
    ]
};

export const getProjectBySlug = (lang: string, slug: string) => {
    const projectIndex = projectSlugs.indexOf(slug as typeof projectSlugs[number]);
    if (projectIndex === -1) return undefined;

    return (projectData[lang] ?? projectData.en)[projectIndex];
};
