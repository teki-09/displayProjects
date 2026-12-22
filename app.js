const $=s=>document.querySelector(s),main=$('main'),dlg=$('dialog')
const get=k=>{try{return localStorage.getItem('gallery.'+k)||''}catch{return ''}},save=(k,v)=>{try{localStorage.setItem('gallery.'+k,v)}catch{}}
const quiet=()=>get('motion')==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches
function prefs(){document.body.dataset.theme=get('theme');document.body.classList.toggle('large',get('size')==='large');document.body.classList.toggle('still',quiet())}
prefs()
function modal(title,body){$('#content').innerHTML=`<h2>${title}</h2>${body}`;dlg.showModal()}
dlg.onclick=e=>{if(e.target.closest('a'))dlg.close()}
$('#prefs').onclick=()=>{
 modal('Reading preferences', [['theme','Appearance',['System','Light','Dark']],['size','Text size',['Standard','Large']],['motion','Playback',['Automatic','Off']]].map(([key,label,values])=>`<label>${label}<select id="${key}">${values.map(v=>`<option value="${v.toLowerCase()}" ${get(key)==v.toLowerCase()?'selected':''}>${v}</option>`).join('')}</select></label>`).join('')+'<p>Playback preferences apply when opening a recording. System reduced motion takes priority.</p>')
 $('#content').onchange=e=>{save(e.target.id,e.target.value);prefs()}
}
function directory(search){
 modal(search?'Search recordings':'Projects',`<input type="search" placeholder="Try “licence” or “water”" aria-label="Search projects and recordings"><div id="matches"></div>`)
 let q=$('input[type=search]')
 q.oninput=()=>{let term=q.value.toLowerCase().trim()
 $('#matches').innerHTML=order.map(i=>{let p=projects[i];return (term?p.rows.map((r,j)=>[p.name,p.groups[j>>2],...r].join(' ').toLowerCase().includes(term)?`<a href="#${p.slug}/${j+1}"><small>${p.name} / ${j+1}</small> ${r[1]}</a>`:'').join(''):`<a href="#${p.slug}"><img src="c${i}.webp" alt="">${p.name}</a>`)}).join('')||'<p>No recordings found.</p>'}
 q.oninput();if(search)q.focus()
}
$('#search').onclick=()=>directory(true);$('#directory').onclick=()=>directory(false)
const routeTo=(p,id='',tour=false)=>'#'+p.slug+(id?'/'+(tour?'tour/':'')+id:'')
const resume=()=>{let [slug,id]=get('resume').split('/'),p=projects.find(p=>p.slug===slug);return p?.rows[id-1]?`<a class="resume" href="${routeTo(p,id)}">Resume ${p.name} · ${id} →</a>`:''}
function home(){
 document.title='Project gallery — Aniket Srivastava'
 main.innerHTML=`<section class="lead"><div><small class="eyebrow"><i></i> Selected work &nbsp; / &nbsp; 01–09</small><h1>Project <em>gallery</em></h1></div><div><p>Explore nine software projects through 284 screen recordings and hands-on experiments.</p>${resume()}</div></section>
 <div class="grid">${order.map((i,j)=>{let p=projects[i];return `<a class="work" style="--accent:${p.color}" href="#${p.slug}"><div class="cover"><img src="c${i}.webp" alt="${p.name} software preview" ${j>2?'loading="lazy"':''}></div><div class="caption"><div><small>0${j+1} &nbsp; / &nbsp; ${p.field}</small><h2>${p.name}</h2></div><span aria-label="Explore project">↗</span></div><p>${p.story}</p></a>`}).join('')}</div>`}
function info(p){
 return `<details class="facts"><summary>Capabilities, tests and limits</summary><p>${p.intro}</p>${[['Working in the recording',p.works],['Simulated or staged',p.sim],['Experimental limits',p.limit],['Test coverage',p.rows.length+' recordings checked against the original archive. '+tests(p.i).filter(x=>x.actual===x.expected).length+' of 3 local exercise cases passed.'],['Proposed next test',p.next]].map(([k,v])=>`<div><b>${k}</b><span>${v}</span></div>`).join('')}</details>`}
