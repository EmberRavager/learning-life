import {newAiLabs} from "./aiLabs";
import {aiRoadmap} from "../../data";
export type Tone = "teal" | "blue" | "amber" | "violet" | "red" | "muted";
export type VisualNode = { id: string; label: string; sub: string; x: number; y: number; tone: Tone; kind?: "user" | "server" | "queue" | "database" | "file" | "agent" | "plain"; level?: number; units?: number; capacity?: number };
export type Edge = { from: string; to: string; tone?: Tone; active?: boolean; label?: string; dashed?: boolean; failed?: boolean; volume?: number };
export type Metric = { label: string; value: string; tone?: Tone };
export type Scene = { nodes: VisualNode[]; edges: Edge[]; metrics: Metric[]; caption: string; bars?: {label:string;value:number;display?:string;tone?:Tone}[]; vector?: {angles:number[];labels:string[]}; chart?: { points: number[]; rate: number }; grid?: { width: number; height: number; blocked: number[]; path: number[] | null; start: number; end: number } };
export type Step = { title: string; body: string; insight: string; type: "setup" | "problem" | "solution" | "compare" };
export type Lab = { id: string; title: string; english: string; category: string; description: string; topics: string[]; steps: Step[]; control: { label: string; min: number; max: number; defaultValue: number; step: number; unit: string }; scene: (step: number, value: number) => Scene };
export const buildQueue = (jobs: number, workers: number, rate: number) => {
  const capacity = Math.max(0, workers * rate);
  const completed = Math.min(Math.max(0, jobs), capacity);
  return { capacity, completed, queued: Math.max(0,jobs-completed), utilization: capacity ? Math.round(completed/capacity*100) : 0 };
};
export const cacheMetrics = (requests: number, hitRate: number) => {
  const hits = Math.round(requests * Math.min(100, Math.max(0,hitRate))/100);
  const misses = requests-hits;
  return { hits, misses, average: requests ? Math.round((hits*5 + misses*110)/requests) : 0 };
};
export const gradientStep = (weight:number, rate:number) => weight-rate*2*(weight-3);
export function retrieve(relevance:boolean[], k:number) {
  const cut = relevance.slice(0, Math.max(0,k)), hits = cut.filter(Boolean).length, total = relevance.filter(Boolean).length;
  return {hits,precision:cut.length?hits/cut.length:0,recall:total?hits/total:0};
}
export function shortestPath(width:number,height:number,blocked:number[],start:number,end:number):number[]|null {
  if (start<0||end<0||start>=width*height||end>=width*height||blocked.includes(start)||blocked.includes(end)) return null;
  const wall = new Set(blocked), parent = new Map<number,number>(), g = new Map([[start,0]]), open = new Set([start]);
  const h=(v:number)=>Math.abs(v%width-end%width)+Math.abs(Math.floor(v/width)-Math.floor(end/width));
  while(open.size) {
    const cur=[...open].sort((a,b)=>g.get(a)!+h(a)-g.get(b)!-h(b)||h(a)-h(b))[0];
    if(cur===end){const path=[cur];while(parent.has(path[0]))path.unshift(parent.get(path[0])!);return path;}
    open.delete(cur);
    const x=cur%width,y=Math.floor(cur/width);
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx=x+dx, ny=y+dy, next=ny*width+nx;
      if(nx<0||ny<0||nx>=width||ny>=height||wall.has(next))continue;
      const cost=g.get(cur)!+1;
      if(cost>=(g.get(next)??Infinity))continue;
      parent.set(next,cur);g.set(next,cost);open.add(next);
    }
  }
  return null;
}
const s=(title:string,body:string,insight:string,type:Step["type"]="setup"):Step=>({title,body,insight,type});
const n=(id:string,label:string,sub:string,x:number,y:number,tone:Tone="teal",kind:VisualNode["kind"]="server",level?:number):VisualNode=>({id,label,sub,x,y,tone,kind,level});
const e=(from:string,to:string,tone:Tone="teal",active=true,label?:string):Edge=>({from,to,tone,active,label});
const m=(label:string,value:string|number,tone?:Tone):Metric=>({label,value:String(value),tone});
const control=(label:string,min:number,max:number,defaultValue:number,unit="",step=1)=>({label,min,max,defaultValue,unit,step});
const pct=(v:number)=>Math.round(v*100)+"%";
const queueLab:Lab={
 id:"worker-queue",title:"并发、排队与弹性伸缩",english:"Workers & queueing",category:"系统与网络",description:"请求来得比 Worker 干活更快时会发生什么？",topics:["scale","os-cpu-context","async","backend"],
 steps:[
  s("平静的起点","用户产生任务，调度器把它交给能够执行的 Worker。","并发是同时存在的执行任务数，不等于进程数。"),
  s("流量突然增加","把请求数调高。一轮收到的任务超过可处理容量，剩下的必须排队。","排队不是执行成功，积压越多，等待越长。","problem"),
  s("纵向扩容","让两台 Worker 每轮多处理几个任务，但机器的 CPU、内存仍有上限。","提高单个 Worker 的吞吐量，不会增加 Worker 数。","solution"),
  s("横向扩容","增加 Worker，调度器均匀分派工作。滑动请求量，观察容量是否足够。","增加执行槽可以缓解积压，但还受到共享资源和上游限流约束。","solution"),
  s("背压","请求超出容量时只接收安全数量，剩下保留在上游等待，不静默丢失。","要对真实负载做观测，不能把盲目扩容当成唯一解。","compare")
 ],
 control:control("峰值输入 / 时间片",1,30,16,"件"),
 scene(step,value){
  const workers=step>=3?4:2,rate=step===2?5:3, demand=step===0?Math.min(value,4):value;
  const accepted=step===4?Math.min(demand,workers*rate):demand;
  const q=buildQueue(accepted,workers,rate);
  const nodes=[{...n("users","用户",demand+" 个任务",125,330,"blue","user"),units:demand},{...n("queue","调度队列",q.queued+" 等待",330,265,q.queued?"amber":"teal","queue"),units:q.queued}];
  const edges=[{...e("users","queue","blue",true,step===4?"准入":"提交"),volume:accepted}];
  for(let i=0;i<workers;i++){
   const id="w"+i,x=workers===2?575:525+(i%2)*180,y=workers===2?112+i*245:105+Math.floor(i/2)*245;
   const count=Math.min(rate,Math.max(0,q.completed-i*rate));
   nodes.push({...n(id,"Worker "+(i+1),count+" / "+rate+" 槽",x,y,count===rate?"amber":"teal","server",count/rate*100),units:count,capacity:rate});edges.push({...e("queue",id,"teal",count>0),volume:count});
  }
  return {nodes,edges,metrics:[m("到达",demand),m("容量",q.capacity),m("完成",q.completed,"teal"),m("积压",q.queued,q.queued?"amber":"teal"),m("上游等待",demand-accepted)],caption:"离散时间片教学模型；基线最多4件，后续使用设定峰值。容量 = Worker 数 × 单轮处理量。"};
 }
};
const eventLab:Lab={
 id:"event-loop",title:"Event Loop 与异步 I/O",english:"The event loop",category:"系统与网络",description:"为什么 Python 等待 I/O 时还能继续处理其他任务？",topics:["os-io-async","os-process-thread","async"],
 steps:[
  s("任务进入","同一个线程上的协程 A 与 B 等待调度。A 先请求网络，B 是另外一个短任务。","一个 Event Loop 在一个时间点只运行一段同步代码。"),
  s("A 遇到 await","A 发起 I/O 后挂起。Event Loop 可以切换去运行 B。","await 可交出执行权，不等于开新线程。","solution"),
  s("I/O 完成","网络返回后，A 重新进入就绪队列，等待 Event Loop 调度。","等待的耗时与 CPU 执行的耗时是不同的东西。","compare"),
  s("CPU 阻塞","如果 A 没有 await 而是进行连续的 CPU 计算，B 只能等它结束。","把 CPU 密集工作卸载到合适的进程或线程池，再等待结果。","problem")
 ],
 control:control("A 的工作时间",1,8,5,"秒"),
 scene(step,v){
  const block=step===3,wait=step>=1&&step<=2;
  const nodes=[n("a","协程 A",block?"CPU 计算":step===2?"I/O 已返回":"网络请求",125,155,block?"red":"blue","plain"),n("b","协程 B",block?"等待":step>=1?"可执行":"就绪",125,355,block?"amber":"teal","plain"),n("loop","Event Loop",block?"被 A 占用":step===1?"运行 B":"就绪队列",400,255,block?"red":"teal","agent"),n("io","网络 I/O",wait?(step===2?"返回结果":"等待 "+v+"s"):"空闲",690,255,wait?"blue":"muted","server")];
  return {nodes,edges:[e("a","loop","blue",step!==1),e("b","loop",block?"amber":"teal",!block),e("loop","io","blue",wait)],metrics:[m("A 耗时",v+"s"),m("B 开始等待",block?v+"s":"≤1 个时间片",block?"red":"teal"),m("运行线程","1"),m("I/O 状态",wait?"异步":"未等待")],caption:"示意忽略调度开销；await 只在异步操作真正挂起时让出执行权。"};
 }
};
const requestLab:Lab={
 id:"http-retry",title:"一次 HTTP 请求与幂等重试",english:"HTTP, timeout & idempotency",category:"系统与网络",description:"网络超时不等于服务端没有执行。",topics:["net-http-timeout-idempotency","net-addressing-tcp","net-dns-tls","protocols"],
 steps:[
  s("建立连接","客户端先解析域名，再建立连接、发送请求。","连接、响应与业务完成是不同的阶段。"),
  s("落库成功","请求到达服务端，服务端写入一条记录并准备返回。","结果以持久化业务回执为准。","solution"),
  s("回执丢失","服务端记录写入了，但响应在网络中丢失，客户端超时。","超时表示不知道结果，不代表操作失败。","problem"),
  s("盲目重试","用新的请求 ID 再写一次，可能产生重复记录。","有副作用的请求不能靠传输层重试保证只发生一次。","problem"),
  s("同一幂等键","重新提交同一个幂等键，服务端返回第一条记录的回执。","幂等键与业务操作身份绑定；相同键必须校验参数。","solution")
 ],
 control:control("额外网络延迟",0,1000,260,"ms",20),
 scene(step,v){
  const writes=step===0?0:step===3?2:1,failed=step===2;
  const nodes=[n("client","客户端",step===2?"超时":step===4?"复用 K-01":"请求 K-01",110,320,"blue","user"),n("gateway","网关",step===3?"新键 K-02":step===4?"幂等键 K-01":"转发",320,230,"violet","server"),n("api","业务服务",step===0?"校验请求":step===4?"查询既有回执":"执行写入",565,145,"teal","server"),n("db","持久化记录",writes+" 条",675,345,writes>1?"red":"teal","database")];
  return {nodes,edges:[e("client","gateway","blue",true),e("gateway","api","teal",true),e("api","db",writes>1?"red":"teal",step!==0,step===4?"查询回执":"写入"),{...e("api","client",failed?"red":"teal",step!==0),dashed:failed,failed,label:failed?"回执丢失":"回执"}],metrics:[m("延迟",80+v+" ms"),m("业务写入",writes,writes>1?"red":"teal"),m("HTTP 结果",failed?"未知":"可见"),m("幂等",step===4?"命中":"—")],caption:"示例故意模拟回执丢失；写入与响应、重试与业务幂等分别观察。"};
 }
};
const cacheLab:Lab={
 id:"redis-cache",title:"Redis 缓存与回源",english:"Cache & origin reads",category:"系统与网络",description:"理解缓存命中、穿透、击穿、雪崩的根本区别。",topics:["os-cache-lifecycle","mysql-connection-pool","backend","prefix"],
 steps:[
  s("没有缓存","100 个读请求全部到数据库，假设每次 110 ms。","热点读取重复占用连接和磁盘资源。"),
  s("缓存命中","访问先读 Redis，命中用 5 ms；未命中回源。用滑条调整命中率。","命中率影响平均延迟和数据库读请求。","solution"),
  s("单一热点过期","假设这个热点瞬时全部 miss，大量请求同时回源。","互斥 singleflight 或逻辑过期常用于热点击穿。","problem"),
  s("多键同时过期","多个缓存键同时失效，数据库承受集中回源流量。","这是雪崩；随机化 TTL、限流与降级可减少集中冲击。","problem"),
  s("缓存空结果","已经确认不存在的数据短时间缓存为空，减少重复查询。","穿透是反复查询不存在的数据；空值 TTL 及数据更新要正确处理。","solution")
 ],
 control:control("正常缓存命中率",0,100,80,"%",5),
 scene(step,v){
  const hit=step===0||step===2||step===3?0:v,c=cacheMetrics(100,hit);
  return {nodes:[{...n("users","请求", "100 次读取",110,310,"blue","user"),units:100},n("redis","Redis",step===0?"未接入":step===2?"热点失效":step===3?"多键失效":hit+" 命中",375,185,step===2||step===3?"amber":"teal","database",hit),n("origin","数据库",c.misses+" 次回源",680,310,c.misses>60?"red":"blue","database",c.misses)],edges:[{...e("users",step===0?"origin":"redis","blue",true),volume:100},{...e("redis","origin",c.misses>60?"red":"amber",step!==0&&c.misses>0,"miss"),volume:c.misses},{...e("redis","users","teal",c.hits>0,"hit"),volume:c.hits}],metrics:[m("请求",100),m("命中",c.hits,"teal"),m("回源",c.misses,c.misses>60?"red":"amber"),m("平均延迟",c.average+" ms"),m("命中率",hit+"%")],caption:"100 请求；正常命中率由滑条决定，失效场景固定为 0。命中 5 ms，回源 110 ms，非真实压测。"};
 }
};
const indexLab:Lab={
 id:"mysql-index",title:"B+ Tree 索引与慢查询",english:"B+ tree index",category:"数据与检索",description:"从全表扫描到树索引，数据库为什么查得更快？",topics:["mysql-index","mysql-explain-slow-query","mysql-ai-slow-query"],
 steps:[
  s("全表扫描","按订单 ID 查找一条记录。没有合适索引，可能遍历整张表。","扫描的页和行越多，I/O 与 CPU 开销越高。"),
  s("建立 B+ Tree","从根页根据键值选择子页，再到叶子页。","高扇出让大量数据的树高度仍然较低。","solution"),
  s("范围查询","定位第一个符合条件的叶子，再沿相邻叶页读取。","B+ Tree 适合范围查询及有序访问。","solution"),
  s("联合索引","(店铺ID, 时间) 按最左字段组织，店铺相同可继续按时间定位。","实际是否使用索引由优化器决定，用 EXPLAIN 检查。","compare")
 ],
 control:control("表大小（千行）",1,1000,100,"k",1),
 scene(step,v){
  const rows=v*1000,pages=Math.ceil(rows/100),height=Math.ceil(Math.log(Math.max(2,pages))/Math.log(100))+1, range=step===2?Math.min(5,pages):1;
  const nodes=[n("query","查询","WHERE id = ?",105,245,"blue","user"),n("root","根页","键值定位",325,135,step?"teal":"muted","server"),n("leaf1","叶页 A","较小键值",535,200,step?"blue":"muted","database"),n("leaf2","叶页 B","目标键值",680,326,step?"teal":"amber","database")];
  const edges=step===0?[e("query","leaf2","amber",true,"扫描 "+pages+" 页")]:[e("query","root","blue"),e("root","leaf1","muted",false),e("root","leaf2","teal"),e("leaf1","leaf2","blue",step===2,"范围")];
  return {nodes,edges,metrics:[m("记录数",rows.toLocaleString()),m("页（估算）",pages),m("树高度（估算）",height),m("需读取页（简化）",step===0?pages:height+range-1,step?"teal":"amber")],caption:"教学模型：100 行/数据页，索引扇出 100；忽略缓存、聚簇索引、回表及优化器成本。"};
 }
};
const agentLab:Lab={
 id:"agent-loop",title:"Agent Loop 与工具调用",english:"Agent loop & tools",category:"Agent 与模型",description:"一个请求如何从模型、工具、结果回到下一轮决策？",topics:["agent-loop","agent-runtime","tool-calling","agent-eval","telemetry"],
 steps:[
  s("输入与上下文","用户发送任务。Runtime 拼装历史、指令、工具和本轮目标，然后调用模型。","模型不直接执行 IO，它产生文本或工具调用。"),
  s("选择工具","模型选择明确的工具并给出结构化参数，Runtime 校验后执行。","工具调用是动作，最终回复是面向用户的输出，二者独立。","solution"),
  s("工具反馈","实际工具返回数据或错误；结果进入下一轮上下文，模型据此决定。","只有真实返回能作为证据，未执行不应声称已完成。","compare"),
  s("重复循环","工具结果过大或没有达成条件，Agent 反复调用，输入 token 越积越多。","观察停止条件、重复行为和每轮输入，避免无限循环。","problem"),
  s("完成并交付","模型根据可核对结果给出最终回答；记下任务状态与用量。","没有完成回执时要如实说明状态，不能只凭模型文案结案。","solution")
 ],
 control:control("每次工具结果",100,4000,1000,"tok",100),
 scene(step,v){
  const calls=[1,1,2,5,3][step],toolCalls=[0,1,1,4,2][step],base=1800;
  const inputTotals=calls*base+v*(calls*(calls-1)/2);
  const nodes=[n("user","用户","任务",100,335,"blue","user"),n("runtime","Runtime","上下文 + 状态",300,260,"violet","queue"),n("model","LLM",calls+" 次决策",535,135,step===3?"amber":"teal","agent"),n("tool","MCP / 工具",toolCalls+" 次调用",720,290,step===3?"amber":"blue","server"),n("result","结果记录",step===4?"最终交付":step>=2?"可核对反馈":"等待",500,390,step===4?"teal":"muted","file")];
  return {nodes,edges:[e("user","runtime","blue",true),{...e("runtime","model","violet",true),volume:calls},{...e("model","tool","teal",step>=1&&step<4),volume:toolCalls},{...e("tool","result","blue",step>=2),volume:toolCalls},e("result","runtime","amber",step===2||step===3,"反馈")],metrics:[m("模型调用",calls),m("工具调用",toolCalls),m("输入 token（估）",inputTotals.toLocaleString(),step===3?"red":"teal"),m("状态",step===4?"完成":step===3?"循环":"处理中")],caption:"简化示例：基准上下文 1,800 tokens，每轮累加上一轮工具结果；不含输出和缓存账单。"};
 }
};
const prefixLab:Lab={
 id:"context-cache",title:"上下文大小与 Prefix Cache",english:"Prompt prefix caching",category:"Agent 与模型",description:"同样的提示词为什么有时又快又便宜？",topics:["prompt-context","prefix","kv-cache","prefill","cost"],
 steps:[
  s("第一次请求","发送稳定的系统指令、技能描述与动态用户消息。模型需要预填充。","缓存命中率应按实际缓存输入 token 与总输入 token 计算。"),
  s("稳定前缀命中","第二次请求保留完全相同的前缀，复用已缓存的 KV。","动态信息尽量放在稳定前缀之后，缓存通常要求前缀匹配。","solution"),
  s("前缀被打乱","如果把当前时间或随机 ID 放到开头，前缀匹配可能失效。","不改变业务语义的情况下，避免不必要的前缀变化。","problem"),
  s("压缩动态上下文","把无关工具结果留在存储，模型只接收证据与引用。","上下文压缩与前缀缓存解决不同问题，需要分别评估信息质量。","compare")
 ],
 control:control("动态上下文",500,12000,3000,"tok",500),
 scene(step,v){
  const stable=6000,dynamic=step===3?Math.round(v/3):v,total=stable+dynamic,cached=step===1||step===3?stable:0;
  return {nodes:[n("stable","稳定前缀",stable.toLocaleString()+" tok",130,160,"teal","file"),n("dynamic","动态上下文",dynamic.toLocaleString()+" tok",130,350,"blue","file"),n("gateway","请求组装",total.toLocaleString()+" tok",410,250,"violet","server"),n("cache","KV Cache",cached.toLocaleString()+" tok 命中",665,125,cached?"teal":"muted","database"),n("model","模型", (total-cached).toLocaleString()+" tok 需新算",665,365,"amber","agent")],edges:[{...e("stable","gateway","teal"),volume:stable/500},{...e("dynamic","gateway","blue"),volume:dynamic/500},{...e("gateway","cache","teal",cached>0),volume:cached/500},{...e("gateway","model","amber"),volume:(total-cached)/500},{...e("cache","model","teal",cached>0),volume:cached/500}],metrics:[m("总输入",total.toLocaleString()),m("命中 tokens",cached.toLocaleString(),"teal"),m("新算 tokens",(total-cached).toLocaleString()),m("命中率",pct(cached/total))],caption:"这里只按 token 数演示缓存比例；真实命中还受模型供应商、最短前缀、TTL 等约束。"};
 }
};
const ragLab:Lab={
 id:"retrieval",title:"RAG 检索、排序与评估",english:"Retrieval & reranking",category:"数据与检索",description:"Top-K 越多，答案一定越好吗？",topics:["rag","embedding-bm25","reranker-ann","rag-eval"],
 steps:[
  s("向量检索","输入一个问题，从候选文档里找语义相似的对象。","相似分数并不等于回答所需证据。"),
  s("检查 Top-K","在教学语料中，一共有3条相关文档。调 K，看查准率和召回率如何变化。","Precision=命中/取出，Recall=命中/所有相关。","problem"),
  s("加入重排序","这里模拟重排序把3条相关文档提到前面，相同 K 取到更多证据。","实际重排序不保证完全正确，要在带标签评测中测量。","solution"),
  s("生成前构造证据","把选中结果与引用输入模型，保留出处而不假设生成一定正确。","检索评估与生成评估必须分开。","compare")
 ],
 control:control("Top-K",1,6,3,"份"),
 scene(step,v){
  const arr=step>=2?[true,true,true,false,false,false]:[true,false,false,true,false,true],r=retrieve(arr,v);
  const nodes=[n("q","问题","查找证据",105,245,"blue","user"),n("retr","检索器", "Top "+v,300,245,"violet","agent")],edges=[e("q","retr","blue")];
  for(let i=0;i<6;i++){const id="d"+i;nodes.push(n(id,"文档 "+(i+1),arr[i]?"相关":"不相关",490+(i%2)*190,95+Math.floor(i/2)*155,i<v?(arr[i]?"teal":"amber"):"muted","file"));edges.push({...e("retr",id,arr[i]?"teal":"amber",i<v),volume:1});}
  return {nodes,edges,metrics:[m("取出",v),m("命中",r.hits,"teal"),m("Precision",pct(r.precision)),m("Recall",pct(r.recall))],caption:"有6条候选，其中3条真实相关。重排用一个理想化顺序演示，非真实模型 benchmark。"};
 }
};
const gdLab:Lab={
 id:"gradient-descent",title:"梯度下降与学习率",english:"Gradient descent",category:"数学与机器学习",description:"为什么学习率不能越大越好？",topics:["gradient-descent","optimization","calculus","loss-generalization","linear"],
 steps:[
  s("初始化","设损失函数 L(w)=(w−3)²，从 w=1 出发。","最低点是 w=3，此时梯度为0。"),
  s("沿负梯度更新","更新 w ← w − η·2(w−3)。滑条决定学习率。","小学习率收敛慢，η=0.5 在这个特殊二次函数一步到最低点。","solution"),
  s("重复迭代","再执行6次更新。观察参数位置和损失。","0<η<1 时这个函数稳定收敛，η=1 时在两个位置来回跳。","compare"),
  s("过大的学习率","将学习率调到1.1以上，更新跳过最优点并逐渐远离。","这里的阈值只属于本示例，真实模型需按曲率与优化器选择。","problem")
 ],
 control:control("学习率 η",0.05,1.25,0.25,"",0.05),
 scene(step,v){
  const count=[0,1,6,8][step], rate=v, vals=[1];
  for(let i=0;i<count;i++)vals.push(gradientStep(vals[i],rate));
  const w=vals.at(-1)!;
  return {nodes:[n("start","初始参数","w = 1",120,380,"blue","plain"),n("cur","当前参数","w = "+w.toFixed(3),700,380,Math.abs(w-3)>2?"red":"teal","plain")],edges:[],metrics:[m("迭代",count),m("学习率",rate.toFixed(2)),m("参数 w",w.toFixed(3)),m("损失",(w-3)**2<0.00001?"0.000":((w-3)**2).toFixed(3))],caption:"确定性二次函数，无噪声、无正则化；图中每个点都是实际计算的 w。",chart:{points:vals,rate}};
 }
};
const pathLab:Lab={
 id:"pathfinding",title:"A* 路径规划与避障",english:"A* path finding",category:"机器人与规划",description:"目标位置一样，遇到障碍机器人如何重新找路？",topics:["astar","motion-planning","robot-state"],
 steps:[
  s("从起点到终点","小车从左上角出发，目标在右下角。每步移动一个格子。","网格路径长度是移动边数，不是经过格子数。"),
  s("增加障碍","直线附近出现障碍，算法根据 g+h 选择候选节点。","g 是已走成本，h 是到终点的曼哈顿距离。","problem"),
  s("重新规划","再增加障碍，重新计算路线。控制障碍数，观察绕路或不可达。","路径规划可以返回无解；不能穿墙或假设所有任务都能完成。","solution"),
  s("真实运动还有什么","格子路径只是几何规划；实际机器人还要考虑半径、速度、动力学与动态障碍。","将规划、控制、感知和执行失败恢复分层设计。","compare")
 ],
 control:control("障碍数量",0,13,8,"格"),
 scene(step,v){
  const width=9,height=6, start=0,end=53, pool=[12,13,14,23,32,41,40,39,30,21,20,9,1];
  const blocked=pool.slice(0,step===0?0:step===1?Math.min(v,5):v);
  const path=shortestPath(width,height,blocked,start,end);
  return {nodes:[n("vehicle","起点","机器人",125,400,"teal","plain"),n("goal","目标",path?"可达":"不可达",700,400,path?"blue":"red","plain")],edges:[],metrics:[m("地图","9 × 6"),m("障碍",blocked.length),m("路径步数",path?path.length-1:"无解",path?"teal":"red"),m("算法","A*")],caption:"网格四方向移动、单位边成本，使用曼哈顿启发函数；不含真实动力学。",grid:{width,height,blocked,path,start,end}};
 }
};
export const estimateKVBytes=(layers:number,kvHeads:number,headDim:number,dtypeBytes:number,tokens:number,batch:number)=>2*layers*kvHeads*headDim*dtypeBytes*tokens*batch;
export function attentionWeights(scores:number[]):number[]{
 if(!scores.length)return [];
 const max=Math.max(...scores),exps=scores.map(score=>Math.exp(score-max)),sum=exps.reduce((a,b)=>a+b,0);
 return exps.map(v=>v/sum);
}
export const mvccVisible=(oldValue:number,newValue:number,committed:boolean,snapshotBeforeCommit:boolean)=>committed&&!snapshotBeforeCommit?newValue:oldValue;
export const counterResult=(start:number,increment:number,locked:boolean)=>start+increment*(locked?2:1);

