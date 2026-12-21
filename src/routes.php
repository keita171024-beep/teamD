<?php
// 選んだ病院1件の「実際の道のり」を Google Routes API(Compute Routes)で取る。
// 無料枠(月10,000件)に収めるため、キャッシュと月の上限を必ず通す。
const ROUTES_MONTHLY_LIMIT = 8000;   // この回数を超えたら呼ばない(安全弁)
const ROUTES_CACHE_DAYS    = 30;     // キャッシュの有効日数

// 成功すれば [distance_m, duration_s]、ルートがなければ null。通信の失敗は例外
function fetch_route_from_google(string $key, array $cfg, float $olat, float $olng,
                                 float $dlat, float $dlng, string $mode): ?array {
  $url = $cfg['routes_api_url'] ?? 'https://routes.googleapis.com/directions/v2:computeRoutes';
  $body = [
    'origin'      => ['location' => ['latLng' => ['latitude' => $olat, 'longitude' => $olng]]],
    'destination' => ['location' => ['latLng' => ['latitude' => $dlat, 'longitude' => $dlng]]],
    'travelMode'  => $mode === 'drive' ? 'DRIVE' : 'WALK',
    'languageCode' => 'ja', 'regionCode' => 'JP', 'units' => 'METRIC',
  ];
  $ch = curl_init($url);
  curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 15,
    CURLOPT_HTTPHEADER => [
      'Content-Type: application/json',
      'X-Goog-Api-Key: ' . $key,                              // キーはURLに載せない
      'X-Goog-FieldMask: routes.distanceMeters,routes.duration', // 必要な項目だけ(基本料金のまま)
    ],
    CURLOPT_POSTFIELDS => json_encode($body),
  ]);
  $res  = curl_exec($ch);
  $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
  $err  = curl_error($ch);
  curl_close($ch);

  if ($res === false) throw new RuntimeException("Routes API 接続失敗: $err");
  if ($code !== 200)  throw new RuntimeException("Routes API エラー HTTP $code");

  $j = json_decode($res, true);
  if (!is_array($j) || empty($j['routes'][0])) return null;
  $r = $j['routes'][0];
  return [(int)($r['distanceMeters'] ?? 0), (int)rtrim((string)($r['duration'] ?? '0'), 's')];
}
