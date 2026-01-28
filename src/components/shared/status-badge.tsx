import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { TaskStatus, ProjectStatus } from "@/lib/types";

export const StatusBadge = ({ status }: { status: TaskStatus | ProjectStatus }) => {
  const colors: Record<TaskStatus | ProjectStatus, string> = {
    'À faire': 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100',
    'En cours': 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
    'Terminé': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
    'En retard': 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
    'En stand by': 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300',
  };
  return (
    <Badge className={cn("border-none", colors[status] || 'bg-gray-100 text-gray-800')}>
      {status}
    </Badge>
  );
};
