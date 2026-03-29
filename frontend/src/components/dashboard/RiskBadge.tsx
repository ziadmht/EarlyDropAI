import type { RiskLevel } from "@/types";
import { RISK_LABELS } from "@/types";
import { cn } from "@/lib/utils";

const styles: Record<RiskLevel, string> = {
  0: "bg-risk-stable-bg text-risk-stable",
  1: "bg-risk-warning-bg text-risk-warning",
  2: "bg-risk-critical-bg text-risk-critical",
};

export default function RiskBadge({ level }: { level: RiskLevel }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", styles[level])}>
      <span className={cn("h-1.5 w-1.5 rounded-full", {
        "bg-risk-stable": level === 0,
        "bg-risk-warning": level === 1,
        "bg-risk-critical": level === 2,
      })} />
      {RISK_LABELS[level]}
    </span>
  );
}
