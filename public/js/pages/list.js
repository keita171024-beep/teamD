Pages.list={
  html:()=>`<div class="bar"><h2 style="flex:1">病院一覧</h2><button class="btn s" id="flt">絞り込み</button></div><p class="note">徒歩時間は直線距離をもとにした目安です。</p><div id="res"></div>`,
  init(){const draw=()=>res.innerHTML=cards(filtered(''));flt.onclick=()=>openSheet(draw);draw()}
};
