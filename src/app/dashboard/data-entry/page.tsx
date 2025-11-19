// src/app/dashboard/data-entry/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, FolderOpen, FileText, Plus, Upload, Scissors, ArrowRight, Clock, CheckCircle, User } from "lucide-react";
import Link from 'next/link';
import { Button } from "@/components/ui/button";

// --- Interfaces based on API documentation (Pasted_Text_1763508275090.txt) ---
// Assuming relevant DTOs from the schema

// Example DTO for Assignment (partial)
interface AssignmentResponseDto {
  assignmentId: number;
  projectId: number;
  projectName: string;
  userId: number;
  userName: string;
  userEmail: string;
  role: string;
  targetLanguageId: number;
  targetLanguageName: string;
  targetLanguageCode: string;
  status: string;
  assignedAt: string;
  deadline?: string;
  completedAt?: string;
  isOverdue: boolean;
  translationCount: number;
  reviewCount: number;
  // ... other fields if needed
}

// Example DTO for Project (partial)
interface ProjectResponseDto {
  projectId: number;
  projectName: string;
  description?: string;
  sourceLanguageId: number;
  sourceLanguageName: string;
  sourceLanguageCode: string;
  createdBy: number;
  creatorName: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  totalParagraphs: number;
  wordCount: number;
  targetLanguages: Array<{ 
    languageId: number; 
    languageName: string;
    languageCode: string;
  }>;
  // ... other fields if needed
}

// Example DTO for Paragraph (partial)
interface ParagraphResponseDto {
  paragraphId: number;
  projectId: number;
  originalText: string;
  paragraphType?: string;
  position: number;
  wordCount: number;
  createdAt: string;
  // ... other fields if needed
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
  timestamp?: string;
}

// --- Helper functions ---
const formatDate = (dateString: string | undefined | null) => {
  if (!dateString) return 'غير محدد';
  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('ar-EG', options);
};

const getStatusBadgeVariant = (status: string) => {
  switch (status.toLowerCase()) {
    case 'pending':
      return 'outline';
    case 'in progress':
      return 'default';
    case 'completed':
      return 'secondary';
    default:
      return 'outline';
  }
};

const getStatusIcon = (status: string) => {
  switch (status.toLowerCase()) {
    case 'pending':
      return <Clock className="w-4 h-4" />;
    case 'in progress':
      return <FileText className="w-4 h-4" />;
    case 'completed':
      return <CheckCircle className="w-4 h-4" />;
    default:
      return <AlertCircle className="w-4 h-4" />;
  }
};

