const Pages={}; // 画面の登録先。各 pages/*.js が Pages.名前 = {html, init} を追加する
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MOVE={walk:'徒歩',car:'自動車',wheel:'車椅子',pickup:'送迎車'};
const NOTE='情報は最新でない可能性があります。受診前に医療機関へ確認してください。このアプリは診断や緊急時の判断をしません。緊急の場合は119番など緊急通報を利用してください。';
const F={depts:[],walk:0,er:false,pk:false,total:0}; // 絞り込み条件(地図と一覧で共通)
const SHOW_MAX=50; // 画面に出す最大件数(近い順)。全件は読み込んで検索・絞り込みの対象にする
const filteredAll=q=>HOSPITALS.filter(h=>(!q||h.name.includes(q)||h.depts.some(d=>d.includes(q))||Object.entries(SYMPTOMS).some(([k,d])=>q.includes(k)&&h.depts.some(x=>d.includes(x))))&&(!F.depts.length||h.depts.some(d=>F.depts.includes(d)))&&(!F.walk||h.walk<=F.walk)&&(!F.er||h.er)&&(!F.pk||(h.parking||'').startsWith('あり'))).sort((a,b)=>a.walk-b.walk);
const filtered=q=>{const a=filteredAll(q);F.total=a.length;return a.slice(0,SHOW_MAX)};
// 診療状況のタグ(診療中は緑、休診日は赤)
const statusTag=h=>`<span class="tag ${h.status==='診療中'?'open':h.status==='休診日'?'closed':''}">${esc(h.status)}</span>`;
const card=h=>`<a class="card" href="#detail/${h.id}"><b>${esc(h.name)}</b>${statusTag(h)}<small>${esc(h.type)}・徒歩${h.walk}分(目安)${h.er?'・救急':''}・${h.depts.map(esc).join('・')}</small></a>`;
const cards=l=>l.length?l.map(card).join('')+(F.total>l.length?`<p class="note">該当${F.total}件のうち、近い順に${l.length}件を表示しています。病院名や条件で絞り込んでください。</p>`:''):'<p>条件に合う病院が見つかりません</p>';
// 診療科の大分類(名前から決める。DBは変えない)。上から順に調べ、最初に当たったものになる
const DEPT_GROUPS=['内科系','外科系','小児科系','整形外科・リハビリ','皮膚科・形成・美容','眼科・耳鼻咽喉科','産婦人科','精神科・心療内科','脳・神経','放射線・麻酔・救急','歯科','その他'];
const DEPT_RULES=[
  [/歯/,'歯科'],[/小児|新生児/,'小児科系'],[/産科|婦人|産婦人/,'産婦人科'],
  [/精神|心療|^神経科$/,'精神科・心療内科'],[/脳神経|神経内科/,'脳・神経'],
  [/整形|リハビリ|関節|骨粗鬆/,'整形外科・リハビリ'],[/皮膚|形成|美容/,'皮膚科・形成・美容'],
  [/眼|耳鼻/,'眼科・耳鼻咽喉科'],[/放射線|病理|麻酔|救急/,'放射線・麻酔・救急'],
  [/外科|泌尿器/,'外科系'],[/内科|リウマチ|アレルギー|膠原病|透析|消化器科|循環器科|呼吸器科/,'内科系']
];
const deptGroup=n=>(DEPT_RULES.find(([re])=>re.test(n))||[0,'その他'])[1];
function openSheet(done){
  const el=document.createElement('div');el.className='sheet-bg';
  el.innerHTML=`<div class="sheet"><h3>絞り込み</h3><b>診療科</b><div class="dg-wrap"><div class="dg-bar" id="dgb"></div><div class="dg-panel" id="dgp"></div></div><b>現在地から徒歩</b>${[0,5,10,15].map(m=>`<label><input type="radio" name="w" value="${m}" ${F.walk===m?'checked':''}> ${m?m+'分以内':'指定なし'}</label>`).join('')}${HOSPITALS.some(h=>h.er)?`<label><input type="checkbox" id="er" ${F.er?'checked':''}> 救急のみ</label>`:''}${HOSPITALS.some(h=>(h.parking||'').startsWith('あり'))?`<label><input type="checkbox" id="pk" ${F.pk?'checked':''}> 駐車場あり</label>`:''}<button class="btn sub" type="button" id="rs">条件をリセット</button><button class="btn" id="go">この条件で探す</button></div>`;
  document.body.append(el);
  el.onclick=e=>{if(e.target===el)el.remove()};
  // 診療科: 大分類のボタンに触れる(マウスを置く/タップ)と、その分類の診療科が下に出る
  const sel=new Set(F.depts),groups={};
  DEPTS.forEach(d=>(groups[deptGroup(d)]=groups[deptGroup(d)]||[]).push(d));
  const names=DEPT_GROUPS.filter(g=>groups[g]);let active=null;
  const bar=el.querySelector('#dgb'),panel=el.querySelector('#dgp');
  const drawBar=()=>bar.innerHTML=names.map(g=>{const n=groups[g].filter(d=>sel.has(d)).length;
    return `<button type="button" class="chip${g===active?' on':''}${n?' has':''}" data-g="${esc(g)}">${esc(g)}${n?` <span class="cnt">${n}</span>`:''}</button>`}).join('');
  const drawPanel=()=>{const l=groups[active]||[];panel.style.left=bar.offsetWidth+6+'px';
        panel.innerHTML=l.length?`<label class="all"><input type="checkbox" id="dga" ${l.every(d=>sel.has(d))?'checked':''}> ${esc(active)}をすべて選ぶ</label>`+l.map(d=>`<label><input type="checkbox" data-d="${esc(d)}" ${sel.has(d)?'checked':''}> ${esc(d)}</label>`).join(''):''};
  const open=g=>{if(g===active)return;active=g;drawBar();drawPanel()};
  bar.onmouseover=e=>{const b=e.target.closest('.chip');if(b&&matchMedia('(hover:hover)').matches)open(b.dataset.g)};
  bar.onclick=e=>{const b=e.target.closest('.chip');if(b)open(b.dataset.g)};
  panel.onchange=e=>{const t=e.target;
    if(t.id==='dga')groups[active].forEach(d=>t.checked?sel.add(d):sel.delete(d));
    else if(t.dataset.d){t.checked?sel.add(t.dataset.d):sel.delete(t.dataset.d)}
    drawBar();drawPanel()};
  active=names.find(g=>groups[g].some(d=>sel.has(d)))||null;drawBar();drawPanel();
  // 入力欄をすべて初期状態に戻す(「この条件で探す」を押すまで検索は変わらない)
  el.querySelector('#rs').onclick=()=>{sel.clear();drawBar();drawPanel();el.querySelectorAll('#er,#pk').forEach(i=>i.checked=false);el.querySelector('input[name=w][value="0"]').checked=true};
  el.querySelector('#go').onclick=()=>{
    F.depts=[...sel];
    F.walk=+el.querySelector('input[name=w]:checked').value;
    F.er=!!el.querySelector('#er')?.checked;
    F.pk=!!el.querySelector('#pk')?.checked;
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
// 口コミ(一覧と投稿)。詳細画面を開いたら initReviews(h) で読み込み、#rvs に描く
const reviewsHTML=()=>'<section id="rvs"><h4>口コミ</h4><p>読み込み中…</p></section>';
async function initReviews(h){
  const box=document.getElementById('rvs');if(!box)return;
  let list;
  try{list=await apiCall('reviews.php?hospital_id='+h.id,{noAuthRedirect:true})}
  catch(e){if(box.isConnected)box.innerHTML='<h4>口コミ</h4><p>口コミを読み込めません</p>';return}
  const q=s=>box.querySelector(s);
  const draw=()=>{
    if(!box.isConnected)return;
    const mine=list.find(x=>x.mine),loggedIn=!!S.get('user',null);
    const avg=list.length?list.reduce((t,x)=>t+x.rating,0)/list.length:0;
    h.rating=list.length?Math.round(avg*10)/10:null;h.reviewCount=list.length;
    let pick=mine?mine.rating:0;
    box.innerHTML=`<h4>口コミ${list.length?` <span class="stars">${stars(avg)}</span> ${avg.toFixed(1)}(${list.length}件)`:''}</h4>`
      +(list.length?list.map(x=>`<div class="rv"><span class="stars">${stars(x.rating)}</span> <small>${esc(x.name)}さん・${esc(x.created_at.slice(0,10))}${x.mine?'・あなたの口コミ':''}</small><br>${esc(x.body).replace(/\n/g,'<br>')}</div>`).join(''):'<p>口コミはまだありません。</p>')
      +(loggedIn?`<div class="rvform"><b>${mine?'あなたの口コミを直す':'口コミを書く'}</b><div class="rvpick">${[1,2,3,4,5].map(n=>`<button type="button" class="rvstar" data-n="${n}" aria-label="星${n}">☆</button>`).join('')}</div><textarea class="rvtext" rows="4" maxlength="500" placeholder="受診した感想を書いてください(500文字まで)。個人名や病名など、個人が特定できる内容は書かないでください。"></textarea><small class="rvcount">0/500</small><p class="note rvmsg" role="alert"></p><button type="button" class="btn rvgo">${mine?'更新する':'投稿する'}</button>${mine?'<button type="button" class="btn sub rvdel">削除する</button>':''}</div>`
        :'<p class="note"><a href="#login">ログイン</a>すると口コミを書けます。</p>');
    if(!loggedIn)return;
    const text=q('.rvtext'),msg=q('.rvmsg'),go=q('.rvgo');
    const paint=()=>box.querySelectorAll('.rvpick .rvstar').forEach(b=>b.textContent=+b.dataset.n<=pick?'★':'☆');
    const count=()=>q('.rvcount').textContent=text.value.length+'/500';
    if(mine)text.value=mine.body;
    paint();count();
    q('.rvpick').onclick=e=>{const b=e.target.closest('.rvstar');if(b){pick=+b.dataset.n;paint()}};
    text.oninput=count;
    const run=async(opts,okMsg)=>{
      msg.textContent='';box.querySelectorAll('.rvform .btn').forEach(b=>b.disabled=true);
      try{list=await apiCall('reviews.php',opts);draw();return true}
      catch(e){if(box.isConnected){msg.textContent=e.message;box.querySelectorAll('.rvform .btn').forEach(b=>b.disabled=false)}return false}
    };
    go.onclick=()=>{
      const body=text.value.trim();
      if(!pick){msg.textContent='星の数を選んでください';return}
      if(!body){msg.textContent='口コミの本文を入力してください';return}
      run({method:'POST',body:{hospital_id:h.id,rating:pick,body}});
    };
    const del=q('.rvdel');
    if(del)del.onclick=()=>{if(confirm('あなたの口コミを削除しますか?'))run({method:'DELETE',body:{hospital_id:h.id}})};
  };
  draw();
}
// 公式サイトの予約ページを開き、閲覧履歴に残す
function openBooking(h){
  S.set('history',[...S.get('history',[]),{hospitalId:h.id,openedAt:new Date().toISOString()}]);
  apiCall('history.php',{method:'POST',body:{hospital_id:h.id}}).catch(()=>{});   // 記録の失敗でサイトを開けなくしない
  window.open(h.site,'_blank','noopener');
}
