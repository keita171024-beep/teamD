Pages.map = {
  html: () => `<div class="bar"><input type="text" id="q" placeholder="病院名・診療科・症状で検索"><button class="btn s" id="flt">絞り込み</button><button class="btn s sub" id="loc">現在地</button></div><div class="mapslot" id="slot"></div><div id="sel"></div><div id="rt"></div><h3>近くの病院</h3><div id="res"></div><p class="note">徒歩時間は直線距離をもとにした目安です。</p>`,
  init(a) {
    const slotEl = slot; let cur = HOSPITALS.find(x => x.id == a) || null;
    const mode = () => ['car', 'pickup'].includes(S.get('settings', {}).move) ? 'driving' : 'walking';
    const draw = () => { const l = filtered(q.value.trim()); res.innerHTML = cards(l); if (MapMgr.map && slotEl.isConnected) MapMgr.draw(l, showSel, cur && cur.id) };
    function showRoute() {
      rt.innerHTML = `<iframe class="route" loading="lazy" src="https://www.google.com/maps/embed/v1/directions?key=${encodeURIComponent(MapMgr.key())}&origin=${ORIGIN.lat},${ORIGIN.lng}&destination=${cur.lat},${cur.lng}&mode=${mode()}"></iframe><p class="note">移動手段:${MOVE[S.get('settings', {}).move || 'walk']}(設定で変更できます)</p><p class="note" id="rinfo"></p>`;
      const md = mode() === 'driving' ? 'drive' : 'walk';
      fetchRoute(cur, md).then(r => { if (rinfo.isConnected) rinfo.textContent = `実際の道のり:約${(r.distance_m / 1000).toFixed(1)}km・${md === 'drive' ? '車' : '徒歩'}で約${Math.max(1, Math.round(r.duration_s / 60))}分` }).catch(() => { });
    }
    function showSel(h) {
      cur = h; rt.innerHTML = '';
      sel.innerHTML = `<div class="card"><b>${esc(h.name)}</b><span class="tag">${h.status}</span><p>診療科:${h.depts.map(esc).join('・')}</p><p>診療時間:${esc(h.hours)}</p><p>住所:${esc(h.addr)}</p>${h.tel ? `<p>電話:<a href="tel:${esc(h.tel.replace(/[^\d+]/g, ''))}">${esc(h.tel)}</a></p>` : ''}<button class="btn" id="go">この病院に行く</button>${h.site ? '<button class="btn sub" id="bk">公式サイトで予約する</button>' : '<button class="btn sub" disabled>予約サイト未登録</button>'}<a href="#detail/${h.id}">詳細を見る</a>${reviewsHTML(h)}</div>`;
      go.onclick = () => MapMgr.key() ? showRoute() : alert('js/config.js にAPIキーを設定してください');
      if (h.site) bk.onclick = () => openBooking(h);
      if (MapMgr.map) MapMgr.map.panTo({ lat: h.lat, lng: h.lng });
      draw();
    }
    q.oninput = draw; flt.onclick = () => openSheet(draw);
    loc.onclick = () => MapMgr.locate().then(p => { setOrigin(p); draw() }).catch(m => { setOrigin(BASE); alert(m); draw() });
    draw();
    MapMgr.load().then(() => { if (!slotEl.isConnected) return; slotEl.appendChild(MapMgr.el); draw(); if (cur) { showSel(cur); if (a) showRoute() } })
      .catch(() => { slotEl.innerHTML = '<p class="note" style="padding:1rem">地図を読み込めません。js/config.js にAPIキーを設定してください。</p>'; if (cur) showSel(cur) });
  }
};
