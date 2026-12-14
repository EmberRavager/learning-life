const $=s=>document.querySelector(s)
const works=[
 ['RAG 检索评估实验','rag.html','交互实验','调整检索结果，观察 Recall、Precision 和 RR。'],
 ['CS107 · 计算机系统基础','cs107.html','课程笔记','从 C 语言到机器指令，27 节中文学习笔记。'],
 ['Robot Agent 学习路线','physical-ai.html#roadmap','学习路线','从数学基础到机器人控制与仿真。'],
 ['位字段解码器','cs107.html#lab1','编程实验','用移位和掩码拆解数据。'],
 ['指针与内存寻址','cs107.html#lab3','编程实验','追踪地址、类型和指针偏移。'],
 ['迷你内存分配器','cs107.html#lab6','编程实验','在一段连续内存中分配和回收空间。']
]
$('.grid').innerHTML=works.map(([title,url,type,desc],i)=>`<a class="card" href="${url}" ${i>2?'hidden':''}><div class="cover"><canvas aria-hidden="true"></canvas></div><span>${type}</span><h3><b>↗</b>${title}</h3><p>${desc}</p></a>`).join('')
function expand(){
 let all=location.hash==='#all'
 document.querySelectorAll('.card').forEach((el,i)=>el.hidden=!all&&i>2)
 $('#more').href=all?'#works':'#all'
 $('#more').innerHTML=all?'收起 <b>↑</b>':'查看全部 <b>→</b>'
 if(all)$('#works').scrollIntoView()
}
onhashchange=expand
expand()
const dlg=$('dialog'),input=$('input')
entries.unshift(...works,['Physical AI 知识图谱','physical-ai.html','图谱'])
function find(){
 const matches=entries.filter(row=>row.slice(0,3).join(' ').toLowerCase().includes(input.value.trim().toLowerCase()))
 $('#results').innerHTML=matches.map(([title,url,type])=>`<a href="${url}"><span>${type}</span>${title}</a>`).join('')||'没有匹配项，试试 RAG、指针或机器人。'
 $('#results').scrollTop=0
}
$('#search').onclick=()=>{dlg.showModal();input.value='';find();input.focus()}
input.oninput=find
input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#results a')?.click()}}
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#search').click()}})
if(!navigator.platform.includes('Mac'))$('kbd').textContent='Ctrl K'
function courseProgress(){
 let completed=[]
 try{completed=JSON.parse(localStorage.getItem('cs107-field-notes-v1')).completed||[]}catch{}
 const done=entries.filter(([,url])=>url.startsWith('cs107.html#l')&&completed.includes(url.split('#')[1])&&/^l\d+$/.test(url.split('#')[1])).length
 const tag=$('.card:nth-child(2) span')
 tag.textContent='课程笔记 · '+done+'/27'
 if(done)tag.style.color='var(--green)'
}
addEventListener('pageshow',courseProgress)
addEventListener('storage',courseProgress)
