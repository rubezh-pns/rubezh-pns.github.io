(()=>{'use strict';
 /* Professional по умолчанию. Существующее японское оформление имеет приоритет
    только в уже открытом персональном режиме или видимом диалоге Mikasa.
    Используем штатные UI-классы, не обращаемся к аккаунтам или базе. */
 const root=document.documentElement;
 const specialChats=['dm','rb-sc-chat'].map(id=>document.getElementById(id)).filter(Boolean);
 const visibleSpecial=el=>el.isConnected&&el.classList.contains('rb-mikasa-winter')&&el.classList.contains('rb-dm-winter')&&!el.classList.contains('rb-dm-winter-off')&&!el.closest('[hidden],[inert]');
 const syncProfessional=()=>root.classList.toggle('rb-professional',!document.body.classList.contains('rb-japan-scene')&&!specialChats.some(visibleSpecial));
 syncProfessional();
 const observer=new MutationObserver(syncProfessional);
 observer.observe(document.body,{attributes:true,attributeFilter:['class']});
 const observed=new Set();
 for(const chat of specialChats){
   for(let el=chat;el&&el!==document.body;el=el.parentElement){
     if(observed.has(el))continue;observed.add(el);
     observer.observe(el,{attributes:true,attributeFilter:['class','hidden','inert']});
   }
 }
 const panel=document.querySelector('#screen-feed .feed-filter'),first=panel&&panel.querySelector('.rb-feed-extra'),status=document.getElementById('feed-filter-status');
 if(!first||!status)return;
 const box=document.createElement('details'),title=document.createElement('summary');
 box.className='rb-feed-more';title.textContent='Фильтры и поиск';box.append(title);
 first.before(box);
 const scope=document.getElementById('feed-author-scope');
 while(box.nextSibling&&box.nextSibling!==scope&&box.nextSibling!==status)box.append(box.nextSibling);
 const mine=document.getElementById('feed-mine');
 if(mine)mine.addEventListener('change',()=>{if(mine.checked)box.open=true;});
})();
