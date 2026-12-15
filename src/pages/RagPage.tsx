
import { useMemo, useState } from "react";
import { PageHeading } from "../components/PageHeading";
import { calculateRankingMetrics } from "../shared/utils/metrics";

const documents = [
  { id: 0, title: "模型用量统计", relevant: false },
  { id: 1, title: "从检查点恢复执行", relevant: true },
  { id: 2, title: "向量索引的选择", relevant: false },
  { id: 3, title: "重试时如何避免重复执行", relevant: true },
  { id: 4, title: "提示词格式", relevant: false }
];

export function RagPage() {
  const [order, setOrder] = useState([0, 1, 2, 3, 4]);
  const [k, setK] = useState(3);
  const metrics = useMemo(() => calculateRankingMetrics(order, k, [1, 3]), [order, k]);

  const move = (index: number, direction: -1 | 1) => {
    const next = [...order];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setOrder(next);
  };

  const reset = () => {
    setOrder([0, 1, 2, 3, 4]);
    setK(3);
  };

  return (
    <div className="wrap page-wrap rag-page">
      <PageHeading eyebrow="RETRIEVAL LAB / 01" title="排在第一，和排在第三有区别吗？" description="调整候选文档顺序与 Top-K，观察 Precision、Recall 和 Reciprocal Rank 如何变化。" />
      <div className="rag-lab">
        <div className="rag-controls">
          <label>取前 <strong>{k}</strong> 篇<input type="range" min="1" max="5" value={k} onChange={(event) => setK(Number(event.target.value))} /></label>
          <button type="button" className="button button--ghost" onClick={reset}>恢复初始排序</button>
        </div>
        <div className="metric-grid">
          <div><small>PRECISION@{k}</small><strong>{metrics.precision.toFixed(2)}</strong><span>查准率</span></div>
          <div><small>RECALL@{k}</small><strong>{metrics.recall.toFixed(2)}</strong><span>召回率</span></div>
          <div><small>RR@{k}</small><strong>{metrics.reciprocalRank.toFixed(2)}</strong><span>倒数排名</span></div>
        </div>
        <ol className="ranking-list">
          {order.map((id, index) => {
            const document = documents.find((item) => item.id === id);
            if (!document) return null;
            return (
              <li className={(index >= k ? "is-out " : "") + (document.relevant ? "is-relevant" : "")} key={id}>
                <b>{index + 1}</b><span>{document.title}</span>
                {document.relevant && <small>相关</small>}
                <div><button type="button" disabled={index === 0} onClick={() => move(index, -1)} aria-label="上移">↑</button><button type="button" disabled={index === order.length - 1} onClick={() => move(index, 1)} aria-label="下移">↓</button></div>
              </li>
            );
          })}
        </ol>
        <p className="rag-explanation">当前 Top-{k} 命中 {metrics.hits} 篇相关文档。首个相关结果{metrics.firstRelevantRank ? "位于第 " + metrics.firstRelevantRank + " 位" : "没有出现"}。把相关结果移到更靠前的位置，会提高 RR；扩大 K 可能提高 Recall，但不一定提高 Precision。</p>
      </div>
      <a className="text-link" href="physical-ai.html#rag-eval">进入 RAG Evaluation 知识点 ↗</a>
    </div>
  );
}
