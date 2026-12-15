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
 document.querySelectorAll('[data-sub="'+id+'"]').forEach(t=>t.textContent=t.closest('#topics')&&data.statuses?.[id]==='mastered'?'✓':count+'/'+checks[id].length)
 if(count===checks[id].length)$('[data-score]').textContent+=' ✓'
 })
}
function lessonShelf(hash){
 const group=branches.find(b=>hash==='field:'+b.id)
 const target=group?nodes.find(n=>n.domain===group.id):node(read(graphKey).lastNote)
 topicPage(target||nodes[0],-1)
}
function openBook(n){
 if(!$('#bookIndex')){
 main.innerHTML=`<div class="wrap book"><aside id="bookIndex">
 <div class="bookTitle"><a class="allCourses" href="#courses">${tr('课程索引','Courses')} ↗</a><small>EMBER　/　FIELD NOTES</small><strong>${tr('学习手记','Study notes')}</strong></div>
 <button id="showIndex" aria-controls="contents" aria-expanded="false">${tr('知识目录','Contents')} <span>＋</span></button>
 <div id="contents"><a class="mobileCourses" href="#courses">${tr('课程索引','Courses')} ↗</a><input type="search" id="lookup" placeholder="${tr('搜索课程号、知识点或练习','Course code, topic or exercise')}" aria-label="Search">
 <div id="topics"></div><a class="courseLink" href="#course-map">CS107　${tr('计算机系统基础','Computer systems')} ↗</a></div></aside>
 <div id="chapter"></div></div>`
 $('#showIndex').onclick=()=>{
 const btn=$('#showIndex'),show=btn.getAttribute('aria-expanded')!=='true'
 btn.setAttribute('aria-expanded',show);btn.querySelector('span').textContent=show?'−':'＋'
 }
 $('#lookup').oninput=()=>directory(node($('#chapter').dataset.id))
 $('#topics').onclick=e=>{
 const a=e.target.closest('a')
 if(a&&a.hash===location.hash){$('#showIndex').setAttribute('aria-expanded',false);$('#showIndex span').textContent='＋';scrollTo({top:0,behavior:'instant'})}
 }
 }
 const previous=$('#chapter').dataset.id
 $('#chapter').dataset.id=n.id
 $('#showIndex').setAttribute('aria-expanded',false);$('#showIndex span').textContent='＋'
 if(!previous||!$('#topics a[href="#note:'+n.id+'"]')){$('#lookup').value='';directory(n)}
 const active=$('#topics a[href="#note:'+n.id+'"]')
 $('#topics a[aria-current]')?.removeAttribute('aria-current')
 active.setAttribute('aria-current','page')
 active.closest('details').open=true
 const rail=$('#contents'),bounds=rail.getBoundingClientRect(),row=active.getBoundingClientRect()
 if(row.top<bounds.top+55||row.bottom>bounds.bottom)rail.scrollTop+=row.top-bounds.top-rail.clientHeight*.36
}
function directory(n){
 const query=$('#lookup').value.trim().toLowerCase().replace(/^cs\\s+(?=\\d)/,'cs')
 $('.courseLink').hidden=!!query&&!'cs107 计算机系统基础 computer systems'.includes(query)
 const data=read(graphKey)
 $('#topics').innerHTML=branches.map((b,i)=>{
  const groupHtml=b.groups.map(g=>{
   const items=g.nodes.filter(x=>!query||[branchTitle(b),g.title,g.en||'',x.title,guide[x.id].code,...classes[guide[x.id].code].slice(0,2),...(x.terms||[]),...Object.values(shortNotes[x.id]),...checks[x.id]].join(' ').toLowerCase().includes(query))
   if(!items.length)return ''
   return `<section class="noteGroup"><h4>${useEnglish?(g.en||g.title):g.title}</h4>${items.map(x=>`<a href="#note:${x.id}" class="noteRow" ${x.id===n.id?'aria-current="page"':''}><span>${x.title}<i>${guide[x.id].code}</i></span><small data-sub="${x.id}">${data.statuses?.[x.id]==='mastered'?'✓':completedChecks(x.id,data)+'/'+checks[x.id].length}</small></a>`).join('')}</section>`
  }).join('')
  if(!groupHtml)return ''
  return `<details data-dir="${b.id}" ${query||b.id===n.domain?'open':''}><summary><small>0${i+1}</small>${branchTitle(b)}</summary>${groupHtml}</details>`
 }).join('')||(!$('.courseLink').hidden?'':`<p>${tr('没有匹配的知识点','No matching topics')}</p>`)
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
 openBook(n)
 document.title=n.title+' · '+tr('学习手记','Study notes')+' · Ember'
 $('#chapter').innerHTML=`<article class="reading notebook"><div class="split"><small>${branchTitle(b)}　/　${index+1} · ${others.length}</small><a href="physical-ai.html#${n.id}">${tr('在图谱中查看','View in atlas')} ↗</a></div>
 <h1>${n.title}</h1>
 ${courseRef(n.id)}
 ${n.terms?.length?'<div class="prior"><strong>'+tr('关键词速记','KEY TERMS')+'</strong>　'+n.terms.map(term=>'<span class="jump">'+term+'</span>').join(' ')+'</div>':''}
 ${n.learningLevel?'<p class="idea">'+tr('本轮学习评估','Learning check')+'：'+n.learningLevel+'</p>':''}
 <section class="lessonText" lang="zh-CN">
 <p class="idea">${note.intro}</p>
 <h2>${note.section}</h2><p>${note.idea}</p>
 <p>${note.example}</p>
 ${workedExamples[n.id]?`<pre><code>${escapeText(workedExamples[n.id])}</code></pre>`:''}
 <h2>${note.heading}</h2><p>${note.extension}</p>
 ${note.walk.map(([title,a,b])=>`<h2>${title}</h2><p>${a}</p><p>${b}</p>`).join('')}
 </section>
 ${prev.length?'<div class="prior">'+tr('先修知识','Prerequisites')+'　'+chips(prev)+'</div>':''}
 ${routeLink(n.id)}
 ${resource?`<a class="plain" href="${resource[1]}">${resource[0]} ↗</a>`:''}
 ${practiceView(n.id,focus)}
 <details class="recall"><summary>${tr('课后自测','Review exercise')}</summary><p>${note.quiz}</p><details><summary>${tr('查看解析','Show explanation')}</summary><p>${note.answer}</p></details></details>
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
 const marker=$('#topics [data-sub="'+n.id+'"]');if(marker)marker.textContent=learned(n)?'✓':completedChecks(n.id)+'/'+checks[n.id].length
 }
 bindChecks(n.id);refresh()
 if($('.target'))requestAnimationFrame(()=>$('.target')?.scrollIntoView({block:'center'}))
}