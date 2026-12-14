const escapeText=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const moduleTitles=['From source to machine','Data representation','Strings and bounds','Pointers','Runtime memory','Machine instructions','Heap management','Performance']
function study(){
 window.onscroll=null
 document.title=tr('学习手记','Study notes')+' · Ember'
 const s={completed:[],notes:{},labDone:[],...read(bookKey)},id=location.hash.slice(1)
 const [kind,topic,focus]=id.split(':')
 if(kind==='courses'){
 courseDirectory()
 const item=[...document.querySelectorAll('[data-code]')].find(el=>el.dataset.code===topic)
 if(item){item.classList.add('courseFocus');requestAnimationFrame(()=>item.scrollIntoView({block:'start',behavior:'instant'}))}
 return
 }
 if(kind==='note'&&node(topic)){topicPage(node(topic),Number(focus));return}
 if(!id||['all','field','home'].includes(kind)){lessonShelf(id);return}
 const all=course.lessons.concat(course.labs),item=all.find(n=>n.id===id)
 const list=n=>n.lecture?s.completed:s.labDone
 const row=n=>`<a class="row" href="#${n.id}"><small>${n.lecture||'LAB '+n.number}</small><span>${escapeText(n.title)}</span><b>${list(n).includes(n.id)?'✓':'↗'}</b></a>`
 if(!item){
 main.innerHTML=`<section class="reading catalog"><a class="plain" href="#all">← ${tr("全部手记","All notes")}</a><div class="banner art1"><div class="plate"></div><small>CS107　/　${tr('学习手记','STUDY NOTES')}</small>
 <h1>${tr('计算机系统基础','Computer systems')}</h1><a class="plain" href="${classes.CS107[2]}" target="_blank" rel="noopener">Stanford CS107 ↗</a>
 <p>${tr('跟着程序的执行过程，理解数据、内存和机器指令。','An independent Chinese-language study guide with 27 lessons and 7 labs.')}</p>
 <div class="split"><span>${tr('课程','Lessons')}　${s.completed.length}/27　　${tr('实验','Labs')}　${s.labDone.length}/7</span><button id="save">${tr('导出记录','Export')} ↓</button></div>
 <div class="split"><a class="primary" href="#${s.lastLesson||'l01'}">${s.lastLesson?tr('继续阅读','Resume'):tr('从第一课开始','Start reading')} ↗</a><a href="rag.html">RAG Lab ↗</a></div></div><div class="modules">
 ${course.modules.map((m,i)=>`<details ${(s.lastLesson?m.lessons.includes(s.lastLesson):i===0)?'open':''}><summary><small>0${i+1}</small>${en?moduleTitles[i]:m.title}<em>${m.lessons.filter(id=>s.completed.includes(id)).length}/${m.lessons.length}</em></summary>${course.lessons.filter(n=>n.module===m.id).map(row).join('')}</details>`).join('')}
 </div><h2>${tr('编程实验','Programming labs')}</h2>${course.labs.map(row).join('')}
 <h2>${tr('参考资料','References')}</h2>${course.resources.map(r=>`<a class="row" href="${r.url}">${r.label} ↗</a>`).join('')}<p>${course.disclaimer}</p></section>`
 $('#save').onclick=()=>backup(bookKey);return
 }
 const n=item,i=all.indexOf(n),done=list(n)
 if(n.lecture){s.lastLesson=id;write(bookKey,s)}
 const paras=arr=>arr.map(v=>'<p>'+escapeText(v)+'</p>').join('')
 const special=n.special==='bit-lab'?'<label>0–255　<input class="bits" type="number" value="42" min="0" max="255"></label> <output></output>':n.special==='pointer'?'<pre>p → 0x2000 → 42</pre>':n.diagram==='pipeline'?'<pre>source → compiler → object → linker → executable → CPU</pre>':n.diagram==='memory'?'<pre>code   |   data   |   heap →        ← stack</pre>':''
 main.innerHTML=`<section class="reading"><div class="split"><a href="#course-map">← ${tr('学习手记','Study notes')}</a><small>CS107 / ${n.lecture||'LAB '+n.number}</small></div>
 <h1>${escapeText(n.title)}</h1><p>${escapeText(n.subtitle)} · ${n.duration||'LAB'}</p>
 ${n.lecture?`<blockquote>${escapeText(n.question)}</blockquote>${paras(n.intro)}
 <h2>${tr('关键概念','Key concepts')}</h2>${n.concepts.map(c=>'<p><b>'+escapeText(c.title)+'</b>　'+escapeText(c.desc)+'</p>').join('')}
 <h2>${tr('原理','How it works')}</h2>${paras(n.explain)}${special}
 <h2>${tr('动手验证','Try it')}</h2><div class="split"><b>${escapeText(n.code.title)}</b><button id="copy">${tr('复制代码','Copy code')}</button></div><pre><code>${escapeText(n.code.body)}</code></pre><p>${escapeText(n.code.note)}</p>
 <h2>${tr('理解检查','Self-check')}</h2>${n.practice.map((q,j)=>`<div class="quiz"><b>${escapeText(q.q)}</b>${q.options.map((o,k)=>`<button data-q="${j}" data-k="${k}">${escapeText(o)}</button>`).join('')}<output></output></div>`).join('')}
 <h2>Agent Engineering</h2><p>${escapeText(n.agent)}</p><blockquote>${escapeText(n.takeaway)}</blockquote>`:
 `<h2>${tr('实验任务','Tasks')}</h2>${paras(n.tasks)}<h2>${tr('交付与验收','Deliverable and checks')}</h2>${paras([n.deliverable,n.acceptance])}`}
 <h2>${tr('我的笔记','My notes')}</h2><textarea aria-label="Notes" rows="5"></textarea><small>${tr('自动保存在本机','Auto-saved on this device')}</small>
 <div class="split"><a href="#${all[i-1]?.id||'course-map'}">← ${tr('上一节','Previous')}</a><button class="pill" id="done"></button><a href="#${all[i+1]?.id||'course-map'}">${tr('下一节','Next')} →</a></div></section>`
 $('textarea').value=s.notes[id]||''
 $('textarea').oninput=e=>{s.notes[id]=e.target.value;write(bookKey,s)}
 function label(){$("#done").classList.toggle("complete",done.includes(id));$('#done').textContent=done.includes(id)?tr('✓ 已完成 · 撤销','✓ Done · Undo'):tr('标为完成','Mark complete')}
 label()
 $('#done').onclick=()=>{if(done.includes(id))done.splice(done.indexOf(id),1);else done.push(id);write(bookKey,s);label()}
 if($('#copy'))$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(n.code.body);$('#copy').textContent='✓'}catch{$('#copy').textContent=tr('请手动复制','Copy manually')}}
 document.querySelectorAll('[data-q]').forEach(btn=>btn.onclick=()=>{
 const question=n.practice[btn.dataset.q],parent=btn.parentElement
 const output=parent.querySelector('output'),correct=+btn.dataset.k===question.answer
 parent.querySelectorAll('[data-q]').forEach(o=>o.classList.remove('chosen','wrong'))
 btn.classList.add(correct?'chosen':'wrong')
 output.textContent=correct?'✓ '+question.why:tr('再试一次，或查看解析。','Try again or reveal the explanation.')
 if(!correct){
 const show=document.createElement('button')
 show.textContent=tr('查看解析','Reveal explanation')
 show.onclick=()=>{parent.querySelectorAll('[data-q]')[question.answer].classList.add('chosen');output.textContent=question.why}
 output.append(show)
 }
 })
 const heads=[...main.querySelectorAll('h2')]
 const toc=document.createElement('aside');toc.className='toc'
 toc.innerHTML='<small>CS107　/　'+(n.lecture||'LAB '+n.number)+'</small>'
 heads.forEach((h,i)=>{
 const jump=document.createElement('button')
 jump.textContent=String(i+1).padStart(2,'0')+'　'+h.textContent
 jump.onclick=()=>h.scrollIntoView({block:'start'})
 toc.append(jump)
 })
 main.append(toc)
 const indicate=()=>{
 const current=heads.filter(h=>h.getBoundingClientRect().top<innerHeight*.45).length-1
 toc.querySelectorAll('button').forEach((btn,i)=>btn.classList.toggle('current',current===i))
 }
 window.onscroll=indicate
 indicate()
 if($('.bits')){
 const input=$('.bits')
 input.oninput=()=>{const v=+input.value;$('output').textContent=input.value&&input.validity.valid?v.toString(2).padStart(8,'0')+'₂　0x'+v.toString(16).toUpperCase():'0–255'}
 input.oninput()
 }
}
onhashchange=()=>{study();scrollTo({top:0,behavior:'instant'})}
study()
addEventListener('pageshow',e=>{if(e.persisted)study()})
