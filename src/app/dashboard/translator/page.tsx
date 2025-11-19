// src/app/dashboard/translator/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, FileText, Clock, CheckCircle, Ban, TrendingUp, Users, BarChart3, User, FolderOpen, ArrowRight } from "lucide-react";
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
  status: string;
  deadline?: string;
  createdAt: string;
  totalParagraphs: number;
  completedParagraphs: number;
  progressPercentage: number;
  // ... other fields if needed
}

// Example DTO for Dashboard Statistics (partial)
interface DashboardStatsDto {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  pendingProjects: number;
  totalUsers: number;
  activeUsers: number;
  totalParagraphs: number;
  translatedParagraphs: number;
  pendingReviews: number;
  pendingApprovals: number;
  totalTranslations: number;
  pendingTranslations: number;
  completedTranslations: number;
  totalWordsTranslated: number;
  averageQualityScore: number;
  recentProjects: ProjectProgressDto[];
  languageStats: any[];
}

// Example DTO for ProjectProgressDto (from Pasted_Text_1763508275090.txt)
interface ProjectProgressDto {
  projectId: number;
  projectName: string;
  progressPercentage: number;
  status: string;
  deadline: string; // ISO date string
}

// Example DTO for UserPerformanceDto (from Pasted_Text_1763508275090.txt)
interface UserPerformanceDto {
  userId: number;
  userName: string;
  userType: string;
  completedProjects: number;
  completedTranslations: number;
  completedReviews: number;
  averageQualityScore: number;
  totalWordsTranslated: number;
  lastActivity: string;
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

export default function TranslatorDashboardPage() {
  const [assignments, setAssignments] = useState<AssignmentResponseDto[]>([]);
  const [stats, setStats] = useState<DashboardStatsDto | null>(null);
  const [userPerformance, setUserPerformance] = useState<UserPerformanceDto | null>(null);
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
        // Fetch Assignments for Translator user
        const assignmentsResponse = await fetch(`http://localhost:5296/api/Assignments/user/${user.userId}`);
        if (!assignmentsResponse.ok) {
          throw new Error(`HTTP error! status: ${assignmentsResponse.status}`);
        }
        const assignmentsResult: ApiResponse<AssignmentResponseDto[]> = await assignmentsResponse.json();
        if (assignmentsResult.success && assignmentsResult.data) {
          setAssignments(assignmentsResult.data);
        } else {
          throw new Error(assignmentsResult.message || 'Failed to fetch assignments.');
        }

        // Fetch Dashboard Stats for Translator (or use assignments data)
        const statsResponse = await fetch(`http://localhost:5296/api/Statistics/dashboard`);
        if (!statsResponse.ok) {
          console.warn(`Failed to fetch dashboard stats: ${statsResponse.status}`);
          // Don't throw error, continue without stats data
        } else {
          const statsResult: ApiResponse<DashboardStatsDto> = await statsResponse.json();
          if (statsResult.success && statsResult.data) {
            setStats(statsResult.data);
          } else {
            console.warn('Failed to fetch dashboard stats ', statsResult.message);
          }
        }

        // Fetch User Performance for Translator
        const performanceResponse = await fetch(`http://localhost:5296/api/Statistics/users/performance?userId=${user.userId}`);
        if (!performanceResponse.ok) {
          console.warn(`Failed to fetch user performance: ${performanceResponse.status}`);
          // Don't throw error, continue without performance data
        } else {
          const performanceResult: ApiResponse<UserPerformanceDto> = await performanceResponse.json();
          if (performanceResult.success && performanceResult.data) {
            setUserPerformance(performanceResult.data);
          } else {
            console.warn('Failed to fetch user performance ', performanceResult.message);
          }
        }

      } catch (err: any) {
        console.error('Error fetching translator dashboard ', err);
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
  const activeAssignments = assignments.filter(a => a.status === 'In Progress').length;
  const completedAssignments = assignments.filter(a => a.status === 'Completed').length;
  const pendingAssignments = assignments.filter(a => a.status === 'Pending').length;
  const overdueAssignments = assignments.filter(a => a.isOverdue).length;

  // Calculate stats from dashboard if available
  const totalParagraphs = stats?.totalParagraphs || 0;
  const translatedParagraphs = stats?.translatedParagraphs || 0;
  const pendingReviews = stats?.pendingReviews || 0;
  const averageQualityScore = stats?.averageQualityScore || 0;

  // Calculate personal stats from user performance if available
  const personalCompletedProjects = userPerformance?.completedProjects || 0;
  const personalCompletedTranslations = userPerformance?.completedTranslations || 0;
  const personalAverageQuality = userPerformance?.averageQualityScore || 0;
  const personalTotalWords = userPerformance?.totalWordsTranslated || 0;

  // Filter assignments for display (show only first few)
  const displayedAssignments = assignments.slice(0, 5); // Limit to 5 for brevity

  return (
    <div className="container mx-auto py-6 px-4 md:px-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">مرحباً، {user.firstName || 'مترجم'}</h1>
        <p className="text-muted-foreground">
          لوحة تحكم المترجم. يمكنك متابعة مهام الترجمة الخاصة بك هنا.
        </p>
      </div>

      {/* Personal Stats Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[...Array(4)].map((_, index) => (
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>المهام النشطة</CardDescription>
              <CardTitle className="text-2xl font-bold">{activeAssignments}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground">
                <TrendingUp className="inline w-3 h-3 mr-1" />
                {pendingAssignments} معلقة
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
                {overdueAssignments} متأخرة
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>إجمالي الفقرات</CardDescription>
              <CardTitle className="text-2xl font-bold">{totalParagraphs}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground">
                <FileText className="inline w-3 h-3 mr-1" />
                مترجمة: {translatedParagraphs}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>متوسط الجودة</CardDescription>
              <CardTitle className="text-2xl font-bold">{averageQualityScore.toFixed(2)}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground">
                <BarChart3 className="inline w-3 h-3 mr-1" />
                المراجعات: {pendingReviews}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Personal Performance Stats */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            الإحصائيات الشخصية
          </CardTitle>
          <CardDescription>
            إحصائيات أداءك كمترجم
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[...Array(4)].map((_, index) => (
                <Skeleton key={index} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>المشاريع المكتملة</CardDescription>
                  <CardTitle className="text-2xl font-bold">{personalCompletedProjects}</CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>الترجمات المكتملة</CardDescription>
                  <CardTitle className="text-2xl font-bold">{personalCompletedTranslations}</CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>متوسط الجودة</CardDescription>
                  <CardTitle className="text-2xl font-bold">{personalAverageQuality.toFixed(2)}</CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription>كلمات مترجمة</CardDescription>
                  <CardTitle className="text-2xl font-bold">{personalTotalWords}</CardTitle>
                </CardHeader>
              </Card>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assignments List Card */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            مهام الترجمة
          </CardTitle>
          <CardDescription>قائمة المهام المُسندة لك.</CardDescription>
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
                  <TableHead>التقدم</TableHead>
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
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span>{assignment.translationCount}/{assignment.reviewCount}</span>
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(assignment.deadline)}</TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/translator/assignments/${assignment.assignmentId}`}>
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

      {/* Recent Projects Card */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderOpen className="w-5 h-5" />
            المشاريع الحديثة
          </CardTitle>
          <CardDescription>أحدث المشاريع التي تعمل عليها.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, idx) => (
                <Skeleton key={idx} className="h-16 w-full" />
              ))}
            </div>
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
                {assignments.slice(0, 3).map((assignment) => (
                  <TableRow key={assignment.projectId}>
                    <TableCell className="font-medium">{assignment.projectName}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(assignment.status)}>
                        {assignment.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span>{assignment.translationCount}/{assignment.reviewCount}</span>
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(assignment.deadline)}</TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/translator/projects/${assignment.projectId}`}>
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

      {/* Notifications Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            الإشعارات
          </CardTitle>
          <CardDescription>
            آخر التحديثات والملاحظات.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4 text-muted-foreground">
            <p>الإشعارات تُعرض في الشريط العلوي.</p>
            <p className="text-sm mt-1">انقر على زر الإشعارات للحصول على التفاصيل.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}