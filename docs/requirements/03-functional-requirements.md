# 3. 機能要件

ID の接頭辞: `FR-AUTH` 認証、`FR-ART` 記事、`FR-BOOK` 書籍、`FR-PROF` プロフィール、`FR-FLOW` 学習フロー、`FR-AI` 構想。

優先度: P0 移行直後、P1 次スプリント、P2 構想。

## 3.1 認証

| ID | 要件 | 優先度 | 旧実装 |
| --- | --- | --- | --- |
| FR-AUTH-01 | メールアドレスとパスワードでユーザー登録できる | P0 | `POST /api/auth/register` |
| FR-AUTH-02 | 同じ組み合わせでログインし、アクセストークンを受け取れる | P0 | `POST /api/auth/login` |
| FR-AUTH-03 | パスワードは保存前にハッシュする（BCrypt 相当） | P0 | `PasswordEncoder` |
| FR-AUTH-04 | メールは一意。重複登録は拒否する | P0 | `User.email unique` |
| FR-AUTH-05 | ログイン後、認証が必要な操作ではトークンを付与する | P0 | `Authorization: Bearer` |
| FR-AUTH-06 | 未ログインで保護ページへ行くとログインへ誘導する | P0 | `ProtectedRoute` |
| FR-AUTH-07 | ログアウトできる。トークンはクライアントから消す | P0 | AuthContext |
| FR-AUTH-08 | リロード後もログイン状態を維持する | P0 | localStorage。新実装では httpOnly Cookie を推奨（[04](./04-auth-and-security.md)） |

## 3.2 技術ブログ（旧 Post → 新 Article）

| ID | 要件 | 優先度 | 旧実装 |
| --- | --- | --- | --- |
| FR-ART-01 | 記事一覧を取得・表示できる | P0 | `GET /api/posts`、`PostList` |
| FR-ART-02 | 一覧取得中はローディング、失敗時はエラーを出す | P0 | `usePosts` |
| FR-ART-03 | タイトルと本文で記事を作成できる | P0 | `POST /api/posts`、`PostForm` |
| FR-ART-04 | 既存記事を編集できる | P0 | `PUT /api/posts/{id}` |
| FR-ART-05 | 記事を削除できる。一覧から直ちに消える | P0 | `DELETE /api/posts/{id}` |
| FR-ART-06 | タイトル・本文は必須。クライアントで型安全に検証する | P0 | Zod + React Hook Form |
| FR-ART-07 | 作成・編集・削除は認証必須。一覧・詳細の GET は公開してよい | P0 | SecurityConfig |
| FR-ART-08 | 本文は Markdown で保存し、表示時にレンダリングする | P1 | 依存に `react-markdown`。Prisma `Article.content` |
| FR-ART-09 | 下書き / 公開を切り替えられる | P1 | 旧 Post には無し。`Article.published` がある |
| FR-ART-10 | 記事は作成者（User）に紐づく | P1 | 旧 Post は著者無し。schema は `authorId` |

新 API パス案: `/articles`（NestJS）。旧 `/api/posts` との互換は必須にしない。

## 3.3 書籍ライブラリ

本リポジトリで一部稼働中。旧ビジョンの Book Library をここに載せる。

| ID | 要件 | 優先度 | 現状 |
| --- | --- | --- | --- |
| FR-BOOK-01 | タイトル必須で書籍を登録できる | P0 | `/books` POST、登録フォーム |
| FR-BOOK-02 | 著者を任意入力できる | P0 | 実装済み |
| FR-BOOK-03 | 登録済み書籍を一覧表示できる | P0 | GET `/books` |
| FR-BOOK-04 | タイトルで絞り込み検索できる | P0 | `filterBooksByTitle` |
| FR-BOOK-05 | 読書ステータス（UNREAD / READING / COMPLETED）を持てる | P1 | schema のみ |
| FR-BOOK-06 | ISBN を任意で持てる。一意制約あり | P1 | schema のみ |
| FR-BOOK-07 | 書籍はユーザーに紐づく | P1 | schema あり。API は未使用 |
| FR-BOOK-08 | 学習フローに書籍を紐づけられる | P2 | `Book.flowId` |
| FR-BOOK-09 | ISBN から書誌（タイトル・著者・書影）を自動入力できる | P2 | 未着手 |
| FR-BOOK-10 | 読書メモをブログ記事へ変換できる | P2 | 未着手 |

## 3.4 プロフィール / スキル

| ID | 要件 | 優先度 | 旧実装 |
| --- | --- | --- | --- |
| FR-PROF-01 | 公開の自己紹介ページがある | P1 | `/about` 静的 |
| FR-PROF-02 | スキル・経験年数を表示できる | P1 | `/skills` 静的 |
| FR-PROF-03 | プロフィール（名前・bio）を User に紐づけて保存できる | P2 | Prisma `Profile`。旧はハードコード |

初期は静的ページで足りる。編集 UI は P2。

## 3.5 学習フロー

| ID | 要件 | 優先度 | 現状 |
| --- | --- | --- | --- |
| FR-FLOW-01 | 学習ロードマップをノード / エッジとして保存できる | P2 | `LearningFlow.nodes` / `edges` |
| FR-FLOW-02 | React Flow で可視化・編集できる | P2 | README 記載。未実装 |
| FR-FLOW-03 | フローに書籍を関連付けられる | P2 | schema のみ |

## 3.6 構想（Could）

詳細仕様は後続で切る。ここでは残すだけにする。

| ID | 要件 | 優先度 |
| --- | --- | --- |
| FR-PORT-01 | GitHub / Qiita / note の活動を集約表示する | P2 |
| FR-AI-01 | 記事・書籍の要約を生成できる | P2 |
| FR-AI-02 | 学習内容から確認クイズを生成できる | P2 |
| FR-HEAT-01 | 日々の学習記録をヒートマップ表示する | P2 |
| FR-RADAR-01 | 技術スタックのバランスをレーダーチャート表示する | P2 |

## 3.7 共通 UI

| ID | 要件 | 優先度 | 旧実装 |
| --- | --- | --- | --- |
| FR-UI-01 | 全ページで共通レイアウト（ナビ）を使う | P0 | `Layout` + Outlet |
| FR-UI-02 | ログイン状態でナビの項目が変わる（新規作成など） | P0 | HomePage の認証分岐 |
| FR-UI-03 | ライト / ダークテーマを切り替えられる | P1 | `ThemeContext` |
| FR-UI-04 | トップは学習プラットフォームの入口であり、テンプレートのままにしない | P0 | 現状は Turborepo 初期画面 |
