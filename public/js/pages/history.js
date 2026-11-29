Pages.history={
  html:()=>{const l=[...S.get('history',[])].reverse();
    return `<h2>予約ページ閲覧履歴</h2><p class="note">公式サイトの予約ページを開いた履歴です。予約が完了したかは分かりません。</p><ul class="list">${l.map(r=>{const h=HOSPITALS.find(x=>x.id===r.hospitalId);return h?`<li><a href="#detail/${h.id}"><b>${esc(h.name)}</b><br><small>${esc(h.addr)}・${new Date(r.openedAt).toLocaleString('ja-JP')}</small></a></li>`:''}).join('')||'<p>履歴はありません</p>'}</ul>`}
};
