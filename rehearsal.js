const cases=[
[['Grant playback',1,1],['Request a remix',1,2],['Grant remix',2,2],['Lose licence data',2,2,true]],
[['Weak cue',25,70],['Second angle',75,70],['Thermal dropout',75,70,true],['Channel restored',75,70]],
[['Late observation',18,10],['Wider window',18,20],['Gate only',18,20,true],['Tighter pair',4,10]],
[['Original bytes',65,65],['Edit copy',65,66],['Restore copy',65,65],['Single bit error',65,65,true]],
[['First sighting',6,1],['Longer horizon',6,4],['Occlusion',6,4,true],['Reacquire',3,1]],
[['Stable supply',58,45],['Pressure drop',31,45],['Missing probe',31,45,true],['Recovery',54,45]],
[['Full supply',500,110],['Limited reserve',340,110],['Flow loss',340,110,true],['Reduce demand',340,85]],
[['One frame',1,6],['Six agree',6,6],['Mixed codes',6,6,true],['Raise minimum',6,8]],
[['Unfiltered pattern',5,0],['Narrow window',5,2],['Wider window',5,6],['Tracking loss',5,6,true]]
]
function rehearse(p,run){
 const target=$('#rehearsal'),stages=cases[p.i]
 target.innerHTML='<h3>Step through a scenario</h3><p>Choose a moment to load its simulated conditions, then adjust the controls above.</p>'+stages.map(([name,a,b,f=false],j)=>'<button data-stage="'+j+'"><small>0'+(j+1)+'</small> '+name+'<strong>'+labs[p.i][9](a,b,f)[1]+'</strong></button>').join('')
 target.onclick=e=>{
 const item=e.target.closest('button')
 if(!item)return
 const [,a,b,f=false]=stages[+item.dataset.stage]
 $('#a').value=a;$('#b').value=b;$('#fault').checked=f;run()
 item.setAttribute('aria-pressed','true')
 $('#signal').scrollIntoView({block:'center'})
 }
}
