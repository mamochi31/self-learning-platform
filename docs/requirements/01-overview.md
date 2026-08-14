# 1. 概要と移行方針

## 1.1 目的

旧 2 リポジトリで進めていた「エンジニア向けパーソナル学習プラットフォーム」を、モノレポの `self-learning-platform` に集約する。

旧構成は学習用の分離リポジトリだった。

- **DevHub**: Vite + React + TypeScript。記事一覧、作成・編集、ログイン、自己紹介、スキル。
- **DevHubAPI**: Spring Boot + H2。記事 CRUD、ユーザー登録、JWT ログイン。

本リポジトリは同じコンセプトを、長期運用できる構成で作り直す。

## 1.2 ソース

| ソース | 役割 | 最終状態 |
| --- | --- | --- |
| [mamochi31/DevHub](https://github.com/mamochi31/DevHub) | フロント（Vite SPA） | Phase 3 完了（2026-04-03） |
| [mamochi31/DevHubAPI](https://github.com/mamochi31/DevHubAPI) | REST API（Spring Boot） | Phase 3 完了（2026-04-03） |
| 本リポジトリ README / Prisma schema | 移行先のビジョンとデータモデル | 書籍一覧・登録が先行実装済み |

## 1.3 スタックの置き換え

| 関心事 | 旧 | 新（本リポジトリ） |
| --- | --- | --- |
| フロント | Vite, React Router, Context | Next.js App Router |
| API | Spring Boot 3.5, Java 17 | NestJS, TypeScript, DDD 4 層 |
| DB | H2（開発用） | PostgreSQL + Prisma 7 |
| 認証 | JWT + localStorage | 同等のステートレス認証を NestJS で再実装 |
| リポジトリ構成 | フロント / API が別リポジトリ | Turborepo モノレポ（`apps/web`, `apps/api`） |

旧コードのコピーは要件ではない。画面・API の振る舞いとドメイン概念を、新スタックで再実装する。

## 1.4 移行しないもの

- Vite / React Router / Spring Boot / H2 / Lombok 前提の実装
- 旧 `.env` の実値（公開リポジトリに含まれていたため、新環境ではコミットしない）
- 学習解説ドキュメント（`about_useState.md` など）。必要なら既存の `docs/` 学習レポートへ別途整理する

## 1.5 成功条件

1. 旧 DevHub でできていた記事 CRUD・ログイン・公開プロフィール相当が、本リポジトリ上で動く。
2. すでに動いている書籍管理を壊さない。
3. Prisma に定義済みの User / Article / Book / LearningFlow / Profile を、後続機能の正とする。
4. ビジョンにあった未実装機能（学習フロー、ポートフォリオ、AI）は要件として残し、段階的に実装できる。
