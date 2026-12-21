<?php
// これを config.php にコピーして使う。config.php は GitHub に上げない(.gitignore)。
// ローカル(XAMPP)の例。学内サーバーでは host を db.cs.ehime-u.ac.jp、user を m225shin、pass を '' にする。
return [
  'host'   => 'localhost',
  'dbname' => 'm225shin',
  'user'   => 'root',
  'pass'   => '',

  // 道のりの取得(Google Routes API)用のキー。ブラウザ用の地図キーとは別のキーにする。
  // 空のままなら、道のりの表示だけが出ない(他の機能は動く)。
  'routes_api_key' => '',
];
