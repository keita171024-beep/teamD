<?php
// 口コミ
//   GET    api/reviews.php?hospital_id=1                    その病院の口コミ(新しい順)。ログイン不要
//   POST   api/reviews.php {hospital_id, rating, body}      投稿。自分の口コミがあれば書き直し(ログイン必須)
//   DELETE api/reviews.php {hospital_id}                    自分の口コミを削除(ログイン必須)
// POST・DELETE は、その病院の口コミ一覧(GETと同じ形)を返す。
require __DIR__ . '/../src/response.php';
require __DIR__ . '/../src/db.php';
require __DIR__ . '/../src/auth.php';

$pdo = db();
$m = $_SERVER['REQUEST_METHOD'];
const REVIEW_MAX_CHARS = 500;
const REVIEW_LIMIT_COUNT = 5;      // 1分あたりの投稿・削除の回数
const REVIEW_LIMIT_SEC = 60;

function hospital_id_of($v): int {
  if ((!is_int($v) && !(is_string($v) && ctype_digit($v))) || (int)$v < 1)
    json_error(400, 'bad_request', 'hospital_id が正しくありません');
  return (int)$v;
}

function ensure_hospital(PDO $pdo, int $id): void {
  $st = $pdo->prepare('SELECT 1 FROM hospitals WHERE id = ?');
  $st->execute([$id]);
  if (!$st->fetch()) json_error(404, 'not_found', '病院が見つかりません');
}

// 投稿者の表示名: 名前の先頭1文字だけを出す(本名が画面に出ないようにする)
function display_name(string $name): string {
  return (preg_match('/^./us', $name, $mm) ? $mm[0] : '') . '***';
}

// 続けて書き込まれるのを防ぐ(セッションごと)
function check_rate_limit(): void {
  $now = time();
  $t = array_values(array_filter($_SESSION['review_times'] ?? [], fn($x) => $now - $x < REVIEW_LIMIT_SEC));
  if (count($t) >= REVIEW_LIMIT_COUNT) json_error(429, 'too_many_requests', '操作が多すぎます。しばらくしてからやり直してください');
  $t[] = $now;
  $_SESSION['review_times'] = $t;
}

function review_list(PDO $pdo, int $hid): array {
  $st = $pdo->prepare('SELECT r.id, r.rating, r.body, r.created_at, r.user_id, u.name
                       FROM reviews r JOIN users u ON u.id = r.user_id
                       WHERE r.hospital_id = ? ORDER BY r.created_at DESC, r.id DESC LIMIT 200');
  $st->execute([$hid]);
  $me = current_user_id();
  $out = [];
  foreach ($st as $r) {
    $out[] = [
      'id'         => (int)$r['id'],
      'rating'     => (int)$r['rating'],
      'body'       => $r['body'],
      'created_at' => $r['created_at'],
      'name'       => display_name($r['name']),
      'mine'       => $me !== null && (int)$r['user_id'] === $me,
    ];
  }
  return $out;
}

// 病院の評価(平均、小数第1位)と件数を、口コミから計算し直す
function recalc(PDO $pdo, int $hid): void {
  $pdo->prepare('UPDATE hospitals SET
                   rating       = (SELECT ROUND(AVG(rating), 1) FROM reviews WHERE hospital_id = :a),
                   review_count = (SELECT COUNT(*)              FROM reviews WHERE hospital_id = :b)
                 WHERE id = :c')
      ->execute([':a' => $hid, ':b' => $hid, ':c' => $hid]);
}

if ($m === 'GET') {
  $hid = hospital_id_of($_GET['hospital_id'] ?? null);
  ensure_hospital($pdo, $hid);
  json_ok(review_list($pdo, $hid));
}

if ($m === 'POST') {
  $uid = require_login();
  $b = read_json();
  $hid = hospital_id_of($b['hospital_id'] ?? null);
  $rating = $b['rating'] ?? null;
  if (!is_int($rating) || $rating < 1 || $rating > 5) json_error(400, 'bad_request', '評価は1〜5の整数で指定してください');
  $body = trim((string)($b['body'] ?? ''));
  $len = str_len($body);
  if ($len < 1) json_error(400, 'bad_request', '口コミの本文を入力してください');
  if ($len > REVIEW_MAX_CHARS) json_error(400, 'bad_request', '口コミは' . REVIEW_MAX_CHARS . '文字以内で入力してください');
  ensure_hospital($pdo, $hid);
  check_rate_limit();
  $pdo->beginTransaction();
  $pdo->prepare('INSERT INTO reviews (hospital_id, user_id, rating, body) VALUES (?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE rating = VALUES(rating), body = VALUES(body)')
      ->execute([$hid, $uid, $rating, $body]);
  recalc($pdo, $hid);
  $pdo->commit();
  json_ok(review_list($pdo, $hid));
}

if ($m === 'DELETE') {
  $uid = require_login();
  $hid = hospital_id_of(read_json()['hospital_id'] ?? null);
  ensure_hospital($pdo, $hid);
  check_rate_limit();
  $pdo->beginTransaction();
  $pdo->prepare('DELETE FROM reviews WHERE hospital_id = ? AND user_id = ?')->execute([$hid, $uid]);
  recalc($pdo, $hid);
  $pdo->commit();
  json_ok(review_list($pdo, $hid));
}

json_error(405, 'method_not_allowed', '使えないメソッドです');
