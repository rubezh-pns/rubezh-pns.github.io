(()=>{'use strict';
 /* Visual layer is optional: the original dark overlay remains a fallback. */
 document.documentElement.classList.add('rb-professional');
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
