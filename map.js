const states={todo:tr('待学习','To study'),experience:tr('有工程经验','Work experience'),exposed:tr('需巩固','Review'),learning:tr('学习中','Learning'),later:tr('后续深入','Later'),mastered:tr('已掌握','Mastered')}
const groupNames='Engineering|Language models|Agents and retrieval|Algebra and space|Calculus and probability|ML fundamentals|Deep learning|Robot motion|Perception and control|Robot software|Foundation models|Robot learning'.split('|')
branches.flatMap(b=>b.groups).forEach((g,i)=>g.en=g.en||groupNames[i])
const status=n=>read(graphKey).statuses?.[n.id]||n.status
let filter='all'
const mapUrl=n=>origin||'#branch:'+n.domain
function setStatus(n,value){
 const s=read(graphKey);s.statuses??={};s.prior??={}
 if(value==='mastered'&&!learned(n))s.prior[n.id]=status(n)
 s.statuses[n.id]=value
 s.updatedAt=new Date().toISOString();write(graphKey,s)
}
function toggle(n){setStatus(n,learned(n)?read(graphKey).prior?.[n.id]||n.status:'mastered')}
function links(ids){
 return ids.map(node).filter(Boolean).map(n=>`<a class="jump ${learned(n)?'lit':''}" href="#${n.id}">${n.title} ↗</a>`).join('')
}
let scene,origin=''
function draw(){
 const picked=node(location.hash.slice(1))
 if(scene&&picked){
 main.querySelectorAll('dialog').forEach(el=>el.remove())
 inspect(picked)
 return
 }
 scene?.stop()
 scene=null
 const id=location.hash.slice(1),n=node(id)
 const b=branches.find(b=>b.id===(n?.domain||id.replace('branch:','')))||branches[1]
 const view=origin==='#roadmap'&&n?'roadmap':(!id||id.startsWith('planet'))?'planet':['roadmap','project'].includes(id)?id:'atlas'
 const count=nodes.filter(learned).length
 const data=read(graphKey)
 main.innerHTML=`<section class="wrap atlas ${view}">
 <div class="split"><div><small>EMBER　/　ATLAS</small><h1>${tr('知识图谱','Knowledge atlas')}</h1></div>
 <div class="tabs">${[['planet',tr('星球','Planet')],['atlas',tr('知识树','Tree')],['roadmap',tr('学习路线','Roadmap')],['project',tr('项目实践','Project')]].map(([key,name])=>`<a href="#${key}" class="${view===key?'active':''}">${name}</a>`).join('')}</div></div>
 ${view==='planet'?planetPage(id):view==='atlas'?`<div class="domains">${branches.map((item,i)=>{
 const arr=nodes.filter(n=>n.domain===item.id)
 return `<a class="${item===b?'chosen':''}" href="#branch:${item.id}"><small>0${i+1}　/　${arr.filter(learned).length}/${arr.length}</small>${en?labels[branches.indexOf(item)]:item.title}</a>`
 }).join('')}</div>
 <div class="split meta"><span>${tr('已点亮','Mastered')}　<b>${count} / ${nodes.length}</b>　·　${tr('保存在本机','Saved locally')}</span>
 <select aria-label="${tr('筛选状态','Filter')}" id="filter">${Object.entries({all:tr('全部状态','All states'),...states}).map(([key,v])=>`<option value="${key}" ${filter===key?'selected':''}>${v}</option>`).join('')}</select></div>
 <div class="tree"><div class="root"><div>${star}<h2>${en?labels[branches.indexOf(b)]:b.title}</h2><p>${tr('点击圆点，点亮知识。<br>点击名称，查看关联。','Tap a dot to mark mastery.<br>Open a topic for links.')}</p></div></div>
 <div class="groups">${b.groups.map(g=>{
 const arr=g.nodes.filter(v=>filter==='all'||status(v)===filter)
 if(!arr.length)return ''
 return `<div class="limb"><h3>${en?g.en:g.title}</h3><div class="leaves">${arr.map(v=>`<div class="leaf ${learned(v)?'lit':''}"><button data-id="${v.id}" aria-pressed="${learned(v)}" aria-label="${tr('切换掌握状态','Toggle mastery')} ${v.title}">${learned(v)?'✓':''}</button><a href="#${v.id}">${v.title} <span>↗</span></a></div>`).join('')}</div></div>`
 }).join('')||tr('这个领域暂无匹配条目。','No matches in this field.')}</div></div>`:
 view==='roadmap'?routeView():projectView(data)}
 <div class="split"><a class="plain" href="cs107.html">${tr('计算机系统手记','Computer systems')} ↗</a><button id="backup">${tr('导出学习记录','Export progress')} ↓</button></div></section>`
 if(view==='planet')wirePlanet(id)
 if(view==='roadmap')bindRoute()
 if(view==='project')updateProject()
 $('#backup').onclick=()=>backup(graphKey)
 if($('#filter'))$('#filter').onchange=e=>{filter=e.target.value;draw()}
 document.querySelectorAll('[data-m]').forEach(el=>el.onchange=()=>{const s=read(graphKey);s.milestones??={};s.milestones[el.dataset.m]=el.checked;write(graphKey,s);updateProject()})
 document.querySelectorAll('[data-id]').forEach(el=>el.onclick=()=>{
 const item=node(el.dataset.id);toggle(item);draw()
 const btn=document.querySelector('[data-id="'+item.id+'"]')
 btn?.focus({preventScroll:true});btn?.parentNode.classList.add('pulse')
 })
 if(!n)origin=view==='planet'?'#'+(id||'planet'):view==='roadmap'?'#roadmap':'';
 if(n)inspect(n)
}
function inspect(n){
 
 const box=document.createElement('dialog');main.append(box);box.className='detail'
 const prev=prerequisites.filter(p=>p[1]===n.id).map(p=>p[0]),next=prerequisites.filter(p=>p[0]===n.id).map(p=>p[1])
 const more=next.map(node).find(x=>x&&!learned(x))||inventory(branches.find(x=>x.id===n.domain)).find(x=>x.id!==n.id&&!learned(x))
 box.innerHTML=`<div class="split"><small>ATLAS　/　${n.domain.toUpperCase()}</small><a href="${mapUrl(n)}" aria-label="Close">✕</a></div>
 <h2>${n.title}</h2><p>${n.desc}</p><p>${n.evidence||''}</p>
 <div class="split"><select id="status" aria-label="Status">${Object.entries(states).map(([key,v])=>`<option value="${key}" ${status(n)===key?'selected':''}>${v}</option>`).join('')}</select>
 <button class="pill" id="toggle">${learned(n)?tr('✓ 已掌握 · 撤销','✓ Mastered · Undo'):tr('点亮这个知识点','Mark as mastered')}</button></div>
 ${learned(n)&&more?`<a class="mission" href="#${more.id}"><small>${tr('继续探索','KEEP EXPLORING')}</small><strong>${more.title} →</strong></a>`:''}
 ${prev.length?'<h3>'+tr('先修知识','Prerequisites')+'</h3>'+links(prev):''}
 ${next.length?'<h3>'+tr('后续知识','Next topics')+'</h3>'+links(next):''}
 ${n.id==='kv-cache'?calculator():''}
 ${n.id==='rag-eval'?'<a href="rag.html" class="plain">RAG Lab ↗</a>':''}`
 box.oncancel=()=>location.hash=mapUrl(n)
 box.onclick=e=>{if(e.target===box){const rect=box.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)location.hash=mapUrl(n)}}
 $('#status').onchange=e=>{setStatus(n,e.target.value);draw()}
 $('#toggle').onclick=()=>{
 const gain=!learned(n);toggle(n);draw()
 if(gain)celebrate(n)
 }
 if(n.id==='kv-cache'){
 const recalc=()=>{
 const requests=+$('#seq').value,tokens=2**Number($('#ctx').value)
 $('#mem').textContent=(requests*tokens*2*32*8*128*2/2**30).toFixed(2)+' GiB'
 $('#ct').textContent=tokens;$('#sq').textContent=requests
 }
 $('#ctx').oninput=$('#seq').oninput=recalc;recalc()
 }
 box.showModal()
}
onhashchange=()=>{filter='all';draw()};onpageshow=e=>{if(e.persisted)draw()};onstorage=draw;draw()
function planetSector(id){return planets.find(b=>b.id===id.split(':')[1])||branches[1]}
function planetPage(id){
 const b=planetSector(id),arr=inventory(b),done=arr.filter(learned).length
 const total=nodes.filter(learned).length
 const next=arr.find(n=>!learned(n)&&prerequisites.filter(pair=>pair[1]===n.id).every(pair=>learned(node(pair[0]))))||arr.find(n=>!learned(n))
 return `<div class="board">
 <div class="universe"><div class="world">${space()}</div><small>${tr('拖动旋转　·　点击星标查看知识','Drag to rotate　·　Select a star')}</small></div>
 <div class="quest"><div class="rank"><b>LV. ${level()}</b><small>${total*100} XP　·　${total}/${nodes.length}</small></div>
 <progress value="${total}" max="${nodes.length}"></progress>
 <select id="region" aria-label="Sector">${branches.map(item=>`<option value="${item.id}" ${item===b?'selected':''}>${sectorName(item)}　${inventory(item).filter(learned).length}/${inventory(item).length}</option>`).join('')}</select>
 ${next?`<a class="mission" href="#${next.id}"><small>${tr('建议下一站','NEXT TOPIC')}　·　+100 XP</small><strong>${next.title}　↗</strong></a>`:'<h3>✦ '+tr('领域已点亮','Sector complete')+'</h3>'}
 ${b===infra?`<button id="trial">✦　${tr("AI Infra 挑战","AI Infra challenge")}<small>${trials.filter(t=>read("infraTrials")[t[0]]).length} / 4</small></button>`:""}
 <div class="roster">${arr.map(v=>`<a href="#${v.id}" data-pin="${v.id}" class="${learned(v)?'lit':''}">${learned(v)?'✦':'◇'}　${v.title}</a>`).join('')}</div>
 <a class="plain" href="#branch:${b.id}">${tr('打开知识树','Open tree')}　↗</a>
 <p>${tr('每掌握 5 项升一级 · 进度保存在本机','Level up every 5 topics · Saved locally')}</p>
 </div></div>`
}
function wirePlanet(id){
 const b=planetSector(id)
 if($("#trial"))$("#trial").onclick=challenge
 scene=mountWorld($('.world'),b.id,p=>{
 if(p.id===p.b.id){if(p.id===b.id)scene.center(p.id);else location.hash='planet:'+p.id}
 else {origin='#planet:'+p.b.id;location.hash=p.id}
 })
 $('#region').onchange=e=>location.hash='planet:'+e.target.value
 document.querySelectorAll('[data-pin]').forEach(a=>a.onfocus=a.onmouseenter=()=>scene?.center(a.dataset.pin))
}
function celebrate(n){
 const msg=document.createElement('div')
 msg.className='reward'
 msg.textContent='✦　+100 XP　/　LV. '+level()
 $('dialog.detail[open]').prepend(msg)
 setTimeout(()=>msg.remove(),2100)
}
function calculator(){
 return `<div class="calc"><small>KV CACHE　/　LAB 01</small><h3 id="mem"></h3>
 <label>${tr('并发序列','Sequences')} <b id="sq"></b><input type="range" id="seq" min="1" max="64" value="8"></label>
 <label>Tokens <b id="ct"></b><input type="range" id="ctx" min="9" max="17" value="13"></label>
 <p>${tr('按 32 层、8 个 KV 头、每头 128 维、BF16 估算等长序列的 K 和 V。未计入权重、分块浪费和缓存共享。','K and V for equal lengths, 32 layers, 8 KV heads, 128 dimensions and BF16. Excludes weights, block waste and sharing.')}</p>
 <a class="plain" href="https://huggingface.co/docs/transformers/en/kv_cache" target="_blank" rel="noopener">KV Cache ↗</a></div>`
}

