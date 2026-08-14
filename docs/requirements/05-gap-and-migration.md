# 5. 現状差分と移行優先度

## 5.1 実装状況

| 領域 | 旧 DevHub / API | 本リポジトリ | 判定 |
| --- | --- | --- | --- |
| モノレポ / DDD / Prisma | なし | あり | 移行先として採用 |
| トップページ | 記事一覧 + 新規作成 | Turborepo テンプレート | 要置き換え |
| 記事 CRUD | 完了 | schema `Article` のみ。API/UI なし | 要再実装 |
| 認証 | JWT 完了 | なし。`User` にパスワードなし | 要追加 |
| 書籍 | ビジョンのみ | 一覧・登録・検索が稼働 | 維持して拡張 |
| About / Skills | 静的ページ | なし | 要追加 |
| テーマ切替 | あり | なし | P1 |
| 学習フロー | ビジョンのみ | schema のみ | P2 |
| Docker / PostgreSQL | 計画（Phase 4） | Compose で稼働 | 本リポジトリを正 |

## 5.2 ドメイン対応

| 旧 | 新 | 注意 |
| --- | --- | --- |
| `Post` | `Article` | Markdown、`published`、`authorId` が増える |
| `User` | `User` + `passwordHash` | UUID。Profile を分離 |
| （なし） | `Book` | 先行実装。認証後は `userId` を必須化 |
| （なし） | `LearningFlow` | P2 |
| 静的 About | `Profile` | 最初は静的でも可 |

## 5.3 推奨実装順

### Phase A（旧 Phase 3 相当を本リポジトリで再現）

1. `User.passwordHash` を Prisma に追加し、マイグレーションする
2. NestJS で登録・ログインと JWT（または Cookie）を実装する
3. `Article` の CRUD API を Book と同じ 4 層で実装する
4. `/` を学習プラットフォームの入口にし、記事一覧を出す
5. `/login`、`/articles/new`、`/articles/[id]/edit` を追加する
6. 書籍 API は動かしたまま、後で認証を足せる形にしておく

### Phase B（schema にあるが UI がないもの）

1. 記事の Markdown 表示と公開フラグ
2. 書籍のステータス・ISBN・ユーザー紐付け
3. About / Skills（または Profile）
4. テーマ

### Phase C（ビジョン）

1. Learning Flow
2. Portfolio / Heatmap / Radar
3. AI 要約・クイズ
4. ISBN 自動入力、メモから記事化

## 5.4 受け入れの目安（Phase A）

- 未ログインで記事一覧が見られる
- 登録・ログインできる
- ログイン後だけ記事を作成・編集・削除できる
- `/books` の一覧・登録・検索がこれまでどおり動く
- 秘密情報はリポジトリに含まれない

## 5.5 旧リポジトリの扱い

コード移植は必須ではない。参照用に残してよい。

本リポジトリが Phase A を満たしたら、旧 README からこちらへリンクし、正を一本化する。
