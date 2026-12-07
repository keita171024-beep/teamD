<?php
// GET api/me.php 会員情報を返す(未ログインは401) / POST {name?, email?, password?} で変更
require __DIR__ . '/../src/response.php';
require __DIR__ . '/../src/db.php';
require __DIR__ . '/../src/auth.php';

$uid = require_login();
$pdo = db();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $b = read_json();
  if (isset($b['name'])) {
    $n = trim((string)$b['name']);
    if ($n === '' || str_len($n) > 50) json_error(400, 'bad_request', '名前は1〜50文字で入力してください');
    $pdo->prepare('UPDATE users SET name = ? WHERE id = ?')->execute([$n, $uid]);
  }
  if (isset($b['email'])) {
    $e = trim((string)$b['email']);
    if (!filter_var($e, FILTER_VALIDATE_EMAIL)) json_error(400, 'bad_request', 'メールアドレスの形式が正しくありません');
    $dup = $pdo->prepare('SELECT 1 FROM users WHERE email = ? AND id <> ?');
    $dup->execute([$e, $uid]);
    if ($dup->fetch()) json_error(400, 'email_taken', 'このメールアドレスは登録済みです');
    $pdo->prepare('UPDATE users SET email = ? WHERE id = ?')->execute([$e, $uid]);
  }
  if (isset($b['password'])) {
    if (strlen((string)$b['password']) < 8) json_error(400, 'bad_request', 'パスワードは8文字以上にしてください');
    $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?')
        ->execute([password_hash((string)$b['password'], PASSWORD_DEFAULT), $uid]);
  }
}
$st = $pdo->prepare('SELECT id, name, email FROM users WHERE id = ?');
$st->execute([$uid]);
json_ok($st->fetch());
