{
// CV and Research summary links. An empty link hides its buttons.
const LINKS={cv:'https://drive.google.com/file/d/1Uckstso6nsUpI_m_5UAPQlEnXfbo_stj/view',summary:'https://drive.google.com/file/d/1iHzNdgKMYgqz9mzLYl8u8lbzrNg8KIMH/view'};
document.querySelectorAll('[data-link]').forEach(a=>{const u=LINKS[a.dataset.link];if(u){a.href=u;a.target='_blank';a.rel='noopener';a.hidden=false}});
const $=i=>document.getElementById(i);

// Opening X-ray
const info={Ilium:'Upper part of the hip bone',Sacrum:'Base of the spine, between the hip bones',Femur:'Thigh bone',Pubis:'Front of the pelvic ring',Ischium:'Lower back part of the hip bone'};
const svg=$('bones'),ps=[...svg.children],t0=$('bn').textContent,s0=$('bs').textContent;
const show=n=>{ps.forEach(p=>p.classList.toggle('on',p.dataset.n===n));$('bn').textContent=n||t0;$('bs').textContent=n?info[n]:s0};
ps.forEach(p=>{p.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&show(p.dataset.n));p.addEventListener('click',()=>show(p.dataset.n))});
svg.addEventListener('pointerleave',e=>e.pointerType==='mouse'&&show());
$('bt').onclick=()=>{const o=svg.classList.toggle('off');$('bt').textContent=o?'Show outlines':'Hide outlines';$('bt').setAttribute('aria-pressed',o);show()};

// Which of 100 dots are flagged: fixed order, so a higher rate adds to a lower one
const order=[...Array(100).keys()].map(i=>[(i*61+17)%101*7919%1009,i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const dots=(el,n,cols,s,ox,oy,r,off)=>{const on=new Set(order.slice(0,n));el.innerHTML=[...Array(100).keys()].map(i=>`<circle cx="${ox+i%cols*s}" cy="${oy+(i/cols|0)*s}" r="${r}" style="fill:${on.has(i)?'var(--vio)':off};transition:fill .4s ${i%cols*12}ms"/>`).join('')};
dots($('arcdots'),9,20,18,29,58,6,'#4a4560');document.querySelectorAll('#arcdots circle').forEach(c=>{if(c.style.fill==='var(--vio)')c.style.fill='#b79bff'});$('arcdots').setAttribute('viewBox','0 0 400 190');
const SO=[[9.23,'of chest X-rays use the second stream','98.41%','96.21%','CheXNet-CBAM'],[24.12,'of visible-fracture cases use the second stream','91.40%','88.68%','PelFANet'],[45.71,'of invisible-fracture cases use the second stream','84.60%','82.29%','PelFANet']];
const soText=stack('sot',SO.map(d=>`${d[1]}. Accuracy is ${d[2]}, compared with ${d[3]} for ${d[4]}.`));
pick('so',v=>{const d=SO[v];dots($('sodots'),Math.round(d[0]),20,25,12,14,9,'var(--line)');$('sodots').setAttribute('viewBox','0 0 500 128');$('sor').textContent=d[0]+'%';soText(v)});

const bars=(el,a,min,max,f)=>el.innerHTML=a.map(([n,v,hi])=>`<div class="bar"><span>${hi?`<b style="text-align:left">${n}</b>`:n}</span><i style="--w:${(v-min)/(max-min)*100}%;${hi?`--f:${hi}`:''}"></i><b>${f(v)}</b></div>`).join('');
bars($('pelbars'),[['PelFANet',.8688,'var(--teal)'],['DRR20',.8002],['ImageNet',.7549]],0,1,v=>v.toFixed(3));
const BR=[[['Raw X-ray',76],['Single mask',80.7],['Nine-bone masks',81.3,'var(--blue)'],['Manual masks',82.7]],[['Raw X-ray',79.5],['Single mask',81.2],['Nine-bone masks',83.2,'var(--blue)'],['Manual masks',85.4]]];
const brText=stack('brt',['PXR150, five-fold cross-validation. The nine-bone input is 5.3 points above the raw X-ray and 0.6 above the single mask.','AMERI PXR, five-fold cross-validation. The nine-bone input is 3.7 points above the raw X-ray and 2.0 above the single mask. The segmentation model was not trained on these images.']);
pick('br',v=>{bars($('brbars'),BR[v],0,100,x=>x.toFixed(1)+'%');brText(v)});

// 4,668 images, one dot each
const grid=auditGrid($('nxc'));
const NT={4668:'images in the original dataset',3471:'images after removing exact duplicates',225:'images after removing near-duplicates, a 95.2% reduction'};
const NK=[4668,3471,225],nxText=stack('nxt',NK.map(k=>NT[k]));
pick('nx',v=>{grid(+v);$('nxn').textContent=(+v).toLocaleString('en');nxText(NK.indexOf(+v))});

const L=[
['Anatomy-Guided Fusion Ensemble','Combines anatomy-guided and image-only models for pelvic fracture detection.','JACIII, accepted, first author'],
['CheXNet-CBAM','Adds channel and spatial attention to a chest X-ray pretrained network for lung disease classification.','ISMVL 2026, first author','https://doi.org/10.1109/ISMVL68998.2026.00027','Paper'],
['Patch Ensemble','Splits pelvic X-rays into left and right halves and combines local features from each for fracture detection.','ICCIT 2025, first author','https://doi.org/10.1109/ICCIT68739.2025.11491331','Paper'],
['Lung disease diagnosis from CXR','A comparative study of CNN architectures for multi-class lung disease classification.','Soft Computing 2025, first author','https://doi.org/10.1007/s00500-025-10912-5','Paper'],
['YOLO26m-CW','A spatial attention framework for detecting waste in rivers. Received the Best Paper Award at FICTA 2026.','FICTA 2026, co-author'],
['BDMedData','An open dataset of 51,755 medicines registered in Bangladesh, covering allopathic and traditional systems.','Scientific Data 2026, co-author','https://doi.org/10.1038/s41597-026-08643-9','Paper'],
['RAINet','A multi-scale involution-based classifier for resource-constrained settings, tested across modalities.','MICCAI 2026 (MIRASOL workshop), co-author','https://ccds.ai/projects/RAINet','Project page'],
['TFFM+','Retinal artery and vein segmentation that preserves vessel topology.','BMVC 2026 workshop, co-author','https://ccds.ai/projects/TFFM','Project page']];
$('list').innerHTML=L.map(([t,d,w,u,k])=>`<article><h3>${t}</h3><p>${d}</p><div class="w">${w}${u?`<br><a href="${u}" target="_blank" rel="noopener">${k}</a>`:''}</div></article>`).join('');
}
