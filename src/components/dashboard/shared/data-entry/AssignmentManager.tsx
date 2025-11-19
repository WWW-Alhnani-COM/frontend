// src/components/dashboard/data-entry/AssignmentManager.tsx
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserPlus, Users, FileText } from 'lucide-react';
import { UserAssignmentForm } from './UserAssignmentForm';
import { AssignmentList } from './AssignmentList';

export interface Assignment {
  assignmentId: number;
  projectId: number;
  userId: number;
  userName: string;
  userEmail: string;
  role: 'Translator' | 'Reviewer';
  targetLanguageId: number;
  targetLanguageName: string;
  status: string;
  assignedAt: string;
  deadline?: string;
  isOverdue: boolean;
}

interface Project {
  projectId: number;
  projectName: string;
  targetLanguages: Array<{ 
    languageId: number;
    languageName: string;
    languageCode: string;
  }>;
}

interface AssignmentManagerProps {
  projectId: number;
  project: Project;
  assignments: Assignment[];
  availableUsers: any[];
  onAssignmentsUpdate: (assignments: Assignment[]) => void;
}

export function AssignmentManager({ 
  projectId, 
  project, 
  assignments, 
  availableUsers, 
  onAssignmentsUpdate 
}: AssignmentManagerProps) {
  const [activeTab, setActiveTab] = useState('list');

  // إضافة تعيين جديد
  const handleAddAssignment = async (assignmentData: {
    userId: number;
    role: 'Translator' | 'Reviewer';
    targetLanguageId: number;
    deadline?: string;
  }) => {
    try {
      const newAssignment = {
        projectId,
        userId: assignmentData.userId,
        role: assignmentData.role,
        targetLanguageId: assignmentData.targetLanguageId,
        deadline: assignmentData.deadline
      };

      const response = await fetch('http://localhost:5296/api/Assignments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newAssignment),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'فشل في تعيين المستخدم');
      }

      if (result.success) {
        const updatedAssignments = [...assignments, result.data];
        onAssignmentsUpdate(updatedAssignments);
        setActiveTab('list');
        return true;
      } else {
        throw new Error(result.message || 'فشل في تعيين المستخدم');
      }
    } catch (error) {
      console.error('Error adding assignment:', error);
      throw error;
    }
  };

  // تحديث حالة التعيين
  const handleUpdateAssignmentStatus = async (assignmentId: number, status: string) => {
    try {
      const response = await fetch(`http://localhost:5296/api/Assignments/${assignmentId}/status/${status}`, {
        method: 'PATCH',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'فشل في تحديث حالة التعيين');
      }

      if (result.success) {
        const updatedAssignments = assignments.map(assignment =>
          assignment.assignmentId === assignmentId 
            ? { ...assignment, status }
            : assignment
        );
        onAssignmentsUpdate(updatedAssignments);
        return true;
      } else {
        throw new Error(result.message || 'فشل في تحديث حالة التعيين');
      }
    } catch (error) {
      console.error('Error updating assignment:', error);
      throw error;
    }
  };

  // حذف التعيين
  const handleDeleteAssignment = async (assignmentId: number) => {
    try {
      const response = await fetch(`http://localhost:5296/api/Assignments/${assignmentId}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'فشل في إلغاء التعيين');
      }

      if (result.success) {
        const updatedAssignments = assignments.filter(a => a.assignmentId !== assignmentId);
        onAssignmentsUpdate(updatedAssignments);
        return true;
      } else {
        throw new Error(result.message || 'فشل في إلغاء التعيين');
      }
    } catch (error) {
      console.error('Error deleting assignment:', error);
      throw error;
    }
  };

  // الحصول على إحصائيات التعيينات
  const getAssignmentStats = () => {
    const translators = assignments.filter(a => a.role === 'Translator');
    const reviewers = assignments.filter(a => a.role === 'Reviewer');
    
    return {
      total: assignments.length,
      translators: translators.length,
      reviewers: reviewers.length,
      active: assignments.filter(a => a.status === 'Active').length,
      completed: assignments.filter(a => a.status === 'Completed').length,
      overdue: assignments.filter(a => a.isOverdue).length
    };
  };

  const stats = getAssignmentStats();

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <CardTitle>إدارة التعيينات</CardTitle>
            <CardDescription>
              عيّن مترجمين ومراجعين للمشروع وتابع تقدمهم
            </CardDescription>
          </div>
          
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setActiveTab('add')}
              className="gap-2"
            >
              <UserPlus className="w-4 h-4" />
              تعيين جديد
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        {/* إحصائيات سريعة */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
            <div className="text-sm text-blue-600">إجمالي التعيينات</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{stats.translators}</div>
            <div className="text-sm text-green-600">مترجمين</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{stats.reviewers}</div>
            <div className="text-sm text-purple-600">مراجعين</div>
          </div>
          <div className="text-center p-4 bg-amber-50 rounded-lg">
            <div className="text-2xl font-bold text-amber-600">{stats.overdue}</div>
            <div className="text-sm text-amber-600">متأخرين</div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="list" className="gap-2">
              <Users className="w-4 h-4" />
              قائمة التعيينات
            </TabsTrigger>
            <TabsTrigger value="add" className="gap-2">
              <UserPlus className="w-4 h-4" />
              تعيين جديد
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="list" className="space-y-4">
            <AssignmentList
              assignments={assignments}
              onUpdateStatus={handleUpdateAssignmentStatus}
              onDelete={handleDeleteAssignment}
            />
          </TabsContent>
          
          <TabsContent value="add">
            <UserAssignmentForm
              project={project}
              existingAssignments={assignments}
              availableUsers={availableUsers}
              onSubmit={handleAddAssignment}
              onCancel={() => setActiveTab('list')}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}