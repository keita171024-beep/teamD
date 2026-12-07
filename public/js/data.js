// 病院・診療科・お知らせは起動時に api.js の loadData() がAPIから入れる(中身を入れ替えるので const のまま)。
// 症状と診療科の対応は、画面側の検索で使うのでここに残す。
const DEPTS=[];
const SYMPTOMS={'熱':['内科','小児科'],'咳':['内科'],'けが':['外科','整形外科'],'骨折':['整形外科']};
const HOSPITALS=[];
const NOTICE_CATS=['すべて','定期健診','診療時間変更','休診','その他'];
const NOTICES=[];
