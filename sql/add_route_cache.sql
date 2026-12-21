SET NAMES utf8mb4;
USE m225shin;

-- 選んだ病院1件の「実際の道のり」のキャッシュ(同じ病院・ほぼ同じ現在地・同じ移動手段は再取得しない)
CREATE TABLE IF NOT EXISTS route_cache (
  hospital_id INT UNSIGNED NOT NULL,
  origin_lat  DECIMAL(6,3) NOT NULL,            -- 現在地を小数第3位(約100m)に丸めた値
  origin_lng  DECIMAL(6,3) NOT NULL,
  mode        ENUM('walk','drive') NOT NULL,
  distance_m  INT UNSIGNED NOT NULL,
  duration_s  INT UNSIGNED NOT NULL,
  fetched_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (hospital_id, origin_lat, origin_lng, mode),
  FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE
);

-- Google Routes API を実際に呼んだ記録(月の上限チェックに使う)
CREATE TABLE IF NOT EXISTS route_calls (
  id        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  called_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_called (called_at)
);
