import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  iconBgClass: string;
  trend?: string;
  trendDirection?: 'up' | 'down';
  footerText?: string;
}

export function KpiCard({ title, value, icon: Icon, iconBgClass, trend, trendDirection, footerText }: KpiCardProps) {
  return (
    <Card className="shadow-sm hover:shadow-md transition-shadow duration-300">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xs font-medium text-muted-foreground">{title}</CardTitle>
          <div className={cn('p-1.5 rounded-lg', iconBgClass)}>
            <Icon className="h-4 w-4" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-xl font-bold text-foreground">{value}</div>
        {trend && (
          <p className="text-xs text-green-600 flex items-center mt-1">
            <TrendingUp size={14} className="mr-1" />
            <span>{trend}</span>
          </p>
        )}
        {footerText && (
          <p className="text-xs text-muted-foreground mt-1">{footerText}</p>
        )}
      </CardContent>
    </Card>
  );
}
