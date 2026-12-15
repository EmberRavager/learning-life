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
// Each line names one topic followed by its direct prerequisites. Independent branches can be studied concurrently.
const parents=Object.fromEntries(`git-linux
python
vectors
probability
calculus
matrices vectors
statistics probability
chain-rule calculus
optimization vectors calculus
numpy python matrices
cpp git-linux
architecture python
backend python git-linux
async python
protocols backend
persistence backend
telemetry protocols
prompt-context
icl-cot prompt-context
tool-calling protocols prompt-context
agent-loop tool-calling
agent-runtime architecture async persistence agent-loop
agent-security tool-calling
isolation agent-security git-linux
agent-eval agent-loop telemetry
testing agent-eval
delivery telemetry isolation testing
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
3d-geometry matrices
pose 3d-geometry
robot-state pose
forward-kinematics robot-state
inverse-kinematics forward-kinematics optimization
astar python
motion-planning inverse-kinematics astar
dynamics robot-state calculus
control dynamics
sensors
state-estimation sensors pose statistics
slam state-estimation
ros2 cpp
tf2 ros2 pose
mujoco robot-state numpy
robot-rl reinforcement-learning mujoco control
sim2real robot-rl sensors
safety motion-planning control agent-security
os-process-thread python
os-cpu-context os-process-thread
os-concurrency-sync os-process-thread
os-virtual-memory-syscall os-process-thread
os-io-async os-process-thread os-virtual-memory-syscall async
os-cache-lifecycle backend os-process-thread
os-python-memory python os-process-thread
os-linux-diagnostics git-linux os-process-thread os-python-memory`.split('\n').map(row=>{const [id,...deps]=row.split(' ');return [id,deps]}))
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

const chapters=[
 ['编程与系统','Programming & systems','git-linux python cpp backend architecture async protocols persistence telemetry os-process-thread os-cpu-context os-concurrency-sync os-virtual-memory-syscall os-io-async os-cache-lifecycle os-python-memory os-linux-diagnostics'],
 ['数学工具','Mathematical tools','vectors matrices probability statistics calculus chain-rule optimization numpy'],
 ['模型调用与检索','Model APIs & retrieval','prompt-context icl-cot tool-calling embedding-bm25 rag reranker-ann rag-eval'],
 ['Agent 执行与评估','Agent execution & evaluation','agent-loop agent-runtime agent-security isolation agent-eval testing delivery'],
 ['从回归到分类','Regression to classification','ml-basics loss-generalization linear gradient-descent logistic'],
 ['神经网络与视觉','Neural networks & vision','neural-net pytorch cnn computer-vision transformer training-stages vlm'],
 ['训练与硬件','Training & hardware','gpu hbm roofline precision collectives ddp fsdp parallel'],
 ['推理与服务','Inference & serving','prefill kv-cache paged batch prefix gateway k8s scale latency cost'],
 ['空间与运动','Geometry & motion','3d-geometry pose robot-state forward-kinematics inverse-kinematics astar motion-planning dynamics control'],
 ['感知与仿真','Perception & simulation','sensors state-estimation slam ros2 tf2 mujoco safety'],
 ['具身学习','Embodied learning','reinforcement-learning imitation-learning world-models vla foundation-models robot-rl sim2real']
]
function planFor(goal){
 const need=sequence(goal)
 return chapters.map(([cn,en,ids],i)=>({title:local(cn,en),i,ids:need.filter(k=>ids.split(' ').includes(k))})).filter(p=>p.ids.length)
}
function routeLink(id){
 const gaps=missing(id)
 return `<a class="studyPath" href="physical-ai.html#roadmap:${id}"><small>${gaps.length?local('待补先修','Prerequisites left')+' · '+gaps.length:local('先修已满足','Ready')}</small><strong>${gaps.length?local('先学 ','Start with ')+node(gaps[0]).title:local('查看学习路线','View path')}　↗</strong></a>`
}

