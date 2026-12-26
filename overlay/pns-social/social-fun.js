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
 const rnd=n=>{try{if(typeof globalThis.crypto?.getRandomValues==='function'){const a=new Uint32Array(1);globalThis.crypto.getRandomValues(a);return a[0]%n;}}catch{}return Math.floor(Math.random()*n);};
 const pick=a=>a[rnd(a.length)];
 const GAMES=[['🎲 Кубик',()=>'🎲 Выпало: '+(1+rnd(6))],['🪙 Монетка',()=>'🪙 '+pick(['Орёл','Решка'])],
  ['🔮 Шар ответов',()=>'🔮 '+pick(['Да, смело!','Скорее да','Звёзды пока молчат','Лучше подождать','Нет','Спроси после праздников'])],
  ['🎁 Подарок дня',()=>'🎁 Мне выпал подарок: '+pick(['мешок мандаринов','тёплый плед','удача на рейде','лишний выходной','верный союзник','гора оливье'])]];
 const cardYear=document.documentElement.dataset.rbSeasonYear||String(new Date().getFullYear());
 const CARDS=[['С Новым годом!','#0b2a4a','#123f63','🎄'],['С наступающим!','#3b0d1e','#7a1f2f','🎅'],['Счастья и удачи!','#0d3b2e','#14604a','🎁'],
  ['Тепла и уюта','#2a1a46','#4d2f6e','⛄'],['С Рождеством!','#101b3d','#2c3f7a','⭐'],['Альянс, с праздником!','#241c12','#5a4321','🛡️']];
 const draw=(c,[title,a,b,icon],size)=>{c.width=c.height=size;const x=c.getContext('2d'),u=size/800;x.scale(u,u);
  const g=x.createLinearGradient(0,0,0,800);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,800,800);
  for(let i=0;i<140;i++){x.fillStyle=`rgba(255,255,255,${.25+(i%7)/12})`;x.beginPath();x.arc((i*277)%800,(i*431)%800,1.5+(i%5),0,6.29);x.fill();}
  const h=x.createRadialGradient(400,340,20,400,340,300);h.addColorStop(0,'rgba(255,214,120,.55)');h.addColorStop(1,'rgba(255,214,120,0)');x.fillStyle=h;x.fillRect(0,0,800,800);
  ['#ff5d6c','#ffd35c','#4fe3a1','#63bdff'].forEach((col,k)=>{for(let i=k;i<20;i+=4){const px=20+i*40,py=50+Math.sin(i/19*3.14)*40;x.shadowColor=x.fillStyle=col;x.shadowBlur=24;x.beginPath();x.arc(px,py,11,0,6.29);x.fill();}});
  x.shadowBlur=0;x.textAlign='center';x.textBaseline='middle';x.font='270px sans-serif';x.fillStyle='#fff';x.fillText(icon,400,350);
  x.shadowColor='#ffcf6e';x.shadowBlur=28;x.fillStyle='#fff6dd';let f=76;do{x.font=`700 ${f}px sans-serif`;f-=2;}while(x.measureText(title).width>720);x.fillText(title,400,610);
  x.shadowBlur=0;x.font='600 30px sans-serif';x.fillStyle='#ffffffb0';x.fillText(`РУБЕЖ · ${cardYear}`,400,725);return c;};
 const sendCard=(photoButton,card)=>{draw(d.createElement('canvas'),card,800).toBlob(blob=>{if(!blob)return;photoButton.click();
   const dialog=$('rb-photo-dialog'),input=$('rb-photo-input');if(!dialog?.open||!input)return;
   try{if(typeof DataTransfer==='undefined'||typeof File==='undefined')return;const box=new DataTransfer();box.items.add(new File([blob],'otkrytka.png',{type:'image/png'}));input.files=box.files;input.dispatchEvent(new Event('change',{bubbles:true}));}catch{}},'image/png');};
 const button=(label,fn,cls)=>{const x=d.createElement('button');x.type='button';x.textContent=label;if(cls)x.className=cls;x.addEventListener('click',fn);return x;};
 const submit=form=>{const send=form.querySelector('button[type=submit],button.primary');if(!send||send.disabled)return false;
  if(typeof form.requestSubmit==='function'){try{form.requestSubmit(send);return true;}catch{}}
  send.click();return true;
 };
 for(const[formId,bodyId,photoId,before]of[['dm-form','dm-body','dm-photo','dm-emoji'],['rb-g-compose','rb-g-body','rb-g-photo','rb-g-emoji'],['rb-sc-reply','rb-sc-reply-body',null,'rb-sc-reply-emoji']]){
  const form=$(formId),body=$(bodyId),anchor=$(before);if(!form||!body||!anchor)continue;
  const panel=d.createElement('div');panel.className='rb-fun';panel.hidden=true;panel.id=formId+'-fun-panel';
  panel.setAttribute('role','group');panel.setAttribute('aria-label','Стикеры, открытки и игры');
  const tabs=d.createElement('div');tabs.className='rb-fun-tabs';const content=d.createElement('div');content.className='rb-fun-content';panel.append(tabs,content);
  const toggle=button('',()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)show(0);},'ghost rb-fun-toggle');
  for(const[tag,value]of[['b','✨'],['span','Стикеры']]){const x=d.createElement(tag);x.textContent=value;toggle.append(x);}
  toggle.setAttribute('aria-label','Стикеры, открытки и игры');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',panel.id);
  const close=()=>{panel.hidden=true;toggle.setAttribute('aria-expanded','false');};
  /* в пустом поле — отправляем сразу, к начатому тексту — только добавляем */
  const say=text=>{if(body.disabled||body.readOnly)return;const empty=!body.value.trim();const next=empty?text:body.value+' '+text;
    if(body.maxLength>0&&next.length>body.maxLength)return;body.value=next;body.dispatchEvent(new Event('input',{bubbles:true}));close();
    if(empty&&submit(form)){const s=STICKERS.find(s=>stickerText(s)===text);if(s)burst(form.closest('dialog')||d.body,s[0]);}};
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
  d.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();close();toggle.focus();}});
  d.addEventListener('pointerdown',e=>{if(!form.contains(e.target))close();});
 }
 /* сообщение из одних эмодзи показываем крупно */
 const ONLY=/^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\uFE0F|\u200D|\s)+$/u,seg=window.Intl?.Segmenter&&new Intl.Segmenter();
 const mark=host=>{for(const p of host.querySelectorAll('.dm-body,.rb-g-message p,.rb-sc-bubble>p')){const t=p.textContent.trim();
   const s=STICKERS.find(s=>stickerText(s)===t);
   p.classList.toggle('rb-sticker',!!s);if(s){p.dataset.icon=s[0];p.dataset.caption=s[1];p.dataset.tone=s[2];}
   let big=false;
   if(!s&&t&&seg&&ONLY.test(t)){
    const count=[...seg.segment(t)].filter(x=>x.segment.trim()).length;big=count>0&&count<=3;
   }
   p.classList.toggle('rb-bigemoji',big);}};
 const markHosts=()=>{for(const id of['dm-list','rb-g-history','rb-sc-history']){const host=$(id);if(host)mark(host);}};
 const markObserver=new MutationObserver(markHosts);
 for(const id of['dm-list','rb-g-history','rb-sc-history']){const host=$(id);if(host)markObserver.observe(host,{childList:true,subtree:true,characterData:true});}
 markHosts();
})();
/* Фото в переписке: каждый новый показ после штатной проверки доступа.
   Без кэша содержимого, без сохранения в storage, с отменой устаревших запросов. */
