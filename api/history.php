<?php
// GET 予約ページ閲覧履歴(新しい順) / POST {hospital_id} で記録
require __DIR__ . '/../src/response.php';
require __DIR__ . '/../src/db.php';
require __DIR__ . '/../src/auth.php';

$uid = require_login();
$pdo = db();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $b = read_json();
  if (!isset($b['hospital_id']) || !is_numeric($b['hospital_id'])) json_error(400, 'bad_request', 'hospital_id が必要です');
  $ex = $pdo->prepare('SELECT 1 FROM hospitals WHERE id = ?');
  $ex->execute([(int)$b['hospital_id']]);
  if (!$ex->fetch()) json_error(404, 'not_found', '病院が見つかりません');
  // 時刻はPHP側(日本時間)で入れる。DBの時刻設定に左右されないようにするため
  $pdo->prepare('INSERT INTO reservation_logs (user_id, hospital_id, opened_at) VALUES (?, ?, ?)')
      ->execute([$uid, (int)$b['hospital_id'], date('Y-m-d H:i:s')]);
}
$st = $pdo->prepare('SELECT r.id, h.id AS hospital_id, h.name, h.address, r.opened_at
                     FROM reservation_logs r JOIN hospitals h ON h.id = r.hospital_id
                     WHERE r.user_id = ? ORDER BY r.opened_at DESC, r.id DESC LIMIT 100');
$st->execute([$uid]);
json_ok($st->fetchAll());
