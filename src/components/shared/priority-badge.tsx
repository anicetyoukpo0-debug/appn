import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Priority } from "@/lib/types";

export const PriorityBadge = ({ priority }: { priority: Priority }) => {
  const colors: Record<Priority, string> = {
    'Basse': 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
    'Moyenne': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
    'Haute': 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300',
    'Urgente': 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
  };
  return (
    <Badge className={cn("border-none", colors[priority])}>
      {priority}
    </Badge>
  );
};
