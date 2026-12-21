<?php
// POST api/register.php  {name, email, password}
require __DIR__ . '/../src/response.php';
require __DIR__ . '/../src/db.php';
require __DIR__ . '/../src/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_error(405, 'method_not_allowed', 'POSTで呼んでください');
$b = read_json();
$name  = trim((string)($b['name'] ?? ''));
$email = trim((string)($b['email'] ?? ''));
$pass  = (string)($b['password'] ?? '');

if ($name === '' || str_len($name) > 50)            json_error(400, 'bad_request', '名前は1〜50文字で入力してください');
if (!filter_var($email, FILTER_VALIDATE_EMAIL))       json_error(400, 'bad_request', 'メールアドレスの形式が正しくありません');
if (strlen($pass) < 8)                                json_error(400, 'bad_request', 'パスワードは8文字以上にしてください');

$pdo = db();
$st = $pdo->prepare('SELECT 1 FROM users WHERE email = ?');
$st->execute([$email]);
if ($st->fetch()) json_error(400, 'email_taken', 'このメールアドレスは登録済みです');

$pdo->prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
    ->execute([$name, $email, password_hash($pass, PASSWORD_DEFAULT)]);
$uid = (int)$pdo->lastInsertId();
$pdo->prepare('INSERT INTO user_settings (user_id) VALUES (?)')->execute([$uid]);

session_regenerate_id(true);
$_SESSION['user_id'] = $uid;
json_ok(['id' => $uid, 'name' => $name, 'email' => $email]);
