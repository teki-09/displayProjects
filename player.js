let stop=()=>{}
async function play(p,id,prev,next){
 const [file,title,,sec,w,h]=p.rows[id-1],ds=times[p.i][id-1],last=ds.length-1
 const box=$('#player')
 box.innerHTML=`<div id="screen"><div class="film" style="aspect-ratio:${w}/${h}"><canvas width="${w}" height="${h}" aria-label="${title}"></canvas><div id="mark" hidden></div><span id="loading">Opening recording…</span></div>
 <div class="controls"><button id="toggle">Play</button><input id="seek" type="range" min="0" max="${last}" value="0" aria-label="Frame"><small id="clock"></small><button id="full">Expand</button></div>
 <div class="actions"><button id="restart">Replay</button><button id="compare">Compare frames</button><label><input id="guide" type="checkbox"> Highlight changes</label><a href="${file}" target="_blank">GIF ↗</a></div></div>`
 box.insertAdjacentHTML('beforeend','<details id="stats"><summary>Playback diagnostics</summary><pre id="metrics">Reading GIF…</pre><p>These are gallery measurements. Browser cache and device speed affect timings. Source application telemetry is unavailable in a GIF.</p></details>')
 let loadTime=0,size=0,frames=0,cost=0
 const screen=$('#screen'),c=$('canvas'),ctx=c.getContext('2d',{willReadFrequently:true}),seek=$('#seek'),btn=$('#toggle'),clock=$('#clock'),mark=$('#mark')
 let dead=false,d,timer,i=0,running=!quiet(),busy=false,compare=false,start=0,first,end
 stop=()=>{dead=true;clearTimeout(timer);d?.close();document.onkeydown=null;document.body.style.overflow=''}
 const expand=()=>{if(document.fullscreenElement)return document.exitFullscreen()
 if(screen.classList.contains('expanded')){screen.classList.remove('expanded');document.body.style.overflow='';$('#full').textContent='Expand';return}
 function fit(){screen.classList.add('expanded');document.body.style.overflow='hidden';$('#full').textContent='Close'}
 if(screen.requestFullscreen)screen.requestFullscreen().catch(fit);else fit()}
 $('#full').onclick=c.onclick=expand
 screen.onfullscreenchange=()=>$('#full').textContent=document.fullscreenElement?'Close':'Expand'
 c.ontouchstart=e=>start=e.touches[0].clientX
 c.ontouchend=e=>{let diff=e.changedTouches[0].clientX-start;if(!compare&&Math.abs(diff)>70)(diff>0?prev:next)()}
 document.onkeydown=e=>{if(e.target.matches('input,select,button,textarea')||$('dialog[open]'))return
 if(e.key==='ArrowLeft')prev();if(e.key==='ArrowRight')next();if(e.key===' '){e.preventDefault();btn.click()}if(e.key==='Escape'&&screen.classList.contains('expanded'))expand()}
 function status(){
 btn.textContent=running?'Pause':'Play';seek.value=i
 clock.textContent=(ds.slice(0,i).reduce((a,b)=>a+b,0)/1000).toFixed(1)+' / '+sec+'s'}
 function changed(a,b){
 let scores=new Uint32Array(40),max=0,idx=0
 for(let y=0;y<h;y+=6)for(let x=0;x<w;x+=6){let z=(y*w+x)*4,j=Math.floor(y*5/h)*8+Math.floor(x*8/w)
 if(Math.abs(a[z]-b[z])+Math.abs(a[z+1]-b[z+1])+Math.abs(a[z+2]-b[z+2])>90&&++scores[j]>max){idx=j;max=scores[j]}}
 if(max>2){mark.hidden=false;mark.style.left=(idx%8)*12.5+'%';mark.style.top=Math.floor(idx/8)*20+'%'}}
 async function draw(j){
 if(dead||!d||busy||compare)return
 busy=true;clearTimeout(timer)
 try{
 const stamp=performance.now(),{image}=await d.decode({frameIndex:j})
 if(dead||compare){image.close();return}
 let prior=$('#guide').checked&&j?ctx.getImageData(0,0,w,h).data:null
 ctx.drawImage(image,0,0);image.close();i=j;
 frames++;cost+=performance.now()-stamp
 if($('#stats').open||frames===1)$('#metrics').textContent='GET '+file+'\n↓  '+size.toLocaleString()+' bytes read in '+loadTime.toFixed(1)+' ms\nGIF decoder → canvas '+w+' × '+h+'\nFrame '+(j+1)+' of '+ds.length+' · '+(cost/frames).toFixed(2)+' ms average decode and draw submission\nRGBA buffer estimate '+(w*h*4/1048576).toFixed(2)+' MiB'
 mark.hidden=true
 if(prior)changed(prior,ctx.getImageData(0,0,w,h).data)
 if(!j)first=ctx.getImageData(0,0,w,h)
 status();if(running)timer=setTimeout(()=>draw(i===last?0:i+1),ds[i])
 }finally{busy=false}}
 function toggle(){running=!running;clearTimeout(timer);status();if(running)draw(i)}
 btn.onclick=toggle;seek.oninput=()=>{running=false;draw(+seek.value)}
 $('#restart').onclick=()=>{running=true;draw(0)}
 $('#guide').onchange=()=>mark.hidden=true
 $('#compare').onclick=async()=>{
 if(busy||!first)return
 running=false;clearTimeout(timer);compare=!compare;mark.hidden=true
 c.parentNode.classList.toggle('compare',compare)
 c.onclick=compare?null:expand
 c.onpointerdown=compare?e=>{c.setPointerCapture(e.pointerId);slide(e)}:null
 function slide(e){let r=c.getBoundingClientRect();seek.value=(e.clientX-r.left)*100/r.width;seek.oninput()}
 c.onpointermove=compare?e=>{if(c.hasPointerCapture(e.pointerId))slide(e)}:null
 btn.disabled=$('#restart').disabled=compare;$('#compare').textContent=compare?'Exit comparison':'Compare frames'
 if(!compare){seek.max=last;seek.oninput=()=>{running=false;draw(+seek.value)};return draw(i)}
 status();clock.textContent='Drag · First / last';seek.max=100;seek.value=50
 const {image}=await d.decode({frameIndex:last});if(dead){image.close();return}
 ctx.drawImage(image,0,0);image.close();end=ctx.getImageData(0,0,w,h)
 seek.oninput=()=>{let x=w*seek.value/100;ctx.putImageData(end,0,0);ctx.putImageData(first,0,0,0,0,x,h);ctx.fillStyle='#ffd268';ctx.fillRect(x,0,3,h)}
 seek.oninput()}
 try{
 if(!window.ImageDecoder)throw Error()
 const startLoad=performance.now(),data=await (await fetch(file)).arrayBuffer()
 loadTime=performance.now()-startLoad;size=data.byteLength
 if(dead)return
 d=new ImageDecoder({data,type:'image/gif'});await d.tracks.ready
 if(dead)return
 await draw(0);$('#loading').remove()
 }catch(e){
 if(dead)return
 $('#stats').remove();$('#loading').remove();seek.hidden=true;$('#compare').hidden=true;$('#guide').parentNode.hidden=true
 const im=new Image();im.src=file;im.alt=title;im.onclick=expand;c.after(im);c.hidden=true
 btn.onclick=()=>{if(!im.hidden)ctx.drawImage(im,0,0,w,h);im.hidden=!im.hidden;c.hidden=!im.hidden;btn.textContent=im.hidden?'Play':'Pause'}
 $('#restart').onclick=()=>{im.src=file+'?replay='+Date.now();im.hidden=false;c.hidden=true;btn.textContent='Pause'}
 btn.textContent='Pause';if(quiet())im.onload=()=>{im.onload=null;btn.click()}
 }
}
