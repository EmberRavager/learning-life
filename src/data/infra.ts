export type Label = [string, string];
export const areas: Label[] = [
  ["计算机系统", "Computer systems"],
  ["大模型基础设施", "LLM infrastructure"],
  ["Agent 核心工程", "Agent engineering"],
  ["可靠性与安全", "Reliability & security"],
  ["平台工程", "Platform engineering"],
];

interface Module {
  id: string;
  area: number;
  name: Label;
  deliverable: Label;
  depth: "core" | "foundation";
  goal: Label;
  chapters: Label[];
  project: Label;
  note: string;
  resource?: [string, string, string];
}

export const modules: Module[] = [
  {
    id: "01",
    area: 0,
    name: ["编程与操作系统", "Programming & Operating Systems"],
    deliverable: ["Mini Async Runtime", "Mini Async Runtime"],
    depth: "core",
    goal: [
      "看懂一次异步任务如何占用资源、等待和退出。",
      "Trace how asynchronous tasks use resources, wait and exit.",
    ],
    chapters: [
      ["编程与数据结构", "Programming & data structures"],
      ["操作系统", "Operating systems"],
      ["并发与异步", "Concurrency & async"],
    ],
    project: [
      "实现一个能限制并发、取消任务并回收资源的执行器。",
      "Build a bounded executor that cancels tasks and releases resources.",
    ],
    note: "async",
    resource: ["lab.html#event-loop/1", "事件循环实验", "Event loop lab"],
  },
  {
    id: "02",
    area: 0,
    name: ["网络与存储", "Networking & Storage"],
    deliverable: ["断线续传服务", "Resumable streaming"],
    depth: "core",
    goal: [
      "沿着一次请求，从网络连接追到数据落盘。",
      "Follow a request from connection to durable storage.",
    ],
    chapters: [
      ["计算机网络", "Networking"],
      ["关系型数据库", "Relational databases"],
      ["缓存与存储", "Caching & storage"],
    ],
    project: [
      "搭建流式服务，断开连接后从最后一条已确认消息续传。",
      "Resume a stream from the last acknowledged message after a disconnect.",
    ],
    note: "net-connection-pool",
    resource: ["lab.html#mvcc/1", "事务实验", "Transaction lab"],
  },
  {
    id: "03",
    area: 0,
    name: ["分布式系统", "Distributed Systems"],
    deliverable: ["Mini Temporal", "Mini Temporal"],
    depth: "core",
    goal: [
      "解释部分失败如何影响任务状态和外部操作。",
      "Reason about task state and side effects during partial failure.",
    ],
    chapters: [
      ["分布式基础", "Distributed fundamentals"],
      ["消息与可靠性", "Messaging & reliability"],
      ["持久化执行", "Durable execution"],
      ["流量控制", "Flow control"],
    ],
    project: [
      "在任务中途终止 Worker，验证接管后不会重复执行已确认的操作。",
      "Stop a worker mid-run and verify that acknowledged actions are not repeated.",
    ],
    note: "persistence",
    resource: ["lab.html#http-retry/1", "请求重试实验", "Retry lab"],
  },
  {
    id: "04",
    area: 1,
    name: ["大模型原理", "LLM Fundamentals"],
    deliverable: ["手写 GPT-2", "GPT-2 from scratch"],
    depth: "foundation",
    goal: [
      "从文本输入出发，解释模型如何算出下一个词元的概率。",
      "Trace input text to next-token probabilities.",
    ],
    chapters: [
      ["数学与机器学习基础", "Math & machine learning"],
      ["语言模型", "Language models"],
      ["Transformer", "Transformer"],
    ],
    project: [
      "手写小型 GPT，验证逐层张量形状并生成文本。",
      "Implement a small GPT, check tensor shapes and generate text.",
    ],
    note: "transformer",
    resource: ["lab.html#attention/1", "注意力实验", "Attention lab"],
  },
  {
    id: "05",
    area: 1,
    name: ["模型训练与架构", "Model Training & Architecture"],
    deliverable: ["小型 LLaMA 与注意力对比", "LLaMA attention comparison"],
    depth: "foundation",
    goal: [
      "比较训练方法和架构选择对模型能力与资源消耗的影响。",
      "Compare how training and architecture affect capabilities and resource use.",
    ],
    chapters: [
      ["模型训练", "Training"],
      ["后训练与推理能力", "Post-training & reasoning"],
      ["现代模型架构", "Modern architectures"],
      ["混合专家 MoE", "Mixture of experts"],
      ["模型演进与论文案例", "Model evolution & papers"],
      ["分布式训练基础 · 拓展", "Distributed training · optional"],
    ],
    project: [
      "实现小型 LLaMA，对比 MHA、GQA、MLA 的结构和资源消耗。",
      "Build a small LLaMA and compare memory across attention designs.",
    ],
    note: "training-stages",
    resource: ["lab.html#ai-roadmap", "模型演进实验", "Model evolution lab"],
  },
  {
    id: "06",
    area: 1,
    name: ["推理基础设施", "Inference Infrastructure"],
    deliverable: ["Mini Inference Server", "Mini Inference Server"],
    depth: "core",
    goal: [
      "定位模型服务在并发增长时的速度与显存瓶颈。",
      "Identify latency and memory bottlenecks as concurrency grows.",
    ],
    chapters: [
      ["硬件与性能", "Hardware & performance"],
      ["推理机制", "Inference mechanics"],
      ["推理引擎", "Inference engines"],
      ["性能分析", "Profiling"],
    ],
    project: [
      "压测推理服务，对比不同上下文长度下的首字延迟和吞吐量。",
      "Benchmark first-token latency and throughput across context lengths.",
    ],
    note: "prefill",
    resource: ["lab.html#kv-memory/1", "显存实验", "Memory lab"],
  },
  {
    id: "07",
    area: 2,
    name: ["Agent 运行时与 Harness", "Agent Runtime & Harness"],
    deliverable: ["Mini Harness → Agent Runtime", "Mini Harness → Agent Runtime"],
    depth: "core",
    goal: [
      "跟踪一条指令如何触发工具调用，再看执行结果如何改变下一步。",
      "Follow a request through a tool call and see how feedback changes the next decision.",
    ],
    chapters: [
      ["Agent 基础机制", "Agent fundamentals"],
      ["Runtime 执行架构", "Runtime architecture"],
      ["Harness Engineering", "Harness engineering"],
      ["主流 Agent 源码与架构", "Agent code & architecture"],
      ["DeepSeek Harness 专项拆解", "DeepSeek Harness loop"],
    ],
    project: [
      "把 Mini Harness 扩成可暂停、可恢复的运行时，记录一次完整的工具调用。",
      "Extend Mini Harness with pause and resume. Record a complete tool call.",
    ],
    note: "agent-runtime",
    resource: ["lab.html#agent-loop/1", "执行循环实验", "Agent loop lab"],
  },
  {
    id: "08",
    area: 2,
    name: ["工具工程与协议", "Tool Engineering & Protocols"],
    deliverable: ["动态工具管理系统", "Dynamic tool registry"],
    depth: "core",
    goal: [
      "让 Agent 找到合适的工具，并正确处理执行反馈。",
      "Help an agent discover tools and handle execution feedback.",
    ],
    chapters: [
      ["工具设计", "Tool design"],
      ["工具执行", "Tool execution"],
      ["MCP", "MCP"],
      ["Skills", "Skills"],
    ],
    project: [
      "建立 500 个工具的目录，验证动态发现、参数校验与调用结果。",
      "Test discovery, validation and execution against a registry of 500 tools.",
    ],
    note: "tool-calling",
    resource: ["https://namiai.tech/agent/", "手写 Agent", "Build an agent"],
  },
  {
    id: "09",
    area: 2,
    name: ["信息检索与 RAG", "Information Retrieval & RAG"],
    deliverable: ["统一检索引擎", "Unified retrieval engine"],
    depth: "core",
    goal: [
      "区分找不到资料、排序出错和答案缺少依据这三类失败。",
      "Distinguish missing candidates, ranking errors and unsupported answers.",
    ],
    chapters: [
      ["经典信息检索", "Classical retrieval"],
      ["向量检索", "Vector retrieval"],
      ["检索与排序", "Ranking"],
      ["RAG 检索增强生成", "Retrieval-augmented generation"],
      ["检索指标", "Retrieval metrics"],
    ],
    project: [
      "用同一批查询比较三种检索方案，列出召回率、排序质量和耗时。",
      "Compare recall, ranking quality and latency for three retrieval strategies.",
    ],
    note: "rag",
    resource: ["rag.html", "检索评估实验", "Retrieval metrics lab"],
  },
  {
    id: "10",
    area: 2,
    name: ["上下文工程与记忆", "Context Engineering & Memory"],
    deliverable: ["动态上下文管理系统", "Dynamic context manager"],
    depth: "core",
    goal: [
      "决定当前回合需要哪些信息，以及哪些信息值得跨会话保留。",
      "Decide what to include now and what to retain across sessions.",
    ],
    chapters: [
      ["上下文构建", "Context assembly"],
      ["上下文优化", "Context optimization"],
      ["Agent 记忆", "Agent memory"],
    ],
    project: [
      "用同一组长任务验证上下文压缩前后的关键信息保留率和成本。",
      "Measure information retention and cost before and after compression.",
    ],
    note: "prompt-context",
    resource: ["lab.html#context-cache/1", "上下文实验", "Context lab"],
  },
  {
    id: "11",
    area: 2,
    name: ["多 Agent 编排", "Multi-Agent Systems"],
    deliverable: ["Chief 与多 Agent 协作", "Chief & multi-agent team"],
    depth: "core",
    goal: [
      "判断何时拆分任务，以及怎样把多个执行结果交回主控。",
      "Decide when to delegate and how to return results to the coordinator.",
    ],
    chapters: [
      ["协作模式", "Collaboration patterns"],
      ["编排机制", "Orchestration"],
      ["互操作协议", "Interoperability"],
    ],
    project: [
      "在同一任务集上比较单 Agent 和团队的成功率、延迟与成本。",
      "Compare success, latency and cost for one agent versus a team.",
    ],
    note: "agent-loop",
    resource: ["https://namiai.tech/agent/", "编排设计与实现", "Agent orchestration"],
  },
  {
    id: "12",
    area: 3,
    name: ["安全与沙箱", "Agent Security & Sandbox"],
    deliverable: ["安全执行环境", "Secure runtime"],
    depth: "core",
    goal: [
      "划定 Agent 能读取的数据和能执行的操作。",
      "Define which data and actions an agent can access.",
    ],
    chapters: [
      ["Agent 安全", "Agent security"],
      ["身份与权限", "Identity & access"],
      ["Sandbox 沙箱隔离", "Sandbox isolation"],
    ],
    project: [
      "搭建隔离执行环境，验证越权操作被拒绝且有审计记录。",
      "Verify that an isolated runtime denies and logs unauthorized actions.",
    ],
    note: "isolation",
    resource: ["https://namiai.tech/agent/", "沙箱设计与实现", "Sandbox design"],
  },
  {
    id: "13",
    area: 3,
    name: ["可观测性与调试", "Observability & Debugging"],
    deliverable: ["Trace 故障还原", "Trace reconstruction"],
    depth: "core",
    goal: [
      "从一次失败请求还原模型、工具与系统之间的调用链。",
      "Reconstruct the model and tool calls behind a failed request.",
    ],
    chapters: [
      ["遥测与链路追踪", "Telemetry & tracing"],
      ["执行轨迹与成本归因", "Execution traces & costs"],
      ["故障定位与告警", "Diagnostics & alerts"],
    ],
    project: [
      "给定一个 Trace ID，定位首次出错的步骤并重现故障。",
      "Use a trace ID to find and reproduce the first failing step.",
    ],
    note: "telemetry",
  },
  {
    id: "14",
    area: 3,
    name: ["Agent 评估", "Agent Evaluation"],
    deliverable: ["Agent Eval 平台", "Agent Eval platform"],
    depth: "core",
    goal: [
      "用可复现的对照实验，判断一次改动是否真正有效。",
      "Use repeatable comparisons to assess a change.",
    ],
    chapters: [
      ["评估基础", "Evaluation foundations"],
      ["Agent 专项评估", "Agent metrics"],
      ["评估方法", "Grading methods"],
      ["Benchmark 研读", "Benchmark studies"],
    ],
    project: [
      "建立自动回归测试，识别一次行为退化并保存失败样本。",
      "Catch a regression with automated tests and preserve the failing case.",
    ],
    note: "agent-eval",
  },
  {
    id: "15",
    area: 4,
    name: ["Agent 平台架构", "Agent Platform Architecture"],
    deliverable: ["Production Agent Infrastructure", "Production Agent Infrastructure"],
    depth: "core",
    goal: [
      "将执行、调度与运维能力整合成可持续运行的平台。",
      "Integrate execution, scheduling and operations in a durable service.",
    ],
    chapters: [
      ["平台架构", "Platform architecture"],
      ["任务调度", "Scheduling"],
      ["部署与运维", "Deployment & operations"],
      ["性能与成本工程", "Performance & cost"],
    ],
    project: [
      "交付多租户平台原型，验证隔离、故障恢复和负载下的单任务成本。",
      "Deliver a multi-tenant prototype and test isolation, recovery and cost per task under load.",
    ],
    note: "architecture",
    resource: ["lab.html#worker-queue/1", "调度实验", "Scheduling lab"],
  },
];

export const research: Label[] = [
  ["Agent 自我改进", "Agent self-improvement"],
  ["Agent 训练", "Agent training"],
  ["推理优化", "Inference optimization"],
  ["长周期任务", "Long-horizon agents"],
  ["计算机操作", "Computer use"],
  ["世界模型", "World models"],
  ["具身智能", "Physical AI"],
];

import topicData from "./infraTopics.json";
export const topics: Record<string, string[][]> = topicData;
export function chapterId(id: string, index: number) {
  return Number(id) + "." + (index + 1);
}
export const researchFocus: Label[] = [
  ["RSI、ADAS、自动化 Harness 优化", "RSI, ADAS, automated harness optimization"],
  ["Agent RL、环境反馈、轨迹学习", "Agent RL, environment feedback, trajectory learning"],
  ["CUDA、Triton、算子优化", "CUDA, Triton, kernel optimization"],
  ["超长任务、持续学习、自主规划", "Extended tasks, continual learning, autonomous planning"],
  ["Browser Agent、GUI Agent、视觉操作", "Browser agents, GUI agents, visual interaction"],
  ["世界模型、环境模拟", "World models and simulation"],
  ["机器人、感知、运动规划、具身智能", "Robotics, perception, planning and embodied AI"],
];
