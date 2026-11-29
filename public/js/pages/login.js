Pages.login={
  html:()=>`<h1>地域医療MAP</h1><p>ログインしてください</p><form id="f"><label>メールアドレス<input type="email" id="em" autocomplete="email"></label><label>パスワード<input type="password" id="pw" autocomplete="current-password"></label><div class="err" id="err"></div><button class="btn">ログイン</button></form><a class="btn sub" href="#signup">新規登録</a>`,
  init(){
    f.onsubmit=e=>{e.preventDefault();
      const u=S.get('users',[]).find(x=>x.email===em.value.trim());
      if(!u||pw.value.length<8){err.textContent='メールアドレスまたはパスワードが正しくありません';return}
      S.set('user',{name:u.name,email:u.email});location.hash='#home';
    };
  }
};
