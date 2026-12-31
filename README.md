# Portfolio

研究、制作物、学習ログ、趣味要素をまとめた多言語ポートフォリオサイトです。Astro で静的に生成しつつ、星空シミュレーション、YouTube Music プレイリスト、ミニゲームなどの操作できるコンテンツも載せています。

- リポジトリ: <https://github.com/Mr-Sakasu/portfolio>
- 公開 URL: <https://portfolio-five-blond-32.vercel.app>
- 種別: 多言語ポートフォリオ / インタラクティブ静的サイト

## レイアウト・配色・背景の設定

`src/config/appearance.ts` の `siteAppearance` で、それぞれ独立して設定しています。訪問者が切り替えられるのは明暗テーマだけです。

```ts
export const siteAppearance: SiteAppearance = {
  homeLayout: 'focus',   // 'focus': 研究と代表作を先に見せる / 'journal': 余白と区切り線 / 'bento': カードのグリッド
  palette: 'newyear',    // 'newyear': 墨・朱・金 / 'winter': 藍・淡い青 / 'autumn': 茶・琥珀 / 'summer': 青・水色
  background: 'newyear', // 'newyear': 青海波・梅・金箔 / 'snow': 雪 / 'autumn': 紅葉・銀杏 / 'fireworks': 花火 / 'none': 静止背景
  intro: true,          // 初回演出。background が none の場合は実行しない
};
```

正月版は `focus / newyear / newyear` です。富士山のプレビューは初日の出になり、鷹と茄子を添えて「一富士二鷹三茄子」を描きます。左右には鏡餅・干支のひつじ・門松を飾ります。`NewYearBackdrop.astro` の年号と干支は 2027 年（令和九年・未）のものです。

クリスマスの冬版は `journal / winter / snow` です。冬の配色では富士山のプレビューも雪景色になります。秋版は `journal / autumn / autumn`、夏版は `bento / summer / fireworks` です。

- レイアウト: `src/features/home/HomeFocus.astro` / `HomeJournal.astro` / `HomeBento.astro`。制作物・曲・スキル・活動履歴は共通のデータを参照します。
- 配色: `src/styles/tokens.css`（秋の基本色）、`src/styles/palettes/`（正月・冬・夏）、`src/styles/seasonal-ui.css`（秋の操作部品）。写真・ロゴ・天体やグラフのデータ色は保持します。
- 背景: `src/components/chrome/background-scenes.ts` の登録表から選択。レイアウトへの依存はありません。
- 正月のドット絵: `scripts/scenes/render-newyear-sprites.mjs` が `public/scenes/newyear/` に書き出したものです。
- 端末の「視差効果を減らす」設定では背景を静止表示し、初回演出を省略します。
- `summer-fireworks` ブランチには元の夏版（`ea4d819`）を保存しています。`autumn` ブランチで秋版を開発しています。

## 主な機能

- **多言語ページ**: English, Chinese, Japanese の 3 言語に対応
- **Timeline**: 研究、資格、コンテスト、ロボコンなどの活動履歴を、使用技術のタグ付きで表示
- **Yearly Recap**: 1年ごとの振り返りを、トップページの上に全画面アニメーションで再生。トップの再生ボタンか Timeline 上のバナー、または`/ja/#recap-2026` のような URL で直接開く。見出し・配色・絵の割り当てと、タイムラインにない項目（卒業・入学・論文テーマ）、上位%（出典つき）は `src/data/recap.ts`、各年の項目は `src/data/timeline.ts` から取得
- **Skill Stack**: 使用技術と関連ツールを、ドラッグで回せる 3D リングに並べて表示（JS なしでは通常のグリッド）
- **Star Watch**: 東京の夜空を Canvas で描画し、天体位置や観測条件を確認
- **Playlist**: ローカルスクリプトで生成した静的 JSON から YouTube Music プレイリストを表示
- **Bandit Lab**: 多腕バンディット問題を試せる小さなインタラクティブデモ
- **Projects**: 制作物ごとにデモ動画やクリップを自動再生し、カードから各制作物のリンク先へ直接移動

