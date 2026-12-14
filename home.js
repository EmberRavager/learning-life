const $=s=>document.querySelector(s),main=$('main')
const graphKey='physical-ai-knowledge-map-v1',bookKey='cs107-field-notes-v1'
function read(key){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
function write(key,data){try{localStorage.setItem(key,JSON.stringify(data))}catch{alert('浏览器没有保存记录，请检查存储权限。')}}
function backup(key){const a=document.createElement('a');a.download=key+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(read(key),null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)}
const nodes=branches.flatMap(b=>b.groups.flatMap(g=>g.nodes.map(n=>({...n,domain:b.id}))))
const node=id=>nodes.find(n=>n.id===id)
const learned=n=>read(graphKey).statuses?.[n.id]==='mastered'
const page=document.body.dataset.page
const star='<svg width="36" height="36" viewBox="-20 -20 40 40">'+Array.from({length:14},(_,i)=>'<path d="M-1.9 0V-19H1.9V0Z" transform="rotate('+i*360/14+')" fill="currentColor"/>').join('')+'</svg>'
$('header').innerHTML=`<div class="bar"><a class="brand" href="./">${star}Ember</a>
<nav>${[['./','首页','home'],['physical-ai.html','知识图谱','map'],['cs107.html','学习手记','course'],['blog.html','个人博客','blog'],['./#about','关于','about']].map(([url,label,id])=>`<a href="${url}" class="${id===page?'here':''}">${label}</a>`).join('')}</nav>
<div class="tools"><button id="open" aria-label="搜索"><svg viewBox="0 0 24 24" width="22" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg></button><a href="https://github.com/EmberRavager">GitHub ↗</a></div></div>`
$('footer').innerHTML='<span>© 2026 Ember</span><a href="./">个人主页</a><a href="https://github.com/EmberRavager/learning-life">GitHub ↗</a>'
const search=$('#finder')
search.innerHTML='<form method="dialog"><input type="search" placeholder="搜索知识点、课程、博客…" aria-label="搜索"><button>关闭</button></form><div class="results"></div>'
const entries=[['图谱','AI Infra · GPU · Training · Inference','physical-ai.html#branch:infra'],...posts.map(p=>["博客",p.title,"blog.html#"+p.id]),['实验','RAG 检索评估','rag.html'],...nodes.map(n=>['图谱',n.title,'physical-ai.html#'+n.id]),...[...course.lessons,...course.labs].map(n=>['CS107',n.title,'cs107.html#'+n.id])]
const field=$('#finder input')
field.oninput=()=>{$('.results').innerHTML=entries.filter(e=>e.join(' ').toLowerCase().includes(field.value.trim().toLowerCase())).map(([cat,title,url])=>`<a href="${url}"><small>${cat}</small> ${title}</a>`).join('')||'没有找到相关内容'}
$('#open').onclick=()=>{field.value='';field.oninput();search.showModal();field.focus()}
$('.results').onclick=()=>search.close()
field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('.results a')?.click()}}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#open').click()}})
if(page==="home"){
 if(/^#(l\d+|lab\d+|course-map)$/.test(location.hash))location.replace('cs107.html'+location.hash)
 main.innerHTML=`<section class="sky"><canvas aria-hidden="true"></canvas><div class="wrap"><div class="lead">
 <small>AI AGENT ENGINEER &nbsp; / &nbsp; HANGZHOU</small>
 <h1>Ember<span>.</span></h1>
 <p>从机器人到电商，记录我的 Agent 开发实践与学习笔记。</p>
 <a class="primary" href="physical-ai.html">探索知识图谱　↗</a><a class="plain" href="blog.html">我的博客　→</a>
 </div></div></section>
 <section class="wrap duo">
 <div><div class="heading"><h2>个人博客</h2><small>BLOG</small><a href="blog.html">进入专栏 ↗</a></div>
 <div id="blogPreview"></div></div>
 <div><div class="heading"><h2>知识图谱</h2><small>ATLAS</small><a href="physical-ai.html">查看全部 ↗</a></div>
 <div id="preview"></div></div></section>
 <section class="wrap about" id="about"><small>ABOUT</small><h2>关于我</h2><p>我是 Ember，一名 AI Agent 开发工程师，做过机器人和电商行业的项目。</p>
 <a class="plain" href="cs107.html">阅读学习手记 →</a></section>`
 const preview=()=>{if($('#preview'))$('#preview').innerHTML=branches.map(b=>{
 const items=nodes.filter(n=>n.domain===b.id)
 return `<a href="physical-ai.html#branch:${b.id}">${b.title}<span>${items.map(n=>'<i class="'+(learned(n)?'blue':'')+'"></i>').join('')}</span><small>${items.filter(learned).length}/${items.length}</small></a>`
 }).join('')}
 preview();addEventListener('pageshow',preview);addEventListener('storage',preview)
}

const lang=read('emberLang')==='en'?'en':'zh',en=lang==='en',tr=(a,b)=>en?b:a
document.documentElement.lang=en?'en':'zh-CN'
$('.tools').insertAdjacentHTML('afterbegin','<button id="lang">'+tr('EN','中文')+'</button>')
$('#lang').onclick=()=>{write('emberLang',tr('en','zh'));location.reload()}
const empty=`<div class="empty">
<svg viewBox="0 0 180 132" width="172" fill="#faf8f2" stroke="#234bd2" stroke-width="2.4" stroke-linejoin="round">
<g transform="rotate(-13 90 65)"><path fill="#254ad3" d="M26 27H135V110H26Z"/><path d="M27 20H136V103H27Z"/><path d="M35 16Q69 11 83 24Q110 11 135 16V99Q109 92 83 103Q56 92 35 98Z"/><path d="M83 24V102M44 33H72M44 43H72M44 53H68M44 63H60M95 34H125M95 44H116" stroke-width="1.4"/></g>
<path fill="#ff633a" d="M97 88L107 67L151 23L162 34L118 78Z"/><path d="M97 88L107 67L118 78Z"/><path d="M17 15L26 24M39 4L40 16M7 38L20 39"/>
</svg>
<div><h3>${tr('还没有文章','No posts yet')}</h3><p>${tr('第一篇文章会出现在这里。','The first post will appear here.')}</p></div></div>`
function blog(){
 const current=posts.find(p=>p.id===location.hash.slice(1))
 const index=posts.length?posts.slice(0,page==='home'?3:posts.length).map(p=>`<a class="row" href="blog.html#${p.id}">${p.title}<small>${p.date}</small></a>`).join(''):empty
 if(page==='home')$('#blogPreview').innerHTML=index
 if(page==='blog')main.innerHTML='<div class="reading">'+(current?`<a href="blog.html">← ${tr('个人博客','Blog')}</a><h1>${current.title}</h1><small>${current.date}</small>${current.body.map(v=>'<p>'+v+'</p>').join('')}`:`<small>EMBER / BLOG</small><h1>${tr('个人博客','Blog')}</h1>${index}`)+'</div>'
}
blog()
if(page==='blog')onhashchange=blog
const labels=['Software Engineering','LLMs & Agents','Mathematics','Machine Learning','Robotics','Physical AI','AI Infra']
const english={'首页':'Home','个人主页':'Home','个人博客':'Blog','关于':'About','关于我':'About me','知识图谱':'Knowledge atlas','学习手记':'Study notes','探索知识图谱　↗':'Explore the atlas　↗','我的博客　→':'Blog　→','从机器人到电商，记录我的 Agent 开发实践与学习笔记。':'Notes on building AI agents, from robotics to e-commerce.','我是 Ember，一名 AI Agent 开发工程师，做过机器人和电商行业的项目。':'I’m Ember, an AI agent engineer who has worked on robotics and e-commerce projects.','进入专栏 ↗':'All posts ↗','查看全部 ↗':'Explore ↗','阅读学习手记 →':'Study notes →','关闭':'Close','图谱':'Atlas','实验':'Lab','博客':'Blog'}
branches.forEach((b,i)=>english[b.title]=labels[i])
function translate(root=document.body){
 if(!en)return
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 while(walk.nextNode()){
 const n=walk.currentNode,v=n.nodeValue.trim()
 if(Object.hasOwn(english,v))n.nodeValue=n.nodeValue.replace(v,english[v])
 }
}
if(en){field.placeholder='Search topics, notes and posts';field.ariaLabel='Search';$('#open').ariaLabel='Search';document.title={home:'Home',course:'Study notes',map:'Knowledge atlas',blog:'Blog',rag:'Retrieval lab'}[page]+' · Ember'}
translate()
addEventListener('pageshow',()=>translate())
addEventListener('storage',e=>{if(e.key==='emberLang')location.reload();else translate()})

if(en){
 const runSearch=field.oninput
 field.oninput=()=>{
 runSearch()
 const r=$('.results')
 if(!r.childElementCount)r.textContent='No matching entries'
 translate(r)
 }
}
