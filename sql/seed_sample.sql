SET NAMES utf8mb4;
-- 動作確認用のダミーデータ(実在の病院ではありません)
-- 本物のデータは厚労省「医療情報ネット」などから集めて差し替える
USE m225shin;

INSERT INTO departments (name) VALUES
 ('内科'),('小児科'),('外科'),('整形外科'),('皮膚科'),('耳鼻咽喉科'),('眼科'),('産婦人科');

INSERT INTO symptom_keywords (keyword, department_id)
SELECT k, d.id FROM (
  SELECT '熱' k,'内科' n UNION ALL SELECT '熱','小児科'
  UNION ALL SELECT '風邪','内科' UNION ALL SELECT '咳','内科'
  UNION ALL SELECT '腹痛','内科' UNION ALL SELECT '怪我','外科'
  UNION ALL SELECT '骨折','整形外科' UNION ALL SELECT '腰痛','整形外科'
  UNION ALL SELECT '湿疹','皮膚科' UNION ALL SELECT '鼻水','耳鼻咽喉科'
  UNION ALL SELECT '目','眼科'
) t JOIN departments d ON d.name = t.n;

-- 松山市駅付近(33.8375, 132.7650)の周辺に置いたダミー座標
INSERT INTO hospitals (name,type,address,lat,lng,tel,site_url,parking,has_er,rating,review_count) VALUES
 ('サンプル総合病院','総合病院','愛媛県松山市(ダミー住所1)',33.8410,132.7700,'089-000-0001','https://example.com/a','あり',1,4.1,120),
 ('サンプル内科クリニック','診療所','愛媛県松山市(ダミー住所2)',33.8360,132.7630,'089-000-0002','https://example.com/b','あり',0,4.3,45),
 ('サンプルこどもクリニック','診療所','愛媛県松山市(ダミー住所3)',33.8450,132.7580,'089-000-0003','https://example.com/c','なし',0,4.5,60),
 ('サンプル整形外科','診療所','愛媛県松山市(ダミー住所4)',33.8300,132.7720,'089-000-0004','https://example.com/d','あり',0,3.9,30);

INSERT INTO hospital_departments (hospital_id, department_id)
SELECT h.id, d.id FROM hospitals h JOIN departments d ON
 (h.name='サンプル総合病院' AND d.name IN ('内科','外科','小児科','整形外科'))
 OR (h.name='サンプル内科クリニック' AND d.name IN ('内科'))
 OR (h.name='サンプルこどもクリニック' AND d.name IN ('小児科'))
 OR (h.name='サンプル整形外科' AND d.name IN ('整形外科'));

-- 診療時間: 月〜金 9:00-12:00 と 14:00-17:30 / 土 9:00-12:00 / 日 休診
INSERT INTO hospital_hours (hospital_id, weekday, open_time, close_time, is_closed)
SELECT h.id, w.d, '09:00','12:00',0 FROM hospitals h JOIN (SELECT 1 d UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6) w;
INSERT INTO hospital_hours (hospital_id, weekday, open_time, close_time, is_closed)
SELECT h.id, w.d, '14:00','17:30',0 FROM hospitals h JOIN (SELECT 1 d UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5) w;
INSERT INTO hospital_hours (hospital_id, weekday, open_time, close_time, is_closed)
SELECT id, 0, NULL, NULL, 1 FROM hospitals;

INSERT INTO notices (hospital_id, category, body, published_at)
SELECT id, '休診', '年末年始の休診のお知らせ(ダミー)', '2026-11-20 09:00:00' FROM hospitals WHERE name='サンプル内科クリニック';
