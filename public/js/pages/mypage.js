Pages.mypage={
  html:()=>{const u=S.get('user',{});
    return `<h2>マイページ</h2><p>${esc(u.name||'')}<br><small>${esc(u.email||'')}</small></p><ul class="list"><li><a href="#history">予約ページ閲覧履歴</a></li><li><a href="#" id="prof">会員情報の変更</a></li><li><a href="#settings">アプリ設定</a></li><li><a href="#guide">使い方ガイド</a></li><li><a href="#" id="sup">サポート</a></li></ul><button class="btn sub" id="out">ログアウト</button>`},
  init(){
    prof.onclick=sup.onclick=e=>{e.preventDefault();alert('準備中です')};
    out.onclick=async()=>{
      try{await apiCall('logout.php',{method:'POST',noAuthRedirect:true})}catch(e){}   // サーバー側のログインも切る(失敗しても画面側は戻す)
      ['user','favs','settings','history'].forEach(k=>S.set(k,null));applySettings();
      location.hash='#login';
    };
  }
};
