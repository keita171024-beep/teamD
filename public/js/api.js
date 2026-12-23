// APIの呼び出しをまとめる。PHPのAPI(api/)と画面をつなぐ。
// public/ から見た api/ の場所。http://localhost/teamD/public/ で開くと /teamD/api/ になる。
const API_BASE = globalThis.API_BASE || '../api/';

// ログイン切れ(401)のとき、保存してあるログイン状態を消してログイン画面へ戻す
function forgetLogin() {
  try { localStorage.removeItem('user'); } catch (e) {}
  if (typeof location !== 'undefined') location.hash = '#login';
}

// opts: {method, body, noAuthRedirect}。成功なら data を返し、失敗なら Error(メッセージ) を投げる
async function apiCall(path, opts = {}) {
  let res, json;
  try {
    res = await fetch(API_BASE + path, {
      method: opts.method || 'GET',
      credentials: 'same-origin',               // ログインのCookieを送る
      headers: { 'Content-Type': 'application/json' },
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    });
    json = await res.json();
  } catch (e) {
    throw new Error('サーバーに接続できません');
  }
  if (res.status === 401 && !opts.noAuthRedirect) forgetLogin();
  if (json.error) throw new Error(json.error.message);
  return json.data;
}

// APIの病院データを、画面が使っている形に変える
function toHospital(r) {
  return {
    id: r.id, name: r.name, type: r.type, depts: r.depts, er: r.has_er,
    lat: r.lat, lng: r.lng, status: r.status,
    addr: r.address || '', tel: r.tel || '', hours: r.hours_text || '', closed: r.closed_text || '',
    parking: r.parking || '', site: r.site_url || '',
    rating: r.rating, reviewCount: r.review_count,
    reviews: [],                                 // 口コミの本文はDBに持たない(仕様書で対象外)
  };
}

// 起動時に1回だけ呼ぶ。HOSPITALS / DEPTS / NOTICES を中身ごと入れ替える(const のままでよい)
async function loadData() {
  const [hs, ds, ns] = await Promise.all([
    apiCall('hospitals.php?limit=1000'), apiCall('departments.php'), apiCall('notices.php'),
  ]);
  HOSPITALS.splice(0, HOSPITALS.length, ...hs.map(toHospital));
  DEPTS.splice(0, DEPTS.length, ...ds.map(d => d.name));
  NOTICES.splice(0, NOTICES.length, ...ns.map(n => ({
    id: n.id, cat: n.category, hid: n.hospital_id, date: n.published_at.slice(0, 10), body: n.body,
  })));
  setOrigin(ORIGIN);                             // 徒歩時間を計算し直す
  await loadUserData();                          // お気に入り・設定・履歴(会員ごと)
}

// 会員のお気に入り・設定・履歴をAPIから読んで、画面が使っている localStorage の形に入れる。
// 画面は同期的に localStorage を読むので、保存先はAPI、画面用の控えが localStorage という分担。
async function loadUserData() {
  const [favs, st, hist] = await Promise.all([
    apiCall('favorites.php'), apiCall('settings.php'), apiCall('history.php'),
  ]);
  S.set('favs', favs.map(h => h.id));
  S.set('settings', { fontSize: st.font_size, move: st.move_mode, notice: st.notice_mode });
  // APIは新しい順。画面は古い順で持っているので並べ替える
  S.set('history', hist.map(r => ({ hospitalId: r.hospital_id, openedAt: r.opened_at.replace(' ', 'T') })).reverse());
  if (typeof applySettings === 'function') applySettings();   // 文字サイズをすぐ反映
}

// 選んだ病院1件だけの「実際の道のり」。呼ぶのは「この病院に行く」を押したときだけ。
// 同じ病院・同じ位置・同じ手段は、ブラウザ側でも覚えて、サーバーを呼ばない。
const routeCache = {};
async function fetchRoute(h, mode) {              // mode: 'walk' | 'drive'
  const key = h.id + '|' + mode + '|' + ORIGIN.lat.toFixed(3) + ',' + ORIGIN.lng.toFixed(3);
  if (routeCache[key]) return routeCache[key];
  const q = new URLSearchParams({ id: h.id, lat: ORIGIN.lat, lng: ORIGIN.lng, mode });
  return (routeCache[key] = await apiCall('route.php?' + q, { noAuthRedirect: false }));
}
