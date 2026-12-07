<?php
// GET api/route.php?id=病院ID&lat=&lng=&mode=walk|drive
// 現在地から「選んだ病院1件」への実際の道のり(距離m・所要秒)を返す。
// 返答: {distance_m, duration_s, mode, cached}
require __DIR__ . '/../src/response.php';
require __DIR__ . '/../src/db.php';
require __DIR__ . '/../src/auth.php';
require __DIR__ . '/../src/geo.php';
require __DIR__ . '/../src/routes.php';

require_login();                                   // 有料APIなので会員だけ

if (!isset($_GET['id']) || !ctype_digit($_GET['id'])) json_error(400, 'bad_request', 'id が正しくありません');
$mode = $_GET['mode'] ?? 'walk';
if (!in_array($mode, ['walk', 'drive'], true)) json_error(400, 'bad_request', 'mode は walk か drive です');
[$lat, $lng] = base_position($_GET);
$olat = round($lat, 3); $olng = round($lng, 3);    // 約100mに丸めてキャッシュを効かせる

$pdo = db();
$h = $pdo->prepare('SELECT lat, lng FROM hospitals WHERE id = ?');
$h->execute([(int)$_GET['id']]);
$hos = $h->fetch();
if (!$hos) json_error(404, 'not_found', '病院が見つかりません');
$hid = (int)$_GET['id'];

// 1. キャッシュにあればそれを返す(Googleは呼ばない)
$c = $pdo->prepare('SELECT distance_m, duration_s FROM route_cache
                    WHERE hospital_id = ? AND origin_lat = ? AND origin_lng = ? AND mode = ?
                      AND fetched_at > NOW() - INTERVAL ' . ROUTES_CACHE_DAYS . ' DAY');
$c->execute([$hid, $olat, $olng, $mode]);
if ($row = $c->fetch()) {
  json_ok(['distance_m' => (int)$row['distance_m'], 'duration_s' => (int)$row['duration_s'], 'mode' => $mode, 'cached' => true]);
}

// 2. キーがなければ呼ばない
$cfg = require __DIR__ . '/../src/config.php';
$key = (string)($cfg['routes_api_key'] ?? '');
if ($key === '') json_error(503, 'not_configured', '道のりの取得は設定されていません');

// 3. 今月の上限を超えていたら呼ばない
$n = (int)$pdo->query("SELECT COUNT(*) FROM route_calls WHERE called_at >= DATE_FORMAT(NOW(), '%Y-%m-01')")->fetchColumn();
if ($n >= ROUTES_MONTHLY_LIMIT) json_error(429, 'limit', '今月の道のり取得の上限に達しました');

// 4. Googleに1件だけ問い合わせる
try {
  $pdo->exec('INSERT INTO route_calls () VALUES ()');   // 失敗しても数える(安全側)
  $r = fetch_route_from_google($key, $cfg, $olat, $olng, (float)$hos['lat'], (float)$hos['lng'], $mode);
} catch (Throwable $e) {
  error_log($e->getMessage());
  json_error(502, 'route_failed', '道のりを取得できませんでした');
}
if ($r === null) json_error(404, 'no_route', 'ルートが見つかりません');

$pdo->prepare('REPLACE INTO route_cache (hospital_id, origin_lat, origin_lng, mode, distance_m, duration_s)
               VALUES (?, ?, ?, ?, ?, ?)')->execute([$hid, $olat, $olng, $mode, $r[0], $r[1]]);
json_ok(['distance_m' => $r[0], 'duration_s' => $r[1], 'mode' => $mode, 'cached' => false]);
