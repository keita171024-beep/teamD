const Pages={}; // 画面の登録先。各 pages/*.js が Pages.名前 = {html, init} を追加する
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MOVE={walk:'徒歩',car:'自動車',wheel:'車椅子',pickup:'送迎車'};
const NOTE='情報は最新でない可能性があります。受診前に医療機関へ確認してください。このアプリは診断や緊急時の判断をしません。緊急の場合は119番など緊急通報を利用してください。';
const F={depts:[],walk:0,er:false,pk:false}; // 絞り込み条件(地図と一覧で共通)
const filtered=q=>HOSPITALS.filter(h=>(!q||h.name.includes(q)||h.depts.some(d=>d.includes(q))||Object.entries(SYMPTOMS).some(([k,d])=>q.includes(k)&&h.depts.some(x=>d.includes(x))))&&(!F.depts.length||h.depts.some(d=>F.depts.includes(d)))&&(!F.walk||h.walk<=F.walk)&&(!F.er||h.er)&&(!F.pk||(h.parking||'').startsWith('あり'))).sort((a,b)=>a.walk-b.walk);
// 診療状況のタグ(診療中は緑、休診日は赤)
const statusTag=h=>`<span class="tag ${h.status==='診療中'?'open':h.status==='休診日'?'closed':''}">${esc(h.status)}</span>`;
const card=h=>`<a class="card" href="#detail/${h.id}"><b>${esc(h.name)}</b>${statusTag(h)}<small>${esc(h.type)}・徒歩${h.walk}分(目安)${h.er?'・救急':''}・${h.depts.map(esc).join('・')}</small></a>`;
const cards=l=>l.length?l.map(card).join(''):'<p>条件に合う病院が見つかりません</p>';
function openSheet(done){
  const el=document.createElement('div');el.className='sheet-bg';
  el.innerHTML=`<div class="sheet"><h3>絞り込み</h3><b>診療科</b>${DEPTS.map(d=>`<label><input type="checkbox" value="${d}" ${F.depts.includes(d)?'checked':''}> ${d}</label>`).join('')}<b>現在地から徒歩</b>${[0,5,10,15].map(m=>`<label><input type="radio" name="w" value="${m}" ${F.walk===m?'checked':''}> ${m?m+'分以内':'指定なし'}</label>`).join('')}<label><input type="checkbox" id="er" ${F.er?'checked':''}> 救急のみ</label><label><input type="checkbox" id="pk" ${F.pk?'checked':''}> 駐車場あり</label><button class="btn sub" type="button" id="rs">条件をリセット</button><button class="btn" id="go">この条件で探す</button></div>`;
  document.body.append(el);
  el.onclick=e=>{if(e.target===el)el.remove()};
  // 入力欄をすべて初期状態に戻す(「この条件で探す」を押すまで検索は変わらない)
  el.querySelector('#rs').onclick=()=>{el.querySelectorAll('input[type=checkbox]').forEach(i=>i.checked=false);el.querySelector('input[name=w][value="0"]').checked=true};
  el.querySelector('#go').onclick=()=>{
    F.depts=[...el.querySelectorAll('input[value]:checked')].filter(i=>i.type==='checkbox').map(i=>i.value);
    F.walk=+el.querySelector('input[name=w]:checked').value;
    F.er=el.querySelector('#er').checked;
    F.pk=el.querySelector('#pk').checked;
    el.remove();done();
  };
}

// 距離・徒歩時間(直線距離、分速80m)。基準は現在地、取れなければ松山市駅付近
const BASE={lat:33.8375,lng:132.7650};
let ORIGIN=BASE;
const dist=(a,b)=>{const r=Math.PI/180,x=Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lng-a.lng)*r/2)**2;return 12742000*Math.asin(Math.sqrt(x))};
function setOrigin(p){ORIGIN=p;HOSPITALS.forEach(h=>h.walk=Math.max(1,Math.round(dist(p,h)/80)))}
setOrigin(BASE);
// 口コミ(表示のみ。投稿は対象外)
const stars=n=>{n=Math.max(0,Math.min(5,Math.round(n)));return '★'.repeat(n)+'☆'.repeat(5-n)};
const reviewsHTML=h=>{const r=h.reviews||[];if(!r.length)return '<h4>口コミ</h4><p>口コミはまだありません。</p>';const avg=r.reduce((s,x)=>s+x.rating,0)/r.length;return `<h4>口コミ <span class="stars">${stars(avg)}</span> ${avg.toFixed(1)}(${r.length}件)</h4>${r.map(x=>`<div class="rv"><span class="stars">${stars(x.rating)}</span> <small>${esc(x.date)}</small><br>${esc(x.comment)}</div>`).join('')}`};
// 公式サイトの予約ページを開き、閲覧履歴に残す
function openBooking(h){
  S.set('history',[...S.get('history',[]),{hospitalId:h.id,openedAt:new Date().toISOString()}]);
  apiCall('history.php',{method:'POST',body:{hospital_id:h.id}}).catch(()=>{});   // 記録の失敗でサイトを開けなくしない
  window.open(h.site,'_blank','noopener');
}
