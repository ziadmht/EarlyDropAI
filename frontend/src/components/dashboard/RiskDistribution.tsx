import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { DashboardStats, StudentWithRisk } from "@/types";

interface RiskDistributionProps {
  stats: DashboardStats;
  students: StudentWithRisk[];
}

const RISK_COLORS = {
  stable: "hsl(152, 69%, 40%)",
  warning: "hsl(38, 92%, 50%)",
  critical: "hsl(0, 84%, 60%)",
};

const FILIERE_COLORS = [
  "hsl(222, 47%, 11%)",
  "hsl(213, 94%, 68%)",
  "hsl(217, 33%, 17%)",
  "hsl(215, 16%, 47%)",
];

export default function RiskDistribution({ stats, students }: RiskDistributionProps) {
  const riskData = [
    { name: "Stable", value: stats.stable, color: RISK_COLORS.stable },
    { name: "Warning", value: stats.warning, color: RISK_COLORS.warning },
    { name: "Critique", value: stats.critical, color: RISK_COLORS.critical },
  ].filter(d => d.value > 0);

  // Calculate students per filiere
  const filiereCounts = students.reduce((acc, student) => {
    acc[student.filiere] = (acc[student.filiere] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const filiereData = Object.entries(filiereCounts).map(([name, value]) => ({
    name,
    value,
  }));

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-muted-foreground mb-4 uppercase tracking-wider">Répartition des Risques</h3>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={riskData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {riskData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  borderColor: 'hsl(var(--border))',
                  borderRadius: '8px', 
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)' 
                }}
              />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-muted-foreground mb-4 uppercase tracking-wider">Répartition par Filière</h3>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={filiereData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {filiereData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={FILIERE_COLORS[index % FILIERE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  borderColor: 'hsl(var(--border))',
                  borderRadius: '8px', 
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)' 
                }}
              />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
