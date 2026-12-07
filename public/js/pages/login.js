Pages.login={
  html:()=>`<h1>地域医療MAP</h1><p>ログインしてください</p><form id="f"><label>メールアドレス<input type="email" id="em" autocomplete="email"></label><label>パスワード<input type="password" id="pw" autocomplete="current-password"></label><div class="err" id="err"></div><button class="btn">ログイン</button></form><a class="btn sub" href="#signup">新規登録</a>`,
  init(){
    f.onsubmit=async e=>{e.preventDefault();err.textContent='';
      try{
        const u=await apiCall('login.php',{method:'POST',body:{email:em.value.trim(),password:pw.value},noAuthRedirect:true});
        S.set('user',{name:u.name,email:u.email});location.hash='#home';
      }catch(x){err.textContent=x.message}
    };
  }
};
