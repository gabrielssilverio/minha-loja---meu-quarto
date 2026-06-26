import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  color?: string;
  trend?: { value: string; positive: boolean };
}

export default function StatCard({ title, value, subtitle, icon: Icon, color = "brand", trend }: StatCardProps) {
  const colorMap: Record<string, string> = {
    brand: "bg-brand-600/20 text-brand-400",
    green: "bg-emerald-600/20 text-emerald-400",
    yellow: "bg-amber-600/20 text-amber-400",
    red: "bg-rose-600/20 text-rose-400",
    blue: "bg-blue-600/20 text-blue-400",
    purple: "bg-purple-600/20 text-purple-400",
  };

  return (
    <div className="bg-surface-900 border border-surface-800 rounded-xl p-4 hover:border-surface-700 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2 rounded-lg ${colorMap[color] || colorMap.brand}`}>
          <Icon className="w-4 h-4" />
        </div>
        {trend && (
          <span className={`text-xs font-medium ${trend.positive ? "text-emerald-400" : "text-rose-400"}`}>
            {trend.positive ? "+" : ""}{trend.value}
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-xs text-gray-400 mt-1">{title}</p>
      {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
    </div>
  );
}
