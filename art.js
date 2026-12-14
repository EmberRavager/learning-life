// Orthographic globe with procedural 3D terrain, a tilted debris belt and depth-tested landmarks.
const planets=[infra,...branches.slice(0,-1)]
const sectorName=b=>en?labels[branches.indexOf(b)]:b.title
const inventory=b=>nodes.filter(n=>n.domain===b.id)
const level=()=>Math.floor(nodes.filter(learned).length/5)+1
function mountWorld(host,active,choose){
 const home=page==='home',canvas=host.querySelector('canvas'),c=canvas.getContext('2d')
 const {sin,cos,PI,sqrt,abs,pow,floor}=Math,T=PI*2
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
 let seed=68327
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const small=innerWidth<720,N=small?256:512
 const tex=document.createElement('canvas');tex.width=tex.height=N
 const ctx=tex.getContext('2d'),im=ctx.createImageData(N,N)
 const grid=Float32Array.from({length:65536},rand),smooth=x=>x*x*(3-2*x)
 function noise(x,y,z){
 let i=floor(x),j=floor(y),k=floor(z),m=i+j*113+k*1259
 x=smooth(x-i);y=smooth(y-j);z=smooth(z-k)
 function f(o){return grid[o&65535]*(1-x)+grid[(o+1)&65535]*x}
 return ((1-y)*f(m)+y*f(m+113))*(1-z)+((1-y)*f(m+1259)+y*f(m+1372))*z
 }
 const M=N*2,map=new Float32Array(M*N),pixels=[]
 for(let j=0;j<N;j++){
 const y=2*(j+.5)/N-1,r=sqrt(1-y*y)
 for(let i=0;i<M;i++){
 const x=sin(T*i/M)*r,z=cos(T*i/M)*r
 let h=0,f=2.9
 for(let k=0;k<7;k++){h+=(noise(x*f+37,y*f-14,z*f+18)-.5)*pow(.57,k);f*=2.09}
 map[j*M+i]=h
 }
 for(let i=0;i<N;i++){
 const x=2*(i+.5)/N-1
 if(x*x+y*y>=1)continue
 const z=sqrt(1-x*x-y*y),l=clamp(-x*.64-y*.72+z*.16,0,1),rim=pow(1-z,2.4)
 const index=j*N+i
 im.data[index*4+3]=255
 pixels.push(index*4,j*M,floor((Math.atan2(x,z)/T+1)*M),l,rim,rand())
 }
}
 const cache=new Float32Array(pixels)
 let rendered=NaN,lastTilt=NaN
 function globe(angle){
 const shift=Math.round(-angle*M/T)
 if(shift===rendered&&lastTilt===tilt)return
 if(lastTilt!==tilt){
 lastTilt=tilt
 const ct=cos(tilt),st=sin(tilt)
 for(let i=0;i<cache.length;i+=6){
 const pixel=cache[i]/4,x=(pixel%N+.5)*2/N-1,y=(floor(pixel/N)+.5)*2/N-1,z=sqrt(1-x*x-y*y)
 cache[i+1]=clamp(floor((y*ct+z*st+1)*N/2),0,N-1)*M
 cache[i+2]=floor((Math.atan2(x,z*ct-y*st)/T+1)*M)
 }
 }
 rendered=shift
 const a=im.data
 for(let i=0;i<cache.length;i+=6){
 const k=cache[i],idx=cache[i+1]+((cache[i+2]+shift)&(M-1)),h=map[idx],l=cache[i+3],rim=cache[i+4],grain=cache[i+5]
 const elevation=Math.max(0,h+.035),land=elevation>0
 const reflection=Math.max(0,(map[idx+1]||0)-h)*20
 const v=(.055+l*l)*(land?.19+elevation*.85+reflection:.13+grain*.1)
 const heat=Math.max(0,1-abs(h+.035)*80)*(.18+grain**4*2.3)+((h>0&&h<.08&&grain>.945)?grain*1.6:0)
 const sun=rim*(.1+1.8*l)
 a[k]=8+v*128+heat*255+sun*420+rim*80
 a[k+1]=8+v*113+heat*111+sun*203+rim*52
 a[k+2]=26+v*218+heat*24+sun*128+rim*245
 }
 ctx.putImageData(im,0,0)
 }
 const dust=Array.from({length:small?2200:5100},()=>[rand()*T,1.22+rand()**2*.63,(rand()-.5)*.028,rand()])
 const stars=Array.from({length:650},()=>[rand(),rand(),rand()])
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 let paused=reduce,angle=0,tilt=0,scale=1,drag=null,frame,last=0,t=0,hot=null,visible=true
 let W,H,R,D,X,Y
 const pins=[]
 planets.forEach((b,i)=>{
 const group=inventory(b),lon=[0,-1.09,.93,2.1,-2.26,3.12,-.48][i],lat=[-.11,-.38,.32,-.35,.42,-.18,.83][i]
 const pin=(id,a,v)=>({id,b,lon:a,lat:v})
 pins.push(pin(b.id,lon,lat))
 if(!home)group.forEach((n,j)=>{
 const a=j*2.39996,r=.47*sqrt((j+1)/group.length)
 pins.push(pin(n.id,lon+r*cos(a)/cos(lat),lat+r*sin(a)))
 })
 })
 const byId=Object.fromEntries(pins.map(p=>[p.id,p]))
 const lines=home?[]:prerequisites.map(([a,b])=>[byId[a],byId[b]]).filter(pair=>pair.every(Boolean))
 const lit=new Set(nodes.filter(learned).map(n=>n.id))
 let focus=active||'infra',flight=null
 function center(id,animate=true){
 const p=byId[id];if(!p)return
 focus=id
 if(animate&&!paused){
 const diff=-p.lon-angle
 flight={a:angle,b:tilt,delta:Math.atan2(sin(diff),cos(diff)),to:p.lat,start:performance.now()}
 }else{flight=null;angle=-p.lon;tilt=p.lat;render()}
 }
 function resize(){
 W=host.clientWidth;H=host.clientHeight
 D=Math.min(devicePixelRatio,1.6);canvas.width=W*D;canvas.height=H*D
 X=W*.5;Y=H*.49;R=Math.min(W*.325,H*.378)
 render()
 }
 function circle(x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,T);c.fill()
 }
 function glow(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'transparent');circle(x,y,r,g)
 }
 function belt(front,r){
 c.save();c.rotate(-.32)
 for(let k=0;k<7;k++){
 const a=1.2+k*.097
 c.beginPath();c.ellipse(0,0,r*a,r*a*.21,0,front?0:PI,front?PI:T)
 c.strokeStyle=k===1?'#ffbc8baa':'#a4a6ff55';c.lineWidth=k===1?1:.55;c.stroke()
 }
 for(const [a,d,y,s] of dust){
 const u=a+t*.045/d,v=sin(u)
 if((v>0)!==front)continue
 c.fillStyle=s>.89?'#ffecd5':d<1.39?'#ff945480':'#b3a9ff80'
 const size=.38+s*s*1.18
 c.fillRect(r*d*cos(u),r*(d*v*.21+y),size,size)
 }
 const m=t*.12+1.12
 if((sin(m)>0)===front){
 const x=cos(m)*1.68*r,y=sin(m)*.35*r
 glow(x,y,22,'#ffa569');circle(x,y,3.5,'#fff8e5')
 }
 c.restore()
 }
 function render(){
 if(!W)return
 const r=R*scale
 c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H)
 stars.forEach(([x,y,s])=>{c.globalAlpha=.28+.26*sin(5*x+t)+s*.45;c.fillStyle='#eeeaff';c.fillRect(x*W,y*H,s*s*1.8,s*s*1.8)})
 c.globalAlpha=1;c.translate(X,Y)
 glow(0,0,r*1.58,'#664bedce');glow(-r*.62,-r*.56,r*.84,'#ff712dc9')
 belt(false,r)
 globe(angle)
 c.save();c.drawImage(tex,-r,-r,2*r,2*r);c.restore()
 c.beginPath();c.arc(0,0,r,0,T);c.strokeStyle='#dbc1ffb0';c.lineWidth=1;c.stroke()
 c.save();c.rotate(-tilt)
 for(let a=0;a<PI;a+=PI/10){
 c.beginPath();c.ellipse(0,0,Math.max(.1,r*abs(sin(a+angle))),r,0,0,T);c.strokeStyle='#ada6ff2d';c.lineWidth=.65;c.stroke()
 }
 c.restore()
 belt(true,r)
 for(const p of pins){
 const u=p.lon+angle,y=sin(p.lat),z=cos(p.lat)*cos(u)
 p.x=r*cos(p.lat)*sin(u);p.y=r*(y*cos(tilt)-z*sin(tilt));p.z=y*sin(tilt)+z*cos(tilt)
 }
 for(const [a,b] of lines){
 if(a.z<.05||b.z<.05)continue
 const bright=lit.has(a.id)&&lit.has(b.id)
 c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y)
 c.strokeStyle=bright?'#ffbb77':a===hot||b===hot?'#fff':'#cecaff58';c.lineWidth=bright?2:1;c.stroke()
 }
 const boxes=[];for(const p of pins)p.box=null
 const shown=pins.filter(p=>p.z>.04).sort((a,b)=>Number(b===hot)-Number(a===hot)||Number(b.id===focus)-Number(a.id===focus)||b.z-a.z)
 for(const p of shown){
 const {x,y,id,b}=p,hub=id===b.id,selected=id===focus||p===hot,done=lit.has(id)
 const color=done||selected?'#ff863f':hub?'#ab9eff':'#b7caff'
 const size=selected?6:hub?5:3.1
 glow(x,y,size*4,color);circle(x,y,size+1.5,'#11132b');circle(x,y,size,color);circle(x,y,size*.53,'#fff')
 if(selected||done){c.beginPath();c.arc(x,y,size+5+sin(t*3),0,T);c.strokeStyle=color;c.stroke()}
 if(!hub&&!selected)continue
 const label=hub?sectorName(b):node(id).title
 c.font='600 '+(W<500?11:13)+'px Arial,sans-serif'
 const w=c.measureText(label).width+20,h=27
 const left=clamp(x-w/2,-X+2,X-w-2),top=y-44
 if(boxes.some(([l,v,d])=>abs(v-top)<32&&left<l+d+5&&left+w>l-5))continue
 boxes.push([left,top,w]);p.box=[left,top,w]
 c.beginPath();c.roundRect(left,top,w,h,6);c.fillStyle=selected?'#ff8144':'#101022ea';c.fill()
 c.strokeStyle=selected?'#ffd2af':'#8383b8';c.stroke()
 c.fillStyle=selected?'#160f20':'#fff';c.fillText(label,left+10,top+18)
 }
 }
 function hit(e){
 const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left-X,y=e.clientY-rect.top-Y
 let found=null,min=small?21:14
 for(const p of pins){
 if(p.z<.04)continue
 if(p.box){const [l,v,w]=p.box;if(x>=l&&x<l+w&&y>=v&&y<v+27&&min>9)found=p}
 const dist=Math.hypot(p.x-x,p.y-y)
 if(dist<min){min=dist;found=p}
 }
 return found
 }
 function loop(now){
 if(!host.isConnected)return
 if(visible&&!paused&&!drag&&!hot&&!document.querySelector('dialog[open]')&&now-last>32){
 const step=Math.min(.05,(now-last)/1000);last=now;t+=step
 if(flight){
 const v=clamp((now-flight.start)/540,0,1),ease=v*v*(3-2*v)
 angle=flight.a+flight.delta*ease;tilt=flight.b+(flight.to-flight.b)*ease
 if(v===1)flight=null
 }else if(home)angle+=step*.045
 render()
 }
 frame=requestAnimationFrame(loop)
 }
 const play=host.querySelector('.play')
 function update(){play.textContent=paused?tr('▷ 播放','▷ Play'):tr('Ⅱ 暂停','Ⅱ Pause')}
 play.onclick=()=>{paused=!paused;flight=null;update()};update()
 host.querySelector('.plus').onclick=()=>{scale=Math.min(2.5,scale+.22);render()}
 host.querySelector('.minus').onclick=()=>{scale=Math.max(.68,scale-.22);render()}
 host.querySelector('.reset').onclick=()=>{scale=1;center(focus)}
 canvas.onpointerdown=e=>{flight=null;drag={x:e.clientX,y:e.clientY,a:angle,b:tilt};canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
 if(drag){angle=drag.a+(e.clientX-drag.x)/(R*scale);tilt=clamp(drag.b-(e.clientY-drag.y)/(R*scale),-1.48,1.48);hot=null}
 else{hot=hit(e);canvas.style.cursor=hot?'pointer':'grab'}
 render()
 }
 canvas.onpointerup=e=>{
 const click=drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6
 drag=null;hot=null
 if(click){const p=hit(e);if(p)choose(p)}
 }
 canvas.onpointercancel=()=>drag=null
 canvas.onpointerleave=()=>{hot=null;render()}
 const ro=new ResizeObserver(resize);ro.observe(host)
 const io=new IntersectionObserver(es=>visible=es[0].isIntersecting);io.observe(host)
 resize();center(focus,false);frame=requestAnimationFrame(loop)
 return {center,stop(){cancelAnimationFrame(frame);ro.disconnect();io.disconnect()}}
}
function space(){
 return `<canvas aria-label="${tr('拖动旋转知识星球','Drag to rotate the planet')}"></canvas><div class="orbitbar"><button class="play"></button><button class="minus" aria-label="Zoom out">−</button><button class="plus" aria-label="Zoom in">+</button><button class="reset">${tr('复位','Reset')}</button></div>`
}
if(page==='home'){
 const sky=$('.sky')
 sky.querySelector('canvas').remove()
 sky.insertAdjacentHTML('beforeend','<div class="world">'+space()+'</div>')
 const world=mountWorld($('.world'),'infra',p=>location.href='physical-ai.html#planet:'+p.id)
 $('.lead p').textContent=tr('一名做过机器人和电商项目的 AI Agent 开发工程师。','AI agent engineer working across robotics and e-commerce.')
 $('.lead small').textContent='✦　AI AGENT ENGINEER　/　HZ'
 $('.lead .primary').innerHTML=tr('进入知识星球　↗','Enter planet　↗')
 $('.lead .plain').href='physical-ai.html#branch:infra'
 $('.lead .plain').textContent='AI Infra　→'
 $('.sky').insertAdjacentHTML('afterend',`<section class="wrap lanes"><div class="split"><small>${tr('选择探索领域','SELECT A SECTOR')}　/　07</small><small>LV. ${level()}　·　${nodes.filter(learned).length} / ${nodes.length}</small></div><div class="tracks">${planets.map((b,i)=>`<a href="physical-ai.html#planet:${b.id}" data-sector="${b.id}"><small>0${i+1}　╱　${inventory(b).length}</small><strong>${sectorName(b)}</strong></a>`).join('')}</div></section>`)
 document.querySelectorAll('[data-sector]').forEach(a=>a.onmouseenter=a.onfocus=()=>world.center(a.dataset.sector))
 $('.duo>div:last-child').remove()
 $('.duo').append($('.about'))
 addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
}

