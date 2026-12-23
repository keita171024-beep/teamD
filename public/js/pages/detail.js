Pages.detail={
  html:a=>{const h=HOSPITALS.find(x=>x.id==a);if(!h)return '<p>病院が見つかりません</p>';
    const fav=S.get('favs',[]).includes(h.id);
    return `<h2>${esc(h.name)}</h2><button type="button" class="fav${fav?' on':''}" id="star" aria-pressed="${fav}">${fav?'★ お気に入り登録済み':'☆ お気に入りに追加'}</button><p>${esc(h.type)}・${h.status}${h.er?'・救急対応':''}</p><dl><dt>診療科目</dt><dd>${h.depts.map(esc).join('・')}</dd><dt>診療時間</dt><dd>${esc(h.hours)}</dd><dt>休診日</dt><dd>${esc(h.closed)}</dd>${h.parking?`<dt>駐車場</dt><dd>${esc(h.parking)}</dd>`:''}${h.tel?`<dt>電話</dt><dd>${esc(h.tel)}</dd>`:''}<dt>住所</dt><dd>${esc(h.addr)}</dd><dt>距離</dt><dd>徒歩${h.walk}分(目安)</dd></dl>${reviewsHTML(h)}<a class="btn" href="#map/${h.id}">この病院に行く</a>${h.site?'<button class="btn sub" id="book">公式サイトで予約する</button>':'<button class="btn sub" disabled>予約サイト未登録</button>'}<p class="note">${NOTE}</p>`},
  init(a){const h=HOSPITALS.find(x=>x.id==a);if(!h)return;
    star.onclick=async()=>{
      const was=S.get('favs',[]).includes(h.id);
      const put=on=>{const f=S.get('favs',[]).filter(i=>i!==h.id);S.set('favs',on?[...f,h.id]:f);if(star.isConnected){star.textContent=on?'★ お気に入り登録済み':'☆ お気に入りに追加';star.classList.toggle('on',on);star.setAttribute('aria-pressed',on)}};
      put(!was);                                   // 先に画面を変える
      try{await apiCall('favorites.php',{method:was?'DELETE':'POST',body:{hospital_id:h.id}})}
      catch(e){put(was);alert(e.message)}          // 失敗したら元に戻す
    };
    if(h.site)book.onclick=()=>openBooking(h);
    initReviews(h);
  }
};
