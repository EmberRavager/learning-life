// Node IDs remain stable for existing notes, exercises and bookmarks.
const local=(cn,en)=>useEnglish?en:cn
for(const [id,g,cn,en,task,taskEN,more,moreEN] of [
 ['linear',0,'线性回归','Linear regression','手算两条样本的均方误差','Calculate MSE for two samples','用 NumPy 实现预测并检查残差','Predict in NumPy and inspect residuals'],
 ['logistic',0,'逻辑回归','Logistic regression','从线性分数计算分类概率','Convert logits to probabilities','比较两个阈值下的误判与漏判','Compare false positives and negatives at two thresholds'],
 ['cnn',1,'卷积神经网络','Convolutional networks','手算小卷积核的输出','Compute a small convolution by hand','改变步长并验证特征图尺寸','Change the stride and verify the output shape']
]){
 branches.find(b=>b.id==='ml').groups[g].nodes.push({id,title:local(cn,en),desc:local(task,taskEN),status:'todo'})
 checks[id]=[local(task,taskEN),local(more,moreEN)]
}

const newTopics=[["computer-systems","程序执行与计算机系统","Program execution and computer systems","从应用运行时追踪到进程地址空间、CPU、内存和系统调用。","Trace execution from the application runtime to process memory, CPU, memory and syscalls."],["os-processes","操作系统：进程与线程","Operating systems: processes and threads","理解进程隔离、线程共享、调度边界和资源生命周期。","Understand process isolation, shared thread state, scheduling boundaries and resource lifetimes."],["cpu-scheduling","CPU 调度与时间片","CPU scheduling and time slices","理解可运行队列、抢占式调度、时间片和公平性。","Understand runnable queues, preemptive scheduling, time slices and fairness."],["context-switch","上下文切换","Context switching","理解寄存器、程序计数器和线程执行现场如何保存与恢复。","Understand how registers, the program counter and thread execution state are saved and restored."],["locks-deadlocks","锁、临界区与死锁","Locks, critical sections and deadlocks","掌握互斥、竞态条件、锁顺序、死锁成因与排查。","Understand mutual exclusion, races, lock ordering, deadlock causes and diagnosis."],["networking","计算机网络与连接管理","Networking and connection management","掌握 DNS、TCP、TLS、HTTP、Socket、连接池和超时边界。","Understand DNS, TCP, TLS, HTTP, sockets, connection pools and timeout boundaries."],["database-systems","数据库事务与存储引擎","Database transactions and storage engines","深入事务、MVCC、隔离级别、索引、执行计划与锁等待。","Study transactions, MVCC, isolation levels, indexes, query plans and lock waits."],["distributed-systems","分布式系统与消息语义","Distributed systems and message semantics","处理部分失败、重复投递、幂等、Outbox、租约与最终一致性。","Handle partial failures, duplicate delivery, idempotency, outbox, leases and eventual consistency."],["reliability","可靠性工程与 SLO","Reliability engineering and SLOs","设计总超时预算、退避重试、熔断、限流、隔离与降级。","Design deadline budgets, backoff retries, circuit breakers, rate limits, bulkheads and degradation."],["performance-engineering","性能工程与容量规划","Performance engineering and capacity planning","通过基线、Profiler、压测、队列和容量估算定位瓶颈。","Use baselines, profilers, load tests, queues and capacity estimates to locate bottlenecks."],["deployment-operations","容器、发布与生产运维","Containers, releases and production operations","掌握镜像、配置、健康检查、灰度发布、回滚和 Runbook。","Manage images, configuration, health checks, canary releases, rollbacks and runbooks."],["security-engineering","生产安全与权限边界","Production security and access control","落实身份认证、最小权限、租户隔离、密钥管理和审计。","Apply identity, least privilege, tenant isolation, secret management and auditing."]];
const newNodes=newTopics.map(([id,zh,en,desc,descEn])=>({id,title:local(zh,en),desc:local(desc,descEn),status:"todo"}));
const originalNodes=branches.flatMap(b=>b.groups.flatMap(g=>g.nodes));
const topicById=new Map([...originalNodes,...newNodes].map(n=>[n.id,n]));
if(topicById.size!==originalNodes.length+newNodes.length)throw new Error("Duplicate topic ID while adding systems topics");
const makeGroup=(zh,en,ids)=>({title:local(zh,en),en,nodes:ids.map(id=>{const n=topicById.get(id);if(!n)throw new Error("Unknown topic: "+id);return n;})});
const moduleSpecs=[
{id:"engineering",num:"01",title:"计算机系统与操作系统",en:"Computer Systems & Operating Systems",groups:[makeGroup("运行时与开发环境","Runtime & environment",["python","git-linux","async"]),makeGroup("操作系统与 CPU","OS & CPU",["computer-systems","os-processes","cpu-scheduling","context-switch","locks-deadlocks"])]},
{id:"agent",num:"02",title:"网络、数据库与分布式系统",en:"Networking, Databases & Distributed Systems",groups:[makeGroup("网络与 API","Networking & APIs",["networking","protocols"]),makeGroup("数据库与持久化","Databases & persistence",["backend","database-systems","persistence"]),makeGroup("分布式执行","Distributed execution",["distributed-systems"])]},
{id:"math",num:"03",title:"生产工程与云原生",en:"Production Engineering & Cloud Native",groups:[makeGroup("可靠性与可观测性","Reliability & observability",["reliability","telemetry"]),makeGroup("性能与容量","Performance & capacity",["performance-engineering"]),makeGroup("部署与云原生","Deployment & cloud native",["delivery","deployment-operations"])]},
{id:"ml",num:"04",title:"LLM 与模型工程",en:"LLM & Model Engineering",groups:[makeGroup("数学与数值基础","Math & numerical foundations",["vectors","matrices","calculus","chain-rule","probability","statistics","optimization","numpy"]),makeGroup("机器学习与深度学习","ML & deep learning",["ml-basics","loss-generalization","linear","logistic","gradient-descent","neural-net","pytorch","cnn","computer-vision","reinforcement-learning"]),makeGroup("LLM 与检索","LLMs & retrieval",["prompt-context","icl-cot","transformer","training-stages","rag","embedding-bm25","reranker-ann"]),makeGroup("多模态模型","Multimodal models",["vlm"])]},
{id:"agent-eng",num:"05",title:"Agent Runtime 与 Harness",en:"Agent Runtime & Harness",groups:[makeGroup("执行架构与规划","Execution architecture & planning",["architecture","agent-loop","agent-runtime"]),makeGroup("工具与交互","Tools & interaction",["tool-calling"])]},
{id:"physical",num:"06",title:"Agent Evaluation 与安全",en:"Agent Evaluation & Security",groups:[makeGroup("评估与回归","Evaluation & regression",["rag-eval","agent-eval","testing"]),makeGroup("安全与隔离","Security & isolation",["agent-security","isolation","security-engineering"])]},
{id:"infra",num:"07",title:"AI Infra 与推理系统",en:"AI Infra & Inference Systems",groups:[makeGroup("算力与显存","Compute & memory",["gpu","hbm","roofline","precision"]),makeGroup("分布式训练","Distributed training",["collectives","ddp","fsdp","parallel"]),makeGroup("推理引擎","Inference engines",["prefill","kv-cache","paged","batch","prefix"]),makeGroup("模型服务与调度","Serving & scheduling",["gateway","k8s","scale","latency","cost"])]},
{id:"robotics",num:"08",title:"Robot Agent 与具身智能",en:"Robot Agent & Embodied AI",groups:[makeGroup("空间数学与机器人状态","Geometry & robot state",["3d-geometry","pose","robot-state"]),makeGroup("运动学与控制","Kinematics & control",["forward-kinematics","inverse-kinematics","dynamics","astar","motion-planning","control"]),makeGroup("感知与机器人软件","Perception & robot software",["cpp","sensors","state-estimation","slam","ros2","tf2","mujoco"]),makeGroup("具身模型与学习","Embodied models & learning",["imitation-learning","vla","world-models","foundation-models","robot-rl","sim2real","safety"])]}
];
const assignedIds=moduleSpecs.flatMap(b=>b.groups.flatMap(g=>g.nodes.map(n=>n.id)));
if(new Set(assignedIds).size!==assignedIds.length)throw new Error("Duplicate topic assignment");
if(assignedIds.length!==topicById.size)throw new Error("Unassigned topic");
for(const id of topicById.keys())if(!assignedIds.includes(id))throw new Error("Unassigned topic: "+id);
branches=moduleSpecs;
const legacyDomainAliases={agent:"ml",math:"ml",physical:"robotics"};
checks["computer-systems"]=[local("用 ps 与 /proc 对照进程的 VmSize、RSS 和线程数","Compare VmSize, RSS and thread count using ps and /proc"),local("用 strace 区分文件 I/O 与网络 I/O","Use strace to distinguish file I/O from network I/O")];
checks["os-processes"]=[local("画出一个进程内两个线程共享与独占的资源","Map shared and private resources for two threads in one process"),local("复现两个线程对共享计数器的丢失更新","Reproduce a lost update on a shared counter")];
checks["cpu-scheduling"]=[local("用 ps 或 pidstat 观察线程运行状态","Inspect thread scheduling state with ps or pidstat"),local("比较时间片变化对响应与切换开销的影响","Compare response and switching overhead across time slices")];
checks["context-switch"]=[local("用 perf stat 统计一次程序的 context switches","Count context switches with perf stat"),local("解释切换时需要保存哪些执行现场","Explain which execution state must be saved during a switch")];
checks["locks-deadlocks"]=[local("用 Lock 保护共享计数器并验证最终值","Protect a shared counter with Lock"),local("构造相反锁顺序并画出死锁等待环","Create a lock-order deadlock and map its wait cycle")];
checks["networking"]=[local("用 curl -v 区分 DNS、连接、TLS 和首字节阶段","Separate DNS, connect, TLS and first-byte phases with curl -v"),local("区分连接超时、读取超时与总 deadline","Distinguish connect, read and end-to-end deadlines")];
checks["database-systems"]=[local("用 EXPLAIN ANALYZE 定位慢查询","Use EXPLAIN ANALYZE to locate a slow query"),local("用两个事务复现锁等待或丢失更新","Reproduce lock waiting or lost updates with two transactions")];
checks["distributed-systems"]=[local("模拟外部副作用成功后 Worker 崩溃","Simulate a worker crash after an external side effect"),local("用稳定幂等键处理重复投递","Handle duplicate deliveries with a stable idempotency key")];
checks["reliability"]=[local("为模型、工具和数据库共享一个总 deadline","Share one deadline across model, tool and database calls"),local("实现带 jitter 的指数退避并限制重试预算","Implement exponential backoff with jitter and a retry budget")];
checks["performance-engineering"]=[local("建立固定负载并记录 P50、P95、P99","Build a fixed workload and record P50, P95 and P99"),local("逐级增加并发，找到吞吐饱和点","Sweep concurrency to find the throughput saturation point")];
checks["deployment-operations"]=[local("区分 readiness 与 liveness 检查","Distinguish readiness from liveness"),local("演练灰度发布、回滚和数据库兼容窗口","Exercise canary rollout, rollback and database compatibility")];
checks["security-engineering"]=[local("篡改模型输出的 resource_id，验证服务端重新授权","Tamper with a model-supplied resource_id and verify server-side authorization"),local("检查日志脱敏和跨租户数据隔离","Verify log redaction and tenant isolation")];

