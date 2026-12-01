const categories=['注目のキャンペーン','おすすめ','にぎり①','にぎり②','軍艦・巻物','人気の定番ランキング','サイド・おこさま','デザート・ドリンク'];
let language='ja';try{language=localStorage.getItem('sushi-language')||'ja'}catch{}
let textSize='standard';try{textSize=localStorage.getItem('sushi-text-size')||'standard'}catch{}if(!['standard','large','xlarge'].includes(textSize))textSize='standard';document.documentElement.dataset.textSize=textSize;
function openDisplaySettings(){
 const modal=document.querySelector('#modal');
 modal.innerHTML='<h2>文字サイズ</h2><p>メニューやボタンの文字を変更できます。</p><div class="text-size-options">'+[['standard','標準'],['large','大'],['xlarge','特大']].map(([value,label])=>'<button class="secondary" data-text-size="'+value+'" aria-pressed="'+(textSize===value)+'">'+label+'</button>').join('')+'</div><p class="muted">設定はこの端末に保存されます。</p><button class="primary" data-close-dialog>閉じる</button>';
 if(language==='bilingual')applyBilingual(modal);modal.showModal();
}
document.querySelector('#modal').addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button)return;
 if(button.hasAttribute('data-close-dialog')){button.closest('dialog').close();return}
 if(button.dataset.textSize){textSize=button.dataset.textSize;document.documentElement.dataset.textSize=textSize;try{localStorage.setItem('sushi-text-size',textSize)}catch{}
 document.querySelectorAll('[data-text-size]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.textSize===textSize)));}
});
const appScreen=document.querySelector('#app-screen');
const fullscreenReturn=document.querySelector('#fullscreen-return');
let fullscreenBusy=false,fullscreenScrollY=0,hadNativeFullscreen=false;
function nativeFullscreenElement(){return document.fullscreenElement||document.webkitFullscreenElement}
function isAppFullscreen(){return document.body.classList.contains('app-screen-mode')}
function syncFullscreenButton(){
 const on=isAppFullscreen(),native=nativeFullscreenElement()===appScreen;
 document.documentElement.classList.toggle('app-screen-native',native);
 appScreen.dataset.fullscreenMode=on?(native?'native':'viewport'):'off';
 fullscreenReturn.hidden=!on;
 fullscreenReturn.textContent='戻る';
 if(language==='bilingual')applyBilingual(fullscreenReturn);
 const button=document.querySelector('[data-action="fullscreen"]');
 if(button){button.textContent='全画面';button.setAttribute('aria-pressed',String(on));if(language==='bilingual')applyBilingual(button);}
}
function leaveAppFullscreen(){
 const wasOn=isAppFullscreen();
 document.body.classList.remove('app-screen-mode');
 document.documentElement.classList.remove('app-screen-root','app-screen-native');
 hadNativeFullscreen=false;
 syncFullscreenButton();
 if(wasOn)window.requestAnimationFrame(()=>{
  document.querySelector('[data-action="fullscreen"]')?.focus({preventScroll:true});
  window.scrollTo(0,fullscreenScrollY);
 });
}
async function toggleFullscreen(){
 if(fullscreenBusy)return;fullscreenBusy=true;
 try{
  if(isAppFullscreen()){
   const exit=document.exitFullscreen||document.webkitExitFullscreen;
   if(nativeFullscreenElement()===appScreen&&exit){
    try{await exit.call(document)}catch{return} // Keep a usable return control if exit fails.
   }
   leaveAppFullscreen();return;
  }
  fullscreenScrollY=window.scrollY;
  document.body.classList.add('app-screen-mode');
  document.documentElement.classList.add('app-screen-root');
  syncFullscreenButton();
  // A persistent content frame, like the map frame; dialogs and toast stay inside it.
  const request=appScreen.requestFullscreen||appScreen.webkitRequestFullscreen;
  if(request){
   try{await request.call(appScreen)}catch{/* Keep the viewport fallback. */}
  }
  hadNativeFullscreen=nativeFullscreenElement()===appScreen;
  syncFullscreenButton();
  if(!hadNativeFullscreen)window.scrollTo(0,0);
  fullscreenReturn.focus({preventScroll:true});
 }finally{fullscreenBusy=false}
}
fullscreenReturn.addEventListener('click',toggleFullscreen);
for(const event of ['fullscreenchange','webkitfullscreenchange']){
 document.addEventListener(event,()=>{
  if(nativeFullscreenElement()===appScreen){hadNativeFullscreen=true;syncFullscreenButton();}
  else if(hadNativeFullscreen)leaveAppFullscreen();
 });
}
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&isAppFullscreen()&&!nativeFullscreenElement())leaveAppFullscreen();
});
const byId=Object.fromEntries(PRODUCTS.map(p=>[p.id,p]));let saved;try{saved=JSON.parse(localStorage.getItem('sushi-practice-v01')||'null')}catch{}let history=saved?.history||[],closed=saved?.closed||false,cart=closed?[]:(saved?.cart||[]);let screen='home',category='にぎり①',group=0,selected=cart[0]?.id,people=4,toastTimer,finishedTotal=0;
const app=document.querySelector('#app');const money=n=>n.toLocaleString('ja-JP')+'円';const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const count=()=>cart.reduce((n,r)=>n+r.qty,0);const sum=rows=>rows.reduce((n,r)=>n+byId[r.id].price*r.qty,0);function save(){try{localStorage.setItem('sushi-practice-v01',JSON.stringify({history,cart,closed}))}catch{}}
// Reserve the actual control height, including bilingual and enlarged labels.
const footerObserver=window.ResizeObserver?new ResizeObserver(updateFooterSpace):null;
function bottomPageButton(){
 return app.querySelector(':scope > footer button:last-child')||app.querySelector('.basket > .primary');
}
function updateFooterSpace(){
 const bottomButton=bottomPageButton();
 document.documentElement.style.setProperty('--page-bottom-button-height',bottomButton?Math.ceil(bottomButton.getBoundingClientRect().height)+'px':'56px');
 const footer=app.querySelector('footer:not(.home-footer)');
 app.classList.toggle('has-fixed-footer',Boolean(footer));
 document.documentElement.style.setProperty('--mobile-footer-height',footer?Math.ceil(footer.getBoundingClientRect().height)+'px':'0px');
}
function syncFooterSpace(){
 footerObserver?.disconnect();
 updateFooterSpace();
 const footer=app.querySelector('footer:not(.home-footer)');
 if(footer)footerObserver?.observe(footer);
 const bottomButton=bottomPageButton();
 if(bottomButton)footerObserver?.observe(bottomButton);
}
window.addEventListener('resize',updateFooterSpace);
function notify(t){const e=document.querySelector('#toast');e.textContent=t;e.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('visible'),2200)}
function clearOrderSession(){
 history=[];cart=[];closed=false;selected=null;people=4;
 category='にぎり①';group=0;
 save();
}
function header(){return `<header><div><h1>おすし注文タッチパネル（英語対応版） <span class="app-version" style="font-size:12px;font-weight:500;letter-spacing:0;color:#807766;white-space:nowrap;vertical-align:middle">v1.0.53</span></h1>${screen==='home'?`<div class="home-information"><span>メニューをタッチして、注文の練習を始めましょう</span><small>1回につき合計4皿まで選べます</small></div>`:'<small>イラストをタッチして、注文を体験しましょう</small>'}</div><div class="tools"><button class="text-btn text-size-control" data-action="display-settings">文字サイズ</button><button class="text-btn" data-action="fullscreen" aria-pressed="${isAppFullscreen()}">${isAppFullscreen()?'戻る':'全画面'}</button><button class="text-btn" data-action="reset">全てクリア</button></div></header>`}
function desktopMenuNavigation(){return `<nav class="desktop-order-navigation" aria-label="注文ページ移動"><button data-action="prev">〈 前へ</button><button data-action="home">⌂ TOPへ</button><button class="call" data-action="call">♧ 店員呼出</button><button data-action="next">次へ 〉</button></nav>`}
function menuNavigation(){return `<footer class="order-navigation"><button data-action="prev" ${screen!=='menu'?'disabled':''}>〈 前へ</button><button data-action="home">⌂ TOPへ</button><button data-action="next" ${screen!=='menu'?'disabled':''}>次へ 〉</button><button class="call" data-action="call">♧ 店員呼出</button><button class="history-link" data-action="history">注文履歴・お会計</button></footer>`}
function footer(){if(screen==='menu')return '';if(screen==='home')return `<footer class="home-footer"><div class="language-label"><span>Language</span><button data-language="ja" aria-pressed="${language==='ja'}">日本語${language==='bilingual'?'<small>Japanese</small>':''}</button><button data-language="bilingual" aria-pressed="${language==='bilingual'}">バイリンガル<small>Japanese & English</small></button></div><button data-action="phone-info" class="phone-order">▣ スマホで注文<small>タッチパネルで練習できます</small></button><button class="call" data-action="call">♧ 店員呼出</button><button class="history-link" data-action="history">→ 注文履歴・お会計へ</button></footer>`;return `<footer><button data-action="prev" ${screen!=='menu'?'disabled':''}>〈 前へ</button><button data-action="home">⌂ TOPへ</button><button data-action="next" ${screen!=='menu'?'disabled':''}>次へ 〉</button><button class="call" data-action="call">♧ 店員呼出</button><button class="history-link" data-action="history">注文履歴・お会計</button></footer>`}
function groupsForCategory(c){
 const groups=GROUPS.map((g,index)=>({...g,index}));
 if(c==='人気の定番ランキング')return groups.filter(g=>['自慢のサーモン③','まぐろ①','えび①'].includes(g.label)).map(g=>({...g,category:c,label:({'自慢のサーモン③':'自慢のサーモン','まぐろ①':'まぐろ','えび①':'えび'})[g.label]}));
 return groups.filter(g=>g.category===c);
}
function pageSequence(){return categories.flatMap(c=>groupsForCategory(c))}
function visibleGroups(){return groupsForCategory(category)}
function nav(){return `<nav class="categories">${categories.map(c=>`<button class="${category===c?'active':''}" data-category="${c}" aria-pressed="${category===c}">${c}</button>`).join('')}</nav><nav class="subcategories">${visibleGroups().map(g=>`<button data-group="${g.index}" class="${group===g.index?'active':''}">${g.label}</button>`).join('')}</nav>`}
function cartRows(controls=false){return cart.map(r=>`<${controls?'tr':'button'} ${controls?'':`class="cart-row ${selected===r.id?'selected':''}" data-select="${r.id}"`}>${controls?`<td>${esc(byId[r.id].name)}</td><td>${r.qty}</td><td><button class="round" data-change="-1" data-id="${r.id}" aria-label="数量を減らす">−</button><button class="round" data-change="1" data-id="${r.id}" aria-label="数量を増やす">＋</button></td>`:`<span>${esc(byId[r.id].name)}</span><strong>${r.qty}</strong>`}</${controls?'tr':'button'}>`).join('')}
let renderScrollRevision=0;
function showPageStart(revision){
 const reset=()=>{
  if(revision!==renderScrollRevision)return;
  for(const element of [document.scrollingElement,document.documentElement,document.body,appScreen,app,...app.querySelectorAll('.screen,.center-screen,.basket,.panel-home')]){
   if(element){element.scrollTop=0;element.scrollLeft=0;}
  }
  window.scrollTo(0,0);
 };
 reset();
 requestAnimationFrame(()=>{reset();requestAnimationFrame(reset)});
}
function render(scrollToTop=false){const revision=++renderScrollRevision;let content='';if(screen==='home'){
const image=(id)=>byId[id]?.image||PRODUCTS[0].image;
const tile=(label,cat,id,cls='',extra='')=>`<button class="entry-tile ${cls}" data-category="${cat}" ${extra}><img src="${image(id)}" alt=""><span>${label}</span></button>`;
content=`<div class="panel-home" aria-label="トップページ">
<button class="campaign-entry" data-category="注目のキャンペーン"><div class="campaign-copy"><small>旬のおいしさをどうぞ</small><strong>寒ぶり<span>祭り</span></strong></div><img src="${image('p141_0')}" alt="寒ぶりのお寿司"><b>注目のキャンペーン</b></button>
${tile('おすすめ','おすすめ','p127_0','entry-recommend')}
${tile('にぎり①','にぎり①','p109_0','entry-nigiri1')}
${tile('にぎり②','にぎり②','p123_0','entry-nigiri2')}
${tile('軍艦・巻物','軍艦・巻物','ill2','entry-gunkan')}
<button class="entry-tile entry-ranking" data-category="人気の定番ランキング"><div class="crown">♛</div><span>人気の定番ランキング</span></button>
${tile('サイド・おこさま<br><small>甘ガリ・取り皿など</small>','サイド・おこさま','ill47','entry-side')}
${tile('デザート','デザート・ドリンク','ill57','entry-dessert','data-section="dessert"')}
${tile('ドリンク','デザート・ドリンク','ill108','entry-drinks','data-section="drinks"')}
</div>`;
}
if(screen==='menu'){const g=GROUPS[group];const picked=cart.find(r=>r.id===selected);content=nav()+`<div class="order-layout"><section class="menu-area" aria-label="${g.label}"><div class="products" style="--cols:${g.columns}">${g.items.map(id=>{let p=byId[id];return `<button class="product" data-add="${id}" ${closed?'disabled':''}><img src="${p.image}" alt="${esc(p.name)}"><span class="add">＋</span><span class="caption"><span class="name">${esc(p.name)}</span><span class="price">${money(p.price)}<small>税込</small></span></span></button>`}).join('')}</div>${desktopMenuNavigation()}</section><aside class="basket">${menuNavigation()}<h2>選択中の商品 <small>${count()}/4皿</small></h2><div class="cart-head"><span>商品名</span><span>数量</span></div><div class="cart-list">${cart.length?cartRows():'<p class="empty">商品をタッチしてください</p>'}</div><p class="limit">※ 一度のご注文は合計4皿まで</p><div class="quantity-label">数量の変更</div><small>一覧の商品を選び、−／＋で変更</small><div class="counter"><button class="round" data-change="-1" aria-label="数量を減らす" ${!picked?'disabled':''}>−</button><b>${picked?.qty||0}</b><button class="round" data-change="1" aria-label="数量を増やす" ${!picked||count()>=4?'disabled':''}>＋</button></div><div class="basket-total"><span>選択商品の合計</span><strong>${money(sum(cart))}</strong></div><button class="secondary basket-history" data-action="history">注文履歴・お会計</button><button class="primary" data-action="confirm" ${!cart.length||closed?'disabled':''}>→ ご注文へ</button></aside></div>`}
if(screen==='confirm')content=nav()+`<section class="screen"><h2>ご注文内容の確認</h2><div class="confirm-layout"><div><table><thead><tr><th>商品名</th><th>数量</th><th>変更</th></tr></thead><tbody>${cartRows(true)}</tbody></table><p>合計 <b>${count()}皿</b> ／ ${money(sum(cart))}（税込）</p><p class="limit">一度にご注文できる皿数は4皿までです。</p><button class="secondary" data-action="menu">〈 商品選択に戻る</button></div><div><button class="primary" data-action="order" ${!cart.length?'disabled':''}>注文する</button><p>このボタンで上の商品を注文します</p><small>このアプリでは実際の店舗へ送信されません。</small></div></div></section>`;
if(screen==='thanks')content=`<section class="center-screen"><div class="plates">🍣</div><h2>ご注文いただきありがとうございます。<br>承りました、少々お待ちください。</h2><button class="primary" data-action="menu">画面にタッチすると戻ります。</button><small>擬似注文を受け付けました</small></section>`;
if(screen==='history')content=`<section class="screen"><h2>ご注文履歴</h2><div class="history-layout"><div><table><thead><tr><th>商品名</th><th>数量</th><th>単価</th><th>金額</th><th>状態</th></tr></thead><tbody>${history.map(r=>`<tr><td>${esc(byId[r.id].name)}</td><td>${r.qty}</td><td>${money(byId[r.id].price)}</td><td>${money(byId[r.id].price*r.qty)}</td><td>○</td></tr>`).join('')||'<tr><td colspan="5">まだ注文がありません。</td></tr>'}</tbody></table><p class="muted">このアプリでは、注文した商品をすべて提供済みとして扱います。</p></div><aside><p>現在の合計金額（税込）</p><div class="amount">${money(sum(history))}</div><h3>割り勘計算</h3><div class="counter"><button class="round" data-action="people-minus" ${people<=1?'disabled':''}>−</button><b>${people}人</b><button class="round" data-action="people-plus">＋</button></div><p>お一人あたり</p><div class="amount">${money(Math.ceil(sum(history)/people))}</div><button class="primary" data-action="checkout" ${!history.length||closed?'disabled':''}>${closed?'お会計済み':'→ お会計へ'}</button></aside></div></section>`;
if(screen==='checkout')content=`<section class="center-screen"><h2>お会計でよろしいでしょうか？<br>届いていない商品が無いか<br>ご確認いただけましたでしょうか？</h2><p>「はい」をタッチすると、以降のご注文はできません。</p><div class="amount">${money(sum(history))}</div><div class="checkout-actions"><button class="primary" data-action="finish">はい</button><button class="secondary" data-action="history">いいえ</button></div></section>`;
if(screen==='finished')content=`<section class="screen checkout-finished" aria-label="お会計後のご案内">
 <div class="checkout-finished-main"><div class="checkout-finished-copy">
  <h2>ご利用くださいましてありがとうございます。<br>またのご来店をお待ちしております。</h2>
  <p class="cashier-instruction">座席票をレジまでお持ち下さい。</p>
  <p class="practice-reminder">練習用の画面です。実際の注文・決済は行いません。</p>
 </div><aside class="table-slip" aria-label="練習用の座席票">
  <span class="slip-practice">練習用</span><strong>座席票</strong><span>カウンター席番号</span>
  <b class="slip-number">77</b><small>にお掛けください。</small>
  <div class="slip-barcode" aria-hidden="true"></div>
 </aside></div>
 <div class="cashier-payment">
  <h3>下記決済は「有人レジ」のご利用をお願いいたします。</h3>
  <p>※セルフレジではお取り扱いできません。</p>
  <div class="payment-examples" aria-label="お支払い方法の表示例">
   <span class="payment-mark payment-id" lang="en">iD</span><span class="payment-mark payment-nanaco" lang="en">nanaco</span>
   <span class="payment-mark payment-apple" lang="en">Apple Pay</span><span class="payment-mark payment-quick" lang="en">QUICPay</span>
   <span class="payment-mark payment-credit">各社クレジットカード・タッチ決済</span>
  </div>
 </div>
 <div class="finished-summary"><span>お会計金額（税込）</span><strong>${money(finishedTotal)}</strong><button class="secondary" data-action="replay">もう一度あそぶ</button></div>
</section>`;
document.querySelector('.notice .language-label')?.remove();
app.innerHTML=header()+content+footer();if(language==='bilingual')applyBilingual(app);syncFullscreenButton();syncHomeLanguagePlacement();syncFooterSpace();if(scrollToTop)showPageStart(revision);}

