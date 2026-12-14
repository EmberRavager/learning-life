const topics=[
 ['LLM 与 Agent','branch:agent',24,26],['Physical AI','branch:physical',68,15],
 ['机器学习','branch:ml',82,43],['机器人学','branch:robotics',73,76],
 ['数学基础','branch:math',34,84],['软件工程','branch:engineering',17,59]
]
const groups={"engineering": ["python", "backend", "agent-runtime", "git-linux", "cpp", "numpy"], "agent": ["prompt-context", "transformer", "training-stages", "icl-cot", "tool-calling", "agent-loop", "rag", "embedding-bm25", "reranker-ann", "rag-eval", "agent-eval", "agent-security"], "math": ["vectors", "matrices", "3d-geometry", "pose", "calculus", "chain-rule", "probability", "statistics", "optimization"], "ml": ["ml-basics", "loss-generalization", "gradient-descent", "neural-net", "pytorch", "computer-vision", "reinforcement-learning", "imitation-learning"], "robotics": ["robot-state", "forward-kinematics", "inverse-kinematics", "dynamics", "sensors", "state-estimation", "astar", "motion-planning", "control", "slam", "ros2", "tf2", "mujoco"], "physical": ["vlm", "vla", "world-models", "foundation-models", "robot-rl", "sim2real", "safety"]}
function updatePins(){
 let status={}
 try{status=JSON.parse(localStorage.getItem('physical-ai-knowledge-map-v1')).statuses||{}}catch{}
 $('#pins').innerHTML=topics.map(([t,id,x,y])=>{
 const items=groups[id.split(':')[1]],done=items.filter(key=>status[key]==='mastered').length
 return `<a class="pin ${done?'lit':''}"  style="left:${x}%;top:${y}%" href="physical-ai.html#${id}">${t} <span>${done}/${items.length}</span></a>`}).join('')
}
addEventListener('pageshow',updatePins)
addEventListener('storage',updatePins)
updatePins()
const tau=Math.PI*2,{cos,sin,PI}=Math
function paint(canvas,draw){
 new ResizeObserver(()=>{
 const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2)
 if(!w||!h)return
 canvas.width=w*d;canvas.height=h*d
 const c=canvas.getContext('2d')
 c.scale(d,d)
 draw(c,w,h)
 }).observe(canvas)
}
function dot(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function edge(c,x,y,X,Y,color){
 c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
paint($('.atlas canvas'),(c,w,h)=>{
 let seed=58
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const R=Math.min(h*.385,w*.306)
 c.translate(w/2,h/2);c.scale(R/210,R/210)
 c.globalCompositeOperation='lighter'
 for(let i=0;i<1250;i++){
 let a=tau*rand(),r=200+145*rand()**3
 dot(c,cos(a)*r,sin(a)*r*.75,rand()*.98,'rgba(180,245,135,'+rand()*.45+')')
 }
 for(let i=0;i<9;i++){
 c.beginPath();c.ellipse(0,0,220+rand()*105,50+rand()*140,(rand()-.5)*1.5,0,tau)
 c.strokeStyle='#b5fa5c38';c.lineWidth=.65;c.stroke()
 }
 let pts=[]
 for(let i=0;i<1020;i++){
 let a=rand()*tau,z=rand()*2-1,r=(i<740?210:rand()*208)*Math.sqrt(1-z*z)
 let x=r*cos(a),y=r*sin(a)
 c.lineWidth=.52
 for(let [X,Y,Z] of pts){
 let dist=(X-x)**2+(Y-y)**2+((Z-z)*170)**2
 if(dist<1910||dist<19000&&rand()<.013)edge(c,x,y,X,Y,'rgba(163,244,98,'+(.17+.113*z)+')')
 }
 pts.push([x,y,z])
 }
 for(let [x,y,z] of pts){
 let s=rand()**5*2.1+1+z*.6
 if(s>2.45){
 let g=c.createRadialGradient(x,y,0,x,y,s*5)
 g.addColorStop(0,'#9dff56c0');g.addColorStop(.3,'#86ff3433');g.addColorStop(1,'#76ff3400')
 dot(c,x,y,s*5,g)
 }
 dot(c,x,y,s,'rgba(165,251,85,'+(.71+.28*z)+')')
 }
 for(let i=0;i<5100;i++){
 let a=rand()*tau,r=210*Math.sqrt(1-rand()**2)
 dot(c,r*cos(a),r*sin(a),rand()*.84,'#c4ff93a0')
 }
 topics.forEach(([t,id,x,y])=>{
 x=(x/100-.5)*w*210/R;y=(y/100-.5)*h*210/R
 let a=Math.atan2(y,x),X=cos(a)*153,Y=sin(a)*153
 edge(c,x,y,X,Y,'#cdff92ba');dot(c,X,Y,4,'#baff6a')
 })
})
document.querySelectorAll('.cover canvas').forEach((el,i)=>paint(el,(c,w,h)=>{
 c.scale(w/400,h/190)
 let hue=[94,247,27,183,331,53][i],color=(l,a)=>'hsla('+hue+',90%,'+l+'%,'+a+')'
 let g=c.createRadialGradient(200,112,0,200,112,239)
 g.addColorStop(0,color(19,.74));g.addColorStop(1,color(4,.64));c.fillStyle=g;c.fillRect(0,0,400,190)
 c.lineWidth=.7
 if(i%3===0){
 for(let j=0;j<64;j++){
 c.beginPath()
 for(let x=0;x<=400;x+=2)c.lineTo(x,81+j*.8+sin(x*.019+j*.045)*46*cos(x*.009-1.8)+sin(x*.036-j*.05)*25)
 c.strokeStyle=color(60+j*.4,.75);c.stroke()
 }
 }else if(i%3===1){
 for(let x=0;x<400;x+=16)for(let y=0;y<200;y+=16)dot(c,x,y,.7,color(82,.42))
 for(let j=0;j<4;j++){
 c.beginPath();let y=126-j*24
 c.moveTo(200,y-43);c.lineTo(294,y);c.lineTo(200,y+43);c.lineTo(106,y);c.closePath()
 c.fillStyle=color(38+j*9,.54);c.shadowBlur=17;c.shadowColor=color(60,.7);c.fill()
 c.strokeStyle=color(84,1);c.lineWidth=1.3;c.stroke();c.shadowBlur=0
 for(let k=-4;k<=4;k++)edge(c,200+k*18,y-43+Math.abs(k)*8.2,200+k*18,y+43-Math.abs(k)*8.2,color(90,.28))
 }
 }else{
 for(let j=0;j<48;j++){
 c.beginPath()
 for(let x=0;x<=400;x+=3){
 let height=93*Math.exp(-((x-241+j*1.2)**2+(j-12)**2*14)/3700)+45*Math.exp(-((x-102)**2+(j-29)**2*9)/2400)
 c.lineTo(x,84+j*2.7-height*(1+sin(x*.12+j*.32)*.09)+sin(x*.05+j*.18)*11)
 }
 c.strokeStyle=color(78-j*.45,.92);c.stroke()
 }
 }
}))