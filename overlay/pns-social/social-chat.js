/* Удобства переписки: личные чаты и беседы. Отправку и хранение не меняет — только нажимает штатные кнопки. */
(()=>{'use strict';
 const d=document,root=d.documentElement,$=id=>d.getElementById(id),KEY='rubezh-chat-size-v1';
 const SIZES=['m','l','xl'];
 try{const s=localStorage.getItem(KEY);if(SIZES.includes(s))root.dataset.rbChatSize=s;}catch{}
 const grow=t=>{t.style.height='auto';if(t.scrollHeight)t.style.height=Math.min(t.scrollHeight+2,140)+'px';};
 if(typeof window.rbComposerFit!=='function')window.rbComposerFit=id=>{const field=$(id);if(field)grow(field);};
 const submit=(form,send)=>{if(!send||send.disabled)return false;
  if(typeof form.requestSubmit==='function'){try{form.requestSubmit(send);return true;}catch{}}
  send.click();return true;
 };
 const desktop=matchMedia('(hover:hover) and (pointer:fine)');
 for(const[formId,bodyId]of[['dm-form','dm-body'],['rb-g-compose','rb-g-body'],['rb-sc-reply','rb-sc-reply-body']]){
   const form=$(formId),body=$(bodyId);if(!form||!body)continue;
   body.addEventListener('input',()=>grow(body));body.addEventListener('focus',()=>grow(body));
   form.addEventListener('submit',()=>setTimeout(()=>grow(body),600));
   body.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||!desktop.matches)return;
     e.preventDefault();const send=form.querySelector('button[type=submit],button.primary');if(send&&!send.disabled&&body.value.trim())submit(form,send);});
 }
 /* свайп по сообщению вправо = ответить */
 const CARD='.dm-card,.rb-g-message,.rb-sc-bubble';
 const replyButton=card=>[...card.querySelectorAll('button')].find(b=>b.matches('.rb-sc-reply-action')||b.textContent.trim().startsWith('↪'));
 let s=null;
 const reset=()=>{if(s){s.card.style.transform='';s.card.classList.remove('rb-swipe-ready');}s=null;};
 d.addEventListener('touchstart',e=>{reset();if(e.touches.length!==1)return;const card=e.target.closest?.(CARD);
   if(!card||e.target.closest('button,a,summary,input,textarea,video,audio'))return;const t=e.touches[0];
   if(t.clientX<28)return; /* край экрана — системный жест «назад» */
   s={card,x:t.clientX,y:t.clientY,dx:0,active:false};},{passive:true});
 d.addEventListener('touchmove',e=>{if(!s)return;const t=e.touches[0],dx=t.clientX-s.x,dy=t.clientY-s.y;
   if(!s.active){if(Math.abs(dy)>10||dx<-10)return reset();if(dx<14)return;if(!replyButton(s.card))return reset();s.active=true;}
   s.dx=Math.max(0,Math.min(dx,80));s.card.style.transform=`translateX(${s.dx}px)`;s.card.classList.toggle('rb-swipe-ready',s.dx>=56);},{passive:true});
 d.addEventListener('touchend',()=>{if(s&&s.active&&s.dx>=56){const b=replyButton(s.card);if(b&&!b.disabled){b.click();navigator.vibrate?.(12);}}reset();});
 d.addEventListener('touchcancel',reset);
})();