function challenge(){
 const completed=read("infraTrials")
 const box=document.createElement('dialog');main.append(box);box.className='detail'
 let step=trials.findIndex(t=>!completed[t[0]])
 if(step<0)step=0
 function question(){
 const [id,zh,text,cn,us,right]=trials[step]
 box.innerHTML=`<div class="split"><small>AI INFRA　/　0${step+1} · 04</small><button class="close">✕</button></div><h3>${tr(zh,text)}</h3><div class="quiz">${tr(cn,us).map(v=>'<button>'+v+'</button>').join('')}</div><div class="answer" aria-live="polite"></div>`
 box.querySelector('.close').onclick=()=>box.close()
 box.querySelectorAll('.quiz button').forEach((btn,i)=>btn.onclick=()=>{
 const out=box.querySelector('.answer')
 const correct=i===right
 if(correct){completed[id]=true;write('infraTrials',completed);$('#trial small').textContent=trials.filter(t=>completed[t[0]]).length+' / 4'}
 out.innerHTML=correct?`<b>✦　${tr('回答正确','Correct')}</b><p>${node(id).desc}</p><button class="pill">${step===3?tr('查看战绩','Results'):tr('下一题','Next')} →</button>`:`<p>${tr('再试试。','Try again.')} ${node(id).desc}</p>`
 if(correct){
 box.querySelectorAll('.quiz button').forEach(b=>b.disabled=true)
 btn.classList.add('won')
 out.querySelector('button').onclick=()=>{
 if(++step<4)question()
 else{
 const total=trials.filter(t=>completed[t[0]]).length
 box.innerHTML=`<small>AI INFRA　/　CHALLENGE</small><h1>✦ ${total} / 4</h1><p>${tr('挑战成绩已保存。知识点由你自行标记掌握。','Results saved. Mark mastery separately.')}</p><button class="pill">${tr('返回星球','Return')}</button>`
 box.querySelector('button').onclick=()=>box.close()
 }
 }
 }
 })
 }
 question();box.onclose=()=>{box.remove();const btn=$('#trial');if(btn)btn.lastElementChild.textContent=trials.filter(t=>read('infraTrials')[t[0]]).length+' / 4'};box.showModal()
}