// Small wireframe collectibles. Project a distinct solid for each sector.
if(page==='home'){
 const solids=[]
 document.querySelectorAll('[data-sector]').forEach((link,index)=>{
 const icon=document.createElement('canvas')
 icon.width=icon.height=168;icon.ariaHidden=true;link.prepend(icon)
 const pen=icon.getContext('2d'),verts=[],edges=[]
 const {cos,sin,PI}=Math
 function ring(n,r,h,offset=0){
 const start=verts.length
 for(let i=0;i<n;i++){
 const a=i*PI*2/n+offset
 verts.push([r*cos(a),h,r*sin(a)]);edges.push([start+i,start+(i+1)%n])
 }
 return start
 }
 function join(a,b,n,skip=0){for(let i=0;i<n;i++)edges.push([a+i,b+(i+skip)%n])}
 if(index===0||index===1){
 for(let k=-1;k<=1;k++){
 const a=ring(4,1,k*.56),b=ring(4,1,k*.56+.18);join(a,b,4)
 if(index===1)break
 }
 if(index===1)join(0,ring(4,1,.72),4)
 }else if(index===2||index===3){
 const n=index===2?5:4;ring(n,.87,0)
 verts.push([0,-1.2,0],[0,1.2,0])
 for(let j=0;j<n;j++){edges.push([j,n],[j,n+1]);if(index===2)edges.push([j,(j+2)%n])}
 }else if(index===4){
 for(let k=0;k<5;k++)ring(9,.9,k*.36-.72,k*.23)
 for(let k=0;k<4;k++)join(k*9,(k+1)*9,9)
 }else if(index===5){
 join(ring(6,.84,-.72),ring(6,.84,.72),6)
 join(ring(6,1,0),ring(6,.52,0),6)
 }else{
 for(let k=-3;k<=3;k++)ring(12,cos(k*.41),sin(k*.41))
 for(let k=0;k<6;k++)join(k*12,(k+1)*12,12)
 }
 let spin=index*.4+.42
 function paint(){
 pen.clearRect(0,0,168,168)
 const pts=verts.map(([x,y,z])=>{
 const u=x*cos(spin)-z*sin(spin),v=z*cos(spin)+x*sin(spin),depth=v*.85+y*.52
 return [84+u*57,84+(y*.85-v*.52)*57,depth]
 })
 pen.lineWidth=2.2;pen.strokeStyle=index?'#b5abff':'#ffae73'
 edges.forEach(([i,j])=>{const a=pts[i],b=pts[j];pen.globalAlpha=.57+.19*(a[2]+b[2]);pen.beginPath();pen.moveTo(a[0],a[1]);pen.lineTo(b[0],b[1]);pen.stroke()})
 }
 paint()
 solids.push(()=>{spin+=link.matches(':hover,:focus')?.036:.006;paint()})
 })
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 let stamp=0
 function tick(now){if(now-stamp>45){stamp=now;solids.forEach(fn=>fn())}requestAnimationFrame(tick)}
 requestAnimationFrame(tick)
 }
}
