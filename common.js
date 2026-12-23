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
