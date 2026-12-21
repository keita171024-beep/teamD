// Google マップの読み込みと描画。地図は1回だけ作り、画面を切り替えても作り直さない
const MapMgr={
  map:null,markers:[],me:null,ready:null,el:document.createElement('div'),
  key:()=>(typeof CONFIG!=='undefined'&&CONFIG.MAPS_API_KEY&&!CONFIG.MAPS_API_KEY.startsWith('YOUR'))?CONFIG.MAPS_API_KEY:'',
  load(){
    if(this.ready)return this.ready;
    this.ready=new Promise((ok,ng)=>{
      if(!this.key())return ng(new Error('nokey'));
      window.__initMap=async()=>{
        const {Map}=await google.maps.importLibrary('maps');await google.maps.importLibrary('marker');
        this.map=new Map(this.el,{center:BASE,zoom:14,mapId:CONFIG.MAP_ID||'DEMO_MAP_ID',mapTypeControl:false});ok();
      };
      const s=document.createElement('script');s.async=true;s.onerror=()=>ng(new Error('load'));
      s.src=`https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(this.key())}&v=weekly&language=ja&region=JP&loading=async&callback=__initMap`;
      document.head.append(s);
    });
    this.ready.catch(()=>{this.ready=null});
    return this.ready;
  },
  // ピン: 通常は青、救急は赤、選択中は大きく。
  // 地図に映っている範囲の病院だけピンを出し、地図を動かし終えたら(idle)出し直す。
  // 出したままのピンは作り直さず使い回す(病院が多いと作り直しが重いため)
  shown:new Map(),last:null,
  draw(list,onPick,selId){
    this.last={list,onPick,selId};
    if(!this.idleL)this.idleL=this.map.addListener('idle',()=>this.render());
    this.render();
  },
  render(){
    const b=this.map.getBounds();if(!b||!this.last)return;   // 範囲が決まる前は idle を待つ
    const {list,selId}=this.last,next=new Map();
    list.forEach(h=>{
      if(!b.contains({lat:h.lat,lng:h.lng}))return;
      const k=h.id+'|'+(h.id===selId);
      let m=this.shown.get(k);
      if(m)this.shown.delete(k);
      else{
        const pin=new google.maps.marker.PinElement({background:h.er?'#d93025':'#1a73e8',borderColor:'#fff',glyphColor:'#fff',scale:h.id===selId?1.6:1});
        m=new google.maps.marker.AdvancedMarkerElement({map:this.map,position:{lat:h.lat,lng:h.lng},title:h.name,content:pin.element||pin,gmpClickable:true});
        m.addEventListener('gmp-click',()=>this.last.onPick(h));   // 画面を開き直しても最新の処理を呼ぶ
      }
      next.set(k,m);
    });
    this.shown.forEach(m=>m.map=null);                           // 範囲外・条件外になったピンを消す
    this.shown=next;this.markers=[...next.values()];
  },
  locate(){return new Promise((ok,ng)=>{
    if(!navigator.geolocation)return ng('現在地を取得できません。松山市駅付近を基準にしています');
    navigator.geolocation.getCurrentPosition(pos=>{
      const p={lat:pos.coords.latitude,lng:pos.coords.longitude};
      if(p.lat<33.7||p.lat>34||p.lng<132.5||p.lng>133)return ng('松山市周辺の外のため、松山市駅付近を基準にしています');
      if(this.map){
        this.map.setCenter(p);this.map.setZoom(16);
        const d=document.createElement('div');d.style.cssText='width:16px;height:16px;border-radius:50%;background:#1a73e8;border:3px solid #fff;box-shadow:0 0 4px #0006';
        if(this.me)this.me.map=null;
        this.me=new google.maps.marker.AdvancedMarkerElement({map:this.map,position:p,content:d,title:'現在地'});
      }
      ok(p);
    },err=>ng(({1:'位置情報の利用が許可されていません。',2:'現在地を取得できませんでした。',3:'位置情報の取得がタイムアウトしました。'}[err&&err.code]||'現在地の取得に失敗しました。')+'松山市駅付近を基準にしています'),{enableHighAccuracy:true,timeout:10000,maximumAge:0});
  })}
};
