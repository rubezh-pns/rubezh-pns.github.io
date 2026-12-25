/* Рубеж: светлая «классическая» тема. Строится из тёмных стилей сайта, поэтому переживает новые релизы. */
(()=>{'use strict';
 const d=document,root=d.documentElement,KEY='rubezh-light-theme-v1';
 const KEEP=/welcome-art|profile-hero|winter-bar|rb-japan|rb-winter-hero \.welcome-art/;
 const COLOR=/#[0-9a-f]{3,8}\b|rgba?\([^()]*\)/gi;
 const parse=c=>{if(c[0]==='#'){let h=c.slice(1);if(h.length<5)h=[...h].map(x=>x+x).join('');
   return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)).concat(h.length===8?parseInt(h.slice(6),16)/255:1);}
  const n=c.match(/[\d.]+%?/g);if(!n||n.length<3)return null;
  return n.slice(0,3).map(Number).concat(n[3]?(n[3].endsWith('%')?parseFloat(n[3])/100:+n[3]):1);};
 const flip=(c,kind)=>{const p=parse(c);if(!p)return c;const[r,g,b]=p.map(v=>v/255),a=p[3];
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,s=mx===mn?0:(mx-mn)/(1-Math.abs(2*l-1));
  let h=0;if(mx!==mn)h=60*(mx===r?((g-b)/(mx-mn)+6)%6:mx===g?(b-r)/(mx-mn)+2:(r-g)/(mx-mn)+4);
  let L=l,S=s;
  if(kind==='bg'){if(l<=.14){L=Math.min(1,.87+l);S=s*.5;}else if(l<.45){L=1.12-l;S=s*.6;}}
  else if(kind==='text'){if(l>.45)L=Math.max(.13,Math.min(s>.35?.34:.4,1-l));}
  else if(kind==='line'){if(l<.55){L=.92-l*.3;S=s*.5;}}
  else return c;
  return`hsl(${h.toFixed(0)} ${(S*100).toFixed(0)}% ${(L*100).toFixed(0)}% / ${a})`;};
 const kindOf=p=>/shadow/.test(p)?null:/^--/.test(p)?(/text|dim|accent|green|blue/.test(p)?'text':/line|border/.test(p)?'line':'bg'):
  /^(color|fill|stroke|caret-color|-webkit-text-fill-color)$/.test(p)?'text':/border|outline/.test(p)?'line':/^background/.test(p)?'bg':null;
 const DECL=/([-\w]+)\s*:\s*((?:url\((?:"[^"]*"|[^)]*)\)|"[^"]*"|[^;])+)/g;
 const convert=rules=>{let out='';for(const rule of rules){
   if(rule.selectorText!==undefined){if(KEEP.test(rule.selectorText))continue;let body='';
    for(const[,prop,value]of rule.style.cssText.matchAll(DECL)){const kind=kindOf(prop);if(!kind)continue;
     const next=value.replace(/(url\((?:"[^"]*"|[^)]*)\))|#[0-9a-f]{3,8}\b|rgba?\([^()]*\)/gi,(m,u)=>u?m:flip(m,kind));
     if(next!==value)body+=`${prop}:${next};`;}
    if(body)out+=`${rule.selectorText}{${body}}`;}
   else if(rule.media&&rule.cssRules){const inner=convert(rule.cssRules);if(inner)out+=`@media ${rule.media.mediaText}{${inner}}`;}
  }return out;};
 /* свои цвета: спокойная морская волна, белые карточки */
 const OWN=`:root{color-scheme:light;--bg:#eceef1;--panel:#fff;--text:#1c2329;--dim:#5c6972;--line:#d8dee3;--muted:#e8edf0;--accent:#1f6a70;--green:#1d7a52}
 body{background:#eceef1!important;color:var(--text)}
 .topbar{background:#2b6268!important;border:0!important}.topbar,.topbar *{color:#fff!important}
 button.primary,.rb-feed-scope button[aria-pressed=true]{background:#2b6268!important;border-color:#2b6268!important;color:#fff!important}
 .topbar #rb-light-toggle{background:transparent!important;border:1px solid #ffffff66!important;min-width:44px;min-height:40px;padding:0;margin-left:auto}
 ::placeholder{color:#6b7880!important;opacity:1}
 .panel,.card{border-radius:8px;box-shadow:0 1px 2px #1c23291a}
 #social-nav,#social #social-nav{background:#fff!important;border-color:#d8dee3!important}
 #social-nav .nav-button[aria-current=page]{background:#e3eff0!important;color:#17494e!important;border-color:transparent!important}
 .welcome-art,.profile-hero{--text:#f0f3f4;--dim:#d5dde1;--accent:#f6bf80;color:#f0f3f4}`;
 const style=d.createElement('style'),button=d.createElement('button');
 style.id='rb-light-theme';button.type='button';button.id='rb-light-toggle';button.className='ghost';
 let light=true;try{light=localStorage.getItem(KEY)!=='off';}catch{}
 let built=false;
 const build=()=>{let css='';for(const sheet of d.styleSheets){if(sheet.ownerNode===style)continue;try{css+=convert(sheet.cssRules);}catch{}}style.textContent=css+OWN;built=true;};
 const apply=()=>{if(light&&!built)build();d.body.append(style);style.disabled=!light;root.dataset.rbTheme=light?'light':'dark';button.textContent=light?'☾':'☀';button.setAttribute('aria-label',light?'Включить тёмную тему':'Включить светлую тему');};
 button.addEventListener('click',()=>{light=!light;apply();try{localStorage.setItem(KEY,light?'on':'off')}catch{}});
 (d.querySelector('.topbar .toplinks')||d.body).prepend(button);
 apply();
 addEventListener('load',()=>{built=false;apply();});
})();
