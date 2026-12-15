const tones=['#77e8d3','#ff7569','#8dc7ff','#b0a4ff','#fed27e','#fa95bd','#67dcff','#97ea94']
const allPractice=Object.values(checks).flat().length
const domainName=b=>en?labels[branches.indexOf(b)]:b.title
function strip(b,kind){
 return '<div class="domainStrip">'+branches.map((item,i)=>{
 const arr=inventory(item)
 return `<a href="#${kind}:${item.id}" style="--tone:${tones[i]}" ${item===b?'aria-current="true"':''}><i></i>${domainName(item)}<small>${arr.filter(learned).length}/${arr.length}</small></a>`
 }).join('')+'</div>'
}
function overview(){
 const s=read(graphKey),mastered=nodes.filter(learned).length
 return `<section class="atlasShell">
 <div class="constellation">
 <div class="gbar"><small>${tr('全域关系','ALL CONNECTIONS')}　/　${nodes.length} ${tr('主题','TOPICS')}</small><div><button data-zoom="out" aria-label="Zoom out">−</button><button data-zoom="reset">${tr('复位','Reset')}</button><button data-zoom="in" aria-label="Zoom in">+</button></div></div>
 <div id="fieldMap"></div><div class="key"><span>◉　${tr('领域','Domain')}</span><span>○　${tr('主题','Topic')}</span><span>✦　${tr('已掌握','Mastered')}</span><span>┄　${tr('先修关系','Prerequisite')}</span></div></div>
 <aside class="navigator"><div id="domainInfo"></div><div class="summaryLine"><span>${tr('已掌握','Mastered')} <b>${mastered}/${nodes.length}</b></span><span>${tr('分项练习','Practice')} <b>${nodes.reduce((a,n)=>a+completedChecks(n.id,s),0)}/${allPractice}</b></span></div></aside></section>`
}
let currentDomain=null
function wireOverview(){
 const pane=$('#fieldMap'),info=$('#domainInfo'),mobile=innerWidth<=760
 const w=mobile?540:1060,h=mobile?820:680
 const centers=mobile?[[126,111],[399,124],[124,700],[126,537],[410,520],[406,691],[131,305],[410,300]]:
 [[174,155],[562,113],[174,509],[373,555],[716,543],[901,401],[348,288],[865,176]]
 const positions={},groups=[],markers=[],links=[]
 const s=read(graphKey)
 branches.forEach((b,i)=>{
 const [x,y]=centers[i],color=tones[i],arr=inventory(b),num=arr.filter(learned).length
 const title=domainName(b),rad=mobile?76:88
 const label=en?title.replace('Computer Systems & Operating Systems','Computer Systems').replace('Networking, Databases & Distributed Systems','Networks & Data').replace('Production Engineering & Cloud Native','Production Engineering').replace('LLM & Model Engineering','LLM Engineering').replace('Agent Runtime & Harness','Agent Runtime').replace('Agent Evaluation & Security','Agent Evaluation').replace('AI Infra & Inference Systems','AI Infra').replace('Robot Agent & Embodied AI','Robot Agent'):title.replace('计算机系统与操作系统','计算机系统').replace('网络、数据库与分布式系统','网络与数据').replace('生产工程与云原生','生产工程').replace('LLM 与模型工程','LLM 工程').replace('Agent Runtime 与 Harness','Agent Runtime').replace('Agent Evaluation 与安全','Agent 评估').replace('AI Infra 与推理系统','AI Infra').replace('Robot Agent 与具身智能','Robot Agent')
 groups.push(`<g class="hub" data-domain="${b.id}" style="--tone:${color}" transform="translate(${x} ${y})">
 <circle r="${rad}" class="haze"/><circle r="${rad-10}" class="halo"/><circle r="32" class="halo"/>
 <path d="M-16 0 0 -16 16 0 0 16Z" fill="${color}" opacity=".3"/><path d="M-9 0 0 -9 9 0 0 9Z" fill="${color}"/>
 <text y="42">${label}</text><text y="62" class="tally">${num} / ${arr.length}</text></g>`)
 // Place topics on an open arc so domain names have their own reserved space.
 arr.forEach((n,j)=>{
 const angle=2.14+(j/(arr.length-1))*5.12,r=rad-5+(j%2)*19
 const px=x+Math.cos(angle)*r,py=y+Math.sin(angle)*r
 positions[n.id]=[px,py]
 const done=learned(n)
 links.push(`<path d="M${x} ${y} L${px} ${py}" stroke="${color}" opacity=".27"/>`)
 markers.push(`<g data-topic="${n.id}" data-parent="${b.id}" class="orb ${done?'done':''}" transform="translate(${px} ${py})" style="--tone:${color}">
 <circle r="14" fill="transparent"/><circle class="point" r="${done?8:5}"/>${done?'<path d="M-4 0 -1 3 5 -4" stroke="#08151f" stroke-width="2" fill="none"/>':''}<title>${n.title}</title></g>`)
 })
 })
 const paths=prerequisites.map(([a,b],i)=>{
 const [x,y]=positions[a],[u,v]=positions[b]
 return `<path data-from="${a}" data-to="${b}" class="dependency" d="M${x} ${y} Q${(x+u)/2+(v-y)*.16} ${(y+v)/2-(u-x)*.16} ${u} ${v}"/>`
 })
 pane.innerHTML=`<svg viewBox="0 0 ${w} ${h}" aria-label="${tr('全站知识关系图','All knowledge areas')}" role="group"><g id="unified">${links.join('')}${paths.join('')}${groups.join('')}${markers.join('')}</g></svg><div class="topicHint" hidden></div>`
 const svg=$('#fieldMap svg'),layer=$('#unified'),tip=$('.topicHint')
 const zoom={x:0,y:0,k:1}
 const apply=()=>layer.setAttribute('transform',`translate(${zoom.x} ${zoom.y}) scale(${zoom.k})`)
 function adjust(k,x=w/2,y=h/2){
 const next=Math.min(3.6,Math.max(.75,k))
 zoom.x=x-(x-zoom.x)*next/zoom.k;zoom.y=y-(y-zoom.y)*next/zoom.k;zoom.k=next;apply()
 }
 function home(){Object.assign(zoom,{x:0,y:0,k:1});apply()}
 function point(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())}
 let drag=null
 svg.onpointerdown=e=>{drag={p:point(e),el:e.target,x:zoom.x,y:zoom.y,moved:false};svg.setPointerCapture(e.pointerId)}
 const resetTip=()=>{tip.hidden=true;pane.querySelectorAll('.focus').forEach(e=>e.classList.remove('focus'));layer.classList.remove('looking')}
 function find(id){
 resetTip()
 if(!id)return
 const orb=pane.querySelector('[data-topic="'+id+'"]')
 if(!orb)return
 layer.classList.add('looking');orb.classList.add('focus')
 pane.querySelectorAll('[data-from="'+id+'"],[data-to="'+id+'"]').forEach(e=>{
 e.classList.add('focus')
 for(const key of [e.dataset.from,e.dataset.to])pane.querySelector('[data-topic="'+key+'"]').classList.add('focus')
 })
 const rect=orb.getBoundingClientRect(),box=pane.getBoundingClientRect()
 tip.textContent=node(id).title;tip.hidden=false
 tip.style.left=Math.max(4,Math.min(box.width-tip.offsetWidth-4,rect.x+rect.width/2-box.x-tip.offsetWidth/2))+'px'
 tip.style.top=Math.max(2,rect.y-box.y-32)+'px'
 }
 svg.onpointermove=e=>{
 if(!drag){find(e.target.closest('[data-topic]')?.dataset.topic);return}
 const p=point(e),dx=p.x-drag.p.x,dy=p.y-drag.p.y
 if(Math.hypot(dx,dy)>6)drag.moved=true
 if(drag.moved){resetTip();zoom.x=drag.x+dx;zoom.y=drag.y+dy;apply()}
 }
 svg.onpointerleave=resetTip
 svg.onpointercancel=()=>drag=null
 svg.onpointerup=()=>{
 if(!drag)return
 const {el,moved}=drag;drag=null
 if(moved)return
 const topic=el.closest('[data-topic]')?.dataset.topic,domain=el.closest('[data-domain]')?.dataset.domain
 if(topic){currentDomain=node(topic).domain;location.hash=topic}
 else if(domain)show(domain,true)
 else show(null)
 }
 svg.onwheel=e=>{if(mobile)return;e.preventDefault();const p=point(e);adjust(zoom.k*Math.exp(-e.deltaY*.0016),p.x,p.y)}
 document.querySelectorAll('[data-zoom]').forEach(btn=>btn.onclick=()=>{
 resetTip();const action=btn.dataset.zoom
 if(action==='reset'){home();show(null)}else adjust(zoom.k*(action==='in'?1.25:.8))
 })
 function show(id,highlight=false){
 currentDomain=id
 resetTip()
 const b=branches.find(v=>v.id===id)
 layer.querySelectorAll('.hub').forEach(el=>el.classList.toggle('chosen',el.dataset.domain===id))
 if(!b){
 info.innerHTML=`<small>01 — 08　/　${tr('领域索引','SECTORS')}</small><h2>${tr('从哪里开始？','Pick a field')}</h2><div class="sectors">${branches.map((v,i)=>{
 const items=inventory(v)
 return `<button data-area="${v.id}" style="--tone:${tones[i]}"><i></i><span>${domainName(v)}</span><small>${items.filter(learned).length}/${items.length}</small><b>↗</b></button>`
 }).join('')}</div>`
 info.querySelectorAll('button').forEach(btn=>btn.onclick=()=>show(btn.dataset.area,true))
 }else{
 const idx=branches.indexOf(b)
 if(highlight){
 const [x,y]=centers[idx]
 Object.assign(zoom,{k:mobile?1.75:2.1,x:w/2-x*(mobile?1.75:2.1),y:h/2-y*(mobile?1.75:2.1)});apply()
 }
 info.innerHTML=`<button id="backAll">← ${tr('全部领域','All areas')}</button><h2>${domainName(b)}</h2><div class="localList">${inventory(b).map(n=>`<a href="#${n.id}" data-jump="${n.id}" class="${learned(n)?'lit':''}">${n.title}<small>${completedChecks(n.id,s)}/${checks[n.id].length}</small></a>`).join('')}</div>
 <div class="split"><a class="plain" href="#branch:${id}">${tr('知识树','Tree')} ↗</a><a class="plain" href="cs107.html#field:${id}">${tr('学习手记','Notes')} ↗</a></div>`
 $('#backAll').onclick=()=>{home();show(null)}
 info.querySelectorAll('[data-jump]').forEach(a=>{a.onpointerenter=a.onfocus=()=>find(a.dataset.jump);a.onpointerleave=a.onblur=resetTip})
 }
 }
 show(currentDomain)
}