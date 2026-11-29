// localStorage の読み書き(UI確認用。ログインはダミーでDB連携時に差し替える)
const S={
  get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v===null?d:v}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};
