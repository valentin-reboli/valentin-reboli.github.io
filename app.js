const T=JSON.parse(document.getElementById('t').textContent),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];

// Hero: one line that becomes each project. Shape 0 is the logo, 1 to 4 follow the index.
const pen=$('.pen'),tip=$('.tip'),items=$$('.index li'),pause=$('.pause'),N=420;
const pts=T.shapes.map(([d])=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);const l=p.getTotalLength();return Array.from({length:N},(_,i)=>{const q=p.getPointAtLength(l*i/(N-1));return[q.x,q.y]})});
let at=0,cur=pts[0],width=T.shapes[0][1],frame,timer,playing=!still,seen=true;
const put=(d,w)=>{for(const p of[pen,tip]){p.setAttribute('d',d);p.style.strokeWidth=w}};
function become(n){if(n==at)return;at=n;items.forEach((l,i)=>l.classList.toggle('on',i==n-1));cancelAnimationFrame(frame);
 const from=cur,w0=width,to=pts[n],[d,w1]=T.shapes[n];tip.classList.remove('run');
 pen.style.animation='none';pen.style.strokeDasharray='none';
 if(still){cur=to;width=w1;put(d,w1);return}
 const t0=performance.now();(function step(now){const t=Math.min(1,Math.max(0,now-t0)/1000),k=t<.5?8*t**4:1-(-2*t+2)**4/2;
  cur=from.map((p,i)=>[p[0]+(to[i][0]-p[0])*k,p[1]+(to[i][1]-p[1])*k]);width=w0+(w1-w0)*k;
  if(t<1){put('M'+cur.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L'),width);frame=requestAnimationFrame(step)}else{put(d,w1);tip.classList.add('run')}})(t0)}
const tour=ms=>{clearTimeout(timer);if(playing&&seen)timer=setTimeout(()=>{become((at+1)%T.shapes.length);tour(3600)},ms)};
const hold=n=>{clearTimeout(timer);become(n)};
items.forEach((l,i)=>{const a=$('a',l);a.onpointerenter=e=>{if(e.pointerType=='mouse')hold(i+1)};a.onfocus=()=>hold(i+1);a.onpointerleave=a.onblur=()=>tour(2400)});
if(!still){pause.hidden=false;pause.onclick=()=>{playing=!playing;pause.classList.toggle('off',!playing);pause.setAttribute('aria-label',playing?T.pause:T.play);tour(300)};
 new IntersectionObserver(([e])=>{seen=e.isIntersecting;tour(2400)}).observe($('.stage'))}

// The lot plan and the closing logo draw themselves once, when they are reached.
if(!still)for(const el of $$('.map,.sign')){if(el.getBoundingClientRect().top<innerHeight)continue;el.classList.add('wait');
 const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){io.disconnect();el.classList.replace('wait','go')}},{threshold:.25});io.observe(el)}
$('.map').addEventListener('animationend',e=>{if(e.animationName=='num'&&e.target.closest('.lot')==lots.at(-1))$('.map').classList.remove('go')});

// Simulated order
const S=T.s,chat=$('.chat'),box=$('.choices'),list=$('.log'),log=$$('li',list),again=$('.restart'),now=$('.now');let run=0;
const AUD='<svg viewBox="0 0 64 26" aria-hidden="true"><path d="M2 13h5C10 13 9 6 12 6s2 15 5 15 2-19 5-19 2 22 5 22 2-17 5-17 2 11 5 11 2-14 5-14 2 17 5 17 2-8 5-8h10"/></svg>';
const wait=ms=>new Promise(r=>setTimeout(r,still?0:ms));
function say(t,me,audio){const d=document.createElement('div');d.className='msg'+(me?' me':'')+(audio?' audio':'');if(audio)d.innerHTML=AUD;d.append(Object.assign(document.createElement('span'),{textContent:t}));chat.append(d);chat.scrollTop=chat.scrollHeight}
const on=n=>{log.forEach((l,i)=>l.classList.toggle('on',i<n));list.style.setProperty('--p',n?(n-1)/(log.length-1):0);now.textContent=S.log[n]};
const ask=(opts,focus,draft)=>new Promise(r=>{box.replaceChildren(...opts.map((o,i)=>{const b=document.createElement('button');b.type='button';b.textContent=o;b.onclick=()=>{box.replaceChildren();r(i)};return b}));if(draft)box.prepend(Object.assign(document.createElement('p'),{className:'draft',textContent:draft}));if(focus)$('button',box).focus({preventScroll:true})});
async function order(restarted){const id=++run,go=async ms=>{await wait(ms);if(id!=run)throw 0};chat.replaceChildren();on(0);again.hidden=true;
 try{say(S.hi);await ask([S.send],restarted,S.text);again.hidden=false;say(S.text,1);await go(700);on(1);await go(700);on(2);await go(700);on(3);say(S.got);S.v.forEach(v=>say(v,0,1));
 const v=await ask(S.v,1);say(S.v[v],1);await go(700);on(4);say(S.price);await ask([S.pay],1);say(S.paid,1);await go(800);on(5);await go(800);on(6);say(S.ok);say(S.file,0,1);await go(600);on(7);say(S.bye);again.focus({preventScroll:true})}catch(e){if(e!==0)throw e}}
again.onclick=()=>order(true);order();

// Lot map
const lots=$$('.lot'),leg=$$('.legend b');
const count=()=>leg.forEach((b,i)=>b.textContent=lots.filter(l=>l.dataset.s==i).length);count();
const cycle=l=>{const s=(+l.dataset.s+1)%4;l.dataset.s=s;l.setAttribute('class','lot s'+s);l.setAttribute('aria-label',`${T.lot} ${l.dataset.n}, ${T.st[s]}`);count()};
const move=(l,i)=>{const n=lots[(i+lots.length)%lots.length];l.tabIndex=-1;n.tabIndex=0;n.focus()};
lots.forEach((l,i)=>{l.onclick=()=>cycle(l);l.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();cycle(l)}else if(/Arrow(Right|Down)/.test(e.key)){e.preventDefault();move(l,i+1)}else if(/Arrow(Left|Up)/.test(e.key)){e.preventDefault();move(l,i-1)}}});

// Copy the email address
const copy=$('.copy');if(navigator.clipboard){copy.hidden=false;copy.onclick=async()=>{try{await navigator.clipboard.writeText(copy.dataset.mail);const s=$('span',copy);s.textContent=T.copied;setTimeout(()=>s.textContent=T.copy,2000)}catch{location.href='mailto:'+copy.dataset.mail}}}
