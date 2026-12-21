Pages.fav={
  html:()=>{const l=HOSPITALS.filter(h=>S.get('favs',[]).includes(h.id));
    return `<div class="bar"><h2 style="flex:1">お気に入り</h2><button class="btn s sub" id="del">🗑</button></div>${l.length?l.map(card).join(''):'<p>お気に入りはまだありません</p>'}`},
  init(){del.onclick=async()=>{
    if(!confirm('お気に入りをすべて削除しますか?'))return;
    try{await apiCall('favorites.php',{method:'DELETE',body:{all:true}});S.set('favs',[]);route()}
    catch(e){alert(e.message)}
  }}
};
