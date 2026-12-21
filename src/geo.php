<?php
// 距離・徒歩時間・基準位置
const DEFAULT_LAT = 33.8375;   // 松山市駅付近
const DEFAULT_LNG = 132.7650;
const WALK_SPEED_M_PER_MIN = 80;

// lat/lng を取り出す。両方なければ松山市駅付近
function base_position(array $src): array {
  $lat = num_param($src, 'lat', -90, 90);
  $lng = num_param($src, 'lng', -180, 180);
  if ($lat === null || $lng === null) return [DEFAULT_LAT, DEFAULT_LNG];
  return [$lat, $lng];
}

// ハーバーサインの距離(m)を求めるSQL式。名前付きパラメータは重複できないので別名で渡す。
function distance_sql(string $latCol = 'h.lat', string $lngCol = 'h.lng'): string {
  return "(6371000 * ACOS(LEAST(1, COS(RADIANS(:blat1)) * COS(RADIANS($latCol))
          * COS(RADIANS($lngCol) - RADIANS(:blng)) + SIN(RADIANS(:blat2)) * SIN(RADIANS($latCol)))))";
}

function distance_params(float $lat, float $lng): array {
  return [':blat1' => $lat, ':blat2' => $lat, ':blng' => $lng];
}

// 徒歩時間(分)。分速80m、四捨五入、最小1分
function walk_min(float $distance_m): int {
  return max(1, (int)round($distance_m / WALK_SPEED_M_PER_MIN));
}
