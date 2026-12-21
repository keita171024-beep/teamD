<?php
// GET 一覧 / POST {hospital_id} 追加 / DELETE {hospital_id} 解除、DELETE {all:true} 全件削除
require __DIR__ . '/../src/response.php';
require __DIR__ . '/../src/db.php';
require __DIR__ . '/../src/auth.php';

$uid = require_login();
$pdo = db();
$m = $_SERVER['REQUEST_METHOD'];

function hid(array $b): int {
  if (!isset($b['hospital_id']) || !is_numeric($b['hospital_id'])) json_error(400, 'bad_request', 'hospital_id が必要です');
  return (int)$b['hospital_id'];
}

if ($m === 'POST') {
  $id = hid(read_json());
  $ex = $pdo->prepare('SELECT 1 FROM hospitals WHERE id = ?');
  $ex->execute([$id]);
  if (!$ex->fetch()) json_error(404, 'not_found', '病院が見つかりません');
  $pdo->prepare('INSERT IGNORE INTO favorites (user_id, hospital_id) VALUES (?, ?)')->execute([$uid, $id]);
} elseif ($m === 'DELETE') {
  $b = read_json();
  if (!empty($b['all'])) $pdo->prepare('DELETE FROM favorites WHERE user_id = ?')->execute([$uid]);
  else $pdo->prepare('DELETE FROM favorites WHERE user_id = ? AND hospital_id = ?')->execute([$uid, hid($b)]);
} elseif ($m !== 'GET') {
  json_error(405, 'method_not_allowed', '使えないメソッドです');
}

$st = $pdo->prepare('SELECT h.id, h.name, h.type, h.address, h.has_er, h.rating, h.review_count
                     FROM favorites f JOIN hospitals h ON h.id = f.hospital_id
                     WHERE f.user_id = ? ORDER BY f.created_at DESC');
$st->execute([$uid]);
json_ok($st->fetchAll());
