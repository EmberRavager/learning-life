const branchTitle=b=>useEnglish?labels[branches.indexOf(b)]:b.title
function completedChecks(id,data=read(graphKey)){
 return checks[id].filter((_,i)=>data.practice?.[id]?.[i]).length
}
function practiceView(id,focus=-1){
 const s=read(graphKey)
 return `<section class="practice"><div class="split"><strong>${tr('分项练习','Practice')}</strong><small data-score>${completedChecks(id,s)} / ${checks[id].length}</small></div>
 ${checks[id].map((label,i)=>practiceHints[id]?.[i]?`<div class="hintRow ${i===focus?'target':''}"><input aria-label="${label}" type="checkbox" data-check="${i}" ${s.practice?.[id]?.[i]?'checked':''}><details ${i===focus?'open':''}><summary>${label}</summary><p lang="zh">${practiceHints[id][i]}</p></details></div>`:`<label class="${i===focus?'target':''}"><input type="checkbox" data-check="${i}" ${s.practice?.[id]?.[i]?'checked':''}><span>${label}</span></label>`).join('')}</section>`
}
function bindChecks(id){
 document.querySelectorAll('[data-check]').forEach(input=>input.onchange=()=>{
 const data=read(graphKey)
 data.practice??={};data.practice[id]??={};data.practice[id][input.dataset.check]=input.checked
 if(!completedChecks(id,data)&&data.verified)delete data.verified[id]
 write(graphKey,data)
 const count=completedChecks(id,data)
 $('[data-score]').textContent=count+' / '+checks[id].length
 document.querySelectorAll('[data-sub="'+id+'"]').forEach(t=>t.textContent=count+'/'+checks[id].length)
 if(count===checks[id].length)$('[data-score]').textContent+=' ✓'
 })
}
function lessonShelf(hash){
 const b=branches.find(b=>hash==='field:'+b.id)
 const saved=read(graphKey),last=node(saved.lastNote)
 const cards=branches.map((d,i)=>{
 const group=nodes.filter(v=>v.domain===d.id)
 return `<a href="#field:${d.id}" class="shelfLink ${b===d?'active':''}"><small>0${i+1}</small>${branchTitle(d)}<span>${group.filter(learned).length}/${group.length}</span></a>`
 }).join('')
 const group=b?nodes.filter(n=>n.domain===b.id):nodes
 main.innerHTML=`<div class="wrap shelf"><div class="split"><div><small>EMBER　/　FIELD NOTES</small><h1>${tr('学习手记','Study notes')}</h1></div><div class="actions">${last?`<a class="plain resume" href="#note:${last.id}">${tr('继续','Resume')} · ${last.title} ↗</a>`:''}<a class="ghost" href="#course-map">CS107　↗</a></div></div>
 <div class="libraryGrid"><div class="fields"><a class="shelfLink ${b?'':'active'}" href="#all"><small>✦</small>${tr('全部主题','All topics')}<span>${nodes.length}</span></a>${cards}</div>
 <div class="lessonList"><div class="split"><input type="search" id="lookup" placeholder="${tr('搜索问题、知识点或练习','Find a topic or exercise')}" aria-label="Search"><a href="physical-ai.html${b?'#branch:'+b.id:''}" class="plain">${tr('图谱','Atlas')} ↗</a></div><div id="topics"></div></div></div></div>`
 const render=()=>{
 const term=$('#lookup').value.toLowerCase().trim()
 const matches=group.filter(n=>[n.title,...Object.values(shortNotes[n.id]),...checks[n.id]].join(' ').toLowerCase().includes(term))
 $('#topics').innerHTML=matches.map(n=>{
 const note=shortNotes[n.id]
 return `<a class="noteRow" href="#note:${n.id}"><div><small>${learned(n)?'✓　':''}${n.title}</small><h3>${useEnglish?n.desc:note.question}</h3></div><span>${completedChecks(n.id,saved)}/${checks[n.id].length}　↗</span></a>`
 }).join('')||tr('暂无匹配，试试「任务」或「模型」。','No matching notes.')
 }
 $('#lookup').oninput=render;render()
}
function topicPage(n,focus){
 const b=branches.find(d=>d.id===n.domain),note=shortNotes[n.id],data=read(graphKey)
 data.lastNote=n.id;write(graphKey,data)
 const related=prerequisites.filter(p=>p[0]===n.id||p[1]===n.id)
 const next=related.filter(p=>p[0]===n.id).map(p=>node(p[1])),prev=related.filter(p=>p[1]===n.id).map(p=>node(p[0]))
 const others=nodes.filter(x=>x.domain===n.domain),index=others.findIndex(x=>x.id===n.id)
 const resource={cpp:['CS107 · Pointers','#l08'],backend:['CS107 · Caching','#l26'],python:['CS107 · Unix','#l02'],'rag-eval':['RAG Lab','rag.html'],'kv-cache':['KV Cache Lab','physical-ai.html#kv-cache'],hbm:['CS107 · Caching','#l26'],precision:['CS107 · Bits','#l03'],'agent-security':['CS107 · Trust','#l19']}[n.id]
 const relatedNext=next.length?next:others.filter(x=>x.id!==n.id&&available(x.id)).slice(0,2)
 const chips=list=>list.map(x=>`<a class="jump" href="#note:${x.id}">${x.title} ↗</a>`).join('')
 main.innerHTML=`<article class="reading notebook"><div class="split"><a href="#field:${b.id}">← ${branchTitle(b)}</a><a href="physical-ai.html#${n.id}">${tr('在图谱中查看','View in atlas')} ↗</a></div>
 <small>${n.title}　/　${index+1} · ${others.length}</small><h1>${note.question}</h1>
 ${routeLink(n.id)}
 ${prev.length?'<div class="prior">'+tr('先理解','Prerequisites')+'　'+chips(prev)+'</div>':''}
 <p class="idea">${note.idea}</p><blockquote>${note.example}</blockquote>
 ${resource?`<a class="plain" href="${resource[1]}">${resource[0]} ↗</a>`:''}
 <details class="recall"><summary><small>${tr('自测','QUIZ')}</small>${note.quiz}</summary><p>${note.answer}</p></details>
 ${practiceView(n.id,focus)}
 <h2>${tr('我的理解','My notes')}</h2><textarea aria-label="Notes" rows="4" placeholder="${tr('用自己的话说一遍，或者记下还没弄懂的地方。','Explain it in your own words.')}"></textarea>
 <div class="split"><small>${tr('笔记与练习保存在当前浏览器','Notes and checks saved locally')}</small><button class="pill" id="master"></button></div>
 <div class="outgoing"><h3>${tr('关联主题','Related topics')}</h3>${chips(relatedNext)} <a class="plain" href="physical-ai.html#roadmap">${tr('学习路线','Roadmap')} ↗</a></div></article>`
 $('textarea').value=data.personal?.[n.id]||''
 $('textarea').oninput=e=>{const s=read(graphKey);s.personal??={};s.personal[n.id]=e.target.value;write(graphKey,s)}
 const refresh=()=>$('#master').textContent=learned(n)?tr('✓ 已掌握 · 撤销','✓ Done · Undo'):tr('点亮主题','Mark mastered')
 $('#master').onclick=()=>{
 const s=read(graphKey);s.statuses??={};s.prior??={}
 if(learned(n))s.statuses[n.id]=s.prior[n.id]||n.status
 else{s.prior[n.id]=s.statuses[n.id]||n.status;s.statuses[n.id]='mastered'}
 if(s.verified)delete s.verified[n.id]
 write(graphKey,s);refresh()
 }
 bindChecks(n.id);refresh()
 if($('.target'))requestAnimationFrame(()=>$('.target')?.scrollIntoView({block:'center'}))
}