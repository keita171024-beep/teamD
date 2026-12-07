<?php
// 診療状況の判定(日本時間)。「診療中」「時間外」「休診日」。祝日は考慮しない。
// $ids の病院それぞれについて [id => status] を返す
function hospital_statuses(PDO $pdo, array $ids): array {
  if (!$ids) return [];
  $weekday = (int)date('w');      // 0=日曜
  $now     = date('H:i:s');
  $ph = implode(',', array_fill(0, count($ids), '?'));
  $st = $pdo->prepare("SELECT hospital_id, open_time, close_time, is_closed
                       FROM hospital_hours WHERE weekday = ? AND hospital_id IN ($ph)");
  $st->execute(array_merge([$weekday], array_values($ids)));

  $rows = [];
  foreach ($st as $r) $rows[$r['hospital_id']][] = $r;

  $result = [];
  foreach ($ids as $id) {
    $list = $rows[$id] ?? [];
    $open = false; $hasOpenRow = false;
    foreach ($list as $r) {
      if ($r['is_closed']) continue;
      $hasOpenRow = true;
      if ($r['open_time'] <= $now && $now < $r['close_time']) $open = true;
    }
    $result[$id] = !$hasOpenRow ? '休診日' : ($open ? '診療中' : '時間外');
  }
  return $result;
}

// [hospital_id => ['内科','小児科']] を返す
function hospital_dept_names(PDO $pdo, array $ids): array {
  if (!$ids) return [];
  $ph = implode(',', array_fill(0, count($ids), '?'));
  $st = $pdo->prepare("SELECT hd.hospital_id, d.name FROM hospital_departments hd
                       JOIN departments d ON d.id = hd.department_id
                       WHERE hd.hospital_id IN ($ph) ORDER BY d.id");
  $st->execute(array_values($ids));
  $m = [];
  foreach ($st as $r) $m[$r['hospital_id']][] = $r['name'];
  return $m;
}
