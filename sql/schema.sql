SET NAMES utf8mb4;
-- 地域医療マップ テーブル定義 (MySQL 8系 / utf8mb4)
-- 実行: sshg.cs.ehime-u.ac.jp から mysql -h db.cs.ehime-u.ac.jp -u m225shin < schema.sql

CREATE DATABASE IF NOT EXISTS m225shin
  DEFAULT CHARACTER SET utf8mb4;
USE m225shin;

-- 病院の基本情報
CREATE TABLE hospitals (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(100) NOT NULL,
  type         ENUM('総合病院','診療所') NOT NULL,
  address      VARCHAR(200) NOT NULL,
  lat          DECIMAL(9,6) NOT NULL,
  lng          DECIMAL(9,6) NOT NULL,
  tel          VARCHAR(20),
  site_url     VARCHAR(255),
  photo_url    VARCHAR(255),
  parking      VARCHAR(50),
  has_er       TINYINT(1) NOT NULL DEFAULT 0,   -- 救急対応
  rating       DECIMAL(2,1),
  review_count INT UNSIGNED NOT NULL DEFAULT 0,
  INDEX idx_geo (lat, lng),
  INDEX idx_name (name)
);

-- 診療科
CREATE TABLE departments (
  id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);

-- 病院と診療科(多対多)
CREATE TABLE hospital_departments (
  hospital_id   INT UNSIGNED NOT NULL,
  department_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (hospital_id, department_id),
  FOREIGN KEY (hospital_id)   REFERENCES hospitals(id)   ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
);

-- 曜日ごとの診療時間(0=日曜。午前・午後があれば1曜日に2行)
CREATE TABLE hospital_hours (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  hospital_id INT UNSIGNED NOT NULL,
  weekday     TINYINT UNSIGNED NOT NULL,        -- 0〜6
  open_time   TIME,
  close_time  TIME,
  is_closed   TINYINT(1) NOT NULL DEFAULT 0,
  INDEX idx_hours (hospital_id, weekday),
  FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE
);

-- 症状の言葉 → 診療科
CREATE TABLE symptom_keywords (
  keyword       VARCHAR(50) NOT NULL,
  department_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (keyword, department_id),
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
);

-- お知らせ
CREATE TABLE notices (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  hospital_id  INT UNSIGNED NOT NULL,
  category     ENUM('休診','定期健診','診療時間変更','その他') NOT NULL,
  body         TEXT NOT NULL,
  published_at DATETIME NOT NULL,
  INDEX idx_pub (published_at),
  FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE
);

-- 会員(ログイン必須のため最初から作る)
CREATE TABLE users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(50) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,           -- password_hash() の結果
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- お気に入り
CREATE TABLE favorites (
  user_id     INT UNSIGNED NOT NULL,
  hospital_id INT UNSIGNED NOT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, hospital_id),
  FOREIGN KEY (user_id)     REFERENCES users(id)     ON DELETE CASCADE,
  FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE
);

-- アプリ設定(通知は値の保存のみ)
CREATE TABLE user_settings (
  user_id     INT UNSIGNED PRIMARY KEY,
  font_size   ENUM('L','M','S') NOT NULL DEFAULT 'M',
  move_mode   ENUM('walk','car','wheel','pickup') NOT NULL DEFAULT 'walk',
  notice_mode ENUM('push','mute','off') NOT NULL DEFAULT 'mute',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 予約ページ閲覧履歴
CREATE TABLE reservation_logs (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  hospital_id INT UNSIGNED NOT NULL,
  opened_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user (user_id, opened_at),
  FOREIGN KEY (user_id)     REFERENCES users(id)     ON DELETE CASCADE,
  FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE
);


-- 会員の口コミ(1人が同じ病院に書けるのは1件。書き直しはできる)
CREATE TABLE IF NOT EXISTS reviews (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  hospital_id INT UNSIGNED NOT NULL,
  user_id     INT UNSIGNED NOT NULL,
  rating      TINYINT UNSIGNED NOT NULL,          -- 1〜5
  body        VARCHAR(500) NOT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_hospital (user_id, hospital_id),
  INDEX idx_hospital (hospital_id, created_at),
  FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)     REFERENCES users(id)     ON DELETE CASCADE
);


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
