<?php
// 共通の応答処理。成功は {"data":...}、失敗は {"error":{"code","message"}}
date_default_timezone_set('Asia/Tokyo');
header('Content-Type: application/json; charset=utf-8');

function json_ok($data): void {
  echo json_encode(['data' => $data], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}

function json_error(int $status, string $code, string $message): void {
  http_response_code($status);
  echo json_encode(['error' => ['code' => $code, 'message' => $message]], JSON_UNESCAPED_UNICODE);
  exit;
}

// 想定外の例外は500で返す(詳細は画面に出さない)
set_exception_handler(function (Throwable $e) {
  error_log($e);
  json_error(500, 'server_error', 'サーバーでエラーが起きました');
});

// リクエストのJSONボディを配列で返す
function read_json(): array {
  $raw = file_get_contents('php://input');
  if ($raw === '' || $raw === false) return [];
  $v = json_decode($raw, true);
  if (!is_array($v)) json_error(400, 'bad_request', 'JSONの形式が正しくありません');
  return $v;
}

// 数値パラメータ(省略可)。数値でない・範囲外は400
function num_param(array $src, string $key, float $min, float $max): ?float {
  if (!isset($src[$key]) || $src[$key] === '') return null;
  if (!is_numeric($src[$key])) json_error(400, 'bad_request', "$key は数値で指定してください");
  $v = (float)$src[$key];
  if ($v < $min || $v > $max) json_error(400, 'bad_request', "$key の範囲が正しくありません");
  return $v;
}

// 文字数(mbstring が無い環境でも動くようにする)
function str_len(string $s): int {
  return function_exists('mb_strlen') ? mb_strlen($s) : (int)preg_match_all('/./us', $s);
}
