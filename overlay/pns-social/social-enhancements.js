/* Original Rubezh progressive enhancements. Native forms and data stay untouched. */
(()=>{'use strict';
 const d=document,root=d.documentElement,body=d.body;
 if(!body)return;
 root.classList.add('rb-enhanced');
 const $=(selector,scope=d)=>scope.querySelector(selector),$$=(selector,scope=d)=>[...scope.querySelectorAll(selector)];
 const mq=(query,fallback)=>typeof globalThis.matchMedia==='function'?globalThis.matchMedia(query):{matches:fallback,addEventListener(){}};
 const onMedia=(query,fn)=>{if(typeof query.addEventListener==='function')query.addEventListener('change',fn);else query.addListener?.(fn);};
 const reduced=mq('(prefers-reduced-motion: reduce)',false),mobile=mq('(max-width: 700px)',false);
 const t=(ru,en)=>root.lang.toLowerCase().startsWith('en')?en:ru;
 const visible=el=>{
  if(!el?.isConnected||el.closest('[hidden],dialog:not([open])'))return false;
  for(let node=el;node&&node.nodeType===1;node=node.parentElement){
   if(node.hidden||node.getAttribute('aria-hidden')==='true')return false;
   try{if(getComputedStyle(node).display==='none')return false;}catch{}
  }
  return true;
 };
 const focusableSelector='a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])';
 const focusables=scope=>$$(focusableSelector,scope).filter(el=>el.tabIndex>=0&&visible(el));
 const focus=el=>{if(!el)return;try{el.focus({preventScroll:true});}catch{try{el.focus();}catch{}}};

 /* Polite and assertive live regions are shared by all enhancements. */
 const liveRegion=(id,assertive)=>{
  let el=d.getElementById(id);
  if(!el){el=d.createElement('div');el.id=id;el.className='rb-sr-only';body.append(el);}
  el.setAttribute('role',assertive?'alert':'status');el.setAttribute('aria-live',assertive?'assertive':'polite');el.setAttribute('aria-atomic','true');return el;
 };
 const polite=liveRegion('rb-a11y-status',false),assertive=liveRegion('rb-a11y-alert',true),announceTokens=new WeakMap();
 const announce=(message,urgent=false)=>{
  const el=urgent?assertive:polite,text=String(message||'').trim().slice(0,600);if(!text)return;
  const token=(announceTokens.get(el)||0)+1;announceTokens.set(el,token);el.textContent='';
  setTimeout(()=>{if(announceTokens.get(el)===token)el.textContent=text;},30);
 };
 window.rbAnnounce=announce;

 /* Dialog focus management: no focus escapes a modal, and focus returns on close. */
 const managedDialogs=new Set(),dialogReturns=new WeakMap();let dialogSerial=0;
 const modalSelector='dialog[open],[role="dialog"][aria-modal="true"]';
 const isModal=dialog=>{
  if(!visible(dialog))return false;
  if(dialog.matches('[role="dialog"][aria-modal="true"]'))return true;
  try{return dialog.matches(':modal');}catch{return dialog.tagName==='DIALOG';}
 };
 const openDialogs=()=>$$(modalSelector).filter(isModal);
 const ensureDialogLabel=dialog=>{
  if(dialog.hasAttribute('aria-label')||dialog.hasAttribute('aria-labelledby'))return;
  const title=dialog.querySelector('h1,h2,h3,[data-rb-dialog-title]');
  if(title){if(!title.id)title.id=`rb-dialog-title-${++dialogSerial}`;dialog.setAttribute('aria-labelledby',title.id);}
  else dialog.setAttribute('aria-label',t('Диалог','Dialog'));
 };
 const syncDialogs=()=>{
  const open=new Set(openDialogs());
  for(const dialog of open){
   ensureDialogLabel(dialog);
   if(!dialogReturns.has(dialog)){
    dialogReturns.set(dialog,d.activeElement);
    if(!dialog.contains(d.activeElement)){const target=focusables(dialog)[0]||dialog;if(!dialog.hasAttribute('tabindex')&&target===dialog)dialog.tabIndex=-1;focus(target);}
   }
   managedDialogs.add(dialog);
  }
  for(const dialog of [...managedDialogs])if(!open.has(dialog)){
   managedDialogs.delete(dialog);const returnTo=dialogReturns.get(dialog);dialogReturns.delete(dialog);
   if(returnTo?.isConnected&&visible(returnTo))focus(returnTo);
  }
 };
 d.addEventListener('keydown',event=>{
  if(event.key!=='Tab'||event.defaultPrevented)return;
  const dialog=openDialogs().find(item=>item.contains(d.activeElement))||openDialogs()[0];if(!dialog)return;
  const items=focusables(dialog);
  if(!items.length){event.preventDefault();if(!dialog.hasAttribute('tabindex'))dialog.tabIndex=-1;focus(dialog);return;}
  const first=items[0],last=items.at(-1),inside=dialog.contains(d.activeElement);
  if(!inside||(event.shiftKey&&(d.activeElement===first||d.activeElement===dialog))||(!event.shiftKey&&d.activeElement===last)){
   event.preventDefault();focus(event.shiftKey?last:first);
  }
 },true);

 /* Roving keyboard navigation for messages and compact toolbars. */
 const messageSelector='.dm-card,.rb-g-message,.rb-sc-bubble';
 const messageLists=new Set();
 const enhanceMessages=()=>{
  for(const card of $$(messageSelector)){
   if(!card.hasAttribute('tabindex'))card.tabIndex=-1;
   messageLists.add(card.parentElement);
  }
  for(const list of messageLists){
   if(!list?.isConnected){messageLists.delete(list);continue;}
   const cards=$$(messageSelector,list).filter(card=>card.parentElement===list);
   if(cards.length&&!cards.some(card=>card.tabIndex===0))cards[0].tabIndex=0;
  }
 };
 const moveMessage=(card,key)=>{
  const list=card.parentElement,cards=$$(messageSelector,list).filter(item=>item.parentElement===list&&visible(item)),index=cards.indexOf(card);if(index<0)return;
  let next=index;
  if(key==='ArrowDown')next=Math.min(cards.length-1,index+1);else if(key==='ArrowUp')next=Math.max(0,index-1);else if(key==='Home')next=0;else if(key==='End')next=cards.length-1;
  if(next===index)return;
  cards.forEach(item=>item.tabIndex=item===cards[next]?0:-1);focus(cards[next]);
 };
 const panelButtons=panel=>$$('button:not([disabled]),a[href],[tabindex="0"]',panel).filter(el=>el.tabIndex>=0&&visible(el));
 const movePanel=(panel,key)=>{
  const items=panelButtons(panel),index=items.indexOf(d.activeElement);if(!items.length)return;
  let next=index<0?0:index;
  if(key==='ArrowRight'||key==='ArrowDown')next=(index+1+items.length)%items.length;else if(key==='ArrowLeft'||key==='ArrowUp')next=(index-1+items.length)%items.length;else if(key==='Home')next=0;else if(key==='End')next=items.length-1;
  focus(items[next]);
 };
 d.addEventListener('keydown',event=>{
  if(event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.isComposing)return;
  const target=event.target;
  if(!target?.matches?.('input,textarea,select,[contenteditable="true"]')){
   const card=target.closest?.(messageSelector);
   if(card&&['ArrowDown','ArrowUp','Home','End'].includes(event.key)&&(!target.closest('button,a,summary')||target===card)){
    event.preventDefault();moveMessage(card,event.key);return;
   }
   const panel=target.closest?.('.rb-fun-tabs,.rb-fun-content,.rb-tray,[role="menu"],.rb-dm-reaction-menu,.rb-g-reaction-menu,.rb-sc-copy-menu');
   if(panel&&['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Home','End'].includes(event.key)){event.preventDefault();movePanel(panel,event.key);}
  }
 });
 d.addEventListener('focusin',event=>{
  const card=event.target.closest?.(messageSelector);if(!card)return;
  const list=card.parentElement;for(const item of $$(messageSelector,list))if(item.parentElement===list)item.tabIndex=item===card?0:-1;
 });

 /* Search: enhance native controls, with a local fallback only when no native search exists. */
 const searchSelector='input[type="search"],input[data-rb-search],#people-search,#feed-search,#feed-query,#friends-search,#saved-search,#thread-search,input[placeholder*="поиск" i],input[placeholder*="search" i]';
 const enhancedSearches=new WeakSet(),searchUpdates=new WeakMap(),localHosts=new WeakMap(),localEmpty=new WeakMap();
 const searchScope=input=>input.closest('[id^="screen-"]')||input.closest('form')||input.parentElement;
 const cardsFor=scope=>{
  if(!scope)return[];
  const id=scope.id||'';
  const selector=id==='screen-feed'?'.post':id==='screen-people'?'.people-card':id==='screen-friends'?'.friend-card,.people-card':id==='screen-bookmarks'?'.post':id==='screen-activity'?'.activity-item':'.post,.people-card,.thread-row,.activity-item,.friend-card';
  return $$(selector,scope).filter(card=>!card.closest('.rb-feed-more'));
 };
 const clearSearch=(input,returnFocus=true)=>{
  input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));if(returnFocus)focus(input);
 };
 const enhanceSearch=input=>{
  if(enhancedSearches.has(input))return;enhancedSearches.add(input);
  if(!input.hasAttribute('aria-label'))input.setAttribute('aria-label',input.placeholder||t('Поиск','Search'));
  const clear=d.createElement('button');clear.type='button';clear.className='rb-search-clear';clear.textContent='×';clear.setAttribute('aria-label',t('Очистить поиск','Clear search'));clear.hidden=true;
  const count=d.createElement('span');count.className='rb-search-count';count.dataset.rbEnhancedStatus='true';count.setAttribute('role','status');count.hidden=true;
  input.insertAdjacentElement('afterend',clear);clear.insertAdjacentElement('afterend',count);
  const update=()=>{
   const query=input.value.trim(),cards=cardsFor(searchScope(input)),shown=cards.filter(card=>!card.hidden&&!card.closest('[hidden]')&&!card.classList.contains('rb-local-filtered'));
   const clearHidden=!query,countHidden=!query||!cards.length,empty=!!query&&cards.length>0&&!shown.length,text=query?(shown.length?`${shown.length} / ${cards.length}`:t('Совпадений нет','No matches')):'';
   if(clear.hidden!==clearHidden)clear.hidden=clearHidden;if(count.hidden!==countHidden)count.hidden=countHidden;if(count.classList.contains('is-empty')!==empty)count.classList.toggle('is-empty',empty);if(count.textContent!==text)count.textContent=text;
  };
  clear.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();clearSearch(input);});
  searchUpdates.set(input,update);
  input.addEventListener('input',()=>{if(input.dataset.rbLocalSearch)applyLocalFilter(input);update();});input.addEventListener('search',update);
  input.addEventListener('keydown',event=>{if(event.key==='Escape'&&input.value){event.preventDefault();event.stopPropagation();clearSearch(input);}});
  update();
 };
 const applyLocalFilter=input=>{
  const host=localHosts.get(input);if(!host)return;const query=input.value.trim().toLocaleLowerCase(),cards=$$('.post,.people-card,.thread-row,.activity-item,.friend-card',host);
  for(const card of cards){card.classList.toggle('rb-local-filtered',!!query&&!card.textContent.toLocaleLowerCase().includes(query));}
  let empty=localEmpty.get(input);if(!empty?.isConnected){empty=d.createElement('p');empty.className='rb-local-empty';empty.dataset.rbEnhancedStatus='true';empty.setAttribute('role','status');empty.textContent=t('Совпадений нет. Измени запрос или сбрось фильтр.','No matches. Change the query or reset the filter.');host.after(empty);localEmpty.set(input,empty);}
  const hasMatches=cards.some(card=>!card.hidden&&!card.closest('[hidden]')&&!card.classList.contains('rb-local-filtered'));const hidden=!query||hasMatches;if(empty.hidden!==hidden)empty.hidden=hidden;
 };
 const ensureLocalFilters=()=>{
  for(const scope of $$('#screen-feed,#screen-people,#screen-friends,#screen-bookmarks')){
   if(scope.dataset.rbLocalFilterDone)continue;
   if($$(searchSelector,scope).length){scope.dataset.rbLocalFilterDone='native';continue;}
   const host=scope.querySelector('.people-grid,.cards,#feed-results,.thread-list')||scope;if(!host||host.dataset.rbLocalFilterHost)continue;
   const input=d.createElement('input');input.type='search';input.className='rb-local-filter';input.dataset.rbSearch='true';input.dataset.rbLocalSearch='true';input.placeholder=t('Фильтр по загруженным','Filter loaded items');input.setAttribute('aria-label',input.placeholder);
   host.dataset.rbLocalFilterHost='true';localHosts.set(input,host);host.before(input);scope.dataset.rbLocalFilterDone='ready';
   input.addEventListener('input',()=>{applyLocalFilter(input);searchUpdates.get(input)?.();});input.addEventListener('keydown',event=>{if(event.key==='Enter')event.preventDefault();});enhanceSearch(input);
  }
 };
 const enhanceSearches=()=>{for(const input of $$(searchSelector))if(visible(input)){enhanceSearch(input);if(input.dataset.rbLocalSearch)applyLocalFilter(input);searchUpdates.get(input)?.();}ensureLocalFilters();};
 const enhanceFilterReset=()=>{
  for(const panel of $$('.feed-filter')){
   if(panel.querySelector('.rb-filter-reset'))continue;
   const button=d.createElement('button');button.type='button';button.className='rb-filter-reset ghost';button.textContent=t('Сбросить','Reset');
   button.addEventListener('click',()=>{
    const scope=panel.closest('#screen-feed')||panel;
    for(const input of $$(searchSelector,scope))if(visible(input)&&input.value)clearSearch(input,false);
    for(const control of $$( 'input[type="checkbox"],input[type="radio"],select',panel)){
     if(control.matches('input'))control.checked=control.defaultChecked;
     else if(control.multiple)for(const option of control.options)option.selected=option.defaultSelected;
     else{const options=[...control.options],selected=options.findIndex(option=>option.defaultSelected);control.selectedIndex=selected<0?0:selected;}
     control.dispatchEvent(new Event('change',{bubbles:true}));
    }
    announce(t('Фильтры сброшены.','Filters reset.'));
   });
   panel.append(button);
  }
 };
 d.addEventListener('keydown',event=>{
  if(event.key!=='/'||event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey||event.target?.matches?.('input,textarea,select,[contenteditable="true"]'))return;
  const input=$$(searchSelector).find(visible);if(input){event.preventDefault();focus(input);input.select?.();}
 });

 /* Local media previews and non-destructive format checks. */
 const enhancedFiles=new WeakSet(),previewBoxes=new WeakMap(),previewUrls=new WeakMap(),mediaStatuses=new WeakMap();
 const nativePreview=/(^rb-photo-input$|^rb-wall-photo-file$|^photo-file$|video|voice)/i;
 const revokePreview=input=>{for(const url of previewUrls.get(input)||[])try{URL.revokeObjectURL(url);}catch{}previewUrls.set(input,[]);};
 const fileError=(input,file)=>{
  if(!file)return'';if(file.size<=0)return t('Файл пуст.','The file is empty.');
  const accepted=(input.accept||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);if(!accepted.length)return'';
  const mime=(file.type||'').toLowerCase(),name=(file.name||'').toLowerCase(),extension=name.includes('.')?'.'+name.split('.').pop():'';
  const ok=accepted.some(rule=>rule.startsWith('.')?extension===rule:rule.endsWith('/*')?mime.startsWith(rule.slice(0,-1)):mime===rule);
  return ok?'':t(`Формат не поддерживается. Выбери: ${input.accept}.`,`Unsupported format. Choose: ${input.accept}.`);
 };
 const mediaStatus=(input,owner)=>{
  let status=mediaStatuses.get(input);if(status?.isConnected)return status;
  status=d.createElement('p');status.className='rb-media-status';status.dataset.rbEnhancedStatus='true';status.setAttribute('role','status');status.hidden=true;owner.append(status);mediaStatuses.set(input,status);return status;
 };
 const clearPreview=input=>{
  revokePreview(input);const box=previewBoxes.get(input);if(box?.isConnected){box.replaceChildren();box.hidden=true;box.classList.remove('has-error');}
  const status=mediaStatuses.get(input);if(status?.isConnected){if(!status.hidden)status.hidden=true;if(status.textContent)status.textContent='';clearRetry(status);}
 };
 const renderPreview=input=>{
  clearPreview(input);const box=previewBoxes.get(input);if(!box?.isConnected||!visible(input))return;
  const files=[...input.files||[]],error=files.map(file=>fileError(input,file)).find(Boolean)||'';
  box.hidden=!files.length;box.classList.toggle('has-error',!!error);
  for(const file of files){
   const item=d.createElement('div'),type=(file.type||'').toLowerCase();item.className='rb-media-item';
   const canPreview=type.startsWith('image/')&&!fileError(input,file)&&typeof URL.createObjectURL==='function';let url='';
   if(canPreview)try{url=URL.createObjectURL(file);}catch{url='';}
   if(url){const urls=previewUrls.get(input)||[];urls.push(url);previewUrls.set(input,urls);const image=d.createElement('img');image.src=url;image.alt=file.name;image.loading='lazy';image.decoding='async';image.addEventListener('error',()=>item.classList.add('has-error'),{once:true});item.append(image);}
   else{const icon=d.createElement('span');icon.className='rb-media-file-icon';icon.setAttribute('aria-hidden','true');icon.textContent=type.startsWith('video/')?'🎬':type.startsWith('audio/')?'🎧':'📄';item.append(icon);}
   const meta=d.createElement('span');meta.className='rb-media-meta';meta.textContent=`${file.name} · ${Math.max(1,Math.round(file.size/1024))} КБ`;item.append(meta);box.append(item);
  }
  const status=mediaStatuses.get(input);if(status){const hidden=!error;if(status.hidden!==hidden)status.hidden=hidden;if(status.textContent!==error)status.textContent=error;if(error){announce(error,true);ensureRetry(status);}else clearRetry(status);}
 };
 const enhanceFile=input=>{
  if(enhancedFiles.has(input))return;enhancedFiles.add(input);
  const owner=input.closest('form')||input.closest('dialog')||input.parentElement;if(!owner)return;
  if(nativePreview.test(input.id)||owner.querySelector('.photo-draft,.rb-wall-photo-compose'))return;
  const box=d.createElement('div');box.className='rb-media-preview';box.hidden=true;previewBoxes.set(input,box);owner.append(box);mediaStatus(input,owner);
  input.addEventListener('change',()=>renderPreview(input));
 };
 const enhanceMedia=()=>{for(const input of $$('input[type="file"]')){enhanceFile(input);const box=previewBoxes.get(input);if(box&&!box.hidden&&!visible(input))clearPreview(input);}};

 /* Images: useful alt text, async decoding and opt-in data-src lazy loading. */
 let lazyObserver=null;
 if(typeof IntersectionObserver==='function')lazyObserver=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){const image=entry.target,source=image.dataset.src;if(source){image.src=source;image.removeAttribute('data-src');}delete image.dataset.rbLazyObserved;lazyObserver.unobserve(image);}
 },{rootMargin:'300px'});
 const enhanceImages=()=>{
  for(const image of $$('#social img,dialog img')){
   if(!image.hasAttribute('alt')){const caption=image.closest('figure')?.querySelector('figcaption')?.textContent.trim()||image.dataset.caption||'';image.alt=caption;}
   if(!image.hasAttribute('decoding'))image.decoding='async';
   if(!image.hasAttribute('loading')&&!image.closest('.topbar,.rb-inline-photo,.rb-media-preview'))image.loading='lazy';
   const source=image.dataset.src;
   if(source&&!image.getAttribute('src')&&!image.dataset.rbLazyObserved){image.dataset.rbLazyObserved='true';if(lazyObserver)lazyObserver.observe(image);else{image.src=source;image.removeAttribute('data-src');delete image.dataset.rbLazyObserved;}}
  }
 };

 /* Status announcements, indeterminate progress and retry through native controls. */
 const errorPattern=/(не удалось|не подтвержд|ошибка|недоступн|неверно|неверный|проверь|слишком|недопустим|не поддерживается|файл пуст|unsupported format|file is empty|failed|error|unavailable|invalid)/i;
 const busyPattern=/(отправ|загруж|подготавл|сохраня|проверя|uploading|sending|preparing|loading|saving|checking)/i;
 const successPattern=/(отправлен|сохранён|сохранено|готово|опубликован|sent|saved|ready|published|success)/i;
 const statusSelector='[role="status"],[role="alert"],.activity-hint,.dm-send-status,#dm-send-check,#rb-g-status,#rb-photo-status,#rb-video-status,#rb-voice-status,#rb-wall-photo-status';
 const lastStatus=new WeakMap(),retryButtons=new WeakMap(),formStates=new WeakMap(),boundForms=new WeakSet();
 const statusText=el=>(el.textContent||'').replace(/\s+/g,' ').trim();
 const clearRetry=status=>{const button=retryButtons.get(status);button?.remove();retryButtons.delete(status);};
 /* Never guess which native button should resend a message or upload.
    Existing native confirmation/retry controls own those actions. The only
    extra retry we provide is an explicit re-selection of a local invalid file. */
 const ensureRetry=status=>{
  if(retryButtons.has(status)||!status.classList.contains('rb-media-status'))return;
  const owner=status.closest('form')||status.closest('dialog')||status.parentElement;
  const inputs=owner?$$('input[type="file"]',owner).filter(input=>mediaStatuses.get(input)===status):[];
  if(inputs.length!==1)return;
  const input=inputs[0],button=d.createElement('button');button.type='button';button.className='rb-retry ghost';button.textContent=t('Выбрать файл заново','Choose file again');
  button.addEventListener('click',()=>{if(!status.isConnected||!input.isConnected||input.disabled||!visible(status)||mediaStatuses.get(input)!==status||!statusText(status))return;input.click();});
  status.insertAdjacentElement('afterend',button);retryButtons.set(status,button);
 };
 const progressFor=form=>{
  let bar=form.querySelector('.rb-form-progress');
  if(!bar){bar=d.createElement('div');bar.className='rb-form-progress';bar.hidden=true;const track=d.createElement('div');track.className='rb-progress-track';track.setAttribute('role','progressbar');track.setAttribute('aria-label',t('Отправка','Sending'));track.setAttribute('aria-valuetext',t('Отправка выполняется','Sending in progress'));const fill=d.createElement('span');fill.className='rb-progress-fill';track.append(fill);bar.append(track);form.append(bar);}
  return bar;
 };
 /* Keep the native form's aria-busy untouched; this is only an auxiliary
    progress indicator. Native validation and confidentiality remain authoritative. */
 const setFormBusy=(form,busy)=>{
  if(!form?.isConnected)return;const state=formStates.get(form)||{};
  if((busy&&state.busy)||(!busy&&!state.busy&&!form.dataset.rbEnhanceBusy))return;
  if(busy){state.busy=true;form.dataset.rbEnhanceBusy='true';progressFor(form).hidden=false;clearTimeout(state.timer);state.timer=setTimeout(()=>setFormBusy(form,false),60000);}
  else{state.busy=false;delete form.dataset.rbEnhanceBusy;const bar=form.querySelector('.rb-form-progress');if(bar)bar.hidden=true;clearTimeout(state.timer);}
  formStates.set(form,state);
 };
 const syncForm=form=>{
  if(!form?.isConnected)return;const dialog=form.closest('dialog');
  if(dialog&&!dialog.hasAttribute('open')){setFormBusy(form,false);for(const status of $$(statusSelector,form))clearRetry(status);return;}
  const statuses=[];for(const status of $$(statusSelector,form)){if(visible(status))statuses.push(status);else clearRetry(status);}
  const texts=statuses.map(statusText),ownBusy=form.dataset.rbEnhanceBusy==='true';
  const nativeBusy=form.getAttribute('aria-busy')==='true';
  const hasError=texts.some(text=>errorPattern.test(text)),hasBusy=texts.some(text=>busyPattern.test(text)&&!successPattern.test(text)),hasSuccess=texts.some(text=>successPattern.test(text));
  if(hasError){setFormBusy(form,false);for(const status of statuses)if(errorPattern.test(statusText(status)))ensureRetry(status);}
  else if(hasBusy||nativeBusy)setFormBusy(form,true);
  else if(hasSuccess||!ownBusy||form.getAttribute('aria-busy')!=='true'){
   setFormBusy(form,false);for(const status of statuses)if(!errorPattern.test(statusText(status)))clearRetry(status);
  }
 };
 const bindForm=form=>{
  if(boundForms.has(form))return;boundForms.add(form);
  form.addEventListener('submit',()=>{setFormBusy(form,true);setTimeout(()=>syncForm(form),0);});
  form.addEventListener('reset',()=>setTimeout(()=>{setFormBusy(form,false);for(const input of $$('input[type="file"]',form))renderPreview(input);},0));
 };
 const enhanceForms=()=>{
  const forms=new Set($$('form'));for(const id of ['dm-form','rb-g-compose','rb-sc-reply','publish','rb-photo-form','photo-form','post-form','album-form','photo-album-form','rb-photo-dialog','rb-video-dialog','rb-voice-dialog']) {const form=d.getElementById(id);if(form)forms.add(form);}
  for(const form of forms){if(form.querySelector('input[type="file"],textarea')||/^(dm-form|rb-g-compose|rb-sc-reply|publish|rb-photo-form|photo-form|post-form|album-form|photo-album-form|rb-photo-dialog|rb-video-dialog|rb-voice-dialog)$/.test(form.id)){bindForm(form);syncForm(form);}}
 };
 d.addEventListener('click',event=>{
  const button=event.target.closest?.('button');if(!button||button.classList.contains('rb-retry'))return;
  if(!/send|отправ|загруз|publish|save|сохран/i.test(`${button.id} ${button.textContent}`))return;
  const owner=button.closest('#rb-photo-dialog,#rb-video-dialog,#rb-voice-dialog')||button.closest('form');if(!owner)return;
  const form=owner.matches('form')?owner:owner.querySelector('form')||owner;bindForm(form);setTimeout(()=>syncForm(form),0);
 });
 const scanStatuses=()=>{
  for(const status of $$(statusSelector)){
   if(status===polite||status===assertive||status.dataset.rbEnhancedStatus==='true')continue;if(!visible(status)){lastStatus.delete(status);clearRetry(status);continue;}const text=statusText(status);if(!text||text.length>600){lastStatus.set(status,text);continue;}if(lastStatus.get(status)===text)continue;lastStatus.set(status,text);
   if(errorPattern.test(text)){announce(text,true);ensureRetry(status);}else{clearRetry(status);if(busyPattern.test(text)||successPattern.test(text))announce(text);}
  }
 };

 /* The compact toggles must not scroll the composer between pointerdown and
    pointerup by stealing focus. Keyboard activation still uses native buttons. */
 d.addEventListener('mousedown',event=>{
  const toggle=event.target.closest?.('form.rb-composer > .rb-plus,form.rb-composer > .rb-fun-toggle');
  if(toggle&&!toggle.disabled&&event.button===0)event.preventDefault();
 },true);
 /* Mobile sheets share one backdrop and one close button per panel. */
 let backdrop=null,sheetOpen=false;
 const sheetPanels=()=>$$('.rb-fun,.rb-tray');
 const closeSheet=panel=>{
  const form=panel.closest('form');
  if(panel.classList.contains('rb-tray')){const plus=form?.querySelector('.rb-plus');if(plus&&form.classList.contains('rb-tray-open'))plus.click();else{form?.classList.remove('rb-tray-open');panel.setAttribute('aria-hidden','true');}}
  else{const toggle=form?.querySelector('.rb-fun-toggle');if(toggle?.getAttribute('aria-expanded')==='true')toggle.click();else{panel.hidden=true;toggle?.setAttribute('aria-expanded','false');}}
  syncSheets();
  const opener=form?.querySelector(panel.classList.contains('rb-tray')?'.rb-plus':'.rb-fun-toggle');
  if(opener&&visible(opener)&&!opener.disabled)focus(opener);
 };
 const ensureSheetChrome=panel=>{
  if(panel.querySelector('.rb-sheet-head'))return;const head=d.createElement('div');head.className='rb-sheet-head';const label=d.createElement('span');label.textContent=panel.classList.contains('rb-tray')?t('Вложения','Attachments'):t('Стикеры и игры','Stickers and games');const close=d.createElement('button');close.type='button';close.className='rb-sheet-close';close.textContent='×';close.setAttribute('aria-label',t('Закрыть панель','Close panel'));
  close.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();closeSheet(panel);});head.append(label,close);panel.prepend(head);
 };
 const openSheets=()=>mobile.matches?sheetPanels().filter(panel=>visible(panel)&&!panel.closest('[inert]')&&panel.getClientRects().length&&getComputedStyle(panel).visibility!=='hidden'&&(panel.classList.contains('rb-fun')?!panel.hidden:panel.closest('form')?.classList.contains('rb-tray-open'))):[];
 const syncSheets=()=>{
  for(const panel of sheetPanels()){
   ensureSheetChrome(panel);
   const form=panel.closest('form');
   if(form&&(!visible(form)||form.closest('[inert]')||getComputedStyle(form).visibility==='hidden')){
    if(panel.classList.contains('rb-fun')&&!panel.hidden){panel.hidden=true;form.querySelector('.rb-fun-toggle')?.setAttribute('aria-expanded','false');}
    if(panel.classList.contains('rb-tray')&&form.classList.contains('rb-tray-open')){form.classList.remove('rb-tray-open');panel.setAttribute('aria-hidden','true');form.querySelector('.rb-plus')?.setAttribute('aria-expanded','false');}
   }
  }
  const sheets=openSheets(),sheet=sheets[0];sheetOpen=!!sheet;
  if(!sheet){if(backdrop&&!backdrop.hidden)backdrop.hidden=true;root.classList.remove('rb-sheet-open');root.classList.remove('rb-nav-hidden');return;}
  if(!backdrop){backdrop=d.createElement('div');backdrop.className='rb-sheet-backdrop';backdrop.hidden=true;backdrop.setAttribute('aria-hidden','true');backdrop.addEventListener('pointerdown',event=>{event.preventDefault();event.stopPropagation();for(const panel of openSheets())closeSheet(panel);});}
  /* The sheet is inside a translated/isolated chat and composer. Keep
     backdrop inside the SAME stacking context so it cannot cover its sheet. */
  const host=sheet.closest('form');if(!host||!visible(host)){backdrop.hidden=true;return;}if(backdrop.parentElement!==host)host.append(backdrop);if(backdrop.hidden)backdrop.hidden=false;root.classList.add('rb-sheet-open');root.classList.remove('rb-nav-hidden');
 };

 /* Hide the mobile chat nav only while scrolling down; show it again on scroll up. */
 let lastScroll=scrollY,scrollTick=false;
 const syncNav=()=>{
  scrollTick=false;if(!mobile.matches||d.hidden||sheetOpen||!d.querySelector('#screen-messages:not([hidden])')){root.classList.remove('rb-nav-hidden');lastScroll=scrollY;return;}
  const delta=scrollY-lastScroll;if(Math.abs(delta)>12){root.classList.toggle('rb-nav-hidden',delta>0&&!d.activeElement?.matches?.('input,textarea'));lastScroll=scrollY;}
 };
 addEventListener('scroll',()=>{if(scrollTick)return;scrollTick=true;if(typeof requestAnimationFrame==='function')requestAnimationFrame(syncNav);else setTimeout(syncNav,16);},{passive:true});
 d.addEventListener('focusin',event=>{if(event.target.matches?.('input,textarea'))root.classList.remove('rb-nav-hidden');});

 /* One throttled observer covers dynamic dialogs, panels, searches and statuses. */
 const knownInputs=new Set();
 const trackInputs=()=>{for(const input of knownInputs)if(!input.isConnected){clearPreview(input);knownInputs.delete(input);}for(const input of $$('input[type="file"]'))knownInputs.add(input);};
 /* Keep an accepted-contact chat in the visible phone viewport, including
    keyboard resizing. Do not fetch history or acknowledge read receipts. */
 const contact=d.getElementById('rb-sc-chat'),contactHistory=d.getElementById('rb-sc-history');
 const contactOpen=()=>contact&&contactHistory&&visible(contact)&&!contact.closest('[inert]')&&contact.closest('details')?.open&&d.querySelector('#screen-messages:not([hidden])')&&!d.querySelector('#screen-messages:not([hidden]) #dm:not([hidden])');
 const syncContactViewport=()=>{
  if(!contact)return;
  if(!contactOpen()){contact.style.removeProperty('--rb-sc-vheight');contact.style.removeProperty('--rb-sc-vtop');return;}
  const vv=window.visualViewport,h=Math.max(1,Math.floor(vv?.height||innerHeight)),top=Math.max(0,Math.floor(vv?.offsetTop||0));
  const bottom=contactHistory.scrollHeight-contactHistory.scrollTop-contactHistory.clientHeight<50;
  if(contact.style.getPropertyValue('--rb-sc-vheight')!==h+'px')contact.style.setProperty('--rb-sc-vheight',h+'px');
  if(contact.style.getPropertyValue('--rb-sc-vtop')!==top+'px')contact.style.setProperty('--rb-sc-vtop',top+'px');
  if(bottom)requestAnimationFrame(()=>{if(contactOpen())contactHistory.scrollTop=contactHistory.scrollHeight;});
 };
 window.visualViewport?.addEventListener('resize',syncContactViewport);window.visualViewport?.addEventListener('scroll',syncContactViewport);
 addEventListener('resize',syncContactViewport,{passive:true});
 /* Short visible timestamps use the already rendered native datetime.
    Full original dates stay in the time element and its accessible tooltip. */
 const compactTimes=()=>{
  const locale=t('ru-RU','en-US');let fmt,fullFmt;try{fmt=new Intl.DateTimeFormat(locale,{hour:'2-digit',minute:'2-digit',hour12:false});fullFmt=new Intl.DateTimeFormat(locale,{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});}catch{return;}
  for(const time of $$('#dm-list .dm-card .rb-dm-message-footer time[datetime],#rb-g-history .rb-g-message .rb-g-message-footer time[datetime],#rb-sc-history .rb-sc-bubble time.rb-sc-message-time[datetime]')){
   const date=new Date(time.dateTime);if(!Number.isFinite(date.getTime()))continue;
   const value=fmt.format(date);if(time.dataset.rbClock!==value)time.dataset.rbClock=value;
   const full=fullFmt.format(date);
   if(!time.hasAttribute('title')||time.dataset.rbClockTitle===time.getAttribute('title')){if(time.title!==full)time.title=full;time.dataset.rbClockTitle=full;}
   if(!time.hasAttribute('aria-label')||time.dataset.rbClockLabel===time.getAttribute('aria-label')){if(time.getAttribute('aria-label')!==full)time.setAttribute('aria-label',full);time.dataset.rbClockLabel=full;}
  }
 };
 const syncAll=()=>{trackInputs();syncDialogs();enhanceMessages();enhanceSearches();enhanceFilterReset();enhanceMedia();enhanceImages();enhanceForms();scanStatuses();syncSheets();syncContactViewport();compactTimes();};
 let syncTimer=0;
 const scheduleSync=()=>{if(syncTimer||d.hidden)return;syncTimer=setTimeout(()=>{syncTimer=0;syncAll();},120);};
 const observer=new MutationObserver(scheduleSync);observer.observe(body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden','open','disabled','aria-busy']});
 observer.observe(root,{attributes:true,attributeFilter:['lang']});
 d.addEventListener('visibilitychange',()=>{if(!d.hidden)scheduleSync();});
 const onMotion=()=>root.classList.toggle('rb-reduced-motion',reduced.matches);onMedia(reduced,onMotion);onMedia(mobile,()=>{root.classList.remove('rb-nav-hidden');scheduleSync();});onMotion();
 /* Object URLs are revoked on pagehide and rebuilt if the page returns from bfcache. */
 addEventListener('pagehide',()=>{for(const input of knownInputs)clearPreview(input);});
 addEventListener('pageshow',scheduleSync);
 syncAll();scheduleSync();
})();
