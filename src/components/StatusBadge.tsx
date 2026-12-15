
const labels: Record<string, string> = {
  todo: "待学习",
  experience: "有工程经验",
  exposed: "需巩固",
  learning: "学习中",
  later: "后续深入",
  mastered: "已掌握"
};

export function StatusBadge({ status = "todo" }: { status?: string }) {
  return <span className={"status-badge status-" + status}>{labels[status] || status}</span>;
}
