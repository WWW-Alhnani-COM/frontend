// src/components/dashboard/data-entry/UrgentTasks.tsx
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Clock, CheckCircle } from 'lucide-react';
import Link from 'next/link';

interface Assignment {
  assignmentId: number;
  projectId: number;
  projectName: string;
  userName: string;
  role: string;
  status: string;
  deadline?: string;
  isOverdue: boolean;
}

interface UrgentTasksProps {
  assignments: Assignment[];
}

export function UrgentTasks({ assignments }: UrgentTasksProps) {
  const getPriorityBadge = (isOverdue: boolean) => {
    return isOverdue 
      ? { variant: 'destructive' as const, label: 'عاجل' }
      : { variant: 'secondary' as const, label: 'متوسط' };
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'غير محدد';
    return new Date(dateString).toLocaleDateString('ar-SA');
  };

  if (assignments.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-600">
            <CheckCircle className="w-5 h-5" />
            المهام العاجلة
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4 text-muted-foreground">
            <CheckCircle className="w-8 h-8 mx-auto mb-2 text-muted-foreground/50" />
            لا توجد مهام عاجلة حالياً
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-destructive">
          <AlertTriangle className="w-5 h-5" />
          مهام عاجلة
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {assignments.slice(0, 5).map((assignment) => {
          const priorityConfig = getPriorityBadge(assignment.isOverdue);
          
          return (
            <div key={assignment.assignmentId} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <AlertTriangle className="w-4 h-4 text-destructive" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{assignment.projectName}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant={priorityConfig.variant} className="text-xs">
                      {priorityConfig.label}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {assignment.userName}
                    </span>
                  </div>
                  {assignment.deadline && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDate(assignment.deadline)}
                    </p>
                  )}
                </div>
              </div>
              <Button size="sm" variant="outline" asChild>
                <Link href={`/dashboard/data-entry/assignments/${assignment.assignmentId}`}>
                  معالجة
                </Link>
              </Button>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}