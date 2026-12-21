<?php
require __DIR__ . '/../src/response.php';
require __DIR__ . '/../src/db.php';

$rows = db()->query('SELECT id, name FROM departments ORDER BY id')->fetchAll();
json_ok($rows);
