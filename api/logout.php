<?php
// POST api/logout.php
require __DIR__ . '/../src/response.php';
require __DIR__ . '/../src/auth.php';

$_SESSION = [];
session_destroy();
json_ok(['logged_out' => true]);
