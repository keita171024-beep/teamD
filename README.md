# 地域医療MAP

松山市の医療機関を地図から探せるWebアプリ。診療科・徒歩時間・救急・駐車場で絞り込み、病院の詳細やお知らせを確認できる。会員登録すると、お気に入り・設定・予約ページの履歴が保存され、別の端末でも引き継がれる。

## 主な機能
- 地図と一覧で病院を探す(近い順)。病院名・診療科・症状で検索できる
- 絞り込み: 診療科、現在地から徒歩5/10/15分、救急対応、駐車場あり
- 病院の詳細(診療時間、休診日、駐車場、電話、住所、診療中かどうか)
- 「この病院に行く」で経路を表示し、実際の道のりを取得する(任意の機能。後述)
- お気に入り、お知らせ、予約ページを開いた履歴、アプリ設定(文字サイズ・移動手段・お知らせ受信)
- 新規登録・ログイン
- スマホとPCで表示が変わる(スマホは下部ナビ、PCはヘッダーにナビ、地図と一覧が横並び)

## フォルダ構成
| フォルダ | 内容 |
| --- | --- |
| `public/` | 画面(HTML / CSS / JavaScript)。`js/pages/` に画面ごとのファイル |
| `api/` | PHPのAPI(JSONを返す) |
| `src/` | PHPの共通処理(DB接続、距離計算、診療中の判定、ログイン管理、道のり取得) |
| `sql/` | テーブル定義(`schema.sql`)とダミーデータ(`seed_sample.sql`) |

## 動かし方(自分のPC / XAMPP)
画面だけでなく、APIとDBも使うので、PHPとMySQLが必要。ここでは Windows の XAMPP を例にする。

1. **XAMPPを入れて起動する。** XAMPP Control Panel で Apache と MySQL の「Start」を押す。
2. **このリポジトリを `htdocs` の中にcloneする。**
   ```
   cd C:\xampp\htdocs
   git clone https://github.com/keita171024-beep/teamD.git
   ```
   別の場所にcloneした場合は、`mklink /J C:\xampp\htdocs\teamD クローン先のパス`(コマンドプロンプト)でつなぐ。
3. **DBを作る。** ブラウザで http://localhost/phpmyadmin を開き、DBは選ばずに「インポート」から、`sql/schema.sql` → `sql/seed_sample.sql` の順に実行する。
   - 文字化けを防ぐため、2つのファイルの先頭に `SET NAMES utf8mb4;` を入れてある。
   - DB名は `m225shin`。変えたいときは `schema.sql` と `seed_sample.sql` の先頭の2行と、次の `config.php` の `dbname` を同じ名前にする。
   - 既に `schema.sql` を実行済みのDBに、道のりのキャッシュ用の表だけを足すときは `sql/add_route_cache.sql` を実行する。
   - 既に `schema.sql` を実行済みのDBに、口コミ用の表だけを足すときは `sql/add_reviews.sql` を実行する。
4. **DBの接続設定をする。** `src/config.sample.php` を `src/config.php` にコピーする。XAMPPの初期状態(ユーザー `root`、パスワードなし)なら、中身は変えなくてよい。
5. **地図のキーを設定する。** `public/js/config.sample.js` を `public/js/config.js` にコピーし、Google の APIキーと Map ID を入れる(キーは次の「APIキー」を参照)。キーがなくても、病院の一覧や詳細は使える(地図だけ出ない)。
6. **開く。** http://localhost/teamD/public/ を開き、「新規登録」からアカウントを作ってログインする。

> `python -m http.server` など、PHPを動かさない方法で画面だけ開くと、APIにつながらず動かない。必ず Apache 経由で開くこと。

## APIキー(2種類。別のキーにする)
| キー | 置き場所 | 用途 | 制限のかけ方 |
| --- | --- | --- | --- |
| 地図用 | `public/js/config.js`(ブラウザから見える) | Maps JavaScript API、Maps Embed API | HTTPリファラ制限(`http://localhost/*` など)と、APIの制限 |
| 道のり用 | `src/config.php` の `routes_api_key`(サーバーだけが持つ) | Routes API(任意) | APIの制限(Routes APIだけ)と、予算アラート。サーバーのIPが分かればIP制限も |

- どちらも **Gitに上げない**(`.gitignore` に入れてある)。チャットや画面共有にも出さない。
- 道のり用のキーが空でも、他の機能は動く(「実際の道のり」が出ないだけ)。
- 道のりの取得は、「この病院に行く」を押した1件だけに行う。結果は30日間キャッシュし、月8,000回で止まる(無料枠は月10,000件)。Google側でも予算アラートを設定しておく。
- Google Cloud では請求アカウントの登録が必要。無料枠の範囲でも、カードの登録が要る。

