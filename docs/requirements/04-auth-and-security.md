# 4. 認証・セキュリティ要件

出典: DevHubAPI `SecurityConfig` / `AuthController` / `JwtUtil`、DevHub `AuthContext` / `api.ts` / `ProtectedRoute`。

## 4.1 旧仕様（再現する振る舞い）

1. `POST /api/auth/register` と `POST /api/auth/login` は未認証で呼べる。
2. 本文は `{ email, password }`。成功時にトークンを返す。
3. 記事 GET は公開。記事の作成・更新・削除は認証必須。
4. パスワードは BCrypt 相当でハッシュする。平文保存しない。
5. API はステートレス。サーバーセッションは使わない。

## 4.2 本リポジトリでの実装方針

| 項目 | 旧 | 新（推奨） |
| --- | --- | --- |
| トークン保管 | `localStorage` | httpOnly Cookie（XSS でトークンを盗まれにくくする） |
| フロント付与 | `api.ts` が `Authorization` を付与 | Cookie ならブラウザが自動送信。Server Actions / Route Handler からも利用可 |
| 保護単位 | SPA の `ProtectedRoute` | Next.js の layout / middleware と API Guard の両方 |
| ユーザー識別 | JWT の subject（email） | `User.id`（UUID）を subject にする |

localStorage 方式を当面残す場合も、XSS 対策として後で Cookie へ移せるよう、トークン読み取りを 1 モジュールに閉じる。

## 4.3 API 認可マトリクス（新）

| リソース | GET 一覧/詳細 | 作成 | 更新 | 削除 |
| --- | --- | --- | --- | --- |
| 認証 (`/auth/register`, `/auth/login`) | — | 公開 | — | — |
| 記事 (`/articles`) | 公開（公開済みのみ、P1） | 認証 | 認証（本人） | 認証（本人） |
| 書籍 (`/books`) | 認証（本人のデータ） | 認証 | 認証（本人） | 認証（本人） |
| プロフィール | 公開ページは公開 | 認証 | 認証（本人） | — |
| 学習フロー | 認証 | 認証 | 認証 | 認証 |

書籍は現状ユーザー紐付けなしで全件返している。認証導入後は FR-BOOK-07 に合わせて本人分に限定する。

## 4.4 データモデル差分

旧 `User` は `id, email, password`。Prisma の `User` は `id, email` と関連のみで、**パスワード欄がない**。

移行時に必須:

- `User.passwordHash`（または同等）を schema に追加する
- 旧 H2 の連番 ID は移行しない。UUID を正とする

旧 `Post` に著者はなかった。新 `Article` は `authorId` 必須なので、作成時にログインユーザーを入れる。

## 4.5 セキュリティ非機能

| ID | 要件 |
| --- | --- |
| NFR-SEC-01 | `.env` を Git に含めない。`.env.example` のみ置く |
| NFR-SEC-02 | JWT 秘密鍵は環境変数。開発用と本番用を分ける |
| NFR-SEC-03 | CORS は `apps/web` のオリジンだけ許可する |
| NFR-SEC-04 | パスワードはレスポンスに出さない |
| NFR-SEC-05 | 他ユーザーの記事・書籍を ID 直打ちで更新・削除できない |
