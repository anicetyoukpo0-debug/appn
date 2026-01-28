import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import type { Task, User } from "@/lib/types";
import { PriorityBadge } from "../shared/priority-badge";
import { StatusBadge } from "../shared/status-badge";
import { users as allUsers } from "@/lib/data";

interface RecentTasksProps {
  tasks: Task[];
}

export function RecentTasks({ tasks }: RecentTasksProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-sm">Tâches récentes</CardTitle>
        <Button asChild variant="link" className="text-primary text-xs">
          <Link href="/dashboard/tasks">
            Voir tout <ChevronRight className="h-4 w-4 ml-1" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {tasks.slice(0, 5).map(task => {
            const assignedUser = allUsers.find(u => u.id === task.assignedTo);
            return (
              <div key={task.id} className="flex flex-wrap items-center justify-between gap-4 p-3 border rounded-lg hover:bg-accent/50 transition-colors">
                <div className="flex items-center space-x-4 flex-1 min-w-[200px]">
                  <div className="flex-1">
                    <p className="font-semibold text-foreground text-xs">{task.title}</p>
                    <p className="text-xs text-muted-foreground">{assignedUser?.name}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <PriorityBadge priority={task.priority} />
                  <StatusBadge status={task.status} />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
