Pages.settings={
  html:()=>{const s=S.get('settings',{fontSize:'M',move:'walk'});
    const radios=(n,o)=>Object.entries(o).map(([k,v])=>`<label><input type="radio" name="${n}" value="${k}" ${s[n]===k?'checked':''}> ${v}</label>`).join('');
    return `<h2>アプリ設定</h2><h3>文字サイズ</h3>${radios('fontSize',{L:'大',M:'中',S:'小'})}<h3>移動手段</h3>${radios('move',MOVE)}`},
  init(){
    document.querySelectorAll('input[type=radio]').forEach(r=>r.onchange=()=>{
      S.set('settings',{...{fontSize:'M',move:'walk'},...S.get('settings',{}),[r.name]:r.value});applySettings()});
  }
};
