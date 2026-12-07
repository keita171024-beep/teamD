
<?php
declare(strict_types=1);

/**
 * 病院情報を検索する
 */
function searchHospitals(PDO $pdo, array $conditions): array
{
    $sql = "
        SELECT
            id,
            name,
            address,
            phone,
            departments,
            opening_hours,
            emergency,
            parking,
            latitude,
            longitude
        FROM hospitals
        WHERE address LIKE :city
    ";

    $params = [
        ':city' => '%松山市%'
    ];

    // 病院名
    if ($conditions['name'] !== '') {
        $sql .= " AND name LIKE :name";
        $params[':name'] = '%' . $conditions['name'] . '%';
    }

    // 診療科目
    if ($conditions['department'] !== '') {
        $sql .= " AND departments LIKE :department";
        $params[':department'] = '%' . $conditions['department'] . '%';
    }

    // 救急対応
    if ($conditions['emergency'] === '1') {
        $sql .= " AND emergency = 1";
    }

    // 駐車場
    if ($conditions['parking'] === '1') {
        $sql .= " AND parking = 1";
    }

    $sql .= " ORDER BY name ASC LIMIT 50";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    $hospitals = $stmt->fetchAll();

    // 距離指定がなければ、そのまま返す
    if ($conditions['distance'] === '') {
        return $hospitals;
    }

    // 現在地が必要
    if (
        $conditions['latitude'] === null ||
        $conditions['longitude'] === null
    ) {
        throw new InvalidArgumentException(
            '距離検索には現在地の取得が必要です。'
        );
    }

    // 緯度・経度が登録されている病院だけを対象にする
    $hospitals = array_values(array_filter(
        $hospitals,
        function ($hospital) {
            return $hospital['latitude'] !== null
                && $hospital['longitude'] !== null;
        }
    ));

    if (count($hospitals) === 0) {
        return [];
    }

    // Google Mapsで距離を取得
    $distances = getRouteDistances(
        $conditions['latitude'],
        $conditions['longitude'],
        $hospitals
    );

    // 指定距離以内の病院だけ残す
    $limit = (int)$conditions['distance'];

    foreach ($hospitals as $index => &$hospital) {
        $hospital['distance_meters'] =
            $distances[$index] ?? null;
    }
    unset($hospital);

    $hospitals = array_values(array_filter(
        $hospitals,
        function ($hospital) use ($limit) {
            return $hospital['distance_meters'] !== null
                && $hospital['distance_meters'] <= $limit;
        }
    ));

    // 近い順に並べる
    usort($hospitals, function ($a, $b) {
        return $a['distance_meters']
            <=> $b['distance_meters'];
    });

    return $hospitals;
}


/**
 * Google Maps Routes APIでルート距離を取得する
 */
function getRouteDistances(
    float $latitude,
    float $longitude,
    array $hospitals
): array {

    $config = require __DIR__ . '/../config/google_maps.php';
    $apiKey = $config['api_key'];

    if ($apiKey === '' || $apiKey === 'ここにGoogle Maps APIキーを入力') {
        throw new RuntimeException(
            'Google Maps APIキーが設定されていません。'
        );
    }

    $destinations = [];

    foreach ($hospitals as $hospital) {
        $destinations[] = [
            'waypoint' => [
                'location' => [
                    'latLng' => [
                        'latitude' => (float)$hospital['latitude'],
                        'longitude' => (float)$hospital['longitude']
                    ]
                ]
            ]
        ];
    }

    $requestData = [
        'origins' => [
            [
                'waypoint' => [
                    'location' => [
                        'latLng' => [
                            'latitude' => $latitude,
                            'longitude' => $longitude
                        ]
                    ]
                ]
            ]
        ],
        'destinations' => $destinations,
        'travelMode' => 'DRIVE',
        'languageCode' => 'ja',
        'regionCode' => 'JP'
    ];

    $url = 'https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix';

    $ch = curl_init($url);

    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'X-Goog-Api-Key: ' . $apiKey,
            'X-Goog-FieldMask: originIndex,destinationIndex,status,condition,distanceMeters'
        ],
        CURLOPT_POSTFIELDS => json_encode(
            $requestData,
            JSON_UNESCAPED_UNICODE
        ),
        CURLOPT_TIMEOUT => 30
    ]);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);

    curl_close($ch);

    if ($response === false) {
        throw new RuntimeException(
            'Google Maps APIへの接続に失敗しました: ' . $curlError
        );
    }

    if ($httpCode !== 200) {
        throw new RuntimeException(
            'Google Maps APIエラー: HTTP ' . $httpCode
        );
    }

    $results = json_decode($response, true);

    // JSON配列として読み込めない場合は、行ごとのJSONも確認
    if (!is_array($results)) {
        $results = [];

        foreach (preg_split('/\r\n|\r|\n/', trim($response)) as $line) {
            if ($line === '') {
                continue;
            }

            $item = json_decode($line, true);

            if (is_array($item)) {
                $results[] = $item;
            }
        }
    }

    if (!is_array($results)) {
        throw new RuntimeException(
            'Google Maps APIの応答を読み取れませんでした。'
        );
    }

    $distances = [];

    foreach ($results as $result) {
        $destinationIndex = $result['destinationIndex'] ?? null;
        $statusCode = $result['status']['code'] ?? 0;
        $condition = $result['condition'] ?? '';

        if (
            $destinationIndex !== null &&
            $statusCode === 0 &&
            $condition === 'ROUTE_EXISTS' &&
            isset($result['distanceMeters'])
        ) {
            $distances[(int)$destinationIndex] =
                (int)$result['distanceMeters'];
        }
    }

    return $distances;
}
