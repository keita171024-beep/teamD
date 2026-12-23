// ホームのメニュー。[移動先, 見出し, 説明, アイコンのパス, 色の指定]
const HOME_MENU=[
  ['#map','病院を探す','現在地や条件から医療機関を検索','<circle cx="10" cy="10" r="6"></circle><path d="M15 15l6 6"></path>',''],
  ['#list','病院情報を見る','診療時間・住所・連絡先などを確認','<path d="M4 21V5l8-3 8 3v16"></path><path d="M9 21v-6h6v6"></path><path d="M12 5v5M9.5 7.5h5"></path><path d="M2 21h20"></path>',''],
  ['#fav','お気に入り','登録した医療機関をまとめて確認','<path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1.1 6.2L12 17.4l-5.6 2.9 1.1-6.2L3 9.7l6.2-.9z"></path>','fav']
];
Pages.home={html:()=>`<div class="home-heading"><h2>ホーム</h2><p>地域の医療機関を探す・情報を確認する</p></div><section class="home-menu">${HOME_MENU.map(([href,title,sub,icon,cls])=>`<a class="card home-button" href="${href}"><span class="home-main"><span class="home-icon ${cls}"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg></span><span class="home-text"><strong>${title}</strong><small>${sub}</small></span></span><span class="home-arrow" aria-hidden="true">›</span></a>`).join('')}</section><p class="note">${NOTE}</p><p class="note">病院の基本情報は、厚生労働省「医療情報ネット」のオープンデータ(2025年12月1日時点、CC BY 4.0)をもとに加工して作成しています。</p>`};
