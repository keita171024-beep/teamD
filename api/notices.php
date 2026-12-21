<?php
// GET api/notices.php?category=休診 (省略で全件、新しい順)
require __DIR__ . '/../src/response.php';
require __DIR__ . '/../src/db.php';

$cats = ['休診', '定期健診', '診療時間変更', 'その他'];
$sql = 'SELECT n.id, n.hospital_id, h.name AS hospital_name, n.category, n.body, n.published_at
        FROM notices n JOIN hospitals h ON h.id = n.hospital_id';
$params = [];
if (isset($_GET['category']) && $_GET['category'] !== '') {
  if (!in_array($_GET['category'], $cats, true)) json_error(400, 'bad_request', 'category が正しくありません');
  $sql .= ' WHERE n.category = :c';
  $params[':c'] = $_GET['category'];
}
$st = db()->prepare($sql . ' ORDER BY n.published_at DESC, n.id DESC');
$st->execute($params);
json_ok($st->fetchAll());
