// ダミーデータ(API/DB連携時に置き換える)。walk は components.js が現在地から計算する
const DEPTS=['内科','小児科','外科','整形外科'];
const SYMPTOMS={'熱':['内科','小児科'],'咳':['内科'],'けが':['外科','整形外科'],'骨折':['整形外科']};
const HOSPITALS=[
{id:1,name:'松山赤十字病院',type:'総合病院',depts:['内科','外科'],er:true,lat:33.849,lng:132.769,status:'診療中',addr:'愛媛県松山市文京町1',tel:'',hours:'9:00-17:00',closed:'土曜・日曜・祝日',parking:'あり',site:'https://www.matsuyama.jrc.or.jp/',reviews:[]},
{id:2,name:'みどり小児科クリニック',type:'診療所',depts:['小児科','内科'],er:false,lat:33.842,lng:132.765,status:'時間外',addr:'愛媛県松山市○○町',tel:'089-000-0002',hours:'9:00-12:00 / 15:00-18:00',closed:'木曜・日曜',parking:'あり',site:'https://example.com/',reviews:[{rating:4,date:'2026-10-20',comment:'待ち時間は少し長いですが、説明が丁寧でした。(仮データ)'},{rating:5,date:'2026-10-28',comment:'子どもにも優しく接してくれました。(仮データ)'}]},
{id:3,name:'さくら整形外科',type:'診療所',depts:['整形外科','外科'],er:false,lat:33.855,lng:132.780,status:'休診日',addr:'愛媛県松山市○○町',tel:'089-000-0003',hours:'8:30-17:30',closed:'水曜・日曜',parking:'なし',site:'',reviews:[{rating:3,date:'2026-10-15',comment:'駐車場が狭いので注意が必要です。(仮データ)'}]}
];
const NOTICE_CATS=['すべて','定期健診','診療時間変更','休診','その他'];
const NOTICES=[
{id:1,cat:'休診',hid:1,date:'2026-11-20',body:'12月29日〜1月3日は休診です'},
{id:2,cat:'診療時間変更',hid:2,date:'2026-11-18',body:'12月から午後の受付は17:30までになります'},
{id:3,cat:'定期健診',hid:3,date:'2026-11-10',body:'冬の骨密度検診を受け付けています'}
];
