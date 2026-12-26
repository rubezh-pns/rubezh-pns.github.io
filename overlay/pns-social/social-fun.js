/* ✨ в переписке: стикеры, открытки, фразы, игры, крупные эмодзи. Отправка идёт только через штатные формы. */
(()=>{'use strict';
 const d=document,$=id=>d.getElementById(id);
 /* наклейка = обычный текст «значок + подпись»; у получателя рисуется карточкой с анимацией */
 const STICKERS=[['🎄','С Новым годом!','a'],['🎅','Хо-хо-хо!','b'],['🎁','Тебе подарок','c'],['⛄','Обнимаю','d'],['🥂','За нас!','e'],['🎆','Ура!','f'],
  ['🔥','Огонь!','b'],['❤️','Люблю','g'],['🤝','Договорились','c'],['😂','Не могу!','e'],['😴','Я спать','f'],['🛡️','За альянс!','d']];
 const stickerText=([icon,caption])=>icon+' '+caption;
 const burst=(host,icon)=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  for(let i=0;i<18;i++){const x=d.createElement('i');x.className='rb-burst';x.setAttribute('aria-hidden','true');x.textContent=i%3?'✦':icon;
   x.style.setProperty('--x',(Math.random()*300-150)+'px');x.style.setProperty('--y',(-80-Math.random()*320)+'px');x.style.animationDelay=(Math.random()*.15)+'s';
   host.append(x);setTimeout(()=>x.remove(),1600);}};
 const PHRASES=['С наступающим! 🎄','С Новым годом! 🎆','Привет! Как дела?','Спокойной ночи 🌙','Доброе утро ☀️','Кто в игре?','Нужна помощь 🛡️','Всем на сбор! ⚔️','Спасибо! 🙏','Сейчас буду'];
 const rnd=n=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n;};
 const pick=a=>a[rnd(a.length)];
 const GAMES=[['🎲 Кубик',()=>'🎲 Выпало: '+(1+rnd(6))],['🪙 Монетка',()=>'🪙 '+pick(['Орёл','Решка'])],
  ['🔮 Шар ответов',()=>'🔮 '+pick(['Да, смело!','Скорее да','Звёзды пока молчат','Лучше подождать','Нет','Спроси после праздников'])],
  ['🎁 Подарок дня',()=>'🎁 Мне выпал подарок: '+pick(['мешок мандаринов','тёплый плед','удача на рейде','лишний выходной','верный союзник','гора оливье'])]];
 const CARDS=[['С Новым годом!','#0b2a4a','#123f63','🎄'],['С наступающим!','#3b0d1e','#7a1f2f','🎅'],['Счастья и удачи!','#0d3b2e','#14604a','🎁'],
  ['Тепла и уюта','#2a1a46','#4d2f6e','⛄'],['С Рождеством!','#101b3d','#2c3f7a','⭐'],['Альянс, с праздником!','#241c12','#5a4321','🛡️']];
 const draw=(c,[title,a,b,icon],size)=>{c.width=c.height=size;const x=c.getContext('2d'),u=size/800;x.scale(u,u);
  const g=x.createLinearGradient(0,0,0,800);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,800,800);
  for(let i=0;i<140;i++){x.fillStyle=`rgba(255,255,255,${.25+(i%7)/12})`;x.beginPath();x.arc((i*277)%800,(i*431)%800,1.5+(i%5),0,6.29);x.fill();}
  const h=x.createRadialGradient(400,340,20,400,340,300);h.addColorStop(0,'rgba(255,214,120,.55)');h.addColorStop(1,'rgba(255,214,120,0)');x.fillStyle=h;x.fillRect(0,0,800,800);
  ['#ff5d6c','#ffd35c','#4fe3a1','#63bdff'].forEach((col,k)=>{for(let i=k;i<20;i+=4){const px=20+i*40,py=50+Math.sin(i/19*3.14)*40;x.shadowColor=x.fillStyle=col;x.shadowBlur=24;x.beginPath();x.arc(px,py,11,0,6.29);x.fill();}});
  x.shadowBlur=0;x.textAlign='center';x.textBaseline='middle';x.font='270px sans-serif';x.fillStyle='#fff';x.fillText(icon,400,350);
  x.shadowColor='#ffcf6e';x.shadowBlur=28;x.fillStyle='#fff6dd';let f=76;do{x.font=`700 ${f}px sans-serif`;f-=2;}while(x.measureText(title).width>720);x.fillText(title,400,610);
  x.shadowBlur=0;x.font='600 30px sans-serif';x.fillStyle='#ffffffb0';x.fillText('РУБЕЖ · 2027',400,725);return c;};
 const sendCard=(photoButton,card)=>{draw(d.createElement('canvas'),card,800).toBlob(blob=>{if(!blob)return;photoButton.click();
   const dialog=$('rb-photo-dialog'),input=$('rb-photo-input');if(!dialog?.open||!input)return;
   const box=new DataTransfer();box.items.add(new File([blob],'otkrytka.png',{type:'image/png'}));input.files=box.files;input.dispatchEvent(new Event('change',{bubbles:true}));},'image/png');};
 const button=(label,fn,cls)=>{const x=d.createElement('button');x.type='button';x.textContent=label;if(cls)x.className=cls;x.addEventListener('click',fn);return x;};
 for(const[formId,bodyId,photoId,before]of[['dm-form','dm-body','dm-photo','dm-emoji'],['rb-g-compose','rb-g-body','rb-g-photo','rb-g-emoji'],['rb-sc-reply','rb-sc-reply-body',null,'rb-sc-reply-emoji']]){
  const form=$(formId),body=$(bodyId),anchor=$(before);if(!form||!body||!anchor)continue;
  const panel=d.createElement('div');panel.className='rb-fun';panel.hidden=true;
  const tabs=d.createElement('div');tabs.className='rb-fun-tabs';const content=d.createElement('div');content.className='rb-fun-content';panel.append(tabs,content);
  const toggle=button('',()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)show(0);},'ghost rb-fun-toggle');
  for(const[tag,value]of[['b','✨'],['span','Стикеры']]){const x=d.createElement(tag);x.textContent=value;toggle.append(x);}
  toggle.setAttribute('aria-label','Стикеры, открытки и игры');toggle.setAttribute('aria-expanded','false');
  const close=()=>{panel.hidden=true;toggle.setAttribute('aria-expanded','false');};
  /* в пустом поле — отправляем сразу, к начатому тексту — только добавляем */
  const say=text=>{if(body.disabled||body.readOnly)return;const empty=!body.value.trim();const next=empty?text:body.value+' '+text;
    if(body.maxLength>0&&next.length>body.maxLength)return;body.value=next;body.dispatchEvent(new Event('input',{bubbles:true}));close();
    const send=form.querySelector('button[type=submit],button.primary');if(empty&&send&&!send.disabled){form.requestSubmit(send);const s=STICKERS.find(s=>stickerText(s)===text);if(s)burst(form.closest('dialog')||d.body,s[0]);}};
  const sections=[['Стикеры',()=>STICKERS.map(s=>{const x=button('',()=>say(stickerText(s)),'rb-fun-sticker rb-st-'+s[2]);x.setAttribute('aria-label','Наклейка: '+s[1]);
    const i=d.createElement('b'),c=d.createElement('span');i.textContent=s[0];c.textContent=s[1];x.append(i,c);return x;})],
   ['Фразы',()=>PHRASES.map(s=>button(s,()=>say(s),'rb-fun-chip'))],
   ['Игры',()=>GAMES.map(([n,fn])=>button(n,()=>say(fn()),'rb-fun-chip'))]];
  const photo=photoId&&$(photoId);
  if(photo)sections.splice(1,0,['Открытки',()=>{const note=d.createElement('p');note.textContent='Отправляются как фото (до 10 фото в сутки).';
    return[...CARDS.map(card=>{const x=button('',()=>{close();sendCard(photo,card)},'rb-fun-card');x.setAttribute('aria-label','Открытка: '+card[0]);x.append(draw(d.createElement('canvas'),card,240));return x;}),note];}]);
  const show=i=>{[...tabs.querySelectorAll('button:not(.rb-fun-size)')].forEach((t,k)=>t.setAttribute('aria-pressed',String(k===i)));content.replaceChildren(...sections[i][1]());};
  sections.forEach(([name],i)=>tabs.append(button(name,()=>show(i))));
  anchor.before(toggle);form.prepend(panel);
  const resize=button('Аа',()=>{const sizes=['m','l','xl'],next=sizes[(sizes.indexOf(d.documentElement.dataset.rbChatSize||'m')+1)%3];d.documentElement.dataset.rbChatSize=next;try{localStorage.setItem('rubezh-chat-size-v1',next)}catch{}},'rb-fun-size');
  resize.setAttribute('aria-label','Размер текста сообщений');tabs.append(resize);
  form.addEventListener('submit',close);
 }
 /* сообщение из одних эмодзи показываем крупно */
 const ONLY=/^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\uFE0F|\u200D|\s)+$/u,seg=window.Intl?.Segmenter&&new Intl.Segmenter();
 const mark=host=>{for(const p of host.querySelectorAll('.dm-body,.rb-g-message p,.rb-sc-bubble>p')){const t=p.textContent.trim();
   const s=STICKERS.find(s=>stickerText(s)===t);
   p.classList.toggle('rb-sticker',!!s);if(s){p.dataset.icon=s[0];p.dataset.caption=s[1];p.dataset.tone=s[2];}
   p.classList.toggle('rb-bigemoji',!s&&!!seg&&ONLY.test(t)&&[...seg.segment(t)].filter(s=>s.segment.trim()).length<=3);}};
 for(const id of['dm-list','rb-g-history','rb-sc-history']){const host=$(id);if(host){new MutationObserver(()=>mark(host)).observe(host,{childList:true,subtree:true,characterData:true});mark(host);}}
})();
/* фото в переписке показываются сразу; по нажатию открывается штатный просмотр */
(()=>{'use strict';
 const cache=new Map(),waiting=new WeakMap();
 const show=(card,button,data)=>{if(!card.isConnected||card.querySelector('.rb-inline-photo'))return;
  const frame=document.createElement('button'),img=document.createElement('img');frame.type='button';frame.className='rb-inline-photo';frame.setAttribute('aria-label','Открыть фото');
  img.src=data.image;img.alt=data.caption||'Фото';frame.append(img);if(data.caption){const c=document.createElement('span');c.textContent=data.caption;frame.append(c);}
  frame.addEventListener('click',()=>button.click());
  const history=card.parentElement,bottom=history&&history.scrollHeight-history.scrollTop-history.clientHeight<120;
  img.addEventListener('load',()=>{if(bottom)history.scrollTop=history.scrollHeight;},{once:true});
  button.before(frame);card.classList.add('rb-has-photo');};
 const load=async card=>{const job=waiting.get(card);if(!job)return;waiting.delete(card);
  try{const snap=await job.read(job.ref);const p=snap.exists()&&snap.data();
   if(!p||!job.good(p.image)){cache.delete(job.ref.path);card.querySelector('.rb-inline-photo')?.remove();card.classList.remove('rb-has-photo');return;}
   const data={image:p.image,caption:typeof p.caption==='string'?p.caption.slice(0,240):'',at:Date.now()};
   cache.set(job.ref.path,data);if(cache.size>40)cache.delete(cache.keys().next().value);show(card,job.button,data);
  }catch{/* остаётся штатная кнопка «Открыть фото» */}};
 const near=new IntersectionObserver(list=>{for(const e of list)if(e.isIntersecting){near.unobserve(e.target);load(e.target);}},{rootMargin:'300px'});
 window.rbInlinePhoto=(card,button,ref,read,good)=>queueMicrotask(()=>{const hit=cache.get(ref.path);
  if(hit){show(card,button,hit);if(Date.now()-hit.at<60000)return;}
  waiting.set(card,{button,ref,read,good});near.observe(card);});
})();
