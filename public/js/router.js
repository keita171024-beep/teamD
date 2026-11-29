const NAV_HIDE=['login','signup','guide'];
const SIZE={L:'20px',M:'16px',S:'14px'};
function applySettings(){document.documentElement.style.fontSize=SIZE[S.get('settings',{}).fontSize]||SIZE.M}
function route(){
  let [p,a]=location.hash.slice(1).split('/');
  const authed=!!S.get('user',null),open=['login','signup'].includes(p);
  if(!authed&&!open){location.hash='#login';return}   // 未ログインはログイン画面のみ
  if(authed&&open){location.hash='#home';return}
  if(!Pages[p]){location.hash=authed?'#home':'#login';return}
  document.getElementById('view').innerHTML=Pages[p].html(a);
  Pages[p].init&&Pages[p].init(a);
  const nav=document.getElementById('nav');nav.hidden=NAV_HIDE.includes(p);
  nav.querySelectorAll('a').forEach(x=>x.classList.toggle('on',x.dataset.p===p));
  window.scrollTo(0,0);
}
applySettings();
addEventListener('hashchange',route);
route();
