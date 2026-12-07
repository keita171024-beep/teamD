
<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../functions/hospital_functions.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        http_response_code(405);
        throw new RuntimeException('許可されていないリクエストです。');
    }

    // 検索条件
    $conditions = [
        'name' => trim($_GET['name'] ?? ''),
        'department' => trim($_GET['department'] ?? ''),
        'emergency' => $_GET['emergency'] ?? '',
        'parking' => $_GET['parking'] ?? '',
        'distance' => $_GET['distance'] ?? '',
        'latitude' => null,
        'longitude' => null
    ];

    // 距離の入力値を確認
    $allowedDistances = ['', '1000', '3000', '5000', '10000'];

    if (!in_array($conditions['distance'], $allowedDistances, true)) {
        throw new InvalidArgumentException('距離の指定が正しくありません。');
    }

    // 現在地の緯度・経度
    if ($conditions['distance'] !== '') {
        $latitude = filter_var(
            $_GET['latitude'] ?? null,
            FILTER_VALIDATE_FLOAT
        );

        $longitude = filter_var(
            $_GET['longitude'] ?? null,
            FILTER_VALIDATE_FLOAT
        );

        if (
            $latitude === false ||
            $longitude === false ||
            $latitude < -90 || $latitude > 90 ||
            $longitude < -180 || $longitude > 180
        ) {
            throw new InvalidArgumentException(
                '現在地を正しく取得してください。'
            );
        }

        $conditions['latitude'] = (float)$latitude;
        $conditions['longitude'] = (float)$longitude;
    }

    // データベース接続
    $pdo = getDatabaseConnection();

    // 病院検索
    $hospitals = searchHospitals($pdo, $conditions);

    echo json_encode([
        'success' => true,
        'count' => count($hospitals),
        'hospitals' => $hospitals
    ], JSON_UNESCAPED_UNICODE);

} catch (Throwable $e) {
    if (http_response_code() < 400) {
        http_response_code(400);
    }

    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
