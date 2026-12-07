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

// 画面表示用の診療時間・休診日の文字列を返す: [id => ['hours'=>'9:00-12:00 / 14:00-17:30', 'closed'=>'日曜']]
// 時間帯は全曜日の時間帯を重複なしで並べた代表値(曜日ごとに違う場合は詳細API hospital.php を使う)
function hospital_hours_texts(PDO $pdo, array $ids): array {
  if (!$ids) return [];
  $ph = implode(',', array_fill(0, count($ids), '?'));
  $st = $pdo->prepare("SELECT hospital_id, weekday, open_time, close_time, is_closed
                       FROM hospital_hours WHERE hospital_id IN ($ph) ORDER BY open_time");
  $st->execute(array_values($ids));
  $fmt = fn($t) => (int)substr($t, 0, 2) . ':' . substr($t, 3, 2);
  $ranges = []; $openDays = []; $hasRows = [];
  foreach ($st as $r) {
    $id = $r['hospital_id'];
    $hasRows[$id] = true;
    if ($r['is_closed'] || $r['open_time'] === null) continue;
    $ranges[$id][$fmt($r['open_time']) . '-' . $fmt($r['close_time'])] = true;
    $openDays[$id][(int)$r['weekday']] = true;
  }
  $names = ['日', '月', '火', '水', '木', '金', '土'];
  $out = [];
  foreach ($ids as $id) {
    if (empty($hasRows[$id])) { $out[$id] = ['hours' => '', 'closed' => '']; continue; }
    $closed = [];
    foreach ([1, 2, 3, 4, 5, 6, 0] as $w) if (empty($openDays[$id][$w])) $closed[] = $names[$w] . '曜';
    $out[$id] = ['hours' => implode(' / ', array_keys($ranges[$id] ?? [])), 'closed' => implode('・', $closed)];
  }
  return $out;
}