function route(){
 stop();if(dlg.open)dlg.close()
 const [slug,key,part]=location.hash.slice(1).split('/'),p=projects.find(x=>x.slug===slug)
 window.scrollTo(0,0)
 main.className=p?'wrap project project'+p.i:'wrap'
 if(!p)return home()
 const tour=key==='tour',id=Number(tour?part:key),r=p.rows[id-1],lab=key==='lab',j=order.indexOf(p.i),np=projects[order[(j+1)%9]]
 document.title=p.name+' — Aniket Srivastava'
 main.style.setProperty('--tone',p.color)
 const url=routeTo(p),tourUrl=routeTo(p,p.tour[0],true)
 main.innerHTML=`<nav><a href="#">← Gallery</a><strong>${p.name}</strong><div>${[[url,'Overview',!lab&&!r],[tourUrl,'Guided tour',tour],[url+'/1','All '+p.rows.length,r&&!tour],[url+'/lab','Lab',lab]].map(([u,l,on])=>`<a href="${u}" ${on?'aria-current="page"':''}>${l}</a>`).join('')}</div></nav><section id="view"></section>${architecture(p)}${info(p)}<a class="next" href="#${np.slug}">Next project &nbsp; / &nbsp; ${np.name} →</a>`
 let v=$('#view')
 if(lab){
 v.innerHTML=`<div id="lab"></div><p>${p.limit}</p><a class="primary" href="${tourUrl}">Watch the software →</a>`
 experiment(p);return}
 if(!r){
 const featured=p.tour.find(i=>i>p.rows.length-4)
 v.innerHTML=`${edition(p)}<div class="steps" aria-label="Jump into the tour">${p.steps.split('|').map((s,k)=>`<a href="${routeTo(p,p.tour[k*2],true)}"><small>0${k+1}</small> ${s} ↗</a>`).join('')}</div>
 <h2>Choose a perspective</h2><div class="paths">${[['Customer',p.line,tourUrl],['Operator','Browse every recording',url+'/1'],['Investor','Review scope and limitations',url+'/scope'],['Engineer','Run a local experiment',url+'/lab']].map(([k,l,u])=>`<a href="${u}"><strong>${k} ↗</strong>${l}</a>`).join('')}</div>`
 switcher(p)
 if(key==='scope'){$('.facts').open=true;$('.facts').scrollIntoView()}
 return}
 save('resume',p.slug+'/'+id)
 const list=tour?p.tour:p.rows.map((_,i)=>i+1),pos=list.indexOf(id),go=n=>{if(list[pos+n])location.hash=routeTo(p,list[pos+n],tour)}
 const [file,title,note,s,w,h,q,result]=r
 v.innerHTML=`<div class="jump"><span>${pos+1} of ${list.length}</span><select aria-label="Jump to a recording">${list.map((n,k)=>`<option value="${n}" ${n===id?'selected':''}>${k+1} · ${tour?'':p.groups[(n-1)>>2]+' / '}${p.rows[n-1][1]}</option>`).join('')}</select><button id="prev" ${pos<=0?'disabled':''}>← Prev</button><button id="next">${pos===list.length-1?'Lab':'Next'} →</button></div>
 <progress value="${pos+1}" max="${list.length}"></progress>
 <div class="viewer"><div id="player"></div><div class="notes"><small>${p.groups[(id-1)>>2]}</small><h2>${title}</h2><p>${note}</p><b>Why it matters</b><p>${result||rights[id-1]}</p><b>Worth knowing</b><p>${p.limit}</p>
 <details><summary>Technical details</summary><p>${q||title}</p><p>${note} ${result||''}</p><p>${w} × ${h} · ${times[p.i][id-1].length} frames</p><p>Highlight changes tracks the region with the most pixel changes. Compare frames splits the opening and closing views. Advanced playback requires browser GIF decoding support.</p></details>
 <button id="copy">Copy link ↗</button></div></div>`
 $('.jump select').onchange=e=>location.hash=routeTo(p,e.target.value,tour)
 $('#prev').onclick=()=>go(-1);$('#next').onclick=()=>pos===list.length-1?location.hash=url+'/lab':go(1)
 $('#copy').onclick=async e=>{try{await navigator.clipboard.writeText(location.href);e.target.textContent='Link copied'}catch{prompt('Copy link',location.href)}}
 play(p,id,()=>go(-1),()=>go(1))
}
const rights='Similar titles can refer to different recordings.|The master becomes the reference for future checks.|A digest identifies exact bytes.|The two stages separate a commitment from its contents.|The submitted file can be checked against the registered master.|Converting a file changes its bytes even when the song sounds the same.|A different encoding needs separate review.|A claimant and a licensed user can be different people.|The ledger records the actions a licence permits.|Playback is a specific permission.|Permission to listen may exclude derivative work.|The same request can change when the licence changes.|An alert is a starting point for review.|Commercial use may require separate terms.|A disputed claim needs a documented decision.|Closing a claim leaves a review history.|A correction should remain attributable.|Earlier versions explain changes in permission.|The transfer affects the token balance.|Token ownership does not automatically convey copyright.|A stale index may omit recent changes.|A portable proof can be reviewed elsewhere.|Verification checks whether the signed record still matches.|Recovery restores a previous working state.|Registration creates a reference for later disputes.|A remix requires its own permission check.|Review separates a possible match from a decision.|Compare the balance with the unchanged licence.'.split('|')
window.onhashchange=route;route()
