const $=s=>document.querySelector(s),main=$('main')
const graphKey='physical-ai-knowledge-map-v1',bookKey='cs107-field-notes-v1'
function read(key){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
function write(key,data){try{localStorage.setItem(key,JSON.stringify(data))}catch{alert('浏览器没有保存记录，请检查存储权限。')}}
function backup(key){const a=document.createElement('a');a.download=key+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(read(key),null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)}
const nodes=branches.flatMap(b=>b.groups.flatMap(g=>g.nodes.map(n=>({...n,domain:b.id}))))
const node=id=>nodes.find(n=>n.id===id)
const learned=n=>read(graphKey).statuses?.[n.id]==='mastered'
const page=document.body.dataset.page
const star='<svg width="40" height="38" viewBox="0 0 46 40" fill="currentColor" aria-hidden="true"><path d="M1 3h44L35 13H15L1 3Zm7 14h25l-9 9H9L8 17Zm2 13h18l-9 9Z"/></svg>'
$('header').innerHTML=`<div class="bar"><a class="brand" href="./">${star}EMBER</a>
<nav>${[['./','首页','home'],['physical-ai.html','知识图谱','map'],['cs107.html','学习手记',page==='rag'?'rag':'course'],['blog.html','个人博客','blog'],['./#about','关于','about']].map(([url,label,id])=>`<a href="${url}" class="${id===page?'here':''}">${label}</a>`).join('')}</nav>
<div class="tools"><button id="open" aria-label="搜索"><svg viewBox="0 0 24 24" width="22" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg></button><a href="https://github.com/EmberRavager">GitHub ↗</a></div></div>`
$('footer').innerHTML='<span>© 2026 Ember</span><a href="./">个人主页</a><a href="https://github.com/EmberRavager/learning-life">GitHub ↗</a>'
const search=$('#finder')
search.innerHTML='<form method="dialog"><input type="search" placeholder="搜索知识点、课程、博客…" aria-label="搜索"><button>关闭</button></form><div class="results"></div>'
const entries=[...[...Object.entries(classes)].map(([code,names])=>[code,names[useEnglish?1:0],code==='CS107'?'cs107.html#course-map':'cs107.html#courses:'+code]),...nodes.map(n=>[guide[n.id].code,n.title,'cs107.html#note:'+n.id]),...branches.map(b=>['图谱',b.title,'physical-ai.html#branch:'+b.id]),...posts.map(p=>["博客",p.title,"blog.html#"+p.id]),['实验','RAG 检索评估','rag.html'],...nodes.map(n=>['图谱',n.title,'physical-ai.html#'+n.id]),...[...course.lessons,...course.labs].map(n=>['CS107',n.title,'cs107.html#'+n.id])]
for(const n of nodes)checks[n.id].forEach((text,i)=>entries.push([useEnglish?'Practice':'练习',text,'cs107.html#note:'+n.id+':'+i]))
const field=$('#finder input')
field.oninput=()=>{$('.results').innerHTML=entries.filter(e=>e.join(' ').toLowerCase().includes(field.value.trim().toLowerCase())).map(([cat,title,url])=>`<a href="${url}"><small>${cat}</small> ${title}</a>`).join('')||'没有找到相关内容'}
$('#open').onclick=()=>{field.value='';field.oninput();search.showModal();field.focus()}
$('.results').onclick=()=>search.close()
field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('.results a')?.click()}}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#open').click()}})
const lang=read('emberLang')==='en'?'en':'zh',en=lang==='en',tr=(a,b)=>en?b:a
if(page==="home"){
 if(/^#(l\d+|lab\d+|course-map)$/.test(location.hash))location.replace('cs107.html'+location.hash)
 
 const cards=[['physical-ai.html','01','ATLAS',tr('知识图谱','Knowledge atlas')],['cs107.html','02','STUDY',tr('学习手记','Study notes')],['blog.html','03','BLOG',tr('个人博客','Blog')]]
 main.innerHTML=`<section class="hero"><div class="scene"></div><canvas id="ash" aria-hidden="true"></canvas>
 <div class="wrap"><div class="lead">
 <small><i></i>AI AGENT ENGINEER</small>
 <h1><svg viewBox="0 0 5240 1794" role="img" aria-label="Ember" fill="currentColor"><g transform="translate(0 1775) scale(1 -1)"><path transform="translate(0 0)" d="M78 0V1760H782V1420H436V1077H768V746H436V343H805V0Z"/><path transform="translate(857 0)" d="M78 0V1760H614L762 687L909 1760H1450V0H1128V1268L926 0H610L396 1268V0Z"/><path transform="translate(2399 0)" d="M78 0V1760H555Q747 1760 834.5 1666.5Q922 1573 922 1358V1281Q922 1157 877.5 1080.0Q833 1003 742 979Q861 949 901.5 838.5Q942 728 942 569Q942 398 910.0 270.0Q878 142 794.0 71.0Q710 0 555 0ZM422 1097H494Q543 1097 557.0 1135.0Q571 1173 571 1226V1403Q571 1488 496 1488H422ZM457 310Q594 310 594 440V660Q594 735 571.5 778.5Q549 822 487 822H422V312Q444 310 457 310Z"/><path transform="translate(3393 0)" d="M78 0V1760H782V1420H436V1077H768V746H436V343H805V0Z"/><path transform="translate(4250 0)" d="M78 0V1760H618Q753 1760 822.0 1698.5Q891 1637 914.5 1526.5Q938 1416 938 1267Q938 1123 901.5 1037.0Q865 951 764 918Q847 901 880.5 835.5Q914 770 914 666V0H567V689Q567 766 535.5 784.5Q504 803 434 803V0ZM436 1108H521Q594 1108 594 1267Q594 1370 578.0 1402.0Q562 1434 518 1434H436Z"/></g></svg></h1>
 <p>${tr('AI Agent 开发工程师，做过机器人和电商项目。','I’m Ember, an AI agent engineer with experience in robotics and e-commerce.')}</p>
 <div class="actions"><a class="primary" href="physical-ai.html">${tr('探索知识图谱','Explore atlas')}<b>↗</b></a><a class="ghost" href="blog.html">${tr('个人博客','Blog')}<b>→</b></a></div></div>
 <div class="signature"><i></i> HANGZHOU　/　CN　　30°16′ N　120°10′ E</div></div></section>
 <section class="wrap portals">${cards.map(([href,id,eng,title],i)=>`<a class="portal art${i}" href="${href}"><div class="plate"></div><small>0${i+1}　/　${eng}</small><strong>${title}</strong><b>↗</b></a>`).join('')}</section>
 <section class="wrap about" id="about"><div><small>PROFILE　/　01</small><h2>${tr('关于我','About me')}</h2></div><div><p>我是 Ember，一名 AI Agent 开发工程师，做过机器人和电商行业的项目。</p><a href="https://github.com/EmberRavager">GitHub　↗</a></div></section>`
}
requestAnimationFrame(()=>{document.documentElement.lang=en?'en':'zh-CN'})
$('.tools').insertAdjacentHTML('afterbegin','<button id="lang">'+tr('EN','中文')+'</button>')
$('#lang').onclick=()=>{write('emberLang',tr('en','zh'));location.reload()}
const empty=`<div class="empty"><small>00　/　POSTS</small><h2>${tr('还没有文章','No posts yet')}</h2><a class="ghost" href="cs107.html">${tr('阅读学习手记','Study notes')}　→</a></div>`
function blog(){
 const current=posts.find(p=>p.id===location.hash.slice(1))
 const index=posts.length?posts.slice(0,page==='home'?3:posts.length).map(p=>`<a class="row" href="blog.html#${p.id}">${p.title}<small>${p.date}</small></a>`).join(''):empty

 if(page==='blog')main.innerHTML='<div class="reading journal">'+(current?`<a href="blog.html">← ${tr('个人博客','Blog')}</a><h1>${current.title}</h1><small>${current.date}</small>${current.article||current.body.map(v=>'<p>'+v+'</p>').join('')}`:`<div class="banner art2"><div class="plate"></div><small>EMBER　/　BLOG</small><h1>${tr('个人博客','Blog')}</h1></div>${index}`)+'</div>'
 if(page==='blog'){
 document.title=(current?.title||tr('个人博客','Blog'))+' · Ember'
 if($('#copyTutor'))$('#copyTutor').onclick=async e=>{
 const btn=e.currentTarget,el=$('#tutor')
 try{await navigator.clipboard.writeText(el.textContent);btn.textContent='已复制 ✓'}
 catch{const range=document.createRange();range.selectNodeContents(el);getSelection().removeAllRanges();getSelection().addRange(range);btn.textContent='已选中，请复制'}
 }
 }
}
blog()
if(page==='blog')onhashchange=()=>{blog();scrollTo({top:0,behavior:'instant'})}
const labels=['Computer Systems & Operating Systems','Networking, Databases & Distributed Systems','Production Engineering & Cloud Native','LLM & Model Engineering','Agent Runtime & Harness','Agent Evaluation & Security','AI Infra & Inference Systems','Robot Agent & Embodied AI']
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
