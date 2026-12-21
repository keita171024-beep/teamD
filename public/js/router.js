const NAV_HIDE=['login','signup','guide'];
const SIZE={L:'20px',M:'16px',S:'14px'};
function applySettings(){document.documentElement.style.fontSize=SIZE[S.get('settings',{}).fontSize]||SIZE.M}

// 病院・診療科・お知らせはAPIから1回だけ読む(ログイン済みで画面を出す前に呼ぶ)
let dataP=null;
const ensureData=()=>dataP||(dataP=loadData().catch(e=>{dataP=null;throw e}));

function render(){
  let [p,a]=location.hash.slice(1).split('/');
  const authed=!!S.get('user',null),open=['login','signup'].includes(p);
  if(!authed&&!open){location.hash='#login';return}   // 未ログインはログイン画面のみ
  if(authed&&open){location.hash='#home';return}
  if(!Pages[p]){location.hash=authed?'#home':'#login';return}
  const v=document.getElementById('view');v.dataset.page=p;v.innerHTML=Pages[p].html(a);
  Pages[p].init&&Pages[p].init(a);
  const nav=document.getElementById('nav');nav.hidden=NAV_HIDE.includes(p);
  nav.querySelectorAll('a').forEach(x=>x.classList.toggle('on',x.dataset.p===p));
  window.scrollTo(0,0);
}

async function route(){
  if(S.get('user',null)){
    try{await ensureData()}
    catch(e){
      if(!S.get('user',null))return;                    // ログイン切れ。ログイン画面への切り替えは apiCall 側で済んでいる
      document.getElementById('view').innerHTML=`<p class="err">${esc(e.message)}</p><button class="btn" onclick="route()">再読み込み</button>`;
      return;
    }
  } else dataP=null;                                   // 未ログイン。次にログインしたとき読み直す
  render();
}
applySettings();
addEventListener('hashchange',route);
route();