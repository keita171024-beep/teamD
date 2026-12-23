<?php
// GET api/hospitals.php?q=&depts=1,2&walk=10&er=1&lat=&lng=&limit=50
//   limit: 返す件数(省略時50、最大1000)。近い順に先頭から返す
require __DIR__ . '/../src/response.php';
require __DIR__ . '/../src/db.php';
require __DIR__ . '/../src/geo.php';
require __DIR__ . '/../src/status.php';

$limit = 50;
if (isset($_GET['limit']) && $_GET['limit'] !== '') {
  if (!ctype_digit($_GET['limit']) || (int)$_GET['limit'] < 1 || (int)$_GET['limit'] > 1000)
    json_error(400, 'bad_request', 'limit は 1〜1000 の整数です');
  $limit = (int)$_GET['limit'];
}

[$lat, $lng] = base_position($_GET);
$params = distance_params($lat, $lng);
$where  = [];

// 診療科(選んだもののどれか)
if (isset($_GET['depts']) && $_GET['depts'] !== '') {
  $ids = explode(',', $_GET['depts']);
  foreach ($ids as $i) if (!ctype_digit($i)) json_error(400, 'bad_request', 'depts が正しくありません');
  $ph = [];
  foreach ($ids as $n => $i) { $ph[] = ":d$n"; $params[":d$n"] = (int)$i; }
  $where[] = "EXISTS (SELECT 1 FROM hospital_departments hd
                      WHERE hd.hospital_id = t.id AND hd.department_id IN (" . implode(',', $ph) . "))";
}

// 徒歩(5/10/15分以内)
if (isset($_GET['walk']) && $_GET['walk'] !== '') {
  if (!in_array($_GET['walk'], ['5', '10', '15'], true)) json_error(400, 'bad_request', 'walk は 5, 10, 15 のどれかです');
  $where[] = 'ROUND(t.distance_m / ' . WALK_SPEED_M_PER_MIN . ') <= :walk';
  $params[':walk'] = (int)$_GET['walk'];
}

// 救急のみ
if (isset($_GET['er']) && $_GET['er'] === '1') $where[] = 't.has_er = 1';

// 検索語: 病院名に含まれる、または症状の言葉を含み対応する診療科を持つ
$q = trim($_GET['q'] ?? '');
if ($q !== '') {
  $like = '%' . addcslashes($q, '%_\\') . '%';
  $where[] = "(t.name LIKE :q1 OR EXISTS (
      SELECT 1 FROM symptom_keywords sk
      JOIN hospital_departments hd ON hd.department_id = sk.department_id
      WHERE hd.hospital_id = t.id AND LOCATE(sk.keyword, :q2) > 0))";
  $params[':q1'] = $like;
  $params[':q2'] = $q;
}

$sql = "SELECT * FROM (
          SELECT h.id, h.name, h.type, h.lat, h.lng, h.has_er, h.rating, h.review_count,
                 h.address, h.tel, h.site_url, h.parking, h.photo_url,
                 " . distance_sql() . " AS distance_m
          FROM hospitals h
        ) t"
     . ($where ? ' WHERE ' . implode(' AND ', $where) : '')
     . ' ORDER BY t.distance_m ASC LIMIT ' . $limit;

$pdo = db();
$st = $pdo->prepare($sql);
$st->execute($params);
$rows = $st->fetchAll();

$ids    = array_column($rows, 'id');
$depts  = hospital_dept_names($pdo, $ids);
$status = hospital_statuses($pdo, $ids);
$texts  = hospital_hours_texts($pdo, $ids);

$out = [];
foreach ($rows as $r) {
  $d = (float)$r['distance_m'];
  $out[] = [
    'id'           => (int)$r['id'],
    'name'         => $r['name'],
    'type'         => $r['type'],
    'lat'          => (float)$r['lat'],
    'lng'          => (float)$r['lng'],
    'depts'        => $depts[$r['id']] ?? [],
    'has_er'       => (bool)$r['has_er'],
    'rating'       => $r['rating'] === null ? null : (float)$r['rating'],
    'review_count' => (int)$r['review_count'],
    'distance_m'   => (int)round($d),
    'walk_min'     => walk_min($d),
    'status'       => $status[$r['id']],
    'address'      => $r['address'],
    'tel'          => $r['tel'],
    'site_url'     => $r['site_url'],
    'parking'      => $r['parking'],
    'photo_url'    => $r['photo_url'],
    'hours_text'   => $texts[$r['id']]['hours'],
    'closed_text'  => $texts[$r['id']]['closed'],
  ];
}
json_ok($out);