// Each line names one topic followed by its direct prerequisites. Independent branches can be studied concurrently.
const parents=Object.fromEntries(`python
git-linux
computer-systems
os-processes computer-systems
cpu-scheduling os-processes
context-switch cpu-scheduling
locks-deadlocks os-processes
async python
networking computer-systems
backend python git-linux
database-systems backend
protocols backend networking
persistence backend database-systems
distributed-systems networking database-systems persistence
reliability distributed-systems
telemetry protocols
performance-engineering computer-systems database-systems
deployment-operations git-linux backend
delivery telemetry deployment-operations
security-engineering os-processes networking backend
architecture python
agent-runtime architecture async persistence agent-loop
tool-calling protocols prompt-context
agent-loop tool-calling
agent-security tool-calling
isolation agent-security git-linux security-engineering
agent-eval agent-loop telemetry
testing agent-eval
prompt-context
icl-cot prompt-context
embedding-bm25 vectors
rag embedding-bm25 prompt-context
reranker-ann rag
rag-eval rag statistics
ml-basics
loss-generalization ml-basics statistics
linear numpy loss-generalization
gradient-descent linear optimization
logistic gradient-descent probability
neural-net logistic chain-rule
pytorch neural-net
cnn pytorch
computer-vision cnn
reinforcement-learning probability ml-basics
imitation-learning pytorch
transformer neural-net prompt-context
training-stages transformer
foundation-models training-stages
vlm computer-vision transformer
vla vlm imitation-learning robot-state
world-models reinforcement-learning neural-net
gpu matrices python
hbm gpu
roofline hbm
precision gpu
collectives gpu neural-net
ddp collectives pytorch
fsdp ddp hbm
parallel collectives transformer
prefill transformer
kv-cache prefill hbm precision
paged kv-cache
batch prefill async
prefix paged
gateway protocols async
k8s gpu backend
scale k8s batch
latency prefill gateway telemetry statistics
cost latency scale roofline
vectors
matrices vectors
calculus
chain-rule calculus
probability
statistics probability
optimization vectors calculus
numpy python matrices
3d-geometry matrices
pose 3d-geometry
robot-state pose
forward-kinematics robot-state
inverse-kinematics forward-kinematics optimization
dynamics robot-state calculus
control dynamics
sensors
state-estimation sensors pose statistics
astar python
motion-planning inverse-kinematics astar
slam state-estimation
cpp git-linux
ros2 cpp
tf2 ros2 pose
mujoco robot-state numpy
robot-rl reinforcement-learning mujoco control
sim2real robot-rl sensors
safety motion-planning control agent-security`.split('\n').map(row=>{const [id,...deps]=row.split(' ');return [id,deps]}))
const prerequisites=Object.entries(parents).flatMap(([to,from])=>from.map(id=>[id,to]))
const depths=new Map()
function depth(id,stack=[]){
 if(depths.has(id))return depths.get(id)
 if(stack.includes(id)||!Array.isArray(parents[id]))throw Error('Invalid curriculum: '+[...stack,id].join(' → '))
 const d=Math.max(0,...parents[id].map(p=>1+depth(p,[...stack,id])))
 depths.set(id,d);return d
}
const planIds=Object.keys(parents).sort((a,b)=>depth(a)-depth(b))
function sequence(target='all'){
 if(target==='all')return planIds
 const needed=new Set()
 function visit(id){if(needed.has(id))return;needed.add(id);parents[id].forEach(visit)}
 visit(target)
 return planIds.filter(id=>needed.has(id))
}
const missing=id=>sequence(id).filter(k=>k!==id&&!learned(node(k)))
const available=id=>!learned(node(id))&&!missing(id).length
const firstStep=id=>sequence(id).find(k=>!learned(node(k)))

const chapters=branches.map(b=>[b.title,b.en,b.groups.flatMap(g=>g.nodes.map(n=>n.id)).join(' ')]);

function planFor(goal){
 const need=sequence(goal)
 return chapters.map(([cn,en,ids],i)=>({title:local(cn,en),i,ids:need.filter(k=>ids.split(' ').includes(k))})).filter(p=>p.ids.length)
}
function routeLink(id){
 const gaps=missing(id)
 return `<a class="studyPath" href="physical-ai.html#roadmap:${id}"><small>${gaps.length?local('待补先修','Prerequisites left')+' · '+gaps.length:local('先修已满足','Ready')}</small><strong>${gaps.length?local('先学 ','Start with ')+node(gaps[0]).title:local('查看学习路线','View path')}　↗</strong></a>`
}