const lockLab:Lab={
 id:"shared-counter",title:"共享内存、竞争与互斥锁",english:"Race conditions & locks",category:"系统与网络",description:"两个线程都给计数器加一，为什么可能只加一次？",topics:["os-concurrency-sync","os-process-thread","async"],
 steps:[
  s("共享状态","两个线程访问同一个计数器，初始值 10。每个线程需要读、计算、写三个步骤。","复合操作不能仅凭单条读写是否原子来判断整体正确。"),
  s("同时读取","A 和 B 都读取了旧值 10，各自计算自己的新值。","这种交错会让两个线程基于相同的旧状态更新。","problem"),
  s("覆盖写入","A 写入后 B 也写入相同的值，第一次更新的成果丢失了。","Lost update 是数据竞争的一种可观察后果。","problem"),
  s("加互斥锁","将读、计算、写放到临界区中，B 必须等 A 释放锁，再使用 A 更新后的值。","锁的粒度决定并发效率；不要在锁内做无关的慢 I/O。","solution")
 ],
 control:control("每个线程增量",1,10,3,""),
 scene(step,v){
  const correct=10+2*v,actual=step<2?10:counterResult(10,v,step===3);
  return {nodes:[n("a","线程 A",step===0?"就绪":step===3?"先执行":"读取 10",115,145,"blue","plain"),n("b","线程 B",step===3?"后执行":step>0?"读取 10":"就绪",115,350,"blue","plain"),n("lock","互斥锁",step===3?"临界区":"未开启",390,235,step===3?"teal":"muted","queue"),n("memory","共享计数器",String(actual),675,245,step===2?"red":"teal","database")],edges:[e("a","lock","blue",step>0),e("b","lock",step===3?"teal":"amber",step>0),e("lock","memory",step===2?"red":"teal",step>=2,"写回")],metrics:[m("初始值",10),m("线程增量",v),m("正确结果",correct),m("实际值",actual,step===2?"red":"teal"),m("丢失更新",step===2?1:0)],caption:"人为构造一种交错顺序；不代表每次并发执行都一定丢失更新。"};
 }
};
const mvccLab:Lab={
 id:"mvcc",title:"MVCC 与事务可见性",english:"MVCC & isolation",category:"数据与检索",description:"同一条记录被其他事务更新后，为什么我还能读到旧值？",topics:["mysql-transaction-concurrency","polardb-architecture","persistence"],
 steps:[
  s("事务 A 建立快照","初始库存 100，事务 A 开始一次一致性读。","在本示意中，A 读到了当时已经提交的旧版本。"),
  s("事务 B 未提交","B 将库存更新为新值，但尚未提交。","未提交版本对其他一致性读不可见。","problem"),
  s("B 提交，A 仍在读旧快照","旧快照继续看到原来的版本，新的事务可以看到 B 已提交的新值。","一致性读依赖版本可见性，而不是所有读都等待写锁。","compare"),
  s("新的读视图","A 结束后，下一次事务读到最新已提交的数值。","真实数据库的 Read View、undo 版本链和锁定读机制更复杂。","solution")
 ],
 control:control("事务 B 新库存",10,190,150,"件",10),
 scene(step,v){
  const committed=step>=2,oldSnap=step<3,visible=mvccVisible(100,v,committed,oldSnap);
  return {nodes:[n("a","事务 A",step===3?"新读视图":"旧快照",110,155,"blue","plain"),n("b","事务 B",step>=2?"已提交":step===1?"未提交":"未更新",110,350,"violet","plain"),n("view","Read View","可见 "+visible,370,245,"teal","agent"),n("old","旧版本","库存 100",680,135,oldSnap?"teal":"muted","database"),n("fresh","新版本","库存 "+v,680,350,committed?"blue":"amber","database")],edges:[e("a","view","blue"),e("b","fresh","violet",step>0),e("view","old","teal",oldSnap),e("view","fresh","teal",committed&&!oldSnap)],metrics:[m("A 可见值",visible,"teal"),m("B 更新",step===0?"—":v),m("B 提交",committed?"已提交":"未提交"),m("读视图",oldSnap?"旧快照":"新快照")],caption:"简化的两版本一致性读：以已建立快照的 RR 视图为例。当前读、锁和隔离级别另有规则。"};
 }
};
const attentionLab:Lab={
 id:"attention",title:"Attention 如何分配注意力",english:"Attention & softmax",category:"Agent 与模型",description:"同一个 Query 为什么对不同 Token 有不同权重？",topics:["transformer","vectors","probability","prompt-context"],
 steps:[
  s("三个 Token","假设 Key 1 和 Key 3 的相似得分为 1、−1。Key 2 的得分由你实时设置，Query 对三个 Key 打分。","Transformer 的真实打分一般来自缩放点积 QKᵀ/√d。"),
  s("Softmax 变成权重","用 exp 后归一化，权重都非负，和为1。","权重体现相对偏好，而不是真实世界的因果解释。","solution"),
  s("改变第二个分数","滑动 Query 对第二个 Key 的得分，第二路权重会发生变化。","多个相关项会竞争总权重；softmax 不等于简单地只选一个词。","compare"),
  s("加权 Value","用这组权重对 Value 做加权和。这里 Value 是 1、3、5 的教学标量。","实际是在多维向量上运算，之后还有多头、残差与 FFN。","solution")
 ],
 control:control("Key 2 相似度得分",-3,4,.5,"",.25),
 scene(step,v){
  const scores=[1,v,-1],weights=attentionWeights(scores),values=[1,3,5],sum=weights.reduce((a,w,i)=>a+w*values[i],0);
  const nodes=[n("q","Query","问题向量",105,260,"blue","agent"),n("k1","Key 1",step===0?"得分 1":pct(weights[0]),345,115,"teal","file",step===0?undefined:weights[0]*100),n("k2","Key 2",step===0?"得分 "+v:pct(weights[1]),345,270,"violet","file",step===0?undefined:weights[1]*100),n("k3","Key 3",step===0?"得分 −1":pct(weights[2]),345,397,"amber","file",step===0?undefined:weights[2]*100),n("out","加权输出",step===3?sum.toFixed(3):"等待",660,260,"teal","agent")];
  return {nodes,edges:[e("q","k1","teal"),e("q","k2","violet"),e("q","k3","amber"),e("k1","out","teal",step===3),e("k2","out","violet",step===3),e("k3","out","amber",step===3)],metrics:[m("Key 1",step===0?scores[0]:pct(weights[0])),m("Key 2",step===0?scores[1]:pct(weights[1])),m("Key 3",step===0?scores[2]:pct(weights[2])),m("Value 加权",step===3?sum.toFixed(3):"—")],caption:"示例得分手工构造；Softmax 和 Value 加权和为真实计算，非实际模型注意力可视化。"};
 }
};
const kvLab:Lab={
 id:"kv-memory",title:"KV Cache、上下文与显存",english:"KV cache memory",category:"AI 基础设施",description:"同一个模型为什么长上下文和并发会吞掉显存？",topics:["kv-cache","paged","batch","prefill","gpu","hbm"],
 steps:[
  s("单请求预填充","假设32层、8个KV头、head_dim=128、FP16 两字节。每个 token 保留 Key 与 Value。","每 token KV = 2×层数×KV头×维度×字节数。"),
  s("长上下文","滑动输入长度，KV 缓存几乎按 token 数线性增长。","模型权重存储与 KV 缓存是分开的。","problem"),
  s("批处理与并发","同时保留4个等长请求的缓存。","真实连续批处理长度不同，应对每个活跃序列分别求和。","compare"),
  s("使用更小的缓存精度","将示例缓存从2字节改为1字节，缓存大小减半。","真实部署还有量化元数据、块分配碎片与精度权衡，不能把理论值当峰值。","solution")
 ],
 control:control("上下文长度",1024,32768,4096,"tok",1024),
 scene(step,v){
  const tokens=v,batch=step>=2?4:1,dtype=step===3?1:2,bytes=estimateKVBytes(32,8,128,dtype,tokens,batch);
  const fmt=(x:number)=>(x/1024/1024).toLocaleString(undefined,{maximumFractionDigits:0})+" MiB";
  const nodes=[n("seq","输入序列",tokens.toLocaleString()+" tokens",115,280,"blue","file"),n("prefill","Prefill","计算 K / V",340,175,"violet","agent"),n("k","K Cache",fmt(bytes/2),650,120,"teal","database"),n("v","V Cache",fmt(bytes/2),650,335,"teal","database")];
  return {nodes,edges:[e("seq","prefill","blue"),e("prefill","k","teal"),e("prefill","v","teal")],metrics:[m("序列数",batch),m("上下文",tokens.toLocaleString()),m("缓存精度",dtype*8+" bit"),m("理论 KV",fmt(bytes),"teal"),m("每 token / 序列",estimateKVBytes(32,8,128,dtype,1,1)/1024+" KiB")],caption:"不含模型权重、临时激活、运行时缓冲和分配碎片；只估算 K/V 的理论数据量，每一步都可改变输入长度。"};
 }
};
const vlaLab:Lab={
 id:"sense-act",title:"具身智能的感知到行动",english:"Vision-language-action loop",category:"Physical AI",description:"一个语言指令怎样通过感知、决策和控制变成动作？",topics:["vlm","vla","world-models","robot-state","sim2real","safety"],
 steps:[
  s("观察和指令","机器人收到“把桌面方块放入盒子”的任务。相机获取物体和目标位置。","指令理解不等于物理环境中能安全执行。"),
  s("识别与状态","把视觉信息转换为物体和目标的位置，保留识别置信度。","示例置信度只是模拟参数，真实系统需量化感知误差。","compare"),
  s("决策或停下","若示例中置信度达到0.8，选择下一段路径；否则暂停并请求重新观察。","低置信度时保守停下，避免凭语言猜测真实位置。","solution"),
  s("动作与反馈","执行模拟移动后重新感知，确认是否到达目标。失败时重新规划。","真实机器人控制包含独立碰撞检测、限位及安全机制；没有自动替代它们。","solution")
 ],
 control:control("模拟感知置信度",0,100,85,"%",5),
 scene(step,v){
  const ready=v>=80,action=step>=2&&ready;
  return {nodes:[n("camera","视觉感知",v+"% 置信度",105,280,"blue","user",v),n("policy","VLA / 策略",step===0?"观察":!ready?"等待复核":"选择动作",345,160,!ready&&step>1?"amber":"violet","agent"),n("controller","控制器",action?"执行模拟移动":"等待",630,145,action?"teal":"muted","server"),n("world","桌面与方块",step===3&&ready?"示例到达目标":"位置待确认",630,360,"blue","plain")],edges:[e("camera","policy","blue"),e("policy","controller",ready?"teal":"amber",action),e("controller","world","teal",step===3&&ready),e("world","camera","blue",step===3,"重新观察")],metrics:[m("模拟置信度",v+"%"),m("示意阈值","80%"),m("动作",action?"允许规划":"等待",action?"teal":"amber"),m("反馈",step===3?(ready?"示例完成":"重新观察"):"—")],caption:"仅是教学状态机，不是实际机器人安全许可。真实机器人还必须独立验证姿态、碰撞、传感器与控制约束。"};
 }
};
const feedbackLab:Lab={
 id:"feedback-control",title:"反馈控制与误差收敛",english:"Feedback control",category:"机器人与规划",description:"为什么只按目标移动一次不一定能到达目标？",topics:["control","dynamics","state-estimation","robot-state"],
 steps:[
  s("固定目标","一维小车从 x=0 出发，期望位置为10。误差 e=目标−当前位置。","反馈先测量当前状态，再计算误差。"),
  s("比例控制","每一轮用 x←x+Kp·e 更新状态，滑动增益。","增益过小收敛缓慢，过大的增益可能越过目标。","solution"),
  s("多轮闭环","执行6次采样，观察每轮残余误差。","这里是理想离散模型，没有延迟、惯性或噪声。","compare"),
  s("调节增益","取 Kp 大于1，观察越过目标和来回修正。","真实系统 PID 的 I/D 项、采样周期、饱和与稳定性必须结合物理系统分析。","problem")
 ],
 control:control("比例增益 Kp",.1,2.2,.5,"",.1),
 scene(step,v){
  let pos=0,steps=[0,1,6,8][step];for(let i=0;i<steps;i++)pos+=v*(10-pos);
  const error=10-pos;
  return {nodes:[n("goal","目标位置","x = 10",120,170,"blue","file"),n("ctrl","比例控制器","Kp = "+v.toFixed(1),370,160,"violet","agent"),n("robot","小车状态","x = "+pos.toFixed(2),650,240,Math.abs(error)>3?"amber":"teal","plain"),n("sensor","状态反馈","e = "+error.toFixed(2),370,390,"blue","server")],edges:[e("goal","ctrl","blue"),e("ctrl","robot","teal",step>0),e("robot","sensor","blue",step>0),e("sensor","ctrl","violet",step>0,"下一轮")],metrics:[m("采样轮次",steps),m("当前 x",pos.toFixed(2)),m("剩余误差",error.toFixed(2),Math.abs(error)>3?"amber":"teal"),m("增益 Kp",v.toFixed(1))],caption:"纯比例、理想离散一维系统；非真实 PID 参数或硬件控制指令。"};
 }
};
export const labs:Lab[]=[queueLab,eventLab,requestLab,cacheLab,lockLab,indexLab,mvccLab,ragLab,agentLab,prefixLab,attentionLab,kvLab,gdLab,pathLab,feedbackLab,vlaLab,...newAiLabs];
export const roadmapLabs:Lab[]=aiRoadmap.map(item=>item.id==="transformer"?attentionLab:item.id==="kv-cache"?kvLab:newAiLabs.find(l=>l.topics.includes(item.id))!).filter(Boolean);
export const roadmapLabFor=(topicId:string)=>roadmapLabs.find(l=>l.topics.includes(topicId)&&((topicId==="transformer"&&l.id==="attention")||(topicId==="kv-cache"&&l.id==="kv-memory")||l.id==="ai-"+topicId));
export type LabRoute = "all" | "ai-roadmap";
export type LabTarget = {id:string;step:number;route:LabRoute};
export const labHash=(id:string,step:number,route:LabRoute="all")=>"#"+(route==="ai-roadmap"?"ai-roadmap/":"")+id+"/"+(step+1);

export function resolveLab(hash:string):LabTarget {
  const parts=hash.replace(/^#/,"").split("/");
  const route:LabRoute=parts[0]==="ai-roadmap"?"ai-roadmap":"all";
  const [key,raw]=route==="ai-roadmap"?parts.slice(1):parts;
  const sequence=route==="ai-roadmap"?roadmapLabs:labs;
  const lab=sequence.find(item=>item.id===key);
  if(!lab)return {id:sequence[0].id,step:0,route};
  const step=Number(raw);
  return {id:lab.id,step:Number.isFinite(step)?Math.max(0,Math.min(lab.steps.length-1,Math.trunc(step)-1)):0,route};
}
