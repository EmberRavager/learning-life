// A deterministic print of the lake, drawn at the width of the page.
function landscape(canvas){
 let last=0
 new ResizeObserver(()=>{
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||last===w)return
 last=w
 const d=Math.min(2,devicePixelRatio),W=canvas.width=w*d,H=canvas.height=h*d
 const c=canvas.getContext('2d'),{sin,cos,PI,exp}=Math
 let seed=126
 function random(){return (seed=seed*16807%2147483647)/2147483647}
 const noise=Array.from({length:4096},random)
 function ridge(x){
 let y=0
 for(let f=1;f<512;f*=2){
 let a=x*f,i=Math.floor(a),t=a-i
 y+=((noise[i%4096]-.5)*(1-t)+(noise[(i+1)%4096]-.5)*t)/f**.83
 }
 return y
 }
 const small=w<720
 const x0=small?.62:.755,y0=small?.60:.29
 function disk(x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
 }
 c.fillStyle='#faf8f2';c.fillRect(0,0,W,H)
 disk(x0*W,y0*H,Math.min(W*.076,H*.16),'#ff623a')
 const height=(x,k)=>{
 let m=small?.58:.15
 let peak=exp(-(((x-.89)/.22)**2))
 let a=[.65,.69,.74,.78,.85,1.03][k]-peak*[.42,.33,.26,.19,.16,.24][k]
 a-=.14*exp(-(((x-.58)/.115)**2))*(k<4?1:.12)
 a+=ridge(x*7+31*k+3)*.135+sin(31*x+k*4)*.026
 return (small?.39+.61*a:a)*H
 }
 const water=H*(small?.89:.804)
 for(let k=0;k<6;k++){
 const tint=['#d4def5','#a7c1ef','#719cef','#4979e0','#2555c8','#143da7'][k]
 c.fillStyle=tint
 for(let i=0;i<W;i++){
 let x=i/W,y=height(x,k)
 if(k>3)y-=random()**3*H*.022
 if(y<water||k===5)c.fillRect(i,y,1,H)
 }
 if(k===4){
 c.fillStyle='#e7ecf6';c.fillRect(0,water,W,H)
 for(let j=0;j<4200;j++){
 let x=random()*W,y=water+random()*(H-water)
 c.fillStyle=Math.abs(x/W-x0)<.03*random()?'#fa8664aa':'#356de24a'
 c.fillRect(x,y,random()*W*.025,d*random()*1.4)
 }
 }
 }
 function tree(x,y,r){
 c.fillStyle='#113ba4'
 c.fillRect(x-r*.012,y-r,r*.024,r)
 for(let j=0;j<100;j++){
 let a=random()*.91,b=(random()-.5)*r*.39*a
 c.beginPath();c.moveTo(x,y-r+r*a);c.lineTo(x+b,y-r+r*a+r*.075);c.lineTo(x,y-r+r*a+r*.09);c.fill()
 }
 }
 for(let j=0;j<260;j++){
 let x=.82+random()*.2
 tree(x*W,height(x,5)+H*.02,(.025+random()**4*.22)*(small?.6:1)*H)
 }
 for(let j=0;j<8;j++){
 let x=W*((small?.24:.51)+random()*.16),y=H*(y0+random()*.145-.06)
 let r=H*(.004+random()*.009)
 c.strokeStyle='#173775';c.lineWidth=d*1.2
 c.beginPath();c.moveTo(x-r,y-r*.36);c.quadraticCurveTo(x-r*.2,y-r*.35,x,y+r*.24);c.quadraticCurveTo(x+r*.42,y-r*.55,x+r,y-r*.61);c.stroke()
 }
 const wash=c.createLinearGradient(0,0,W,0)
 wash.addColorStop(0,'#faf8f2');wash.addColorStop(small?0:.235,'#faf8f2');wash.addColorStop(small?.26:.57,'#faf8f200')
 c.fillStyle=wash;c.fillRect(0,0,W,H)
 // A single sail and its reflection
 c.save();c.translate(W*(small?.47:.65),water+(H-water)*.44)
 let r=Math.min(W*.028,H*.061)
 c.fillStyle='#ff5024';c.beginPath();c.moveTo(0,-r*1.26);c.lineTo(0,-r*.12);c.lineTo(-r*.73,-r*.12);c.fill()
 c.fillStyle='#142b70';c.fillRect(2,-r*1.37,d,r*1.37);c.beginPath();c.moveTo(-r,0);c.lineTo(r*.72,0);c.lineTo(r*.48,r*.2);c.lineTo(-r*.74,r*.2);c.fill()
 c.restore()
 const pixels=c.getImageData(0,0,W,H),a=pixels.data
 for(let j=0;j<a.length;j+=4){
 let n=(random()-.5)*(a[j]<238?59:11)
 a[j]+=n;a[j+1]+=n;a[j+2]+=n
 }
 c.putImageData(pixels,0,0)
 }).observe(canvas)
}
if(document.querySelector('canvas'))landscape(document.querySelector('canvas'))
// Hover to inspect a second rendering of the terrain.
const sky=document.querySelector('.sky'),lens=document.createElement('canvas')
lens.className='lens';lens.ariaHidden=true;sky.append(lens)
const pen=lens.getContext('2d')
let frame
function reveal(e){
 const bounds=sky.getBoundingClientRect(),x=e.clientX-bounds.left,y=e.clientY-bounds.top
 if(e.target.closest('a')||e.target.closest('button')||(bounds.width>720?x<bounds.width*.4:y<bounds.height*.54)){lens.style.opacity=0;return}
 const w=bounds.width,h=bounds.height,d=Math.min(2,devicePixelRatio)
 cancelAnimationFrame(frame)
 frame=requestAnimationFrame(()=>{
 if(lens.width!==Math.round(w*d)||lens.height!==Math.round(h*d)){lens.width=Math.round(w*d);lens.height=Math.round(h*d)}
 const c=pen,r=Math.min(w*.21,116)
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
 c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip()
 c.fillStyle='#123cd5d9';c.fillRect(x-r,y-r,2*r,2*r)
 const points=[]
 for(let j=-16;j<=16;j++){
 const line=[]
 for(let i=-14;i<=14;i++){
 const u=x+i*10,v=y+j*11
 const z=24*Math.sin(u/44+v/59)*Math.cos(v/46)+8*Math.cos(u/21-v/31)+15*Math.sin(u/87)
 line.push([u,v+z])
 }
 points.push(line)
 }
 c.lineWidth=.8;c.strokeStyle='#f2fdffab'
 for(let j=0;j<points.length;j++){
 c.beginPath();points[j].forEach(([u,v])=>c.lineTo(u,v));c.stroke()
 if(j)points[j].forEach(([u,v],i)=>{c.beginPath();c.moveTo(u,v);c.lineTo(...points[j-1][i]);c.stroke()})
 }
 c.restore();c.strokeStyle='#ff582c';c.lineWidth=2;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()
 c.fillStyle='#ff582c';c.fillRect(x-9,y-1,18,2);c.fillRect(x-1,y-9,2,18)
 lens.style.opacity=1
 })
}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 sky.onpointermove=sky.onpointerdown=reveal
 sky.onpointerleave=sky.onpointercancel=()=>{cancelAnimationFrame(frame);lens.style.opacity=0}
 sky.onpointerup=e=>{if(e.pointerType==='touch')setTimeout(()=>lens.style.opacity=0,700)}
}