## APIの一覧
成功すると `{"data": ...}`、失敗すると `{"error": {"code": "...", "message": "..."}}` を返す。「会員」と書いたものは、ログインしていないと 401 になる。

| API | メソッド | 内容 |
| --- | --- | --- |
| `api/hospitals.php` | GET | 病院の一覧(近い順)。`q`、`depts`、`walk`、`er`、`lat`、`lng`、`limit`(省略時50、最大1000) |
| `api/reviews.php` | GET / POST / DELETE | 口コミ。GET は `hospital_id` の口コミ一覧(新しい順)。POST は `hospital_id`・`rating`(1〜5)・`body`(500字まで)で投稿(自分の口コミがあれば書き直し)。DELETE は自分の口コミを削除。POST・DELETE はログイン必須で、一覧を返す |
| `api/hospital.php` | GET | 病院1件の詳細。`id`、`lat`、`lng` |
| `api/departments.php` | GET | 診療科の一覧 |
| `api/notices.php` | GET | お知らせ(新しい順)。`category` で絞り込み |
| `api/register.php` / `login.php` / `logout.php` | POST | 新規登録、ログイン、ログアウト |
| `api/me.php` | GET / POST | 会員情報の取得・変更(会員) |
| `api/favorites.php` | GET / POST / DELETE | お気に入りの一覧・追加・解除・全件削除(会員) |
| `api/settings.php` | GET / POST | 文字サイズ・移動手段・お知らせ受信(会員) |
| `api/history.php` | GET / POST | 予約ページを開いた履歴(会員) |
| `api/route.php` | GET | 選んだ病院1件への実際の道のり。`id`、`lat`、`lng`、`mode`(会員) |

## 学内サーバーで動かすとき
- 学内のMySQLは `db.cs.ehime-u.ac.jp`。**情報系講座のネットワークからだけ**つながる(学外・eunetからは不可)。パスワードはなし。
- 作れるDB名は、自分のアカウント名か、そこに1文字足したものだけ。
- `src/config.php` を次のようにする(`m225shin` は自分のアカウント名に変える)。
  ```php
  return ['host' => 'db.cs.ehime-u.ac.jp', 'dbname' => 'm225shin', 'user' => 'm225shin', 'pass' => '', 'routes_api_key' => ''];
  ```
- テーブルは、`sshg.cs.ehime-u.ac.jp` から次で作る。
  ```
  mysql -h db.cs.ehime-u.ac.jp -u アカウント名 < sql/schema.sql
  ```
- 他人のDBは操作しない。

## 仕様メモと制限事項
- 徒歩時間は直線距離(分速80m)をもとにした目安で、実際の道のりとは違う。画面にも「目安」と出る。
- 診療中・時間外・休診日は、曜日と時刻から判定する(日本時間)。祝日は考慮しない。
- 現在地が取れないとき、または松山市周辺の外のときは、松山市駅付近を基準にする。現在地はサーバーに保存しない。
- アプリ内で予約はできない。「予約ページを開いた履歴」だけを残す。
- 口コミは、ログイン中の会員が書ける(星1〜5と本文500字まで、同じ病院に1人1件。書き直しと削除は自分の分だけ)。病院の評価と件数は、口コミから計算して保存する。投稿者の表示は名前の先頭1文字+「***」。不適切な投稿の報告や管理者の削除は作っていない。投稿と削除は1分に5回まで。
- お知らせ受信の設定は値を保存するだけで、プッシュ通知は届かない。
- 病院の情報は最新でない可能性がある。`seed_sample.sql` の病院は動作確認用のダミーで、実在しない。
- 実データは `sql/seed_matsuyama.sql`(松山市の医療機関663件)。画面は全件を読み込み(`limit=1000`)、検索と絞り込みの対象にするが、一覧と地図に出すのは条件に合うものの近い順に50件まで。
- 実データには電話番号・駐車場・救急対応・口コミ・写真がない。データがないとき、絞り込みの「救急のみ」「駐車場あり」と、詳細の電話・駐車場の行は表示しない。
- `seed_matsuyama.sql` の `-- DELETE FROM hospitals;` はコメントのままコミットする。外すと流した人のDBの病院が全部消えるので、自分のDBで試すときだけ外し、流したら元に戻す。
- 出典: 厚生労働省「医療情報ネット」のオープンデータ(2025年12月1日時点、CC BY 4.0)を加工して作成。ホーム画面に出典を表示している。
- 地図の表示回数が月の無料枠(目安は月1万回)を超えると有料になる。キーには必ず制限をかける。

## Gitに上げないファイル
`public/js/config.js`(地図のキー)、`src/config.php`(DBの接続情報と道のり用のキー)。`git status` に出ていないか、コミット前に確認する。
