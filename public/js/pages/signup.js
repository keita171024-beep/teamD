Pages.signup={
  html:()=>`<h1>新規登録</h1><form id="f"><label>お名前<input type="text" id="nm"></label><label>メールアドレス<input type="email" id="em"></label><label>パスワード(8文字以上)<input type="password" id="pw" autocomplete="new-password"></label><div class="err" id="err"></div><button class="btn">登録する</button></form><a class="btn sub" href="#login">ログインへ戻る</a>`,
  init(){
    let busy=false;
    f.onsubmit=async e=>{e.preventDefault();
      if(busy)return;
      err.textContent='';
      if(!nm.value.trim()||!em.value.includes('@')){err.textContent='名前とメールアドレスを入力してください';return}
      if(pw.value.length<8){err.textContent='パスワードは8文字以上にしてください';return}
      busy=true;
      try{
        const u=await apiCall('register.php',{method:'POST',body:{name:nm.value.trim(),email:em.value.trim(),password:pw.value},noAuthRedirect:true});
        S.set('user',{name:u.name,email:u.email});location.hash='#home';
      }catch(x){err.textContent=x.message}
      busy=false;
    };
  }
};