function syncHomeLanguagePlacement(){
 const notice=document.querySelector('.notice'),footer=app.querySelector('.home-footer');
 const label=app.querySelector('.language-label')||notice.querySelector('.language-label');
 const atTop=screen==='home'&&window.matchMedia('(max-width:759px), (pointer:coarse) and (max-height:600px)').matches;
 notice.classList.toggle('has-home-language',atTop);
 footer?.classList.toggle('language-at-top',atTop);
 if(!label)return;
 if(atTop)notice.append(label);
 else if(footer)footer.prepend(label);
 else label.remove();
}
window.addEventListener('resize',syncHomeLanguagePlacement);
document.querySelector('.notice').addEventListener('click',e=>{
 const button=e.target.closest('button[data-language]');
 if(!button)return;
 language=button.dataset.language;
 try{localStorage.setItem('sushi-language',language)}catch{}
 render();
});

function change(id,delta){let r=cart.find(r=>r.id===id);if(!r||closed)return;if(delta>0&&count()>=4)return notify('1回の注文は合計4皿までです');r.qty+=delta;if(r.qty<=0){cart=cart.filter(x=>x.id!==id);selected=cart[0]?.id}save();render()}
// Phone swipes on the product grid use the same navigation as Previous / Next.
let menuSwipe=null,suppressProductClickUntil=0;
const phoneSwipeMode=()=>window.matchMedia('(max-width:759px), (pointer:coarse) and (max-height:600px)').matches;
app.addEventListener('touchstart',e=>{
 menuSwipe=null;
 if(screen!=='menu'||!phoneSwipeMode()||e.touches.length!==1||!e.target.closest('.products'))return;
 const t=e.touches[0];menuSwipe={x:t.clientX,y:t.clientY,time:Date.now(),horizontal:false};
},{passive:true});
app.addEventListener('touchmove',e=>{
 if(!menuSwipe)return;
 if(e.touches.length!==1){menuSwipe=null;return}
 const t=e.touches[0],dx=t.clientX-menuSwipe.x,dy=t.clientY-menuSwipe.y;
 if(!menuSwipe.horizontal&&Math.abs(dy)>12&&Math.abs(dy)>=Math.abs(dx)){menuSwipe=null;return}
 if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.5)menuSwipe.horizontal=true;
 if(menuSwipe.horizontal){e.preventDefault();suppressProductClickUntil=Date.now()+500}
},{passive:false});
app.addEventListener('touchend',e=>{
 const swipe=menuSwipe;menuSwipe=null;
 if(!swipe||!swipe.horizontal||screen!=='menu'||e.touches.length)return;
 const t=e.changedTouches[0],dx=t.clientX-swipe.x,dy=t.clientY-swipe.y;
 suppressProductClickUntil=Date.now()+500;
 if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.5||Date.now()-swipe.time>900)return;
 app.querySelector('.order-navigation [data-action="'+(dx<0?'next':'prev')+'"]')?.click();
},{passive:true});
app.addEventListener('touchcancel',()=>{menuSwipe=null},{passive:true});
app.addEventListener('click',e=>{
 if(e.isTrusted&&Date.now()<suppressProductClickUntil&&e.target.closest('.product')){
  e.preventDefault();e.stopImmediatePropagation();
 }
},true);

