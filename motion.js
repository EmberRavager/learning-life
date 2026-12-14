// Shared feedback. All learning controls remain usable without motion or audio.
const calm=matchMedia('(prefers-reduced-motion: reduce)')
const sound=document.createElement('button')
$('.tools').prepend(sound)
let audible=read('emberAudio')===true,audio
function syncSound(){
 sound.setAttribute('aria-pressed',String(audible))
 sound.title=tr('交互音效','Interface sounds')
 sound.setAttribute('aria-label',sound.title)
 sound.innerHTML=`<svg width="22" height="20" stroke="currentColor" fill="none" stroke-width="1.7" viewBox="0 0 24 24"><path d="M3 9H7L12 5V19L7 15H3Z"/><path d="${audible?'M15 8Q19 12 15 16 M18 5Q25 12 18 19':'M16 9L22 15M22 9L16 15'}"/></svg>`
}
function beep(ok){
 if(!audible||!window.AudioContext)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume()
 ;(ok?[523,784,1046]:[480]).forEach((f,i)=>{
 const tone=audio.createOscillator(),amp=audio.createGain(),t=audio.currentTime+i*.073
 tone.type='sine';tone.frequency.setValueAtTime(f,t)
 amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(.045,t+.009);amp.gain.exponentialRampToValueAtTime(.0001,t+.14)
 tone.connect(amp).connect(audio.destination);tone.start(t);tone.stop(t+.16)
 })
}
syncSound()
sound.onclick=()=>{audible=!audible;write('emberAudio',audible);syncSound();beep(true)}
function confetti(x,y){
 if(calm.matches)return
 for(let i=0;i<18;i++){
 const a=i*2.4,r=24+Math.random()*72,el=document.createElement('i')
 el.className='spark'
 el.style.cssText='left:'+x+'px;top:'+y+'px;--u:'+Math.cos(a)*r+'px;--v:'+Math.sin(a)*r+'px;background:'+(i%2?'var(--mint)':'var(--accent)')
 document.body.append(el);setTimeout(()=>el.remove(),500)
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a,summary,input[type=checkbox]')
 if(!el||el===sound)return
 const good=el.matches('[data-id][aria-pressed=false],#done:not(.complete),[data-m]:checked')||(el.id==='toggle'&&!el.textContent.includes('✓'))
 if(good)confetti(e.clientX,e.clientY)
 beep(good)
},true)
const line=document.createElement('div')
line.id='scrollLine';document.body.append(line)
function progress(){
 const max=document.documentElement.scrollHeight-innerHeight
 line.style.transform='scaleX('+(max>2?scrollY/max:0)+')'
}
addEventListener('scroll',progress,{passive:true});new ResizeObserver(progress).observe(document.body);progress()
if(page==='rag'){
 const update=()=>document.querySelectorAll('.rag article div').forEach(el=>el.style.setProperty('--ratio',Number(el.querySelector('strong').textContent)*100+'%'))
 new MutationObserver(update).observe($('.rag article'),{childList:true});update()
}
if(page==='home'){
 const hero=$('.hero'),canvas=$('#ash'),ctx=canvas.getContext('2d')
 let w,h,visible=true,last=0
 const particles=Array.from({length:85},()=>({x:Math.random(),y:Math.random(),z:.12+Math.random()**3,life:Math.random()*6}))
 function size(){
 w=canvas.width=hero.clientWidth;h=canvas.height=hero.clientHeight
 }
 new ResizeObserver(size).observe(hero)
 new IntersectionObserver(es=>visible=es[0].isIntersecting).observe(hero)
 function frame(now){
 if(visible&&!calm.matches&&now-last>=32){
 const dt=Math.min(50,now-last);last=now
 ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter'
 for(const p of particles){
 p.x=(p.x+dt*.085*p.z/w)%1;p.y=(p.y-dt*.046*p.z/h+1)%1
 const x=p.x*w,y=p.y*h
 ctx.strokeStyle='rgba(255,76,42,'+(.45+.4*Math.sin(now*.003+p.life))+')'
 ctx.lineWidth=p.z*2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+10*p.z,y-5*p.z);ctx.stroke()
 }
 }requestAnimationFrame(frame)
 }
 size();requestAnimationFrame(frame)
 hero.onpointermove=e=>{
 if(calm.matches||e.pointerType==='touch')return
 const r=hero.getBoundingClientRect()
 hero.style.setProperty('--dx',(e.clientX/w-.5)*15+'px')
 hero.style.setProperty('--dy',((e.clientY-r.top)/h-.5)*10+'px')
 }
 document.querySelectorAll('.portal').forEach(el=>{
 el.onpointerenter=()=>{
 if(calm.matches)return
 const flash=document.createElement('div');flash.className='shine';el.append(flash);setTimeout(()=>flash.remove(),750)
 }
 el.onpointermove=e=>{
 if(calm.matches||e.pointerType==='touch')return
 const r=el.getBoundingClientRect()
 el.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*12+'deg')
 el.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*12+'deg')
 }
 el.onpointerleave=()=>el.removeAttribute('style')
 })
}// Avoid starting native link drags when swiping across navigation.
document.addEventListener('dragstart',e=>{if(e.target.closest('.mission,.roster,.portal,.tabs,.domains'))e.preventDefault()})
