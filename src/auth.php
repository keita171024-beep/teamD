<?php
// セッションによるログイン管理
session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
session_start();

function current_user_id(): ?int {
  return isset($_SESSION['user_id']) ? (int)$_SESSION['user_id'] : null;
}

// ログインしていなければ401で終了。ログイン中ならユーザーIDを返す
function require_login(): int {
  $id = current_user_id();
  if ($id === null) json_error(401, 'unauthorized', 'ログインが必要です');
  return $id;
}
