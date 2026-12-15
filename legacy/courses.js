// Independent reading guide. Keep the original course edition with each lecture reference.
const classes={
 CS106A:['编程方法','Programming Methodology','https://web.stanford.edu/class/cs106a/schedule','2026'],
 CS45:['程序员的软件工具','Software Tools Every Programmer Should Know','https://web.stanford.edu/class/cs45/',''],
 CS106L:['现代 C++ 编程','Standard C++ Programming','https://web.stanford.edu/class/cs106l/',''],
 CS107:['计算机组成与系统','Computer Organization & Systems','https://web.stanford.edu/class/cs107/',''],
 CS111:['操作系统原理','Operating Systems Principles','https://cs111.stanford.edu/','2026'],
 CS142:['Web 应用开发','Web Applications','https://web.stanford.edu/class/cs142/lectures.html','2023'],
 CS109:['计算机科学中的概率','Probability for Computer Scientists','https://web.stanford.edu/class/cs109/','2026'],
 CS229:['机器学习','Machine Learning','https://see.stanford.edu/Course/CS229','SEE'],
 CS231N:['计算机视觉与深度学习','Deep Learning for Computer Vision','https://cs231n.stanford.edu/2026/schedule.html','2026'],
 CS329Z:['AI 智能体工程','Engineering AI Agents','https://cs329z.stanford.edu/','2026'],
 CS329S:['机器学习系统设计','Machine Learning Systems Design','https://stanford-cs329s.github.io/syllabus.html',''],
 CS336:['从零构建语言模型','Language Modeling from Scratch','https://cs336.stanford.edu/spring2025/','2025'],
 CS221:['人工智能原理与方法','Artificial Intelligence: Principles and Techniques','https://stanford-cs221.github.io/autumn2026/','2026'],
 CS223A:['机器人学导论','Introduction to Robotics','https://web.stanford.edu/class/cs223a/','2026'],
 CS237A:['机器人自主系统原理 I','Principles of Robot Autonomy I','https://stanfordasl.github.io/PoRA-I/aa274a_aut2324/','2023'],
 CS224R:['深度强化学习','Deep Reinforcement Learning','https://cs224r.stanford.edu/','2026']
}
const guide={}
function assignReading(ids,code,unit,zh,english,related=false,links=[]){
 for(const id of ids.split(' ')){
 if(guide[id])throw Error('Duplicate course '+id)
 guide[id]={code,unit,zh,english,related,links}
 }
}
const official=(label,en,url)=>[label,en,url]
const handout=(url)=>[official('讲义','Notes',url)]
const agentUnit=(ids,n,zh,name,video,file,related=false)=>assignReading(ids,'CS329Z',n,zh,name,related,[
 official('视频','Video','https://www.youtube.com/watch?v='+video),
 official('课件','Slides','https://web.stanford.edu/class/cs329z/slides/lecture'+file+'.pdf')])
