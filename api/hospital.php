<?php
// GET api/hospital.php?id=1&lat=&lng=
require __DIR__ . '/../src/response.php';
require __DIR__ . '/../src/db.php';
require __DIR__ . '/../src/geo.php';
require __DIR__ . '/../src/status.php';

if (!isset($_GET['id']) || !ctype_digit($_GET['id'])) json_error(400, 'bad_request', 'id が正しくありません');
[$lat, $lng] = base_position($_GET);

$pdo = db();
$st = $pdo->prepare('SELECT h.*, ' . distance_sql() . ' AS distance_m FROM hospitals h WHERE h.id = :id');
$st->execute(distance_params($lat, $lng) + [':id' => (int)$_GET['id']]);
$h = $st->fetch();
if (!$h) json_error(404, 'not_found', '病院が見つかりません');

$id = (int)$h['id'];
$hs = $pdo->prepare('SELECT weekday, open_time, close_time, is_closed FROM hospital_hours
                     WHERE hospital_id = ? ORDER BY weekday, open_time');
$hs->execute([$id]);
$hours = [];
foreach ($hs as $r) {
  $hours[] = [
    'weekday'    => (int)$r['weekday'],
    'open_time'  => $r['open_time']  === null ? null : substr($r['open_time'], 0, 5),
    'close_time' => $r['close_time'] === null ? null : substr($r['close_time'], 0, 5),
    'is_closed'  => (bool)$r['is_closed'],
  ];
}

$d = (float)$h['distance_m'];
json_ok([
  'id' => $id, 'name' => $h['name'], 'type' => $h['type'],
  'lat' => (float)$h['lat'], 'lng' => (float)$h['lng'],
  'depts' => hospital_dept_names($pdo, [$id])[$id] ?? [],
  'has_er' => (bool)$h['has_er'],
  'rating' => $h['rating'] === null ? null : (float)$h['rating'],
  'review_count' => (int)$h['review_count'],
  'distance_m' => (int)round($d), 'walk_min' => walk_min($d),
  'status' => hospital_statuses($pdo, [$id])[$id],
  'address' => $h['address'], 'tel' => $h['tel'], 'site_url' => $h['site_url'],
  'photo_url' => $h['photo_url'], 'parking' => $h['parking'],
  'hours' => $hours,
]);