export default function DataEntryDashboardPage() {
  const [assignments, setAssignments] = useState<AssignmentResponseDto[]>([]);
  const [projects, setProjects] = useState<ProjectResponseDto[]>([]);
  const [paragraphs, setParagraphs] = useState<ParagraphResponseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<{ userId: number; userType: string; firstName: string } | null>(null);

  useEffect(() => {
    // Get user info from localStorage
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          setUser(userData);
        } catch (e) {
          console.error('Error parsing user from localStorage:', e);
          setError('Failed to parse user information.');
        }
      } else {
        setError('User information not found. Please log in.');
      }
    }
  }, []);

  useEffect(() => {
    if (!user?.userId) return;

    const fetchData = async () => {
      try {
        // Fetch Assignments for Data Entry user
        const assignmentsResponse = await fetch(`http://localhost:5296/api/Assignments/user/${user.userId}?role=dataentry`);
        if (!assignmentsResponse.ok) {
          throw new Error(`HTTP error! status: ${assignmentsResponse.status}`);
        }
        const assignmentsResult: ApiResponse<AssignmentResponseDto[]> = await assignmentsResponse.json();
        if (assignmentsResult.success && assignmentsResult.data) {
          setAssignments(assignmentsResult.data);
        } else {
          throw new Error(assignmentsResult.message || 'Failed to fetch assignments.');
        }

        // Fetch All Projects
        const projectsResponse = await fetch(`http://localhost:5296/api/Projects`);
        if (!projectsResponse.ok) {
          throw new Error(`HTTP error! status: ${projectsResponse.status}`);
        }
        const projectsResult: ApiResponse<ProjectResponseDto[]> = await projectsResponse.json();
        if (projectsResult.success && projectsResult.data) {
          setProjects(projectsResult.data);
        } else {
          throw new Error(projectsResult.message || 'Failed to fetch projects.');
        }

        // Fetch Paragraphs for first project (or a sample) - You might want to fetch for a specific project
        // This is a placeholder. In reality, you'd probably fetch paragraphs for a specific project
        // Or show a list of projects and then allow selection of a project to see its paragraphs.
        // For now, we'll just fetch the first project's paragraphs if available
        if (projectsResult.data && projectsResult.data.length > 0) {
          const firstProjectId = projectsResult.data[0].projectId;
          const paragraphsResponse = await fetch(`http://localhost:5296/api/Paragraphs/project/${firstProjectId}`);
          if (!paragraphsResponse.ok) {
            console.warn(`Failed to fetch paragraphs for project ${firstProjectId}: ${paragraphsResponse.status}`);
            // Don't throw error, continue without paragraphs data
          } else {
            const paragraphsResult: ApiResponse<ParagraphResponseDto[]> = await paragraphsResponse.json();
            if (paragraphsResult.success && paragraphsResult.data) {
              setParagraphs(paragraphsResult.data);
            } else {
              console.warn('Failed to fetch paragraphs ', paragraphsResult.message);
            }
          }
        }

      } catch (err: any) {
        console.error('Error fetching data entry dashboard ', err);
        setError(err.message || 'An unexpected error occurred while fetching dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.userId]); // Dependency on userId to refetch when user changes

  if (error) {
    return (
      <div className="container mx-auto py-6 px-4 md:px-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!user) {
    return null; // Or redirect to login if no user in localStorage
  }

  // Calculate derived stats from the assignments
  const pendingAssignments = assignments.filter(a => a.status === 'Pending').length;
  const inProgressAssignments = assignments.filter(a => a.status === 'In Progress').length;
  const completedAssignments = assignments.filter(a => a.status === 'Completed').length;

  // Filter data for display
  const displayedAssignments = assignments.slice(0, 5); // Limit to 5 for brevity
  const displayedProjects = projects.slice(0, 5); // Limit to 5 for brevity

  return (
    <div className="container mx-auto py-6 px-4 md:px-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">مرحباً، {user.firstName || 'مدخل بيانات'}</h1>
        <p className="text-muted-foreground">
          لوحة تحكم مدخل البيانات. يمكنك إدخال البيانات والمشاريع هنا.
        </p>
      </div>

      {/* Quick Stats Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {[...Array(3)].map((_, index) => (
            <Card key={index}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">
                  <Skeleton className="h-4 w-3/4" />
                </CardTitle>
                <CardDescription>
                  <Skeleton className="h-4 w-1/2" />
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  <Skeleton className="h-8 w-1/2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>المهام المعلقة</CardDescription>
              <CardTitle className="text-2xl font-bold">{pendingAssignments}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground">
                <Clock className="inline w-3 h-3 mr-1" />
                قيد التنفيذ: {inProgressAssignments}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>المهام المكتملة</CardDescription>
              <CardTitle className="text-2xl font-bold">{completedAssignments}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground">
                <CheckCircle className="inline w-3 h-3 mr-1" />
                إجمالي: {assignments.length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>عدد المشاريع</CardDescription>
              <CardTitle className="text-2xl font-bold">{projects.length}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground">
                <FolderOpen className="inline w-3 h-3 mr-1" />
                مُدخلة: {projects.length}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Assignments Section */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            المهام المُسندة
          </CardTitle>
          <CardDescription>
            المهام المُسندة لك كمدخل بيانات.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, idx) => (
                <Skeleton key={idx} className="h-16 w-full" />
              ))}
            </div>
          ) : assignments.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">لا توجد مهام مُسندة لك حالياً.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>المشروع</TableHead>
                  <TableHead>اللغة</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>النهاية</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayedAssignments.map((assignment) => (
                  <TableRow key={assignment.assignmentId}>
                    <TableCell className="font-medium">{assignment.projectName}</TableCell>
                    <TableCell>{assignment.targetLanguageName}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(assignment.status)}>
                        <div className="flex items-center gap-1">
                          {getStatusIcon(assignment.status)}
                          {assignment.status}
                        </div>
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDate(assignment.deadline)}</TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/data-entry/projects/${assignment.projectId}`}>
                          عرض التفاصيل
                          <ArrowRight className="w-4 h-4 ml-1" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Projects Section */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderOpen className="w-5 h-5" />
            المشاريع
          </CardTitle>
          <CardDescription>
            المشاريع التي تم إدخالها.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, idx) => (
                <Skeleton key={idx} className="h-16 w-full" />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">لا توجد مشاريع مُدخلة.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>المشروع</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>التقدم</TableHead>
                  <TableHead>النهاية</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayedProjects.map((project) => (
                  <TableRow key={project.projectId}>
                    <TableCell className="font-medium">{project.projectName}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(project.status)}>
                        {project.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span>{project.totalParagraphs > 0 ? ((project.totalParagraphs - (project.totalParagraphs - project.wordCount)) / project.totalParagraphs * 100).toFixed(2) : 0}%</span>
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(project.createdAt)}</TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/data-entry/projects/${project.projectId}`}>
                          عرض التفاصيل
                          <ArrowRight className="w-4 h-4 ml-1" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Paragraphs Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            الفقرات المُدخلة
          </CardTitle>
          <CardDescription>
            الفقرات المُدخلة في المشروع الأول.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, idx) => (
                <Skeleton key={idx} className="h-16 w-full" />
              ))}
            </div>
          ) : paragraphs.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">لا توجد فقرات مُدخلة في المشروع الأول.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>المشروع</TableHead>
                  <TableHead>النص</TableHead>
                  <TableHead>عدد الكلمات</TableHead>
                  <TableHead>الإجراء</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paragraphs.map((paragraph) => (
                  <TableRow key={paragraph.paragraphId}>
                    <TableCell className="font-medium">{paragraph.projectId}</TableCell>
                    <TableCell className="max-w-xs truncate">
                      {paragraph.originalText.substring(0, 100)}...
                    </TableCell>
                    <TableCell>{paragraph.wordCount}</TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/data-entry/paragraphs/${paragraph.paragraphId}`}>
                          عرض التفاصيل
                          <ArrowRight className="w-4 h-4 ml-1" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild variant="default">
          <Link href="/dashboard/data-entry/projects/new">
            <Plus className="w-4 h-4 mr-2" />
            إنشاء مشروع جديد
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard/data-entry/projects">
            <FolderOpen className="w-4 h-4 mr-2" />
            إدارة المشاريع
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard/data-entry/paragraphs">
            <FileText className="w-4 h-4 mr-2" />
            إدارة الفقرات
          </Link>
        </Button>
      </div>
    </div>
  );
}