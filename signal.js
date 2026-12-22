function signal(i,a,b,f,out){
 let draw='',label
 function rect(x,y,w,h,ink='currentColor'){draw+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${ink}"/>`}
 function dot(x,y,r=7){draw+=`<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>`}
 function text(x,y,val){draw+=`<text x="${x}" y="${y}" font-size="14" fill="currentColor">${val}</text>`}
 const pale='#92aca4',amber='#db942c'
 switch(i){
 case 0:case 1:case 5:
 label=['Permission levels','Weighted cue strength',,,, 'Pump pressure'][i]
 const scale=i===0?180:3.6
 rect(12,38,360,16,pale);rect(12,38,(f&&i!==1?0:i===1&&!f?(a+80)/2:a)*scale,16);rect(12+b*scale,25,3,42,amber)
 text(12,90,i===0?'Gold marker = requested level':'Gold marker = threshold');break
 case 2:label='Gate and path timeline'
 rect(15,42,355,2);rect(15,35,b*5.8,16,pale);dot(15,43);if(!f)dot(15+a*5.8,43)
 text(12,82,'Shaded window ends at '+b+' s');break
 case 3:label='Original and working copy in binary'
 for(let j=0;j<8;j++){let x=15+j*45;rect(x,20,37,60,((a^(b^Number(f)))>>(7-j))&1?amber:pale);text(x+13,43,(a>>(7-j))&1);text(x+13,68,((b^Number(f))>>(7-j))&1)}break
 case 4:label='Projected travel over '+b+' seconds'
 let len=Math.max(30,a*b+5)
 rect(15,28,355,26,pale);rect(15+355*20/len,16,3,50,amber)
 if(!f)for(let j=0;j<=b;j++)dot(15+j*a*355/len,41,j===b?8:3)
 text(15,89,f?'Track unavailable':'One point per second · gold marker at 20 m');break
 case 6:label='Water reaching each bed'
 for(let j=0;j<4;j++){let x=16+92*j,fill=Math.min(b,Math.max(0,a*(f?.5:1)-j*b));rect(x,10,75,56,pale);rect(x,66-fill/b*56,75,fill/b*56);text(x,88,fill+' L')}break
 case 7:label='Votes across twelve frames'
 for(let j=0;j<12;j++)rect(11+j*30,25,24,40,f&&j===11?amber:j<a?'currentColor':pale)
 text(12,89,f?'Conflicting code flagged':'Required votes · '+b);break
 case 8:label='Synthetic source and processed scan lines'
 for(let j=0;j<64;j++){rect(j*6,10,6,37,Math.floor(j/a)%2?'white':'black');rect(j*6,53,6,37,'rgb('+Array(3).fill(out[2][j]).join(',')+')')}break
 }
 return `<figure><figcaption>${label}</figcaption><svg role="img" aria-label="${label}" viewBox="0 0 388 100">${draw}</svg></figure>`
}
