import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  color?: "primary" | "accent" | "green" | "orange";
}

export function StatsCard({ title, value, icon: Icon, trend, trendUp, color = "primary" }: StatsCardProps) {
  const colors = {
    primary: "bg-primary/5 text-primary border-primary/10",
    accent: "bg-indigo-500/5 text-indigo-600 border-indigo-500/10",
    green: "bg-emerald-500/5 text-emerald-600 border-emerald-500/10",
    orange: "bg-orange-500/5 text-orange-600 border-orange-500/10",
  };

  const iconColors = {
    primary: "text-primary",
    accent: "text-indigo-600",
    green: "text-emerald-600",
    orange: "text-orange-600",
  };

  return (
    <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 group">
      <div className="flex items-start justify-between">
        <div className="space-y-3">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{title}</p>
          <h3 className="text-4xl font-bold font-display text-slate-900 tracking-tight">{value}</h3>
          {trend && (
            <div className="flex items-center gap-2 pt-1">
               <div className={cn("px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider", trendUp ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500")}>
                {trend}
              </div>
            </div>
          )}
        </div>
        <div className={cn("p-4 rounded-2xl border transition-all duration-500 group-hover:scale-110 shadow-sm bg-white", colors[color])}>
          <Icon className={cn("w-7 h-7", iconColors[color])} />
        </div>
      </div>
    </div>
  );
}
