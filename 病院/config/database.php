
<?php
declare(strict_types=1);

// データベース接続情報
define('DB_HOST', 'localhost');
define('DB_NAME', 'matsuyama_hospital');
define('DB_USER', 'root');
define('DB_PASS', '');

// データベース接続関数
function getDatabaseConnection(): PDO
{
    $dsn = 'mysql:host=' . DB_HOST .
           ';dbname=' . DB_NAME .
           ';charset=utf8mb4';

    try {
        $pdo = new PDO(
            $dsn,
            DB_USER,
            DB_PASS,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
            ]
        );

        return $pdo;

    } catch (PDOException $e) {
        throw new RuntimeException(
            'データベースへの接続に失敗しました。',
            0,
            $e
        );
    }
}
