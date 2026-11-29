# 地域医療MAP

松山市の医療機関を地図から探せるWebアプリ。

## 動かし方(UIの確認)
1. `public/js/config.sample.js` を `public/js/config.js` にコピーし、APIキーと Map ID を入れる
2. `cd public && python3 -m http.server 8000` を実行し、ブラウザで http://localhost:8000 を開く

APIキーは HTTP リファラ制限をかけ、Maps JavaScript API と Maps Embed API だけを許可する。
`config.js` は `.gitignore` に入れてあり、リポジトリには上げない。

## 現状
- 画面は13画面分を実装済み(病院・お知らせは仮データ、ログインは仮実装)
- API・DB(PHP / MySQL)は未実装。
