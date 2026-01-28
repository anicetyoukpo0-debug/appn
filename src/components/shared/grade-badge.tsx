import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Grade } from "@/lib/types";

export const GradeBadge = ({ grade }: { grade?: Grade }) => {
  if (!grade) return null;
  
  const colors: Record<Grade, string> = {
    'Agent': 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
    'Agent de maîtrise': 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300',
    'Cadre': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
  };
  return (
    <Badge className={cn("border-none", colors[grade])}>
      {grade}
    </Badge>
  );
};