(()=>{'use strict';
 const jobs=new Map();let timer=null;
 const t=(ru,en)=>document.documentElement.lang.toLowerCase().startsWith('en')?en:ru;
 const inView=job=>{
  try{return job.card.isConnected&&job.button.isConnected&&job.card.contains(job.button)&&
   !job.card.closest('#social[hidden],#screen-messages[hidden],#dm[hidden],#rb-group-dialog:not([open])')&&job.allowed()===true}
  catch{return false}
 };
 const current=job=>jobs.get(job.card)===job&&inView(job);
 const stopTimer=()=>{if(!jobs.size&&timer!==null){clearInterval(timer);timer=null}};
 const drop=job=>{if(jobs.get(job.card)!==job)return;jobs.delete(job.card);near?.unobserve(job.card);
  const frame=job.frame;if(frame){frame.querySelector('img')?.removeAttribute('src');frame.remove()}
  job.card.classList.remove('rb-has-photo');stopTimer()};
 const sweep=()=>{for(const job of jobs.values())if(!inView(job))drop(job)};
 const show=(job,data)=>{
  if(!current(job))return;
  const frame=document.createElement('button'),img=document.createElement('img');frame.type='button';frame.className='rb-inline-photo';frame.setAttribute('aria-label',t('Открыть фото','Open photo'));
  img.alt=data.caption||t('Фото','Photo');frame.append(img);
  if(data.caption){const c=document.createElement('span');c.textContent=data.caption;frame.append(c);}
  const history=job.card.parentElement,bottom=history&&history.scrollHeight-history.scrollTop-history.clientHeight<120;
  frame.addEventListener('click',()=>{if(!current(job)){drop(job);return}job.button.click()});
  img.addEventListener('load',()=>{if(current(job)&&bottom&&history?.isConnected)history.scrollTop=history.scrollHeight;},{once:true});
  img.addEventListener('error',()=>drop(job),{once:true});
  job.frame=frame;job.button.before(frame);job.card.classList.add('rb-has-photo');img.src=data.image
 };
 const load=async job=>{
  if(!current(job)){drop(job);return}
  try{
   const snap=await job.read(job.ref);
   if(!current(job)){drop(job);return}
   const data=snap.exists()&&snap.data();
   if(!data||snap.metadata?.fromCache||snap.metadata?.hasPendingWrites||!job.good(data.image)){drop(job);return}
   show(job,{image:data.image,caption:typeof data.caption==='string'?data.caption.slice(0,240):''})
  }catch{drop(job)}
 };
 const near=typeof IntersectionObserver==='function'?new IntersectionObserver(list=>{for(const e of list)if(e.isIntersecting){
  near.unobserve(e.target);const job=jobs.get(e.target);if(job&&!job.started){job.started=true;load(job)}
 }},{rootMargin:'300px'}):null;
 const later=fn=>typeof queueMicrotask==='function'?queueMicrotask(fn):setTimeout(fn,0);
 window.rbInlinePhoto=(card,button,ref,read,good,allowed)=>later(()=>{
  if(!near||typeof allowed!=='function'||typeof read!=='function'||typeof good!=='function'||!ref||!card||!button)return;
  if(jobs.has(card))return;
  const job={card,button,ref,read,good,allowed,started:false,frame:null};
  if(!inView(job))return;
  jobs.set(card,job);near.observe(card);if(timer===null)timer=setInterval(sweep,400)
 });
 // Native viewer invokes this after removal or after a denied/unavailable read.
 window.rbInlinePhotoForget=ref=>{if(!ref)return;for(const job of jobs.values())if(job.ref.path===ref.path)drop(job)};
 const photoObserver=new MutationObserver(()=>{sweep();for(const job of jobs.values())if(job.frame){job.frame.setAttribute('aria-label',t('Открыть фото','Open photo'));const img=job.frame.querySelector('img');if(img&&!job.frame.querySelector('span'))img.alt=t('Фото','Photo')}});
 photoObserver.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','open']});
 photoObserver.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 window.addEventListener('pagehide',()=>{for(const job of jobs.values())drop(job)});
})();
