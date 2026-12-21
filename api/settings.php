<?php
// GET 設定を返す / POST {font_size?, move_mode?, notice_mode?} で保存
require __DIR__ . '/../src/response.php';
require __DIR__ . '/../src/db.php';
require __DIR__ . '/../src/auth.php';

$uid = require_login();
$pdo = db();
$allowed = [
  'font_size'   => ['L', 'M', 'S'],
  'move_mode'   => ['walk', 'car', 'wheel', 'pickup'],
  'notice_mode' => ['push', 'mute', 'off'],
];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $b = read_json();
  foreach ($allowed as $col => $vals) {
    if (!isset($b[$col])) continue;
    if (!in_array($b[$col], $vals, true)) json_error(400, 'bad_request', "$col の値が正しくありません");
    $pdo->prepare("INSERT INTO user_settings (user_id, $col) VALUES (?, ?)
                   ON DUPLICATE KEY UPDATE $col = VALUES($col)")->execute([$uid, $b[$col]]);
  }
}
$st = $pdo->prepare('SELECT font_size, move_mode, notice_mode FROM user_settings WHERE user_id = ?');
$st->execute([$uid]);
json_ok($st->fetch() ?: ['font_size' => 'M', 'move_mode' => 'walk', 'notice_mode' => 'mute']);
