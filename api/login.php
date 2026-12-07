<?php
// POST api/login.php  {email, password}
require __DIR__ . '/../src/response.php';
require __DIR__ . '/../src/db.php';
require __DIR__ . '/../src/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_error(405, 'method_not_allowed', 'POSTで呼んでください');
$b = read_json();
$st = db()->prepare('SELECT id, name, email, password_hash FROM users WHERE email = ?');
$st->execute([trim((string)($b['email'] ?? ''))]);
$u = $st->fetch();

if (!$u || !password_verify((string)($b['password'] ?? ''), $u['password_hash'])) {
  json_error(401, 'login_failed', 'メールアドレスまたはパスワードが違います');
}
session_regenerate_id(true);
$_SESSION['user_id'] = (int)$u['id'];
json_ok(['id' => (int)$u['id'], 'name' => $u['name'], 'email' => $u['email']]);
