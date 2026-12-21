Pages.settings={
  html:()=>{const s={fontSize:'M',move:'walk',notice:'mute',...S.get('settings',{})};
    const radios=(n,o)=>Object.entries(o).map(([k,v])=>`<label><input type="radio" name="${n}" value="${k}" ${s[n]===k?'checked':''}> ${v}</label>`).join('');
    return `<h2>アプリ設定</h2><h3>文字サイズ</h3>${radios('fontSize',{L:'大',M:'中',S:'小'})}<h3>移動手段</h3>${radios('move',MOVE)}<h3>お知らせ受信</h3>${radios('notice',{push:'プッシュ',mute:'ミュート',off:'不受信'})}<p class="note">受信方法は保存だけで、実際の通知はまだ届きません。</p>`},
  init(){
    document.querySelectorAll('input[type=radio]').forEach(r=>r.onchange=()=>{
      S.set('settings',{...{fontSize:'M',move:'walk',notice:'mute'},...S.get('settings',{}),[r.name]:r.value});applySettings();
      const col={fontSize:'font_size',move:'move_mode',notice:'notice_mode'}[r.name];
      apiCall('settings.php',{method:'POST',body:{[col]:r.value}}).catch(e=>alert(e.message))});
  }
};
