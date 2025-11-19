// src/components/dashboard/data-entry/AssignmentList.tsx
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Edit, Trash2, User, Calendar, AlertTriangle } from 'lucide-react';
import { Assignment } from './AssignmentManager';

interface AssignmentListProps {
  assignments: Assignment[];
  onUpdateStatus: (assignmentId: number, status: string) => void;
  onDelete: (assignmentId: number) => void;
}

export function AssignmentList({ assignments, onUpdateStatus, onDelete }: AssignmentListProps) {
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleStatusChange = async (assignmentId: number, newStatus: string) => {
    setUpdatingId(assignmentId);
    try {
      await onUpdateStatus(assignmentId, newStatus);
    } catch (error) {
      console.error('Error updating assignment:', error);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (assignmentId: number) => {
    if (!confirm('هل أنت متأكد من إلغاء هذا التعيين؟ سيتم إخطار المستخدم المعني.')) {
      return;
    }

    setDeletingId(assignmentId);
    try {
      await onDelete(assignmentId);
    } catch (error) {
      console.error('Error deleting assignment:', error);
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusBadge = (status: string, isOverdue: boolean) => {
    if (isOverdue) {
      return { variant: 'destructive' as const, label: 'متأخر' };
    }

    const statusConfig = {
      Active: { variant: 'default' as const, label: 'نشط' },
      Pending: { variant: 'secondary' as const, label: 'في الانتظار' },
      Completed: { variant: 'outline' as const, label: 'مكتمل' },
      Cancelled: { variant: 'destructive' as const, label: 'ملغى' }
    };
    
    return statusConfig[status as keyof typeof statusConfig] || statusConfig.Pending;
  };

  const getRoleBadge = (role: string) => {
    const roleConfig = {
      Translator: { variant: 'default' as const, label: 'مترجم' },
      Reviewer: { variant: 'secondary' as const, label: 'مراجع' }
    };
    
    return roleConfig[role as keyof typeof roleConfig] || roleConfig.Translator;
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    try {
      const date = new Date(dateString);
      return new Intl.DateTimeFormat('ar-SA', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }).format(date);
    } catch {
      return '-';
    }
  };

  if (assignments.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
          <User className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">لا توجد تعيينات</h3>
        <p className="text-muted-foreground mb-6">
          ابدأ بتعيين أول مستخدم للمشروع
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>المستخدم</TableHead>
            <TableHead className="w-24">الدور</TableHead>
            <TableHead className="w-32">لغة الهدف</TableHead>
            <TableHead className="w-32">الحالة</TableHead>
            <TableHead className="w-32">موعد التسليم</TableHead>
            <TableHead className="w-24">الإجراءات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {assignments.map((assignment) => {
            const statusInfo = getStatusBadge(assignment.status, assignment.isOverdue);
            const roleInfo = getRoleBadge(assignment.role);

            return (
              <TableRow key={assignment.assignmentId}>
                <TableCell>
                  <div className="space-y-1">
                    <div className="font-medium">{assignment.userName}</div>
                    <div className="text-sm text-muted-foreground">
                      {assignment.userEmail}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatDate(assignment.assignedAt)}
                    </div>
                  </div>
                </TableCell>
                
                <TableCell>
                  <Badge variant={roleInfo.variant}>
                    {roleInfo.label}
                  </Badge>
                </TableCell>
                
                <TableCell>
                  <div className="text-sm font-medium">
                    {assignment.targetLanguageName}
                  </div>
                </TableCell>
                
                <TableCell>
                  <Select
                    value={assignment.status}
                    onValueChange={(value) => handleStatusChange(assignment.assignmentId, value)}
                    disabled={updatingId === assignment.assignmentId}
                  >
                    <SelectTrigger className="h-8 text-xs">
                      {updatingId === assignment.assignmentId ? (
                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mx-auto" />
                      ) : (
                        <SelectValue />
                      )}
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">نشط</SelectItem>
                      <SelectItem value="Pending">في الانتظار</SelectItem>
                      <SelectItem value="Completed">مكتمل</SelectItem>
                      <SelectItem value="Cancelled">ملغى</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                
                <TableCell>
                  <div className="flex items-center gap-2">
                    {assignment.deadline && (
                      <>
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{formatDate(assignment.deadline)}</span>
                      </>
                    )}
                    {assignment.isOverdue && (
                      <AlertTriangle className="w-4 h-4 text-destructive" />
                    )}
                    {!assignment.deadline && (
                      <span className="text-sm text-muted-foreground">غير محدد</span>
                    )}
                  </div>
                </TableCell>
                
                <TableCell>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(assignment.assignmentId)}
                    disabled={deletingId === assignment.assignmentId}
                  >
                    {deletingId === assignment.assignmentId ? (
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}