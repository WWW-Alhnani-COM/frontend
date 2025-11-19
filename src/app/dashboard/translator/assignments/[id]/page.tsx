// src/app/dashboard/translator/assignments/[id]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, FileText, Clock, CheckCircle, Ban, ArrowLeft, Edit3, Save, Copy, Download, Upload, FolderOpen } from "lucide-react";
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { useParams, useRouter } from 'next/navigation';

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
  status: string;
  deadline?: string;
  createdAt: string;
  totalParagraphs: number;
  completedParagraphs: number;
  progressPercentage: number;
  // ... other fields if needed
}

// Example DTO for Translation (partial)
interface TranslationResponseDto {
  translationId: number;
  paragraphId: number;
  originalText: string;
  translatedText: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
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
    case 'rejected':
      return 'destructive';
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
    case 'rejected':
      return <Ban className="w-4 h-4" />;
    default:
      return <AlertCircle className="w-4 h-4" />;
  }
};

export default function TranslatorAssignmentDetailPage() {
  const { id } = useParams(); // Extract assignmentId from URL params
  const router = useRouter();
  const [assignment, setAssignment] = useState<AssignmentResponseDto | null>(null);
  const [project, setProject] = useState<ProjectResponseDto | null>(null);
  const [translations, setTranslations] = useState<TranslationResponseDto[]>([]);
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
    if (!user?.userId || !id) return;

    const fetchData = async () => {
      try {
        // Fetch Assignment details
        const assignmentResponse = await fetch(`http://localhost:5296/api/Assignments/${id}`);
        if (!assignmentResponse.ok) {
          throw new Error(`HTTP error! status: ${assignmentResponse.status}`);
        }
        const assignmentResult: ApiResponse<AssignmentResponseDto> = await assignmentResponse.json();
        if (assignmentResult.success && assignmentResult.data) {
          setAssignment(assignmentResult.data);
        } else {
          throw new Error(assignmentResult.message || 'Failed to fetch assignment details.');
        }

        // Fetch Project details
        if (assignmentResult.data?.projectId) {
          const projectResponse = await fetch(`http://localhost:5296/api/Projects/${assignmentResult.data.projectId}`);
          if (!projectResponse.ok) {
            console.warn(`Failed to fetch project details: ${projectResponse.status}`);
            // Don't throw error, continue without project data
          } else {
            const projectResult: ApiResponse<ProjectResponseDto> = await projectResponse.json();
            if (projectResult.success && projectResult.data) {
              setProject(projectResult.data);
            } else {
              console.warn('Failed to fetch project details ', projectResult.message);
            }
          }
        }

        // Fetch Translations for this assignment (if needed)
        // This is a placeholder - in real app, you might fetch translations for specific paragraphs
        // const translationsResponse = await fetch(`http://localhost:5296/api/Translations/assignment/${id}`);
        // if (!translationsResponse.ok) {
        //   console.warn(`Failed to fetch translations: ${translationsResponse.status}`);
        // } else {
        //   const translationsResult: ApiResponse<TranslationResponseDto[]> = await translationsResponse.json();
        //   if (translationsResult.success && translationsResult.data) {
        //     setTranslations(translationsResult.data);
        //   } else {
        //     console.warn('Failed to fetch translations ', translationsResult.message);
        //   }
        // }

      } catch (err: any) {
        console.error('Error fetching assignment details ', err);
        setError(err.message || 'An unexpected error occurred while fetching assignment details.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.userId, id]); // Dependency on userId and id to refetch when needed

  if (error) {
    return (
      <div className="container mx-auto py-6 px-4 md:px-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <div className="mt-4">
          <Button asChild variant="outline">
            <Link href="/dashboard/translator/assignments">
              <ArrowLeft className="mr-2 h-4 w-4" />
              العودة إلى قائمة المهام
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Or redirect to login if no user in localStorage
  }

  if (loading) {
    return (
      <div className="container mx-auto py-6 px-4 md:px-6">
        <div className="mb-6 flex items-center gap-2">
          <Button asChild variant="ghost" className="mb-4">
            <Link href="/dashboard/translator/assignments">
              <ArrowLeft className="mr-2 h-4 w-4" />
              العودة إلى قائمة المهام
            </Link>
          </Button>
          <Skeleton className="h-8 w-48" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Skeleton className="h-5 w-5" />
                <Skeleton className="h-6 w-32" />
              </CardTitle>
              <CardDescription>
                <Skeleton className="h-4 w-48" />
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[...Array(3)].map((_, idx) => (
                  <div key={idx} className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-6 w-full" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Skeleton className="h-5 w-5" />
                <Skeleton className="h-6 w-24" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[...Array(4)].map((_, idx) => (
                  <div key={idx} className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="container mx-auto py-6 px-4 md:px-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            لم يتم العثور على مهمة بمعرف {id}.
          </AlertDescription>
        </Alert>
        <div className="mt-4">
          <Button asChild variant="outline">
            <Link href="/dashboard/translator/assignments">
              <ArrowLeft className="mr-2 h-4 w-4" />
              العودة إلى قائمة المهام
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4 md:px-6">
      <div className="mb-6">
        <Button asChild variant="ghost" className="mb-4">
          <Link href="/dashboard/translator/assignments">
            <ArrowLeft className="mr-2 h-4 w-4" />
            العودة إلى قائمة المهام
          </Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">تفاصيل المهمة</h1>
        <p className="text-muted-foreground">
          معلومات المهمة المعينة لك.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Assignment Details */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              معلومات المهمة
            </CardTitle>
            <CardDescription>
              تفاصيل المهمة المعينة لك
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted-foreground">اسم المشروع</p>
                <p className="font-medium">{assignment.projectName}</p>
              </div>
              <Badge variant={getStatusBadgeVariant(assignment.status)}>
                <div className="flex items-center gap-1">
                  {getStatusIcon(assignment.status)}
                  {assignment.status}
                </div>
              </Badge>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">اللغة المستهدفة</p>
              <p className="font-medium">{assignment.targetLanguageName}</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">تاريخ التعيين</p>
              <p className="font-medium">{formatDate(assignment.assignedAt)}</p>
            </div>

            {assignment.deadline && (
              <div>
                <p className="text-sm text-muted-foreground">الموعد النهائي</p>
                <p className="font-medium">
                  {formatDate(assignment.deadline)}
                  {assignment.isOverdue && (
                    <Badge variant="destructive" className="ml-2">
                      متأخرة
                    </Badge>
                  )}
                </p>
              </div>
            )}

            <div>
              <p className="text-sm text-muted-foreground">التقدم</p>
              <p className="font-medium">
                {assignment.translationCount}/{assignment.reviewCount} فقرة مترجمة
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">الوصف</p>
              <p className="font-medium">
                {project?.description || 'لا يوجد وصف'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Right Column - Actions and Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              الإجراءات
            </CardTitle>
            <CardDescription>
              الإجراءات المتاحة للمهمة
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-medium">الإجراءات</h3>
              <div className="flex flex-col gap-2">
                {assignment.status === 'Pending' && (
                  <Button asChild variant="default" className="w-full">
                    <Link href={`/dashboard/translator/assignments/${assignment.assignmentId}/translate`}>
                      <Edit3 className="w-4 h-4 mr-2" />
                      بدء الترجمة
                    </Link>
                  </Button>
                )}
                
                {(assignment.status === 'In Progress' || assignment.status === 'Completed') && (
                  <Button asChild variant="default" className="w-full">
                    <Link href={`/dashboard/translator/assignments/${assignment.assignmentId}/translate`}>
                      <Edit3 className="w-4 h-4 mr-2" />
                      متابعة الترجمة
                    </Link>
                  </Button>
                )}

                <Button variant="outline" className="w-full">
                  <Copy className="w-4 h-4 mr-2" />
                  نسخ المهمة
                </Button>

                <Button variant="outline" className="w-full">
                  <Download className="w-4 h-4 mr-2" />
                  تنزيل التفاصيل
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-medium">الحالة</h3>
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span>حالة التقدم</span>
                <Badge variant={getStatusBadgeVariant(assignment.status)}>
                  {assignment.status}
                </Badge>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-medium">المعلومات الإضافية</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>معرف المهمة:</span>
                  <span>{assignment.assignmentId}</span>
                </div>
                <div className="flex justify-between">
                  <span>معرف المشروع:</span>
                  <span>{assignment.projectId}</span>
                </div>
                <div className="flex justify-between">
                  <span>اللغة:</span>
                  <span>{assignment.targetLanguageName} ({assignment.targetLanguageCode})</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Project Info Card */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderOpen className="w-5 h-5" />
            معلومات المشروع
          </CardTitle>
          <CardDescription>
            تفاصيل المشروع المرتبط بالمهمة
          </CardDescription>
        </CardHeader>
        <CardContent>
          {project ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">اسم المشروع</p>
                <p className="font-medium">{project.projectName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">الحالة</p>
                <Badge variant={getStatusBadgeVariant(project.status)}>
                  {project.status}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">تاريخ الإنشاء</p>
                <p className="font-medium">{formatDate(project.createdAt)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">الموعد النهائي</p>
                <p className="font-medium">{formatDate(project.deadline)}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-sm text-muted-foreground">الوصف</p>
                <p className="font-medium">{project.description || 'لا يوجد وصف'}</p>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-4">لا توجد معلومات مشروع متاحة.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}