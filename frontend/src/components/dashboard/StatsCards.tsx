import { Users, ShieldCheck, AlertTriangle, AlertOctagon } from "lucide-react";
import type { DashboardStats } from "@/types";

interface Props {
  stats: DashboardStats;
}

const cards = [
  { key: "total_etudiants" as const, label: "Total Étudiants", icon: Users, color: "text-primary" },
  { key: "stable" as const, label: "Stable", icon: ShieldCheck, color: "text-green-600" },
  { key: "warning" as const, label: "Warning", icon: AlertTriangle, color: "text-yellow-600" },
  { key: "critical" as const, label: "Critical", icon: AlertOctagon, color: "text-red-600" },
];

export default function StatsCards({ stats }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.key}
          className="rounded-lg border border-border bg-card p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
            <card.icon className={`h-5 w-5 ${card.color}`} />
          </div>
          <p className="mt-2 text-3xl font-bold tracking-tight text-card-foreground font-mono">
            {stats[card.key]}
          </p>
        </div>
      ))}
    </div>
  );
}
