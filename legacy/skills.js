// Stable topic IDs and position-based practice IDs. Append checks to preserve saved progress.
const engineeringTopics=[
 ['async','异步与并发','Concurrency','用两个独立工具和一个慢工具验证调度行为。','Test scheduling with two independent tools and a slow one.'],
 ['protocols','API 与协议','APIs and protocols','追踪一次请求从接收到流式返回的完整过程。','Trace a request from acceptance to the final event.'],
 ['persistence','状态与存储','State and storage','用中断恢复检查一次任务是否会丢失或重复执行。','Check for lost or duplicated work after interruption.'],
 ['telemetry','可观测性与调试','Observability','从一次慢回复追溯到具体的等待环节。','Locate the wait responsible for a slow reply.'],
 ['testing','测试与评估','Testing and evaluation','把历史失败整理成可以重复验证的测试。','Turn a past incident into a reproducible test.'],
 ['isolation','沙箱与权限','Isolation and access','验证工具只能访问本次任务授权的数据。','Check that tools only access data authorized for the task.'],
 ['delivery','部署与运维','Delivery and operations','从构建、发布到流量回退验证服务可用性。','Verify the release from build to traffic rollback.'],
 ['architecture','软件设计','Software design','替换一个模型提供商，检查影响范围。','Replace a model provider and examine the scope of change.']
]
const agentEng={id:'agent-eng',title:'Agent 工程',groups:[]}
for(const [title,name,ids] of [['执行与通信','Execution & APIs',[0,1,2]],['质量与安全','Quality & safety',[3,4,5]],['系统交付','Systems delivery',[6,7]]]){
 agentEng.groups.push({title,en:name,nodes:ids.map(i=>{
 const [id,zh,label,cn,desc]=engineeringTopics[i]
 return {id,title:useEnglish?label:zh,desc:useEnglish?desc:cn,status:'todo'}
 })})
}
branches.push(agentEng)
const practiceText=`async|用 asyncio.gather 并发执行两个只读工具/Run two read-only tools with asyncio.gather|对比并行和串行的耗时/Compare parallel and serial timings|让慢请求在指定时间内超时/Bound a slow request with a timeout|给临时失败设置重试上限/Cap retries for transient failures|取消父任务并检查子任务清理/Cancel a parent and verify child cleanup|用信号量限制在途请求/Bound in-flight work with a semaphore
protocols|定义 HTTP 状态码与错误响应/Specify HTTP status codes and error bodies|为 REST 写入验证幂等键/Verify idempotency keys on REST writes|用 SSE 传递增量与结束事件/Send SSE deltas and a final event|验证 WebSocket 断线重连/Test WebSocket reconnection|从 MCP 工具定义生成调用参数/Build arguments from an MCP tool definition|用 JSON Schema 拒绝缺失字段/Reject missing fields with JSON Schema
persistence|区分会话与一次运行的状态/Separate session state from run state|验证队列重复投递不会重复落单/Handle duplicate queue deliveries once|用事务保证状态与事件一致/Commit state and event atomically|对向量召回结果应用租户过滤/Filter vector results by tenant|验证缓存更新与失效/Verify cache invalidation|从检查点恢复未完成步骤/Resume unfinished steps from a checkpoint
telemetry|用请求 ID 串起结构化日志/Correlate structured logs by request ID|用 Trace 追踪模型与工具跨度/Trace model and tool spans|拆分排队、推理与落库耗时/Separate queue, inference and write time|核算每个成功任务的成本/Calculate cost per successful task|根据错误码定位失败步骤/Locate a failed step by error code
testing|给状态转换写单元测试/Unit test state transitions|用模拟工具跑集成测试/Run an integration test with a mock tool|构建有标注的 Eval 样本/Build labeled evaluation cases|区分终态正确与过程正确/Separate outcome from trajectory quality|验证版本变更的回归阈值/Test a release against regression thresholds
isolation|验证沙箱文件读写范围/Verify sandbox file boundaries|验证工具按最小权限运行/Check least privilege for tools|隔离外部内容中的指令/Keep instructions in external content untrusted|验证日志自动隐藏密钥/Check secret redaction in logs
delivery|构建可复现的 Docker 镜像/Build a reproducible Docker image|让 CI 在测试失败时拦截发布/Block releases on failing tests in CI|验证滚动发布与回滚/Test rolling deployment and rollback|区分就绪检查与存活检查/Distinguish readiness from liveness|验证限流和降级路径/Test rate limiting and fallback behavior
architecture|划分调度、模型与工具模块/Separate scheduling, model and tool modules|定义可替换的模型接口/Define an interchangeable model interface|区分业务错误与基础设施错误/Separate domain and infrastructure errors|用依赖注入替换真实工具/Substitute a fake tool via dependency injection
python|建立隔离环境并锁定依赖/Create an isolated environment with pinned dependencies|将脚本拆成可导入的模块/Extract importable modules from a script|用异常栈定位出错行/Locate a failing line in a traceback
backend|设计分页接口并验证边界/Test pagination boundaries|用索引改善慢查询/Improve a slow query with an index|验证定时任务不会重入/Prevent overlapping scheduled jobs
agent-runtime|画出一次 Run 的状态转换/Draw a run state machine|按预算裁剪上下文/Trim context to a token budget|将工具回执与调用 ID 对齐/Match receipts to tool call IDs|验证超时后能够恢复/Test recovery after a timeout
git-linux|解决一次 Git 合并冲突/Resolve a Git merge conflict|查找占用端口的进程/Identify a process using a port|用环境变量切换配置/Select configuration with environment variables
cpp|区分指针与引用/Distinguish pointers from references|跟踪对象的构造与析构/Trace object lifetime|用智能指针表达所有权/Express ownership with smart pointers
numpy|预测广播后的数组形状/Predict a broadcast shape|用矩阵运算替换循环/Replace a loop with matrix operations
prompt-context|统计不同文本的 Token 数/Count tokens in different texts|计算可用上下文余量/Calculate remaining context space|验证工具结果截断策略/Check truncation of tool outputs
transformer|推导 Q、K、V 的维度/Derive Q, K and V dimensions|手算一次注意力权重/Compute attention weights by hand|画出因果掩码/Draw a causal mask
training-stages|比较预训练与监督微调目标/Compare pretraining and supervised tuning objectives|区分生成采样和参数更新/Distinguish sampling from parameter updates
icl-cot|用相同输入比较零样本和少样本/Compare zero-shot and few-shot outputs|验证分步提示对任务正确率的影响/Test how stepwise prompts affect accuracy
tool-calling|声明工具输入与必填字段/Declare required tool arguments|从 tools/list 读取能力/Read capabilities from tools/list|处理工具返回的错误/Handle tool errors
agent-loop|画出观察与行动的循环/Diagram the observation and action loop|为重复动作定义终止条件/Stop repeated actions|在预算耗尽时交付部分结果/Return partial results at budget exhaustion
rag|设置切块大小和重叠长度/Choose chunk size and overlap|建立文档索引/Index documents|追踪一次召回的来源/Trace a retrieved passage to its source|检查答案引用是否匹配/Verify citations against evidence
embedding-bm25|计算两个向量的余弦相似度/Calculate cosine similarity|解释 BM25 对稀有词的权重/Explain BM25 weighting of rare terms|合并词法和语义候选/Merge lexical and semantic candidates
reranker-ann|比较 ANN 与精确搜索的召回率/Compare approximate and exact recall|用 RRF 融合两个排名/Fuse rankings with RRF|评估重排前后的首条命中/Compare first hits before and after reranking
rag-eval|手算 Recall@K/Compute Recall@K|手算 Precision@K/Compute Precision@K|对多条查询计算 MRR/Compute MRR over multiple queries|用分级相关性计算 NDCG/Calculate NDCG with graded relevance
agent-eval|定义任务成功判据/Specify task success criteria|标注工具轨迹的首个错误/Label the first error in a trace|比较多次运行的成功率/Compare repeated run success rates
agent-security|区分可信指令和外部数据/Distinguish trusted instructions from data|在执行前重验写操作参数/Revalidate write arguments before execution|检查跨用户数据隔离/Verify user data isolation
vectors|计算向量范数/Calculate a vector norm|用点积求夹角/Use a dot product to find an angle
matrices|判断矩阵能否相乘/Check matrix compatibility|比较先旋转和先平移的结果/Compare transform order
3d-geometry|区分世界坐标和局部坐标/Separate world and local coordinates|将点转换到相机坐标系/Transform a point into camera space
pose|组合平移与旋转/Compose translation and rotation|验证四元数单位长度/Verify a unit quaternion
calculus|计算单变量导数/Differentiate a scalar function|手算二维损失函数梯度/Compute a two-variable gradient
chain-rule|对复合函数求导/Differentiate a composite function|用有限差分校验梯度/Check gradients with finite differences
probability|计算条件概率/Compute conditional probability|用贝叶斯公式更新先验/Update a prior using Bayes’ rule
statistics|计算样本均值和方差/Calculate sample mean and variance|判断离群值对均值的影响/Evaluate the effect of outliers
optimization|写出优化目标与约束/Specify an objective and constraints|比较不同初始值的收敛结果/Compare convergence from different starts
ml-basics|区分分类与回归/Distinguish classification and regression|比较聚类和分类的输入标签/Compare labels in clustering and classification
loss-generalization|划分训练集和验证集/Split training and validation sets|从损失曲线识别过拟合/Identify overfitting from loss curves
gradient-descent|手算一步梯度更新/Calculate one gradient step|比较学习率对收敛的影响/Compare learning rates
neural-net|计算前向传播的输出/Compute a forward pass|反向计算权重梯度/Backpropagate weight gradients
pytorch|创建张量并检查形状/Create tensors and inspect shapes|用 Autograd 求导/Differentiate with Autograd|完成训练与验证循环/Run training and validation loops
computer-vision|对输入图像做归一化/Normalize an input image|计算检测框 IoU/Compute bounding box IoU
reinforcement-learning|定义状态、动作和奖励/Define states, actions and rewards|计算折扣回报/Calculate discounted return
imitation-learning|组织演示轨迹数据/Organize demonstration trajectories|测量行为克隆的误差累积/Measure compounding cloning errors
robot-state|标注机械臂各关节/Identify joints in a robot model|读取仿真关节位置与速度/Read simulated joint positions and velocities
forward-kinematics|建立连杆坐标系/Define link frames|计算双连杆末端位置/Compute a two-link endpoint
inverse-kinematics|检查目标是否可达/Check target reachability|比较多个逆解的关节范围/Compare joint limits across solutions
dynamics|区分力和力矩/Distinguish force from torque|观察质量对仿真加速度的影响/Observe mass and acceleration in simulation
sensors|比较 RGB 与深度数据/Compare RGB and depth|对齐多传感器时间戳/Align sensor timestamps
state-estimation|比较观测与预测误差/Compare observation and prediction errors|用新观测修正估计/Update estimates with observations
astar|计算 A* 的路径代价与启发值/Calculate A* costs and heuristics|在障碍变化时重规划/Replan around changed obstacles
motion-planning|检查路径碰撞/Check paths for collisions|将路径转换为带时间的轨迹/Time-parameterize a path
control|区分 PID 三项作用/Explain the three PID terms|测量仿真阶跃响应的超调/Measure simulated step overshoot
slam|解释里程计漂移/Explain odometry drift|对比闭环检测前后的地图/Compare maps before and after loop closure
ros2|用 Topic 传输状态/Publish state on a topic|用 Service 获取结果/Request a service result|用 Action 跟踪长任务/Track a long-running action
tf2|绘制坐标变换树/Draw a frame tree|按时间查询坐标变换/Look up a timestamped transform
mujoco|加载模型并运行仿真/Load and step a simulation|读取状态并施加控制/Read state and apply control
vlm|识别场景中的目标/Identify a target in a scene|用图像证据核对描述/Check descriptions against visual evidence
vla|对齐图像、指令和动作/Align images, commands and actions|验证仿真动作序列/Validate a simulated action sequence
world-models|预测下一时刻状态/Predict the next state|测量多步预测误差/Measure multi-step prediction error
foundation-models|比较多机器人数据格式/Compare robot data formats|评估新任务上的迁移/Test transfer to a new task
robot-rl|设计仿真奖励/Design simulation rewards|评估策略在多次试验中的表现/Evaluate repeated policy trials
sim2real|随机化仿真物理参数/Randomize physics parameters|测量仿真与实测偏差/Measure the simulation gap
safety|为仿真动作设置范围/Bound simulated actions|在异常状态暂停仿真/Pause simulation on anomalous state
gpu|区分线程与线程块/Distinguish threads from blocks|解释 warp 与 SM 的关系/Relate warps to SMs
hbm|画出显存与片上缓存的数据路径/Map device memory transfers|计算一次算子的访存量/Estimate bytes moved by an operator
roofline|计算算术强度/Calculate arithmetic intensity|判断算力或带宽瓶颈/Identify compute or bandwidth limits
precision|比较 FP16 和 BF16 的数值范围/Compare FP16 and BF16 ranges|分别估算量化前后的权重占用/Estimate weight sizes across precisions
collectives|手算两卡 AllReduce/Work through a two-device all-reduce|测量通信和计算重叠/Measure communication overlap
ddp|划分数据并同步梯度/Shard samples and synchronize gradients|固定全局批量比较扩展效率/Measure scaling at fixed global batch size
fsdp|区分参数、梯度和优化器分片/Distinguish training state shards|比较通信代价与显存收益/Compare communication and memory savings
parallel|画出张量并行的切分/Illustrate tensor sharding|定位流水线空闲区间/Locate pipeline bubbles
prefill|测量长输入的首 Token 延迟/Measure long-prompt first-token latency|测量逐 Token 解码间隔/Measure decode intervals
kv-cache|计算单 Token 的 KV 字节数/Compute KV bytes per token|验证上下文翻倍的影响/Double the context length|验证并发翻倍的影响/Double the batch size
paged|区分逻辑块与物理块/Distinguish logical and physical blocks|估算末尾块的浪费/Estimate internal fragmentation
batch|绘制动态批次时间线/Draw a continuous batching timeline|比较吞吐与等待时间/Compare throughput with wait time
prefix|定位可复用前缀/Identify reusable prefixes|比较冷热请求的首 Token 延迟/Compare warm and cold first-token latency
gateway|定义路由和回退顺序/Define routing and fallback order|限制请求总重试预算/Bound the overall retry budget
k8s|检查 GPU 资源声明/Inspect GPU resource requests|分解副本冷启动耗时/Break down cold start time
scale|比较队列长度与活跃序列数/Compare queue depth and active sequences|验证过载时的背压/Test overload backpressure
latency|从请求时间线计算 TTFT/Compute TTFT from a trace|计算 TPOT/Compute TPOT|从延迟样本求 P99/Find P99 in latency samples
cost|测量达标请求吞吐/Measure throughput within latency targets|估算每次成功请求的成本/Estimate cost per successful request
os-process-thread|画出进程、线程与协程的层级关系/Diagram the process, thread and coroutine layers|解释 Event Loop 为什么会被 CPU 密集代码阻塞/Explain why CPU-bound code blocks an event loop
os-cpu-context|用单核和双核例子区分并发与并行/Distinguish concurrency and parallelism on one and two cores|说明 PC、寄存器、SP 各自保存什么/Explain what PC, registers and SP preserve
os-concurrency-sync|手动推演 retry_count 从 3 变成 4 的 Lost Update/Trace a lost update from retry_count 3 to 4|区分 Lock、Semaphore 与 Condition 的用途/Distinguish the roles of Lock, Semaphore and Condition
os-virtual-memory-syscall|画出虚拟地址经页表和 MMU 到物理地址的路径/Trace virtual-to-physical address translation through the page table and MMU|解释进入内核态后为什么仍可能 Permission Denied/Explain why kernel mode can still return Permission Denied
os-io-async|对比阻塞 I/O 与 await 等待时的执行机会/Compare blocked I/O with an await that suspends|解释没有 await 的 CPU 密集协程为什么会阻塞 Event Loop/Explain why CPU-bound code without await blocks the event loop
os-cache-lifecycle|区分 TTL、惰性清理与主动清理/Distinguish TTL, lazy expiration and active expiration|用最近访问时间判断 LRU 淘汰对象/Choose an LRU eviction by last access time
os-python-memory|推演 Cache 与 Worker 删除引用后的对象生命周期/Trace an object after Cache and Worker release references|解释 GC 如何处理外部不可达的循环引用/Explain how GC handles unreachable reference cycles
os-linux-diagnostics|用 ps 与 top 分别观察进程快照和实时变化/Use ps for snapshots and top for live observation|解释单进程 CPU 接近 100% 不等于整机 CPU 饱和/Explain why one process near 100% CPU does not mean the whole machine is saturated`
const checks=Object.fromEntries(practiceText.split('\n').map(row=>{
 const [id,...items]=row.split('|')
 return [id,items.map(item=>{const mid=item.lastIndexOf('/');return mid<0?item:item.slice(useEnglish?mid+1:0,useEnglish?undefined:mid)})]
}))
