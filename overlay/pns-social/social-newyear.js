/* Новогоднее оформление: снег, гирлянда, свечение. Сезон: 1 декабря — 14 января. */
(()=>{'use strict';
 const now=new Date(),month=now.getMonth();
 document.documentElement.dataset.rbSeasonYear=String(now.getFullYear());
 if(month!==11&&!(month===0&&now.getDate()<=14))return;
 const d=document,root=d.documentElement,KEY='rubezh-newyear-v1';
 /* В классической светлой теме эффект выключен по умолчанию, но остаётся доступной кнопкой. */
 let on=!root.classList.contains('rb-classic-vk');
 try{const saved=localStorage.getItem(KEY);if(saved)on=saved!=='off';}catch{}
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 const canvas=d.createElement('canvas');canvas.id='rb-ny-snow';canvas.setAttribute('aria-hidden','true');
 const garland=d.createElement('div');garland.id='rb-ny-garland';garland.setAttribute('aria-hidden','true');
 for(let i=0;i<24;i++)garland.append(d.createElement('i'));
 const button=d.createElement('button');button.type='button';button.id='rb-ny-toggle';button.className='ghost';button.textContent='❄';button.setAttribute('aria-label','Снег и огни');
 const ctx=canvas.getContext('2d');let flakes=[],frame=0,last=0;
 const make=(y)=>({x:Math.random()*innerWidth,y:y??-10,r:.7+Math.random()*1.8,v:18+Math.random()*34,p:Math.random()*6.28});
 const size=()=>{const k=Math.min(devicePixelRatio||1,2);canvas.width=innerWidth*k;canvas.height=innerHeight*k;ctx.setTransform(k,0,0,k,0,0);
   const count=Math.min(90,Math.round(innerWidth/8));flakes=Array.from({length:count},()=>make(Math.random()*innerHeight));};
 const draw=t=>{frame=0;if(d.hidden)return;const dt=Math.min(.05,(t-last)/1000||0);last=t;ctx.clearRect(0,0,innerWidth,innerHeight);
   for(const f of flakes){f.y+=f.v*dt;f.p+=dt;f.x+=Math.sin(f.p)*12*dt;if(f.y>innerHeight+10)Object.assign(f,make());
     ctx.fillStyle='rgba(225,242,255,.16)';ctx.beginPath();ctx.arc(f.x,f.y,f.r*2.4,0,6.29);ctx.fill();
     ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,6.29);ctx.fill();}
   frame=requestAnimationFrame(draw);};
 const apply=()=>{cancelAnimationFrame(frame);frame=0;root.classList.toggle('rb-ny',on);button.setAttribute('aria-pressed',String(on));
   canvas.hidden=!on||calm.matches||d.hidden;garland.hidden=!on||d.hidden;
   if(!canvas.hidden){size();last=performance.now();frame=requestAnimationFrame(draw);}};
 button.addEventListener('click',()=>{on=!on;try{localStorage.setItem(KEY,on?'on':'off')}catch{}apply();});
 addEventListener('resize',()=>{if(!canvas.hidden&&Math.abs(canvas.clientWidth-parseFloat(canvas.width)/Math.min(devicePixelRatio||1,2))>1)size();});
 calm.addEventListener('change',apply);
 d.addEventListener('visibilitychange',apply);
 d.body.append(canvas);
 (d.querySelector('.topbar .toplinks')||d.body).prepend(button);
 (d.querySelector('.topbar')||d.body).append(garland);
 apply();
})();
