Pages.notice={
  html:()=>`<h2>お知らせ</h2><div class="chips">${NOTICE_CATS.map((c,i)=>`<button class="chip ${i?'':'on'}">${c}</button>`).join('')}</div><ul class="list" id="res"></ul>`,
  init(){
    const draw=c=>res.innerHTML=NOTICES.filter(n=>c==='すべて'||n.cat===c).map(n=>{const h=HOSPITALS.find(x=>x.id===n.hid);return `<li><a href="#detail/${n.hid}"><small>${n.date}・${esc(n.cat)}・${esc(h.name)}</small><br>${esc(n.body)}</a></li>`}).join('')||'<p>お知らせはありません</p>';
    document.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{document.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x===b));draw(b.textContent)});
    draw('すべて');
  }
};