agentUnit('prompt-context','2','上下文与模型输入','LLMs for Builders','Vr1NzH8bT44','02')
agentUnit('icl-cot','2','提示与上下文工程','LLMs for Builders','Vr1NzH8bT44','02',true)
agentUnit('rag embedding-bm25 reranker-ann','3','检索、混合召回与重排','Retrieval-Augmented Generation','psLc-46GqY0','03')
agentUnit('rag-eval','3','检索流程与常见失败','Retrieval-Augmented Generation','psLc-46GqY0','03',true)
agentUnit('tool-calling','4','工具调用与 MCP','Tool Use & Function Calling','s0S38lz6O7M','04')
agentUnit('agent-runtime telemetry','5','执行框架、持久化编排与观测','Frameworks & Orchestration','q0Q-Hy8TTps','05')
agentUnit('architecture','5','框架与编排','Frameworks & Orchestration','q0Q-Hy8TTps','05',true)
agentUnit('agent-loop','6','工作流与智能体设计模式','Agent Design Patterns & Scaffolds','JC_pLC5EX_w','06')
agentUnit('agent-eval','12','评估与基准设计','Evaluation & Benchmark Design','_iVIugwpiUI','13')
agentUnit('testing','13','评估基础设施与评分器','Evaluation Infrastructure','J61-q-mk9y0','15',true)
agentUnit('agent-security isolation','','智能体安全、权限与沙箱','Agent Safety & Guardrails','svGRZtwuUs4','17')
assignReading('python','CS106A','3 / 7 / 15','函数拆分、函数与文件读写','Decomposition, functions and files',false,[official('模块文档','Modules','https://docs.python.org/3/tutorial/modules.html')])
assignReading('git-linux','CS45','2 / 6 / 9–10','Shell、运行环境与版本控制','Shell, environment and version control')
assignReading('cpp','CS106L','3 / 14','引用与移动语义','References and move semantics')
assignReading('delivery','CS45','11 / 15','构建、DevOps 与容器','DevOps and containers',true)
assignReading('backend','CS142','','Web 服务器与数据存储','Web Servers & Storage Tier',true)
assignReading('protocols','CS142','','浏览器与服务器通信、HTTP','Browser/Server Communication',true)
assignReading('async','CS111','12–14','线程、锁与条件变量','Threads, locks and condition variables',true,[official('协程文档','Coroutines','https://docs.python.org/3/library/asyncio-task.html')])
assignReading('persistence','CS142','','存储层与数据库','Storage Tier',true)
assignReading('probability','CS109','2','条件概率与贝叶斯公式','Conditioning and Bayes')
assignReading('statistics','CS109','6','分布的矩与统计量','Moments',true)
const algebra=handout('https://cs229.stanford.edu/section/cs229-linalg.pdf')
assignReading('vectors matrices','CS229','','线性代数复习讲义','Linear Algebra Review',false,algebra)
assignReading('calculus','CS229','','线性代数复习讲义第 4 节 · 矩阵求导','Linear Algebra Review §4 · Matrix calculus',true,algebra)
const mlUnit=(ids,n,zh,title,v)=>assignReading(ids,'CS229',n,zh,title,false,[official('原课','Lecture','https://see.stanford.edu/Course/CS229/'+v)])
mlUnit('ml-basics','1','监督与无监督学习','Supervised and unsupervised learning',47)
mlUnit('linear gradient-descent','2','线性回归与梯度下降','Linear regression and gradient descent',54)
mlUnit('logistic loss-generalization','3','过拟合与逻辑回归','Overfitting and logistic regression',42)
mlUnit('reinforcement-learning','16','马尔可夫决策过程与价值函数','MDPs and value functions',38)
assignReading('numpy','CS231N','','Python 与 NumPy 复习课','Python / NumPy Review',false,[official('广播文档','Broadcasting','https://numpy.org/doc/stable/user/basics.broadcasting.html')])
assignReading('optimization','CS231N','3','正则化与优化','Regularization and optimization')
assignReading('chain-rule neural-net','CS231N','4','神经网络与反向传播','Neural networks and backpropagation')
assignReading('cnn','CS231N','5–6','卷积网络与图像分类','Convolutional networks')
assignReading('transformer','CS231N','8','注意力与 Transformer','Attention and Transformers',false,[official('论文','Paper','https://arxiv.org/abs/1706.03762')])
assignReading('computer-vision','CS231N','9','目标检测与图像分割','Detection and segmentation')
assignReading('vlm','CS231N','16','视觉与语言','Vision and Language')
assignReading('world-models','CS231N','17','世界模型','World Modeling')
const traceLink=n=>official('课堂代码','Class code','https://cs336.stanford.edu/spring2025-lectures/?trace=var%2Ftraces%2Flecture_'+n+'.json')
assignReading('pytorch','CS336','2','PyTorch 与资源估算','PyTorch and resource accounting',false,[traceLink('02')])
assignReading('precision','CS336','2','模型资源估算','Resource accounting',true,[traceLink('02')])
assignReading('training-stages','CS336','15–17','监督微调与强化学习','SFT and reinforcement learning')
assignReading('gpu hbm roofline','CS336','5','GPU 架构与性能','GPUs',false,[official('课件','Slides','https://github.com/stanford-cs336/spring2025-lectures/blob/main/nonexecutable/2025%20Lecture%205%20-%20GPUs.pdf')])
assignReading('collectives ddp fsdp parallel','CS336','7–8','模型并行与数据并行','Parallelism',false,[traceLink('08')])
assignReading('prefill kv-cache batch','CS336','10','语言模型推理','Inference',false,[traceLink('10')])
assignReading('prefix paged latency cost','CS336','10','推理性能与调度','Inference',true,[traceLink('10')])
assignReading('gateway scale','CS329S','','模型部署与服务','Deployment',true)
assignReading('k8s','CS329S','','机器学习基础设施','ML Infrastructure and Platform',true,[official('Pod 文档','Pod lifecycle','https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/')])
assignReading('astar','CS221','5–6','搜索算法','Search I & II')
assignReading('pose 3d-geometry','CS223A','','空间描述与变换','Spatial Descriptions')
assignReading('robot-state','CS223A','','多关节系统','Articulated Body Systems')
assignReading('forward-kinematics','CS223A','','正运动学','Forward Kinematics')
assignReading('inverse-kinematics','CS223A','','逆运动学与工作空间','Inverse Kinematics and Workspace')
assignReading('dynamics','CS223A','','加速度与惯性','Dynamics: Acceleration and Inertia')
assignReading('control','CS223A','','关节空间控制','Joint Space Control')
assignReading('mujoco','CS223A','','机器人建模与动力学','Modeling and dynamics',true)
assignReading('motion-planning','CS237A','','运动规划与轨迹优化','Planning and trajectory optimization')
assignReading('state-estimation slam','CS237A','','定位与建图','Localization and SLAM')
assignReading('sensors ros2 tf2','CS237A','','机器人感知与 ROS','Robot perception and ROS',true)
assignReading('imitation-learning','CS224R','','模仿学习','Imitation Learning')
assignReading('sim2real','CS224R','','从仿真到现实','Sim-to-Real Transfer')
assignReading('vla','CS224R','','视觉语言动作模型中的强化学习','RL for VLAs')
assignReading('robot-rl','CS224R','','机器人强化学习','RL for Robots')
assignReading('foundation-models','CS224R','','机器人学习与 VLA','Robot learning and VLAs',true)
assignReading('safety','CS237A','','运动规划与决策约束','Planning and decision-making',true)

