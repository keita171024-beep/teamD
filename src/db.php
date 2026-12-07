<?php
// DB接続(PDO)。接続は1回だけ作る。
function db(): PDO {
  static $pdo = null;
  if ($pdo === null) {
    $c = require __DIR__ . '/config.php';
    $pdo = new PDO(
      "mysql:host={$c['host']};dbname={$c['dbname']};charset=utf8mb4",
      $c['user'], $c['pass'],
      [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
      ]
    );
  }
  return $pdo;
}
