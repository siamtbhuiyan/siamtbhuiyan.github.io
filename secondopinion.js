{
const $=i=>document.getElementById(i),ONE=.4,BOTH=.855,cost=r=>ONE+(BOTH-ONE)*r/100;
// Tables 1 to 3 of the paper: accuracy, precision, recall, specificity, F1, AUROC, each [value, 95% CI]
const T=[
[['EfficientNet-B3',[93.35],[95.99],[93.81],[95.11],[94.9],[98.7]],['CheXNet',[94.12],[94.76],[93.05],[95.81],[93.9],[98.8]],['CheXNet-CBAM',[96.21],[96.14],[94.67],[97.55],[95.4],[98.9]],['Stream A only',[93.25,.32],[95.02,.4],[93.56,.53],[95.01,.52],[94.3,.44],[98.1,.61]],['Stream B only',[94.06,.19],[95.53,.22],[94.28,.61],[95.56,.58],[94.9,.4],[98.3,.42]],['SecondOpinion',[98.41,.07],[97.41,.26],[97.13,.08],[98.91,.02],[97.3,.13],[99,.46]],['Always-on',[99.05,.06],[98.56,.16],[98.32,.24],[99.42,.02],[98.4,.18],[99.3,.54]]],
[['ImageNet+DRR20',0,0,0,0,[83.9],[92.8]],['DRR20',0,0,0,0,[85.2],[92.9]],['PelFANet',[88.68],[92.49],[92.21],[78.33],[84.71],[93.34]],['Stream A only',[86.4,3.8],[85.9,4.3],[84,9],[73.3,20.3],[76.3,12.1],[86.7,2]],['Stream B only',[86.6,3.6],[86.2,4.2],[85.8,7.8],[76.6,9.6],[80.6,7.1],[87.1,.8]],['SecondOpinion',[91.4,3.5],[93,1.5],[87.9,2.9],[88.3,6.5],[87.9,2.2],[94.9,1.1]],['Always-on',[92.6,2.7],[93.9,.9],[89.8,1.9],[90.7,6.4],[90.1,2.7],[95.1,.6]]],
[['ImageNet+DRR20',0,0,0,0,[72.1],[71.4]],['DRR20',0,0,0,0,[78.6],[80.02]],['PelFANet',[82.29],[88.36],[84.35],[78.33],[81.23],[86.88]],['Stream A only',[76.6,4.1],[77.9,6.8],[82.1,3.8],[71.6,13.2],[75.6,6.3],[74.4,5]],['Stream B only',[77,3.7],[80.1,6.8],[82.1,3.8],[72.6,12.3],[76.3,5.7],[75.2,3.6]],['SecondOpinion',[84.6,.9],[89.2,1.7],[83.2,5.1],[83.3,5.1],[83,2.6],[89.8,2]],['Always-on',[85.4,.8],[89.9,1.1],[83.5,5.1],[85.3,3],[84.2,1.6],[90.1,2]]]];
const RATE=[9.23,24.12,45.71],PREV=[['96.21%','CheXNet-CBAM'],['88.68%','PelFANet'],['82.29%','PelFANet']];

// 1. One hundred cases
const st=$('stage'),order=[...Array(100).keys()].map(i=>[(i*61+17)%101*7919%1009,i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const D=[...Array(100)].map(()=>{const d=document.createElement('i');d.className='dot';st.append(d);return d});let cur=0,timer;
function place(home){const s=st.getBoundingClientRect(),g=$('gk').getBoundingClientRect(),a=$('t1').getBoundingClientRect(),b=$('t2').getBoundingClientRect(),n=Math.round(RATE[cur]),cols=a.width>380?20:10,step=Math.min(24,a.width/cols),fl=new Set(order.slice(0,n));let i1=0,i2=0;st.style.setProperty('--d',step*.72+'px');st.style.setProperty('--h',step*100/cols+14+'px');
 D.forEach((d,i)=>{const f=fl.has(i),k=f?i2++:i1++,t=f?b:a;d.classList.toggle('f',f&&!home);const x=home?g.left-s.left+g.width/2-step*.36:t.left-s.left+k%cols*step,y=home?g.bottom-s.top-step*.8:t.top-s.top+12+(k/cols|0)*step;d.style.transitionDelay=home?'0ms':i*9+'ms';d.style.transform=`translate(${x}px,${y}px)`})}
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
pick('task',v=>{cur=+v;const n=Math.round(RATE[cur]),r=T[cur];$('n1').textContent=100-n;$('n2').textContent=n;$('f1').textContent=r[5][1][0].toFixed(2)+'%';$('f1t').textContent=`accuracy, compared with ${PREV[cur][0]} for ${PREV[cur][1]}`;$('f2').textContent=Math.round(cost(RATE[cur])/BOTH*100)+'%';$('f3').textContent='+'+[1.2,8.4,15.8][cur];$('f3t').textContent='AUROC points between Stream A alone and the always-on model';clearTimeout(timer);if(reduce)place();else{place(true);timer=setTimeout(()=>place(),420)}});
const stageWatch=new ResizeObserver(()=>{clearTimeout(timer);timer=setTimeout(()=>place(),60)});stageWatch.observe($('t1').parentElement);

// 2. Be the gate
let mode='use';const al=$('al');
function gate(){const a=al.value/100,on=a<.5,tr=mode==='train';$('alo').textContent=$('alb').textContent=a.toFixed(2);$('sb').className=$('fu').className=on||tr?'hot':'o';const w=tr?a*100:on?0:100;$('w1').style.width=w+'%';$('w2').style.width=100-w+'%';$('w1').textContent=w>=30?`Stream A ${Math.round(w)}%`:'';$('w2').textContent=100-w>=30?`Fused ${Math.round(100-w)}%`:'';$('ans').textContent=tr?'Both streams run, and the final prediction is weighted by \u03b1.':on?'Stream A is likely wrong. Stream B runs, and the fused prediction is used.':'Stream A is likely correct. Its prediction is final, and Stream B does not run.'}
al.oninput=gate;pick('mode',v=>{mode=v;gate()});

// 3. Results
let ds=0,mt=0;const NM=['accuracy','precision','recall','specificity','F1','AUROC'];
function res(){const X=v=>Math.max(0,Math.min(100,(v-50)*2));$('dp').innerHTML=T[ds].filter(r=>r[mt+1]).map(r=>{const[v,c]=r[mt+1],me=r[0]==='SecondOpinion';return`<div class="r${me?' me':''}"><span>${r[0]}</span><div class="tk">${c?`<div class="ci" style="left:${X(v-c)}%;width:${X(v+c)-X(v-c)}%"></div>`:''}<div class="pt" style="left:${X(v)}%"></div></div><b>${v.toFixed(mt<4?2:1)}</b></div>`}).join('');
 const g=n=>T[ds].find(r=>r[0]===n)[mt+1][0],so=g('SecondOpinion'),pn=['CheXNet-CBAM','PelFANet','PelFANet'][ds],pr=g(pn),d=so-pr;$('rd').textContent=`SecondOpinion is ${Math.abs(d).toFixed(1)} points ${d>=0?'above':'below'} ${pn} on ${NM[mt]}, and ${(g('Always-on')-so).toFixed(1)} below the always-on model.`}
pick('ds',v=>{ds=+v;res()});pick('mt',v=>{mt=+v;res()});

// 4. Compute
const rt=$('rt');function cst(){const r=+rt.value,c=cost(r),p=c/BOTH*100;$('rto').textContent=r.toFixed(r%1?2:0)+'% of cases';$('ci').style.width=p+'%';$('cb2').textContent=c.toFixed(3)+' GFLOPs';$('ct').textContent=p>99.9?'Both streams run for every case, which is the always-on model.':`${Math.round(p)}% of the always-on cost, a saving of ${100-Math.round(p)}%.`;document.querySelectorAll('#cb button').forEach(b=>b.setAttribute('aria-pressed',Math.abs(b.dataset.v-r)<.005))}
pick('cb',v=>{rt.value=v;cst()});rt.oninput=cst;

$('cp').onclick=async()=>{try{await navigator.clipboard.writeText($('bib').textContent);$('cp').textContent='Copied'}catch{const s=getSelection();s.selectAllChildren($('bib'));$('cp').textContent='Selected, now copy'}setTimeout(()=>$('cp').textContent='Copy citation',2000)};
}
