{
  // Light / dark switch, remembered on this device. Uses its own attribute (data-mode).
  const root=document.documentElement,b=document.querySelector('.theme'),mq=matchMedia('(prefers-color-scheme:dark)');
  const sun='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></svg>',moon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>';
  let chosen=false;try{chosen=!!localStorage.getItem('mode')}catch{}
  const set=m=>{root.dataset.mode=m;b.innerHTML=m==='dark'?sun:moon;b.setAttribute('aria-label',m==='dark'?'Switch to light mode':'Switch to dark mode');dispatchEvent(new Event('themechange'))};
  const auto=()=>{if(!chosen)set(root.dataset.theme||(mq.matches?'dark':'light'))};
  b.onclick=()=>{chosen=true;const m=root.dataset.mode==='dark'?'light':'dark';set(m);try{localStorage.setItem('mode',m)}catch{}};
  new MutationObserver(auto).observe(root,{attributes:true,attributeFilter:['data-theme']});mq.addEventListener('change',auto);set(root.dataset.mode||'light');
}
// One-of-many button group
function pick(id,fn){const g=document.getElementById(id),bs=[...g.querySelectorAll('button')];const go=b=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));fn(b.dataset.v,b)};bs.forEach(b=>b.onclick=()=>go(b));go(bs.find(b=>b.getAttribute('aria-pressed')==='true')||bs[0])}
// Dot plot with confidence intervals. rows: [name, value, low, high, highlight]
function dotplot(id,axis,rows,lo,hi,step,dec){const X=v=>Math.max(0,Math.min(100,(v-lo)/(hi-lo)*100)),el=document.getElementById(id);el.style.setProperty('--s',step/(hi-lo)*100+'%');el.innerHTML=rows.map(([n,v,a,b,me])=>`<div class="r${me?' me':''}"><span>${n}</span><div class="tk">${a!=null?`<div class="ci" style="left:${X(a)}%;width:${X(b)-X(a)}%"></div>`:''}<div class="pt" style="left:${X(v)}%"></div></div><b>${v.toFixed(dec)}</b></div>`).join('');let t='';for(let v=lo;v<=hi+1e-9;v+=step)t+=`<span>${+v.toFixed(2)}</span>`;document.getElementById(axis).innerHTML=`<span></span><div>${t}</div><span></span>`}
function copyCite(){const b=document.getElementById('cp'),c=document.getElementById('bib');if(b)b.onclick=async()=>{try{await navigator.clipboard.writeText(c.textContent);b.textContent='Copied'}catch{getSelection().selectAllChildren(c);b.textContent='Selected, now copy'}setTimeout(()=>b.textContent='Copy citation',2000)}}
// PCOSGen audit: one square per image
function auditGrid(cv){const N=4668,rank=new Uint16Array(N),a=[...Array(N).keys()];let s=7;for(let i=N-1;i>0;i--){s=(s*48271)%2147483647;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]]}a.forEach((v,i)=>rank[v]=i);let shown=N,raf;const pr=document.createElement('span');pr.hidden=true;cv.parentElement.append(pr);const col=v=>{pr.style.color=`var(${v})`;return getComputedStyle(pr).color};
function draw(){const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(devicePixelRatio||1,2);if(!w)return;cv.width=w*d;cv.height=h*d;const c=cv.getContext('2d');c.scale(d,d);const cols=Math.ceil(Math.sqrt(N*w/h)),s=w/cols,on=col('--pink'),off=col('--line'),big=shown<1000;for(const p of[0,1]){c.fillStyle=p?on:off;const r=p?s*(big?.62:.4):s*.22;for(let i=0;i<N;i++){if((rank[i]<shown)!=p)continue;const x=(i%cols+.5)*s,y=((i/cols|0)+.5)*s;c.fillRect(x-r,y-r,2*r,2*r)}}}
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;new ResizeObserver(draw).observe(cv);addEventListener('themechange',draw);
return n=>{cancelAnimationFrame(raf);const a=shown,t0=performance.now(),f=t=>{const k=still?1:Math.min(1,Math.max(0,t-t0)/900);shown=Math.round(a+(n-a)*(1-(1-k)**3));draw();if(k<1)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}}
// Shows one of several texts while reserving room for the longest, so cards keep their size
function stack(id,texts){const e=document.getElementById(id);e.classList.add('stack');e.innerHTML='';const n=texts.map(t=>{const s=document.createElement('span');s.textContent=t;e.append(s);return s});return i=>n.forEach((s,k)=>s.classList.toggle('on',k==i))}
// Image preview: click a picture to enlarge it, click outside it, press Esc or use the close button to leave
{
  const I=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const d=document.createElement('dialog');d.className='lb';d.setAttribute('aria-label','Image preview');
  d.innerHTML=`<div class="lbs"><div class="lbw"></div></div><p class="lbc" aria-live="polite"></p><button type="button" class="lbx" aria-label="Close">${I('M6 6l12 12M18 6L6 18')}</button><button type="button" class="lbp" aria-label="Previous image">${I('M15 5l-7 7 7 7')}</button><button type="button" class="lbn" aria-label="Next image">${I('M9 5l7 7-7 7')}</button>`;
  document.body.append(d);
  const q=s=>d.querySelector(s),st=q('.lbs'),w=q('.lbw'),cap=q('.lbc'),phone=matchMedia('(pointer:coarse)').matches;
  const GROUP='.ph,.pair,.cams,.ins',SKIP='.lg,.lb,.who,.arc,.paper';
  let set=[],n=0,zoom=false,img,pushed=false,skipPop=false;
  const items=e=>{const g=e.closest(GROUP);return g?[...g.querySelectorAll('img')].filter(x=>!x.closest(SKIP)):[e]};
  const label=e=>e.alt||'';
  // Largest size that fits the window, without blowing small pictures up too far
  const fit=()=>{const nw=img.naturalWidth||1,nh=img.naturalHeight||1,k=Math.min((innerWidth-(phone?20:140))/nw,(innerHeight-120)/nh,Math.max(1,900/nw));return nw*k};
  const size=()=>{const f=fit();w.style.width=(zoom?Math.max(f*2,Math.min(img.naturalWidth,f*4)):f)+'px';st.classList.toggle('z',zoom)};
  const show=i=>{n=(i+set.length)%set.length;zoom=false;const e=set[n],a=e.closest('a[href$=".webp"]'),big=a?a.getAttribute('href'):e.dataset.full;w.innerHTML='';img=new Image;img.alt=label(e);img.draggable=false;img.onload=size;img.src=e.currentSrc||e.src;w.append(img);
    if(big){const h=new Image,m=img;h.onload=()=>{if(m===img&&d.open){m.onload=size;m.src=big}};h.src=big}
    const v=e.parentElement?.querySelector(':scope>svg.bones');if(v){const c=v.cloneNode(true);c.removeAttribute('id');w.append(c)}
    cap.textContent=label(e)+(set.length>1?`  (${n+1} of ${set.length})`:'');q('.lbp').hidden=q('.lbn').hidden=set.length<2;if(img.complete)size()};
  const open=(list,i)=>{set=list;d.showModal();document.documentElement.style.overflow='hidden';show(i);if(phone&&!pushed)try{history.pushState({lb:1},'');pushed=true}catch{}};
  const shut=()=>{if(d.open)d.close()};
  d.addEventListener('close',()=>{document.documentElement.style.overflow='';w.innerHTML='';if(pushed){pushed=false;skipPop=true;history.back()}});
  addEventListener('popstate',()=>{if(skipPop){skipPop=false;return}if(d.open){pushed=false;shut()}});
  addEventListener('resize',()=>d.open&&img&&size());
  q('.lbx').onclick=shut;q('.lbp').onclick=()=>show(n-1);q('.lbn').onclick=()=>show(n+1);
  d.addEventListener('keydown',e=>{if(set.length>1&&!zoom){if(e.key==='ArrowLeft')show(n-1);if(e.key==='ArrowRight')show(n+1)}});
  // Drag to move a zoomed picture, swipe to change picture
  let p=null,moved=false;
  st.addEventListener('pointerdown',e=>{p={x:e.clientX,y:e.clientY,l:st.scrollLeft,t:st.scrollTop};moved=false});
  st.addEventListener('pointermove',e=>{if(!p)return;const x=e.clientX-p.x,y=e.clientY-p.y;if(Math.hypot(x,y)>6)moved=true;if(zoom&&e.pointerType==='mouse'){st.scrollLeft=p.l-x;st.scrollTop=p.t-y}});
  addEventListener('pointerup',e=>{if(!p||!d.open)return void(p=null);const x=e.clientX-p.x,y=e.clientY-p.y;p=null;if(!zoom&&e.pointerType!=='mouse'&&set.length>1&&Math.abs(x)>50&&Math.abs(x)>Math.abs(y)*1.4)show(n+(x<0?1:-1))});
  addEventListener('pointercancel',()=>p=null);
  d.addEventListener('click',e=>{if(e.target.closest('button'))return;if(moved){moved=false;return}if(!e.target.closest('.lbw'))return shut();
    const r=w.getBoundingClientRect(),fx=(e.clientX-r.left)/r.width,fy=(e.clientY-r.top)/r.height;zoom=!zoom;size();if(zoom){const b=w.getBoundingClientRect(),s=st.getBoundingClientRect();st.scrollLeft+=b.left-s.left+fx*b.width-s.width/2;st.scrollTop+=b.top-s.top+fy*b.height-s.height/2}});
  // Every picture except logos, the profile photo and the small home page illustrations
  const tag=()=>document.querySelectorAll('img:not([data-lb])').forEach(e=>{if(e.closest(SKIP))return;e.dataset.lb='';
    const v=e.parentElement.querySelector(':scope>svg.bones');
    if(v){const b=document.createElement('button');b.type='button';b.className='exp';b.setAttribute('aria-label','Enlarge the X-ray');b.innerHTML=I('M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5');b.onclick=()=>open([e],0);e.parentElement.append(b);return}
    if(!e.closest('a')){e.tabIndex=0;e.setAttribute('role','button');e.setAttribute('aria-label','Enlarge: '+label(e))}});
  tag();new MutationObserver(tag).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('click',e=>{if(d.open||e.ctrlKey||e.metaKey||e.shiftKey)return;const a=e.target.closest('a[href$=".webp"]');let t=a?a.querySelector('img'):e.target.closest('img[data-lb]');
    if(a&&!t){t=new Image;t.src=a.getAttribute('href');t.alt=document.querySelector('h1').textContent+' poster'}
    if(!t||(!a&&(t.closest('a')||t.parentElement.querySelector(':scope>svg.bones'))))return;e.preventDefault();const l=t.isConnected?items(t):[t];open(l,Math.max(0,l.indexOf(t)))});
  document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('img[data-lb]')){e.preventDefault();e.target.click()}});
}
