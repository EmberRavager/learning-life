const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
for(const lang of ['zh','en']){
const source=['search','infra','skills','path','notes'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')
vm.runInNewContext(source+`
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
 assert(parents[id])
}
console.log(lang,ids.length,prerequisites.length,Object.values(checks).flat().length)
`,{assert,console,lang,localStorage:{getItem:()=>JSON.stringify(lang)}})
}
