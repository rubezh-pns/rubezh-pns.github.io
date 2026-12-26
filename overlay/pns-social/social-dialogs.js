/* Окно диалога как в мессенджере: «+» с вложениями, поле и отправка в одну строку, группировка сообщений. */
(()=>{'use strict';
 const d=document,$=id=>d.getElementById(id);
 for(const[formId,bodyId,attach,sendSel]of[
   ['dm-form','dm-body',['dm-photo','dm-voice','dm-video','dm-emoji'],'#dm-send'],
   ['rb-g-compose','rb-g-body',['rb-g-photo','rb-g-voice','rb-g-video','rb-g-emoji'],'#rb-g-send'],
   ['rb-sc-reply','rb-sc-reply-body',['rb-sc-reply-emoji'],'button[type=submit]']]){
  const form=$(formId),body=$(bodyId),send=form?.querySelector(sendSel),sticker=form?.querySelector('.rb-fun-toggle');
  if(!form||!body||!send)continue;
  const tray=d.createElement('div'),plus=d.createElement('button');
  tray.className='rb-tray';tray.id=formId+'-tray';tray.setAttribute('role','group');tray.setAttribute('aria-label','Вложения');plus.type='button';plus.className='rb-plus';plus.textContent='+';
  plus.setAttribute('aria-label','Вложения: фото, голос, видео, эмодзи');plus.setAttribute('aria-controls',tray.id);
  const set=open=>{form.classList.toggle('rb-tray-open',open);plus.setAttribute('aria-expanded',String(open));tray.setAttribute('aria-hidden',String(!open));if(!open&&tray.contains(d.activeElement))plus.focus();};
  for(const id of attach){const b=$(id);if(b)tray.append(b);}
  form.append(tray,plus,body);if(sticker){sticker.setAttribute('aria-label','Стикеры, открытки и игры');form.append(sticker);}form.append(send);
  form.classList.add('rb-composer');set(false);
  plus.addEventListener('click',()=>set(!form.classList.contains('rb-tray-open')));
  tray.addEventListener('click',e=>{if(e.target.closest('button'))set(false);});
  sticker?.addEventListener('click',()=>set(false));
  form.addEventListener('submit',()=>set(false));
  d.addEventListener('keydown',e=>{if(e.key==='Escape'&&form.classList.contains('rb-tray-open')){e.preventDefault();set(false);plus.focus();}});
  d.addEventListener('pointerdown',e=>{if(!form.contains(e.target))set(false);});
 }
 /* подряд от одного человека: имя один раз, аватар у последнего */
 const MSG='.dm-card,.rb-g-message,.rb-sc-bubble';
 const sameAuthor=(a,b)=>{try{return typeof window.rbSameRenderedAuthor==='function'&&window.rbSameRenderedAuthor(a,b)===true}catch{return false}};
 const group=host=>{let prev=null;for(const el of host.children){if(!el.matches(MSG)){prev=null;continue;}
   const same=!!prev&&sameAuthor(prev,el);el.classList.toggle('rb-cont',same);el.classList.remove('rb-more');if(same)prev.classList.add('rb-more');prev=el;}};
 const groupHosts=()=>{for(const id of['dm-list','rb-g-history','rb-sc-history']){const host=$(id);if(host)group(host);}};
 const groupObserver=new MutationObserver(groupHosts);
 for(const id of['dm-list','rb-g-history','rb-sc-history']){const host=$(id);if(host)groupObserver.observe(host,{childList:true});}
 groupHosts();
})();