const STAFF_CALL_MESSAGES=["店員は、珍しいネタを仕入れに遠くまで行っており、戻ってくるのは3カ月後です。","店員は、食い逃げ案件に対応しているため、しばらく戻ってくることができません。","店員は、店の商品を試食したあと、体調が悪くなり病院に運ばれました。","店員は、お客様を呼び込むためにチラシを配りに出ていったきり戻ってきていません。","店員は、皆様にサプライズ寿司をご提供するため、ここ一週間ほどキッチンにこもって出てきていません。","店員は、ブラックフライデー用のイカ墨をぶちまけてしまい、おそらくそれを全身に浴びたせいで、どこにいるか分かりません。","店員は、張り切りすぎて光速で働いているため、我々には残念ながら見えません。","店員は、ライバルの他社の店に客として潜入すると言って出て行って以来、もう1カ月帰ってきていません。","店員は休暇中です。本当に戻ってくるのかどうか、店長が心配しています。","店員は、転職活動のため有給休暇で休みです。それは労働者としての権利なので誰も文句は言えません。"];
const STAFF_CALL_ORDER_KEY='sushi-staff-call-order';
let staffCallRemaining=[],lastStaffCallIndex=-1;
try{
 const saved=JSON.parse(localStorage.getItem(STAFF_CALL_ORDER_KEY));
 if(saved&&saved.messages===JSON.stringify(STAFF_CALL_MESSAGES)&&
    Array.isArray(saved.remaining)&&new Set(saved.remaining).size===saved.remaining.length&&
    saved.remaining.every(i=>Number.isInteger(i)&&i>=0&&i<STAFF_CALL_MESSAGES.length)&&
    Number.isInteger(saved.last)&&saved.last>=0&&saved.last<STAFF_CALL_MESSAGES.length&&
    !saved.remaining.includes(saved.last)){
  staffCallRemaining=saved.remaining;lastStaffCallIndex=saved.last;
 }
}catch{}
function nextStaffCallIndex(){
 if(!staffCallRemaining.length){
  staffCallRemaining=STAFF_CALL_MESSAGES.map((_,i)=>i);
  // Fisher-Yates: show every message once before shuffling the next round.
  for(let i=staffCallRemaining.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [staffCallRemaining[i],staffCallRemaining[j]]=[staffCallRemaining[j],staffCallRemaining[i]];
  }
  // Avoid an immediate repeat at the boundary between rounds as well.
  const end=staffCallRemaining.length-1;
  if(end>0&&staffCallRemaining[end]===lastStaffCallIndex){
   const j=Math.floor(Math.random()*end);
   [staffCallRemaining[end],staffCallRemaining[j]]=[staffCallRemaining[j],staffCallRemaining[end]];
  }
 }
 const index=staffCallRemaining.pop();
 lastStaffCallIndex=index;
 try{localStorage.setItem(STAFF_CALL_ORDER_KEY,JSON.stringify({
  messages:JSON.stringify(STAFF_CALL_MESSAGES),remaining:staffCallRemaining,last:index
 }))}catch{}
 return index;
}
function openStaffCall(){
 const index=nextStaffCallIndex();
 const modal=document.querySelector('#modal');
 modal.innerHTML='<h2>店員呼出</h2><p>'+esc(STAFF_CALL_MESSAGES[index])+'</p><p class="muted">擬似アプリ内の演出です。</p><button class="primary" data-close-dialog>閉じる</button>';
 if(language==='bilingual')applyBilingual(modal);
 modal.showModal();
}