function routeTitle(p,i){return en?['Spatial intuition','Simulation','Kinematics and control','ROS 2 integration','Perception','Robot agents','Transfer to the real world'][i]:p.title}
function routeView(){
 return `<div class="routewrap"><div class="stages">${phaseData.map((p,i)=>`<button data-stage="${i}"><b>0${i+1}</b><span>${routeTitle(p,i)}</span><small>${p.nodes.filter(id=>node(id)&&learned(node(id))).length}/${p.nodes.length}</small></button>`).join('')}</div><section id="stage"></section></div>`
}
function bindRoute(){
 const pick=i=>{
 const p=phaseData[i]
 document.querySelectorAll('[data-stage]').forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.stage===i))
 $('#stage').innerHTML=`<article><div class="banner art${[0,1,2,1,0,2,0][i]}"><div class="plate"></div><small>${p.kicker}</small><h2>${routeTitle(p,i)}</h2><p>${p.duration}</p></div><section><p>${p.desc}</p><div>${links(p.nodes)}</div>${p.tasks.length?'<ul>'+p.tasks.map(t=>'<li>'+t+'</li>').join('')+'</ul>':''}<blockquote>${p.deliver}</blockquote><div class="split"><button id="back" ${i===0?'disabled':''}>←　${tr('上一阶段','Previous')}</button>${i===6?'<a class="pill" href="#project">'+tr('进入项目','Project')+' ↗</a>':'<button class="pill" id="advance">'+tr('下一阶段','Next')+' →</button>'}</div></section></article>`
 $('#back').onclick=()=>pick(i-1)
 if($('#advance'))$('#advance').onclick=()=>pick(i+1)
 const current=$('.stages [aria-pressed=true]')
 if(innerWidth<761)current.parentElement.scrollLeft=current.offsetLeft-current.parentElement.offsetLeft
 write('emberStage',i)
 }
 document.querySelectorAll('[data-stage]').forEach(btn=>btn.onclick=()=>pick(+btn.dataset.stage))
 const saved=read('emberStage')
 pick(Number.isInteger(saved)&&phaseData[saved]?saved:0)
}
function projectView(data){
 return `<div class="program"><div class="banner art1"><div class="plate"></div><small>ROBOT AGENT　/　MUJOCO</small><h2>${tr('机械臂抓取与放置','Robot pick and place')}</h2><p id="meter"></p><progress max="8"></progress></div>
 <div class="tasks">${milestones.map((m,i)=>`<label><input type="checkbox" data-m="${m.id}" ${data.milestones?.[m.id]?'checked':''}><div><small>STEP 0${i+1}</small><h3>${en?['Launch MuJoCo','Explore the robot','Control one joint','Build a scene','Locate an object','Pick and place','Connect an agent','Verify the result'][i]:m.title.replace(/^M\d · /,'')}</h3><p>${m.desc}</p></div></label>`).join('')}</div></div>`
}
function updateProject(){
 const count=document.querySelectorAll('[data-m]:checked').length
 $('#meter').textContent=tr('已完成 ','Completed ')+count+' / '+milestones.length
 $('.program progress').value=count
}

