const editions=[
['Paper Lanterns','Master · WAV','The rights desk','Follow a request from a recording to a dispute.',
[2,'The recording','The artist registers a master. Look at the claimant as well as the title. Two people can upload recordings with the same name.'],
[11,'The remix','The listener has playback permission. Try the remix action and look at which permission the request actually needs.'],
[15,'The dispute','A flag starts a review. The claimant still needs to explain which use they contest.']],
['Field notes','ATV 01','A clue in the trees','An orange object and a hot rock can both draw attention. Which one deserves another pass?',
[14,'Orange fabric','Record where the fabric appears. The colour helps the next crew find the spot, even if nobody is visible.'],
[19,'Thermal decoy','Compare the warm patch with the daylight shape. Sunlit stone can explain a strong return.'],
[27,'Ground report','A team checks the location. The report closes the gap between a mark on a screen and an observation on the ground.']],
['House studies','Arrival gate','A visit, room by room','Walk the response backwards from the incident report to the first observation.',
[4,'At the gate','Start outside. An arrival sensor can tell the household something changed. It cannot explain why a visitor is there.'],
[10,'Inside the house','Watch who receives the alert. The household can decide who should answer while everyone else stays informed.'],
[28,'After the visit','The exported report gives the household a sequence to review together when the rehearsal is over.']],
['Case file','Warehouse','One photograph, three records','Compare where a file appears, what it contains and what leaves the case.',
[14,'Scene marker','Changing the viewpoint helps locate a source. A different angle on the model does not create a new piece of evidence.'],
[19,'Working copy','One byte changes on the copy. Compare the new digest with the intake record and keep the original separate.'],
[26,'Manifest','Inspect the exported references. A reviewer needs to be able to trace an entry back to its source.']],
['Vision lab','Drive replay','Behind the van','The important moment comes when the camera loses sight of someone.',
[5,'Sightline','Find the pedestrian beside the van. Watch for the moment the vehicle blocks the camera.'],
[14,'Forecast','Extend the time horizon. The forecast reaches farther even though the camera has supplied no new observation.'],
[18,'Lost track','Watch the track age. Once the observation is stale, a projected position deserves less confidence.']],
['Zoo One Reserve','Keeper log','A shift at the reserve','Follow the people responsible for the habitat when a backup fails.',
[2,'Habitat round','Compare the stations. Each habitat has its own readings and conditions, so the keeper needs to identify the right location first.'],
[18,'Stalled pump','A command to the standby pump is only the first step. Check whether the pressure actually recovered.'],
[12,'Handover','Look for the incoming keeper’s acceptance. That is when responsibility can move to the next shift.']],
['Alder Row Farm','Water ledger','Follow the water','Watch the difference between budgeting water and getting it to roots.',
[2,'Lettuce bed','The morning reading points to lettuce first. Check the neighbouring beds before treating the whole field alike.'],
[31,'Tank allocation','A limited tank forces a decision. Compare the plan with the reserve that must remain after the pass.'],
[26,'Root check','A flow reading shows that water moved. The roots can still be dry, which is why the final check happens in the bed.']],
['Screening room','Early research','Read the frames','Treat each screening match as a lead that a reviewer can challenge.',
[13,'Control','Compare a marked sample with the control before trusting anything the reader finds.'],
[9,'Splice','Two codes can appear in the same clip. A single screening label would hide that conflict.'],
[25,'Decision','The reviewer records the evidence and uncertainty. A session reference alone never identifies the person behind a recording.']],
['Privacy studio','Version 0.4','A closer look at one hand','Review the boundaries of the filter before you save a photo.',
[17,'Find the tips','Check each finger separately. A tracking guide shows where the software is looking. It cannot prove that every ridge is hidden.'],
[19,'Soften detail','Compare settings at full size. Watch the edge of the fingertip where a small movement could leave detail exposed.'],
[31,'Review the save','Check the finished image again after capture. If a fingertip was missed, keep that image private.']]
]
function edition(p){
 const i=p.i,[label,tag,head,sub,...chapters]=editions[i]
 const stage=[
 '<div class="record"><div>Paper<br>Lanterns</div></div>',
 '<div class="compass">N ↑</div>',
 '<div class="planline">01 &nbsp; / &nbsp; Exterior</div>',
 '<div class="filetab">Exhibit A &nbsp; / &nbsp; Training scene</div>',
 '<div class="sight"></div>',
 '<div class="species">Tropical canopy</div>',
 '<div class="fieldline">North beds</div>',
 '<div class="reel"></div>',
 '<div class="loupe"></div>'][i]
 const feature=p.tour.find(n=>n>p.rows.length-4)
 return `<section class="edition e${i}"><div class="copy"><small>${label} &nbsp; / &nbsp; ${tag}</small><h1>${p.line}</h1><p>${p.story}</p><a class="primary" href="${routeTo(p,p.tour[0],true)}">Start guided tour →</a></div>
 <a class="art" href="${routeTo(p,feature)}"><img src="c${i}.webp" alt="${p.field} demonstration">${stage}<span>▶ &nbsp; ${p.rows[feature-1][1]}</span></a></section>
 <div class="audience"><b>${p.people}</b><span>${p.limit}</span></div>
 <section class="story"><div><small>${p.name} &nbsp; / &nbsp; ${p.field}</small><h2>${head}</h2><p>${sub}</p>
 <div class="sceneTabs">${chapters.map(([n,s],j)=>`<button data-scene="${j}">${s}</button>`).join('')}</div>
 <p id="sceneText"></p><a class="watch" id="sceneLink"></a></div><a id="still"></a></section>`
}
function switcher(p){
 function swap(j){
 const [n,label,text]=editions[p.i][4+j]
 document.querySelectorAll('[data-scene]').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===j)))
 $('#sceneText').textContent=text
 $('#still').innerHTML=`<img alt="${label} screen capture" src="detail${p.i}-${n}.webp">`
 $('#still').href=$('#sceneLink').href=routeTo(p,n)
 $('#sceneLink').textContent='▶  '+p.rows[n-1][1]+' · '+p.rows[n-1][3]+'s'
 }
 document.querySelectorAll('[data-scene]').forEach((b,k)=>b.onclick=()=>swap(k));swap(0)
}
