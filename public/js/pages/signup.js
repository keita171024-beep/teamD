Pages.signup={
  html:()=>`<h1>新規登録</h1><form id="f"><label>お名前<input type="text" id="nm"></label><label>メールアドレス<input type="email" id="em"></label><label>パスワード(8文字以上)<input type="password" id="pw" autocomplete="new-password"></label><div class="err" id="err"></div><button class="btn">登録する</button></form><a class="btn sub" href="#login">ログインへ戻る</a>`,
  init(){
    f.onsubmit=e=>{e.preventDefault();
      const users=S.get('users',[]);
      if(!nm.value.trim()||!em.value.includes('@')){err.textContent='名前とメールアドレスを入力してください';return}
      if(pw.value.length<8){err.textContent='パスワードは8文字以上にしてください';return}
      if(users.some(x=>x.email===em.value.trim())){err.textContent='このメールアドレスは登録済みです';return}
      users.push({name:nm.value.trim(),email:em.value.trim()});S.set('users',users);
      S.set('user',{name:nm.value.trim(),email:em.value.trim()});location.hash='#home';
    };
  }
};
