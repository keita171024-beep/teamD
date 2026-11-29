Pages.guide={
  html:()=>`<h2>使い方ガイド</h2><div class="map" id="img">イラスト</div><p id="txt"></p><button class="btn" id="nx">次へ</button>`,
  init(){
    const T=['「病院を探す」から、条件に合う病院を探せます。','病院の詳細を見て、お気に入りに登録できます。','マイページから設定や履歴を確認できます。'];
    let i=0;const show=()=>{txt.textContent=T[i];nx.textContent=i===T.length-1?'閉じる':'次へ'};
    nx.onclick=()=>{if(++i>=T.length){location.hash='#mypage'}else show()};show();
  }
};
