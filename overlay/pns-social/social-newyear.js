/* Новогоднее оформление: снег, гирлянда, свечение. Само выключается 15.01.2027. */
(()=>{'use strict';
 const n=new Date();if(n>=new Date(2027,0,15))return;
 const d=document,root=d.documentElement,KEY='rubezh-newyear-v1';
 let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch{}
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 const canvas=d.createElement('canvas');canvas.id='rb-ny-snow';canvas.setAttribute('aria-hidden','true');
 const garland=d.createElement('div');garland.id='rb-ny-garland';garland.setAttribute('aria-hidden','true');
 for(let i=0;i<24;i++)garland.append(d.createElement('i'));
 const button=d.createElement('button');button.type='button';button.id='rb-ny-toggle';button.className='ghost';button.textContent='❄';button.setAttribute('aria-label','Снег и огни');
 const ctx=canvas.getContext('2d');let flakes=[],frame=0,last=0;
 const make=(y)=>({x:Math.random()*innerWidth,y:y??-10,r:.7+Math.random()*1.8,v:18+Math.random()*34,p:Math.random()*6.28});
 const size=()=>{const k=Math.min(devicePixelRatio||1,2);canvas.width=innerWidth*k;canvas.height=innerHeight*k;ctx.setTransform(k,0,0,k,0,0);
   const count=Math.min(90,Math.round(innerWidth/8));flakes=Array.from({length:count},()=>make(Math.random()*innerHeight));};
 const draw=t=>{const dt=Math.min(.05,(t-last)/1000||0);last=t;ctx.clearRect(0,0,innerWidth,innerHeight);
   for(const f of flakes){f.y+=f.v*dt;f.p+=dt;f.x+=Math.sin(f.p)*12*dt;if(f.y>innerHeight+10)Object.assign(f,make());
     ctx.fillStyle='rgba(225,242,255,.16)';ctx.beginPath();ctx.arc(f.x,f.y,f.r*2.4,0,6.29);ctx.fill();
     ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,6.29);ctx.fill();}
   frame=requestAnimationFrame(draw);};
 const apply=()=>{cancelAnimationFrame(frame);root.classList.toggle('rb-ny',on);button.setAttribute('aria-pressed',String(on));
   canvas.hidden=!on||calm.matches;garland.hidden=!on;
   if(!canvas.hidden){size();last=performance.now();frame=requestAnimationFrame(draw);}};
 button.addEventListener('click',()=>{on=!on;try{localStorage.setItem(KEY,on?'on':'off')}catch{}apply();});
 addEventListener('resize',()=>{if(!canvas.hidden&&Math.abs(canvas.clientWidth-parseFloat(canvas.width)/Math.min(devicePixelRatio||1,2))>1)size();});
 calm.addEventListener('change',apply);
 d.body.append(canvas);
 (d.querySelector('.topbar .toplinks')||d.body).prepend(button);
 (d.querySelector('.topbar')||d.body).append(garland);
 apply();
})();
