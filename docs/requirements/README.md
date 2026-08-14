# DevHub 移行要件

[mamochi31/DevHub](https://github.com/mamochi31/DevHub)（フロント）と [mamochi31/DevHubAPI](https://github.com/mamochi31/DevHubAPI)（API）で実現したこと・やりたかったことを、本リポジトリ `self-learning-platform` へ移行するための要件です。

技術スタックは旧リポジトリを踏襲しません。フロントは Next.js (App Router)、バックエンドは NestJS、DB は PostgreSQL + Prisma です。

| ファイル | 内容 |
| --- | --- |
| [01-overview.md](./01-overview.md) | 移行方針、ソース、宛先スタック |
| [02-vision-and-scope.md](./02-vision-and-scope.md) | ビジョン、対象範囲 |
| [03-functional-requirements.md](./03-functional-requirements.md) | 機能要件 |
| [04-auth-and-security.md](./04-auth-and-security.md) | 認証・認可 |
| [05-gap-and-migration.md](./05-gap-and-migration.md) | 現状差分と移行優先度 |

旧リポジトリの学習メモ（Hooks、JWT、Spring REST など）は実装仕様ではなく、当時の学習成果の記録です。本フォルダは「このリポジトリで何を作るか」を定義します。