## 実装で意識したこと

- トップページだけでなく、各コンテンツを個別ページとしても見られる構成にしました。
- UI の密度がセクションごとにばらつかないよう、見出し、余白、区切り線、カード表現を揃えました。
- 星空描画は Canvas の描画状態と UI 状態を分け、画面サイズ変更やテーマ切り替えでも崩れにくいようにしています。
- プレイリストは認証情報を公開ビルドに含めないため、API 取得処理をローカルスクリプトに分離しています。

## Project デモ動画

- Typing Game: `/videos/projects/type-game-demo.mp4`（音声なし軽量MP4、posterあり）
- AI Commerce Agent: `/videos/projects/jd-global-demo.mp4`（音声なし軽量MP4、posterあり）
- Competitive Programming: `/videos/projects/ahc033-cranes-demo.mp4`（AHC033 の seed 0 を、5台のクレーンが同時に動く81ターンの手順で解いて描画した音声なしMP4、posterあり。手順はデモ用に求め直したもので、コンテストの提出コードの再生ではありません。`scripts/cranes/` の `solve.cpp` が手順を求め、`check.py` がルールを検証し、`render-demo.mjs` が描画します）
- NHK Student Robocon: 学生ロボコン2023 の配信から、準決勝 東京大学戦の場面を YouTube 埋め込みで自動再生

## 技術スタック

- Astro 7
- TypeScript / JavaScript
- Tailwind CSS 3（PostCSS 経由）
- `astronomy-engine`
- YouTube Music / YouTube Data API
- Python によるプレイリストデータ生成

## 開発

Node.js 24 LTS（`.nvmrc` は 24.21.0）で開発しており、Vercel のビルド環境も Node.js 24.x に揃えています。`npm run dev` で開発サーバー、`npm run build` で静的サイトを生成します。

## プレイリストデータの更新

プレイリストデータはローカルのスクリプト（`npm run playlist:auth` / `npm run playlist:update`）で生成し、静的 JSON として公開ビルドに含めています。API credential や OAuth token は公開物に含めません。

公開サイトは `src/data/` 以下の静的データを参照し、表示時にプレイリスト取得用の API へアクセスしません。

英語のプレイリストページは、曲をアーティスト別の折り畳み欄にまとめます。表示名・既知のカバー曲の分類は `src/features/playlist/artists.ts` で管理し、曲数のグラフと各欄に同じ分類を使います。

サイトに追加で載せる曲は `src/data/playlist-additions.ts` にプレイリスト ID ごとに指定できます。動画 ID が生成済みデータと重複する場合は表示情報を上書きし、重複しない曲だけを追加します。この設定はデータの再取得後も残り、YouTube 側のプレイリストには変更を加えません。

## OGP 画像の更新

リンクプレビュー用の `public/og.png` は、`scripts/cards/render-og-image.mjs` で `public/scenes/profile.webp` から生成しています。

## SEO まわり

- `astro.config.mjs` の `site` を基準に canonical / hreflang / OGP の絶対 URL を出力
- `src/pages/sitemap.xml.ts` が全ページ分の sitemap を生成（`public/robots.txt` から参照）

## ディレクトリ構成

```text
src/
  components/
    chrome/      共通ヘッダー、フッター、背景、イントロ、BGM、言語切替
    shared/      Timeline と Skill Stack のような再利用表示コンポーネント
  features/      home / recap / stars / scenes / bandit / playlist の機能単位の実装
  data/
    generated/   スクリプトが生成するプレイリスト JSON
  i18n/         各言語の UI テキスト、Locale 型、ルート用ヘルパー
  layouts/      ドキュメントシェルと共通テーマ
  pages/         薄い多言語ルートラッパー
public/         静的画像とアイコン
scripts/
  playlist/      YouTube Music データ更新用スクリプト
```

## 関連リンク

- 競技プログラミング: <https://github.com/Mr-Sakasu/abc>
- THU Auto Login: <https://github.com/Mr-Sakasu/THU-auto-login>