assignReading('os-process-thread os-cpu-context os-concurrency-sync os-virtual-memory-syscall os-io-async','CS111','','进程、调度、同步、内存与系统调用','Processes, scheduling, synchronization, memory and system calls',true,[official('Python asyncio 文档','Python asyncio docs','https://docs.python.org/3/library/asyncio.html')])
assignReading('os-cache-lifecycle','CS111','','缓存生命周期与淘汰策略','Cache lifecycle and eviction',true,[official('Python 缓存工具文档','Python functools cache docs','https://docs.python.org/3/library/functools.html')])
assignReading('os-python-memory','CS111','','Python 对象生命周期与垃圾回收','Python object lifetime and garbage collection',true,[official('垃圾回收文档','Garbage collector docs','https://docs.python.org/3/library/gc.html'),official('内存追踪文档','tracemalloc docs','https://docs.python.org/3/library/tracemalloc.html')])
assignReading('os-linux-diagnostics','CS45','','Linux 进程与资源排查','Linux process and resource diagnostics',true,[official('ps 手册','ps manual','https://man7.org/linux/man-pages/man1/ps.1.html'),official('top 手册','top manual','https://man7.org/linux/man-pages/man1/top.1.html')])

function courseRef(id,compact=false){
 const {code,unit,zh,english,related,links}=guide[id]
 const [title,name,url,edition]=classes[code]
 const link=(href,label)=>`<a href="${href}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`
 return `<div class="courseRef"><div class="refLine"><b>${code}</b><strong>${tr(title,name)}</strong><small>Stanford · ${edition?edition+' · ':''}${related?tr('相关课程','Related'):tr('对应课程','Course')}</small></div>
 <div class="refLine"><span>${unit?tr('第 '+unit+' 讲','Lecture '+unit)+'　':''}${tr(zh,english)}</span>
 <div>${compact?'':links.map(([cn,en,href])=>link(href,tr(cn,en))).join('')}${link(url,tr('课程页','Course page'))}</div></div></div>`
}
function courseDirectory(){
 document.title=tr('课程索引','Course index')+' · Ember'
 main.innerHTML=`<section class="reading catalog syllabus"><a href="#all">← ${tr('学习手记','Study notes')}</a><h1>${tr('课程索引','Course index')}</h1>
 <p>${tr('按课程号查找知识点。点击课程名打开斯坦福原课，点击知识点阅读本站手记。','Open a Stanford course by title, or select a topic to read the notes.')} </p>
 <p>${tr('讲次以所链接的学期为准。标为「相关课程」的条目提供背景知识。本站讲解与练习为独立整理，部分校内资料需要登录。','Lecture numbers refer to the linked offering. Related courses cover background. These notes are independent. Some course materials require sign-in.')}</p>
 ${Object.entries(classes).map(([code,[cn,en,url,term]])=>{
 const rows=nodes.filter(n=>guide[n.id].code===code).sort((a,b)=>(parseInt(guide[a.id].unit)||100)-(parseInt(guide[b.id].unit)||100))
 return `<section class="courseBlock" data-code="${code}"><a href="${url}" rel="noopener noreferrer" target="_blank"><b>${code}</b><strong>${tr(cn,en)} ↗</strong><small>${term}</small></a>
 <div>${rows.length?rows.map(n=>`<a class="jump" href="#note:${n.id}">${n.title} ↗</a>`).join(''):`<a class="jump" href="#course-map">${tr('计算机系统手记与实验','Systems notes and labs')} ↗</a>`}</div></section>`
 }).join('')}</section>`
}