app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.language){language=b.dataset.language;try{localStorage.setItem('sushi-language',language)}catch{}render();return}if(b.dataset.category){category=b.dataset.category;const available=visibleGroups();const section=b.dataset.section;group=(section==='drinks'?available.find(g=>g.label==='コーヒー・ジュース'):section==='dessert'?available.find(g=>g.label==='デザート①'):available[0])?.index??available[0].index;screen='menu';render(true);return}if(b.dataset.group){group=+b.dataset.group;render(true);return}if(b.dataset.add){if(count()>=4)return notify('1回の注文は合計4皿までです');const id=b.dataset.add, restoreFocus=document.activeElement===b;
 let r=cart.find(x=>x.id===id);if(r)r.qty++;else cart.push({id,qty:1});
 selected=id;save();render();
 if(restoreFocus)app.querySelector(`.product[data-add="${id}"]`)?.focus({preventScroll:true});
 notify('選択中の商品に追加しました');return}if(b.dataset.select){selected=b.dataset.select;render();return}if(b.dataset.change){change(b.dataset.id||selected,+b.dataset.change);return}const a=b.dataset.action;if(a==='phone-info'){notify('この画面から商品を選んで注文の練習ができます');return}if(a==='call'){openStaffCall();return}if(a==='display-settings'){openDisplaySettings();return}if(a==='fullscreen'){toggleFullscreen();return}if(a==='replay'){finishedTotal=0;screen='home';render(true);return}if(a==='reset'){document.querySelector('#modal').innerHTML='<h2>最初から始めますか？</h2><p>注文履歴と選択中の商品を消去します。</p><button class="primary" id="reset-confirm">全て消去</button><button class="secondary" onclick="this.closest(\'dialog\').close()">消去せず戻る</button>';if(language==='bilingual')applyBilingual(document.querySelector('#modal'));document.querySelector('#modal').showModal();document.querySelector('#reset-confirm').onclick=()=>{clearOrderSession();finishedTotal=0;screen='home';document.querySelector('#modal').close();render(true)};return}if(a==='order'){if(!cart.length||closed)return;history.push(...cart.map(r=>({...r})));cart=[];selected=null;save();screen='thanks'}else if(a==='finish'){finishedTotal=sum(history);clearOrderSession();screen='finished'}else if(a==='prev'||a==='next'){const pages=pageSequence(),i=pages.findIndex(g=>g.index===group&&g.category===category);const target=pages[(i+(a==='next'?1:-1)+pages.length)%pages.length];group=target.index;category=target.category}else if(a==='people-minus'){people=Math.max(1,people-1)}else if(a==='people-plus'){people++}else if(['home','menu','history','confirm','checkout'].includes(a))screen=a;const shouldScrollTop=['prev','next','home','menu','history','confirm','checkout','order','finish'].includes(a);render(shouldScrollTop);});render(true);
