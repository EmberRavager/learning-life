// Each row holds a stable ID, two titles, two explanations and a prerequisite list.
const infraGroups=[
['算力与显存','Compute & memory',[
['gpu','GPU 与 CUDA','GPU and CUDA','一次矩阵乘为什么能拆给很多线程？从线程块、SM 和 warp 入手，区分计算并行度与实际利用率。','Trace a matrix multiply through thread blocks, SMs and warps. Compare available parallelism with achieved utilization.','python'],
['hbm','显存带宽与数据搬运','Memory bandwidth','数据要在主机、显存和片上缓存之间移动。用每次计算读取的字节数判断，应该先减少访存还是减少运算。','Trace data across host memory, device memory and on-chip storage. Compare bytes moved with work performed.','gpu'],
['roofline','Roofline 与性能分析','Roofline profiling','计算强度等于运算量除以搬运字节数。比较带宽乘计算强度与峰值算力，取较小值作为理论性能上界。','Divide operations by bytes moved. The smaller of peak compute and bandwidth times intensity bounds achievable performance.','hbm'],
['precision','BF16、FP16 与量化','BF16, FP16 and quantization','区分权重、激活和 KV 的精度。只把权重量化成 4 位，并不会自动让每个请求的缓存也变成 4 位。','Separate weight, activation and KV precision. Four-bit weights do not imply a four-bit cache.','gpu']]],
['分布式训练','Distributed training',[
['collectives','NCCL 与集合通信','NCCL and collectives','用两张卡各自计算的梯度理解 AllReduce。比较同步时间和反向传播时间，找出通信能否与计算重叠。','Follow two gradients through all-reduce. Compare synchronization with backward computation to identify overlap.','gpu'],
['ddp','数据并行 DDP','Data parallelism','每个进程保留模型副本，处理不同样本并同步梯度。固定全局批量比较单卡与多卡的每步耗时。','Each replica processes different samples and synchronizes gradients. Compare step time at a fixed global batch size.','collectives pytorch'],
['fsdp','FSDP 与 ZeRO','FSDP and ZeRO','区分参数、梯度和优化器状态。比较分片节省的显存与计算前重新收集参数的通信代价。','Compare the memory saved by sharding training state against the communication cost of gathering parameters.','ddp hbm'],
['parallel','张量并行与流水线并行','Tensor and pipeline parallelism','张量并行把同一层的运算拆到不同设备，流水线并行把不同层放到不同阶段。画出微批次时间线，标记设备空闲区间。','Split operations within a layer or place layers on separate stages. Chart microbatches and mark idle slots.','collectives transformer']]],
['推理引擎','Inference engines',[
['prefill','Prefill 与 Decode','Prefill and decode','先并行处理输入，得到第一个输出 token 的分布。随后逐步生成，每一步都要访问已有上下文。对比长输入与长输出各自的瓶颈。','Process the prompt to obtain the first output distribution, then generate incrementally. Compare long prompts with long outputs.','transformer'],
['kv-cache','KV Cache 显存估算','KV cache sizing','每一层保留历史 token 的键和值，避免重复计算。改变下方的并发数或上下文长度，看缓存占用怎样变化。','Cache keys and values for previous tokens at every layer. Change concurrency or context length to see the memory impact.','prefill hbm'],
['paged','PagedAttention 与 vLLM','PagedAttention and vLLM','把连续的逻辑序列映射到离散显存块，按需分配。用长度不同的请求比较整段预留和按块分配产生的浪费。','Map logical sequences to noncontiguous memory blocks. Compare incremental allocation with reserving a maximum length.','kv-cache'],
['batch','连续批处理','Continuous batching','每轮调度时移出已完成的序列并允许新请求加入。观察吞吐、排队时间和单次生成延迟之间的取舍。','Retire completed sequences and admit new ones between iterations. Assess throughput against queueing and latency.','prefill'],
['prefix','前缀缓存与命中率','Prefix caching','相同的输入前缀可能复用已计算的 KV 块。固定系统提示和工具清单，比较冷启动与重复请求的首 token 延迟。','Matching prefixes can reuse computed KV blocks. Keep the system prompt and tools fixed to compare cold and warm requests.','paged prompt-context']]],
['服务与调度','Serving & scheduling',[
['gateway','模型网关与路由','Model gateway','跟踪一个 Agent 请求如何选择模型、进入队列并流式返回。为超时和重试设定总预算，避免重复计费。','Trace a model call from routing to streaming. Bound retries and timeouts across the entire request.','backend agent-runtime'],
['k8s','Kubernetes 与 GPU 调度','Kubernetes GPU scheduling','从容器资源声明到节点选择，追踪一个推理副本的启动过程。区分等待资源、加载权重与健康检查。','Trace resource requests, placement, weight loading and readiness for an inference replica.','gpu backend'],
['scale','弹性伸缩与背压','Autoscaling and backpressure','对比等待队列、活跃序列和可用 KV 块。扩容需要时间，拥塞时还需要限制进入的工作量。','Watch pending requests, active sequences and free cache blocks. Limit admissions while new capacity starts.','k8s batch'],
['latency','TTFT、TPOT 与 P99','TTFT, TPOT and P99','首 token 时间包含排队和预填充等开销。把首 token 后的生成时间除以后续 token 数得到该请求的平均生成间隔，另看跨请求的长尾。','Measure time to first token separately from mean time per subsequent token. Check tail percentiles across requests.','prefill gateway'],
['cost','压测、容量与成本','Capacity and cost','固定输入输出长度分布，逐级提高并发。在延迟达标的前提下，比较每小时成本除以每小时成功请求数。','Sweep concurrency at a fixed length distribution. Compare hourly spend per successful request at the required latency.','latency scale roofline']]]
]
const infra={id:'infra',title:'AI Infra',num:'07',groups:infraGroups.map(([title,en,rows])=>({title,en,nodes:rows.map(([id,zh,name,desc,english,deps])=>{
 deps.split(' ').forEach(dep=>prerequisites.push([dep,id]))
 return {id,title:useEnglish?name:zh,desc:useEnglish?english:desc,status:'todo'}
})}))}
branches.push(infra)

const trials=[
 ['precision','只把模型权重量化到 4 位，KV 仍用 BF16。相同长度的 KV 缓存会怎样？','Only weights change to 4-bit. KV remains BF16. What happens to the same length of KV cache?',['缩小 4 倍','基本不变','变大 2 倍'],['4× smaller','About the same','2× larger'],1],
 ['ddp','每张 GPU 都保留完整模型副本，分别处理不同样本，再同步梯度。这是哪种并行？','Which strategy replicates a model, processes distinct samples and synchronizes gradients?',['数据并行','流水线并行','张量并行'],['Data parallelism','Pipeline parallelism','Tensor parallelism'],0],
 ['kv-cache','在没有缓存共享的情况下，并发数翻倍，每条序列长度也翻倍，KV 显存变成多少？','With no sharing, double both sequence count and sequence length. How much KV memory is needed?',['1 ×','2 ×','4 ×'],['1 ×','2 ×','4 ×'],2],
 ['latency','请求在第 2 秒返回首个 token，第 6 秒返回第 101 个。后续每个 token 平均耗时多少？','The first token arrives at 2 s and token 101 at 6 s. What is the average time per subsequent token?',['40 ms','60 ms','20 ms'],['40 ms','60 ms','20 ms'],0]
]

