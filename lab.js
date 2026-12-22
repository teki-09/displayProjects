// Independent teaching models. Each returns the intermediate calculation and decision.
const labs=[
['Would a remix pass?','Licence level',2,1,'Requested level',2,2,'Missing licence','0 = none, 1 = playback, 2 = playback plus remix. A missing licence blocks access. This ordered model cannot express separate regional rights.',(a,b,f)=>[Math.min(f?0:a,b)+' granted',!b?'No request':!f&&a>=b?'Allow':'Hold'],['Hold','Allow','Hold']],
['Where should the crew look again?','Visible cue (%)',100,70,'Review threshold (%)',100,60,'Thermal offline','Combine the visible score with a fixed thermal cue of 80 using equal weights. Losing a channel triggers a separate review even if the score is high. Neither score is a probability.',(a,b,f)=>[f?a:(a+80)/2,f?'Single channel':a+80>=2*b?'Inspect':'Queue'],['Inspect','Inspect','Single channel']],
['Do two observations belong together?','Seconds between alerts',60,12,'Correlation window (s)',60,10,'Second sensor offline','An inclusive time window pairs gate and path events. A wider window catches late arrivals but can join unrelated visits. No physical alarm is triggered.',(a,b,f)=>[f?'No pair':(b-a)+' s margin',f?'Unconfirmed':a<=b?'Paired':'Separate'],['Separate','Paired','Unconfirmed']],
['Does the copy still match?','Original byte',255,65,'Copy byte',255,65,'Flip one copy bit','Compare a one-byte sample directly. The fault toggles its lowest bit. This isolates a changed byte for inspection. The full prototype uses SHA-256 on files.',(a,b,f)=>[a^(b^Number(f)),a===(b^Number(f))?'Match':'Changed'],['Match','Match','Changed']],
['How far does a forecast extend?','Track speed (m/s)',30,8,'Horizon (s)',10,3,'Track lost','Project a point along one axis at constant speed. A longer horizon covers more distance but ignores turns and acceleration. Losing the observation suppresses the forecast.',(a,b,f)=>[f?'Unknown':a*b+' m',f?'Withheld':a*b>=20?'Beyond 20 m mark':'Short range'],['Beyond 20 m mark','Beyond 20 m mark','Withheld']],
['When does a backup get called?','Reported pressure (%)',100,38,'Minimum (%)',100,45,'Probe disconnected','Compare the pressure reading to a threshold. Missing telemetry requests a check instead of treating it as zero. A single observation can be noisy.',(a,b,f)=>[f?'Unknown':(a-b)+' points',f?'Check probe':a<b?'Backup requested':'Stable'],['Backup requested','Stable','Check probe']],
['Can one tank cover the beds?','Available water (L)',600,300,'Demand per bed (L)',150,100,'Half the flow lost','Divide delivered litres among four beds in order. Only fully watered beds count. This simple budget ignores crop priority and root absorption.',(a,b,f)=>[a*(f?.5:1)+' L delivered',((n)=>n+' bed'+(n===1?'':'s'))(Math.min(4,Math.floor(a*(f?.5:1)/Math.max(1,b))))],['3 beds','4 beds','1 bed']],
['How many frames agree?','Matching frames',12,7,'Required votes',12,6,'Conflicting session','Count votes in twelve sample frames. An explicit conflict always goes to review. More votes cannot establish who made a copy.',(a,b,f)=>[a+' / 12',f?'Conflict':a>=b?'Candidate':'Inconclusive'],['Candidate','Candidate','Conflict']],
['What survives a smoothing pass?','Stripe spacing (px)',16,4,'Blur radius (px)',20,4,'Missed fingertip','Average a synthetic 64-pixel stripe pattern in a sliding window. A missed region bypasses the filter. Lower contrast here says nothing about the recoverability of a real print.',(a,b,f)=>{let v=Array.from({length:64},(_,i)=>Math.floor(i/Math.max(a,1))%2*255),r=f?0:b,o=v.map((_,i)=>{let s=0;for(let j=-r;j<=r;j++)s+=v[(i+j+64)%64];return Math.round(s/(2*r+1))});return [Math.max(...o)-Math.min(...o)+' levels',f?'Unfiltered':r?'Smoothed':'Original',o]},['Smoothed','Smoothed','Unfiltered']]
]
function tests(i){
 const [, ,m,a,,,b,,,fn,expected]=labs[i]
 return [[a,b,false],[i===2?5:i===3?b:m,b,false],[a,b,true]].map((input,j)=>({input,expected:expected[j],actual:fn(...input)[1]}))
}
function experiment(p){
 const [title,l,m,a,k,n,b,f,desc,fn]=labs[p.i]
 const params=()=>[+$('#a').value,+$('#b').value,$('#fault').checked]
 const fixtures=tests(p.i)
 $('#lab').innerHTML=`<h2>${title}</h2><p>Independent browser simulation · Synthetic inputs</p><div class="bench"><div>${[['a',l,m,a],['b',k,n,b]].map(([id,name,max,value])=>`<label>${name} <output id="o${id}"></output><input type="range" min="${p.i>=6?1:0}" max="${max}" value="${value}" id="${id}"></label>`).join('')}<label><input type="checkbox" id="fault"> ${f}</label><button id="reset">Reset</button></div><div><div id="flow"></div><div id="signal"></div><p>${desc}</p></div></div>
 <div id="rehearsal"></div><details open><summary>Developer view</summary><pre id="trace"></pre><details><summary>Inspect the calculation</summary><pre>${fn.toString().replaceAll('<','&lt;')}</pre></details></details>
 <details><summary>Tests and benchmarks · ${fixtures.filter(t=>t.expected===t.actual).length}/3 passed</summary><p>Inputs in control order, followed by the fault switch. These tests cover this local model only.</p>${fixtures.map(t=>`<p>${t.input.join(' / ')} → Expected ${t.expected} · Received ${t.actual}</p>`).join('')}<button id="bench">Compare with defaults</button> <button id="export">Save runnable test (.js)</button><pre id="results"></pre></details>`
 function run(){
 document.querySelectorAll("[data-stage]").forEach(el=>el.setAttribute("aria-pressed","false"));let input=params(),t=performance.now(),[mid,out,pixels]=fn(...input),elapsed=performance.now()-t
 $("#signal").innerHTML=signal(p.i,...input,[mid,out,pixels])
 $('#oa').value=input[0];$('#ob').value=input[1]
 $('#flow').innerHTML=[['Inputs',input.slice(0,2).join(' / ')+(input[2]?' · fault':'')],['Calculation',mid],['Result',out]].map(([name,value])=>`<div><small>${name}</small><strong>${value}</strong></div>`).join('') 
 $('#trace').textContent='API calls  0 · local function only\nInput  '+JSON.stringify(input)+'\nOutput  '+JSON.stringify([mid,out])+'\nElapsed  '+(elapsed<.001?'<0.001':elapsed.toFixed(3))+' ms · excludes rendering'
 $('#results').textContent=''
 }
 $('#lab').oninput=run;rehearse(p,run);run()
 $('#reset').onclick=()=>{$('#a').value=a;$('#b').value=b;$('#fault').checked=false;run()}
 $('#bench').onclick=()=>{$('#results').textContent=[[a,b,false],params()].map((v,i)=>{
 let start=performance.now(),err=0,output
 for(let j=0;j<2000;j++){try{output=fn(...v)}catch{err++}}
 return (i?'Selected':'Default')+' · '+JSON.stringify(v)+'\n'+(performance.now()-start).toFixed(2)+' ms / 2,000 runs · '+err+' exceptions · '+new Blob([JSON.stringify(output)]).size+' output bytes'
 }).join('\n')+'\nOutput size measures payload only. Fixture agreement is not field accuracy.'}
 $('#export').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['// Run with Node.js\nconst model='+fn.toString()+';\nfor(const t of '+JSON.stringify(fixtures)+'){if(model(...t.input)[1]!==t.expected) throw Error(JSON.stringify(t))}\nconsole.log("3 tests passed",model(...'+JSON.stringify(params())+'))']));a.download=p.slug+'-experiment.js';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
}
