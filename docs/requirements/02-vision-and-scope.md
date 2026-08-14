# 2. ビジョンとスコープ

出典: DevHub `src/docs/project_vision.md`、本リポジトリ README。

## 2.1 ビジョン

**「自己学習のすべてを一つの場所で」**

学習フローの可視化、タスク管理、成果物の一元管理、AI を使った知識の定着までを、エンジニア個人の場として完結させる。

## 2.2 誰向けか

- 学習内容を体系的に残したい個人エンジニア
- 最初の利用者はリポジトリ所有者（F.D）自身。マルチテナントの SaaS は初期スコープ外

## 2.3 スコープ

### Must（旧リポジトリで実現済み、または Prisma 上すでに想定済み）

- ユーザー登録・ログイン（JWT）
- 技術ブログ（Markdown 記事の一覧・作成・編集・削除、公開/下書き）
- 書籍ライブラリ（一覧・登録・タイトル検索）。本リポジトリで先行実装済み
- 公開プロフィール（自己紹介・スキル相当）

### Should（ビジョンにあり、データモデルは一部用意済み）

- Learning Flow: React Flow による学習ロードマップ。`LearningFlow` と Book の紐付けが schema にある
- 読書ステータス（未読 / 読書中 / 読了）と ISBN
- 記事の Markdown 表示（旧フロントは `react-markdown` を依存に持っていた）

### Could（構想。初期リリース対象外でも要件として残す）

- Portfolio Hub: GitHub / Qiita / note の活動集約
- Skill Radar Chart
- Learning Heatmap（GitHub 草形式の学習記録）
- AI Study Assistant: 要約、確認クイズ
- Knowledge Linkage: フロー・ブログ・書籍の相互リンク
- 読書メモからブログ記事への変換
- ISBN 連携による書誌自動入力

### Won't（この移行ではやらない）

- 旧スタック（Spring Boot + Vite）の並行保守
- 不特定多数向けの会員制 SNS
- 旧リポジトリの AWS デプロイ計画（S3 / CloudFront / App Runner）をそのまま踏襲すること。デプロイは本リポジトリの Docker / Compose を正とする

## 2.4 画面の置き場所（新）

旧パスは React Router。新は App Router。

| 旧 | 新（案） | 備考 |
| --- | --- | --- |
| `/` | `/` または `/articles` | 現状のトップは Turborepo テンプレートのまま |
| `/about` | `/about` | プロフィール |
| `/skills` | `/about` に統合、または `/skills` | 初期は About にまとめてよい |
| `/login` | `/login` | 登録も同画面または `/register` |
| `/posts/new` | `/articles/new` | ログイン必須 |
| `/posts/:id/edit` | `/articles/[id]/edit` | ログイン必須 |
| （なし） | `/books` | 本リポジトリで実装済み |
