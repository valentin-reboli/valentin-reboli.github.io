const T=JSON.parse(document.getElementById('t').textContent),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// One line runs through every section: in one gutter, across above the heading, out the other.
const NS='http://www.w3.org/2000/svg',fields=[...document.querySelectorAll('.field')].map(el=>{const s=document.createElementNS(NS,'svg');s.setAttribute('class','thread');s.setAttribute('aria-hidden','true');const p=document.createElementNS(NS,'path');s.append(p);el.prepend(s);return{el,p}});
function thread(){const w=document.documentElement.clientWidth,small=w<861,g=small?11:Math.max(14,(w-1240)/2-44),r=small?16:40;
 for(const f of fields){const h=f.el.offsetHeight,y=small?60:80,a=f.el.dataset.in=='L'?g:w-g,o=f.el.dataset.out,d=f.el.dataset.in=='L'?1:-1;
  if(o=='END'){f.p.setAttribute('d',`M${a} 0V${y-r}Q${a} ${y} ${a+d*r} ${y}H${Math.min(w-g,a+(small?w*.45:520))}`);f.p.style.strokeLinecap='round'}
  else{const b=o=='L'?g:w-g;f.p.setAttribute('d',`M${a} 0V${y-r}Q${a} ${y} ${a+d*r} ${y}H${b-d*r}Q${b} ${y} ${b} ${y+r}V${h}`)}
  f.len=f.p.getTotalLength();f.p.style.strokeDasharray=f.len}ink()}
function ink(){if(still){for(const f of fields)f.p.style.strokeDasharray='none';return}
 const v=innerHeight;for(const f of fields){const r=f.el.getBoundingClientRect(),head=f.len-r.height;let px=v*.82-r.top;
  // the crossing is drawn over the first 40% of a screen, then the line follows the scroll
  const k=v*.4,l=f.el.dataset.out=='END'?f.len*Math.min(1,Math.max(0,px/k)):px<k?Math.max(0,px/k)*(head+k):head+px;f.p.style.strokeDashoffset=Math.max(0,f.len-l)}}
thread();new ResizeObserver(thread).observe(document.body);addEventListener('scroll',()=>requestAnimationFrame(ink),{passive:true});

// Simulated order
const S=T.s,chat=document.querySelector('.chat'),box=document.querySelector('.choices'),log=[...document.querySelectorAll('.log li')],again=document.querySelector('.restart');let run=0;
const AUD='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4M8 6v12M12 9v6M16 4v16M20 10v4"/></svg>';
const wait=ms=>new Promise(r=>setTimeout(r,still?0:ms));
function say(t,me,audio){const d=document.createElement('div');d.className='msg'+(me?' me':'')+(audio?' audio':'');if(audio)d.innerHTML=AUD;d.append(Object.assign(document.createElement('span'),{textContent:t}));chat.append(d);chat.scrollTop=chat.scrollHeight}
const on=n=>log.forEach((l,i)=>l.classList.toggle('on',i<n));
const ask=(opts,focus)=>new Promise(r=>{box.replaceChildren(...opts.map((o,i)=>{const b=document.createElement('button');b.type='button';b.textContent=o;b.onclick=()=>{box.replaceChildren();r(i)};return b}));if(focus)box.firstChild.focus({preventScroll:true})});
async function order(restarted){const id=++run,go=async ms=>{await wait(ms);if(id!=run)throw 0};chat.replaceChildren();on(0);again.hidden=true;
 try{say(S.hi);await ask([S.send],restarted);again.hidden=false;say(S.text,1);await go(700);on(1);await go(700);on(2);await go(700);on(3);say(S.got);S.v.forEach(v=>say(v,0,1));
 const v=await ask(S.v,1);say(S.v[v],1);await go(700);on(4);say(S.price);await ask([S.pay],1);say(S.paid,1);await go(800);on(5);await go(800);on(6);say(S.ok);say(S.file,0,1);await go(600);on(7);say(S.bye);again.focus({preventScroll:true})}catch(e){if(e!==0)throw e}}
again.onclick=()=>order(true);order();

// Lot map
const lots=[...document.querySelectorAll('.lot')],leg=document.querySelectorAll('.legend b');
const count=()=>leg.forEach((b,i)=>b.textContent=lots.filter(l=>l.dataset.s==i).length);count();
const cycle=l=>{const s=(+l.dataset.s+1)%4;l.dataset.s=s;l.setAttribute('class','lot s'+s);l.setAttribute('aria-label',`${T.lot} ${l.dataset.n}, ${T.st[s]}`);count()};
const move=(l,i)=>{const n=lots[(i+lots.length)%lots.length];l.tabIndex=-1;n.tabIndex=0;n.focus()};
lots.forEach((l,i)=>{l.onclick=()=>cycle(l);l.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();cycle(l)}else if(/Arrow(Right|Down)/.test(e.key)){e.preventDefault();move(l,i+1)}else if(/Arrow(Left|Up)/.test(e.key)){e.preventDefault();move(l,i-1)}}});
