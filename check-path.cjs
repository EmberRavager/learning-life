const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
for(const lang of ['zh','en']){
const source=['search','infra','skills','path','notes','courses'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')
vm.runInNewContext(source+`
const expectedModules=[
 '计算机系统与操作系统',
 '网络、数据库与分布式系统',
 '生产工程与云原生',
 'LLM 与模型工程',
 'Agent Runtime 与 Harness',
 'Agent Evaluation 与安全',
 'AI Infra 与推理系统',
 'Robot Agent 与具身智能'
]
assert.deepEqual(branches.map(b=>b.title),expectedModules)
assert.deepEqual(chapters.map(c=>c[0]),expectedModules)
assert.equal(branches.length,8)
assert.equal(chapters.length,8)
const expectedCacheIds=["cache-ttl","cache-lazy-expiration","cache-active-cleanup","cache-capacity","cache-lru"]
const expectedMemoryIds=["python-object-lifecycle","python-refcount","python-gc","python-rss","python-memory-allocator"]
const groupIds=(moduleId,englishName)=>branches.find(b=>b.id===moduleId).groups.find(g=>g.en===englishName).nodes.map(n=>n.id)
assert.deepEqual(groupIds('math','Cache lifecycle & eviction'),expectedCacheIds)
assert.deepEqual(groupIds('engineering','Python memory lifecycle'),expectedMemoryIds)
for(const id of [...expectedCacheIds,...expectedMemoryIds]){
 assert(workedExamples[id],'missing worked example: '+id)
 assert.equal(practiceHints[id]?.length,checks[id].length,'practice hint count: '+id)
}
const ids=branches.flatMap(b=>b.groups.flatMap(g=>g.nodes.map(n=>n.id)))
assert.equal(new Set(ids).size,ids.length)
assert.equal(ids.length,planIds.length)
for(const id of ['all',...ids]){
 const list=planFor(id).flatMap(p=>p.ids)
 assert.equal(new Set(list).size,list.length)
 assert.deepEqual([...list].sort(),[...sequence(id)].sort())
 for(const [a,b] of prerequisites)if(list.includes(b))assert(list.includes(a)&&list.indexOf(a)<list.indexOf(b),a+' -> '+b)
 if(id==='all')continue
 assert.equal(list.at(-1),id)
 assert(checks[id].every(Boolean)&&Object.values(shortNotes[id]).every(Boolean))
 const {intro,section,idea,example,heading,extension}=shortNotes[id]
 assert([intro,section,idea,example,heading,extension].every(t=>t&&!/[？?]/.test(t)),id)
 const ref=guide[id]
 assert(ref&&classes[ref.code]&&ref.zh&&ref.english,id)
 assert(classes[ref.code][2].startsWith('https://'))
 assert(ref.links.every(l=>l[2].startsWith('https://')))
 assert(shortNotes[id].walk.length && shortNotes[id].walk.every(row=>row.length===3&&row.every(Boolean)))
 assert(parents[id])
}
console.log(lang,ids.length,prerequisites.length,Object.values(checks).flat().length)
`,{assert,console,lang,localStorage:{getItem:()=>JSON.stringify(lang)}})
}
