const states={todo:tr('待学习','To study'),experience:tr('有工程经验','Work experience'),exposed:tr('需巩固','Review'),learning:tr('学习中','Learning'),later:tr('后续深入','Later'),mastered:tr('已掌握','Mastered')}
const groupNames='Engineering|Language models|Agents and retrieval|Algebra and space|Calculus and probability|ML fundamentals|Deep learning|Robot motion|Perception and control|Robot software|Foundation models|Robot learning'.split('|')
branches.flatMap(b=>b.groups).forEach((g,i)=>g.en=groupNames[i])
const status=n=>read(graphKey).statuses?.[n.id]||n.status
let filter='all'
const mapUrl=n=>'#branch:'+n.domain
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
function draw(){
 const id=location.hash.slice(1),n=node(id)
 const b=branches.find(b=>b.id===(n?.domain||id.replace('branch:','')))||branches[1]
 const view=['roadmap','project'].includes(id)?id:'atlas'
 const count=nodes.filter(learned).length
 const data=read(graphKey)
 main.innerHTML=`<section class="wrap atlas">
 <div class="split"><div><small>EMBER　/　ATLAS</small><h1>${tr('知识图谱','Knowledge atlas')}</h1></div>
 <div class="tabs">${[['atlas',tr('知识树','Tree')],['roadmap',tr('学习路线','Roadmap')],['project',tr('项目实践','Project')]].map(([key,name])=>`<a href="#${key}" class="${view===key?'active':''}">${name}</a>`).join('')}</div></div>
 ${view==='atlas'?`<div class="domains">${branches.map((item,i)=>{
 const arr=nodes.filter(n=>n.domain===item.id)
 return `<a class="${item===b?'chosen':''}" href="#branch:${item.id}"><small>0${i+1}　/　${arr.filter(learned).length}·${arr.length}</small>${en?labels[i]:item.title}</a>`
 }).join('')}</div>
 <div class="split meta"><span>${tr('已点亮','Mastered')}　<b>${count} / ${nodes.length}</b>　·　${tr('保存在本机','Saved locally')}</span>
 <select aria-label="${tr('筛选状态','Filter')}" id="filter">${Object.entries({all:tr('全部状态','All states'),...states}).map(([key,v])=>`<option value="${key}" ${filter===key?'selected':''}>${v}</option>`).join('')}</select></div>
 <div class="tree"><div class="root"><div>${star}<h2>${en?labels[branches.indexOf(b)]:b.title}</h2><p>${tr('点击圆点，点亮知识。<br>点击名称，查看关联。','Tap a dot to mark mastery.<br>Open a topic for links.')}</p></div></div>
 <div class="groups">${b.groups.map(g=>{
 const arr=g.nodes.filter(v=>filter==='all'||status(v)===filter)
 if(!arr.length)return ''
 return `<div class="limb"><h3>${en?g.en:g.title}</h3><div class="leaves">${arr.map(v=>`<div class="leaf ${learned(v)?'lit':''}"><button data-id="${v.id}" aria-pressed="${learned(v)}" aria-label="${tr('切换掌握状态','Toggle mastery')} ${v.title}">${learned(v)?'✓':''}</button><a href="#${v.id}">${v.title} <span>↗</span></a></div>`).join('')}</div></div>`
 }).join('')||tr('这个领域暂无匹配条目。','No matches in this field.')}</div></div>`:
 view==='roadmap'?phaseData.map((p,i)=>`<section class="phase"><small>${p.kicker}</small><h2>${en?['Spatial intuition','Simulation','Kinematics and control','ROS 2 integration','Perception','Robot agents','Transfer to the real world'][i]:p.title}</h2><p>${p.duration} · ${p.desc}</p>${links(p.nodes)}<p>${p.tasks.join(' · ')}</p><strong>${p.deliver}</strong></section>`).join(''):
 milestones.map((m,i)=>`<label class="phase"><input type="checkbox" data-m="${m.id}" ${data.milestones?.[m.id]?'checked':''}> ${en?['Launch MuJoCo','Explore the robot','Control one joint','Build a scene','Locate an object','Pick and place','Connect an agent','Verify the result'][i]:m.title}<p>${m.desc}</p></label>`).join('')}
 <div class="split"><a class="plain" href="cs107.html">${tr('计算机系统手记','Computer systems')} ↗</a><button id="backup">${tr('导出学习记录','Export progress')} ↓</button></div></section>`
 $('#backup').onclick=()=>backup(graphKey)
 if($('#filter'))$('#filter').onchange=e=>{filter=e.target.value;draw()}
 document.querySelectorAll('[data-m]').forEach(el=>el.onchange=()=>{const s=read(graphKey);s.milestones??={};s.milestones[el.dataset.m]=el.checked;write(graphKey,s)})
 document.querySelectorAll('[data-id]').forEach(el=>el.onclick=()=>{
 const item=node(el.dataset.id);toggle(item);draw()
 const btn=document.querySelector('[data-id="'+item.id+'"]')
 btn?.focus({preventScroll:true});btn?.parentNode.classList.add('pulse')
 })
 if(n)inspect(n)
}
function inspect(n){
 const box=document.createElement('dialog');main.append(box)
 const prev=prerequisites.filter(p=>p[1]===n.id).map(p=>p[0]),next=prerequisites.filter(p=>p[0]===n.id).map(p=>p[1])
 box.innerHTML=`<div class="split"><small>ATLAS　/　${n.domain.toUpperCase()}</small><a href="${mapUrl(n)}" aria-label="Close">✕</a></div>
 <h2>${n.title}</h2><p>${n.desc}</p><p>${n.evidence||''}</p>
 <div class="split"><select id="status" aria-label="Status">${Object.entries(states).map(([key,v])=>`<option value="${key}" ${status(n)===key?'selected':''}>${v}</option>`).join('')}</select>
 <button class="pill" id="toggle">${learned(n)?tr('✓ 已掌握 · 撤销','✓ Mastered · Undo'):tr('点亮这个知识点','Mark as mastered')}</button></div>
 ${prev.length?'<h3>'+tr('先修知识','Prerequisites')+'</h3>'+links(prev):''}
 ${next.length?'<h3>'+tr('后续知识','Next topics')+'</h3>'+links(next):''}
 ${n.id==='rag-eval'?'<a href="rag.html" class="plain">RAG Lab ↗</a>':''}`
 box.oncancel=()=>location.hash=mapUrl(n)
 box.onclick=e=>{if(e.target===box)location.hash=mapUrl(n)}
 $('#status').onchange=e=>{setStatus(n,e.target.value);draw()}
 $('#toggle').onclick=()=>{toggle(n);draw()}
 box.showModal()
}
onhashchange=draw;onpageshow=draw;onstorage=draw;draw()