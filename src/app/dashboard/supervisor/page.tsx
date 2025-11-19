// src/app/dashboard/supervisor/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, FileText, Users, CheckCircle, Clock, BarChart3, ArrowRight, TrendingUp, User, FolderOpen } from "lucide-react";
import Link from 'next/link';
import { Button } from "@/components/ui/button";

// --- Interfaces based on API documentation (Pasted_Text_1763508275090.txt) ---
// Assuming relevant DTOs from the schema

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

// Example DTO for Approval (partial)
interface ApprovalResponseDto {
  approvalId: number;
  reviewId: number;
  supervisorAssignmentId: number;
  supervisorName: string;
  decision?: string; // 'Approved' or 'Rejected' or null if pending
  approvedAt?: string; // ISO date string
  projectName: string;
  paragraphText: string; // Preview of the text
  // ... other fields if needed
}

// Example DTO for User Performance (partial)
interface UserPerformanceDto {
  userId: number;
  userName: string;
  userType: string;
  completedProjects: number;
  completedTranslations: number;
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
  // ... other fields if needed
  recentProjects: ProjectResponseDto[]; // Might be included in this DTO
  languageStats: any[]; // Could be more specific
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
    case 'active':
    case 'in progress':
      return 'default';
    case 'completed':
      return 'secondary';
    case 'pending':
      return 'outline';
    default:
      return 'outline';
  }
};

const getApprovalStatusBadgeVariant = (decision: string | null | undefined) => {
  if (!decision) return 'outline'; // Pending
  switch (decision.toLowerCase()) {
    case 'approved':
      return 'secondary';
    case 'rejected':
      return 'destructive';
    default:
      return 'outline';
  }
};

const getApprovalStatusIcon = (decision: string | null | undefined) => {
  if (!decision) return <Clock className="w-4 h-4" />;
  switch (decision.toLowerCase()) {
    case 'approved':
      return <CheckCircle className="w-4 h-4" />;
    case 'rejected':
      return <AlertCircle className="w-4 h-4" />;
    default:
      return <AlertCircle className="w-4 h-4" />;
  }
};

export default function SupervisorDashboardPage() {
  const [stats, setStats] = useState<DashboardStatsDto | null>(null);
  const [projects, setProjects] = useState<ProjectResponseDto[]>([]);
  const [approvals, setApprovals] = useState<ApprovalResponseDto[]>([]);
  const [userPerformance, setUserPerformance] = useState<UserPerformanceDto[]>([]);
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
        // Fetch Dashboard Stats
        const statsResponse = await fetch(`http://localhost:5296/api/Statistics/dashboard`);
        if (!statsResponse.ok) {
          throw new Error(`HTTP error! status: ${statsResponse.status}`);
        }
        const statsResult: ApiResponse<DashboardStatsDto> = await statsResponse.json();
        if (statsResult.success && statsResult.data) {
          setStats(statsResult.data);
        } else {
          throw new Error(statsResult.message || 'Failed to fetch dashboard statistics.');
        }

        // Fetch Projects assigned to this supervisor
        const projectsResponse = await fetch(`http://localhost:5296/api/Projects?supervisorId=${user.userId}`);
        if (!projectsResponse.ok) {
          throw new Error(`HTTP error! status: ${projectsResponse.status}`);
        }
        const projectsResult: ApiResponse<ProjectResponseDto[]> = await projectsResponse.json();
        if (projectsResult.success && projectsResult.data) {
          setProjects(projectsResult.data);
        } else {
          throw new Error(projectsResult.message || 'Failed to fetch projects.');
        }

        // Fetch Pending Approvals for this supervisor
        const approvalsResponse = await fetch(`http://localhost:5296/api/Approvals/supervisor/${user.userId}`);
        if (!approvalsResponse.ok) {
          throw new Error(`HTTP error! status: ${approvalsResponse.status}`);
        }
        const approvalsResult: ApiResponse<ApprovalResponseDto[]> = await approvalsResponse.json();
        if (approvalsResult.success && approvalsResult.data) {
          setApprovals(approvalsResult.data);
        } else {
          throw new Error(approvalsResult.message || 'Failed to fetch approvals.');
        }

        // Fetch User Performance (if available)
        const performanceResponse = await fetch(`http://localhost:5296/api/Statistics/users/performance`);
        if (!performanceResponse.ok) {
          console.warn(`Failed to fetch user performance: ${performanceResponse.status}`);
          // Don't throw error, continue without performance data
        } else {
          const performanceResult: ApiResponse<UserPerformanceDto[]> = await performanceResponse.json();
          if (performanceResult.success && performanceResult.data) {
            setUserPerformance(performanceResult.data);
          } else {
            console.warn('Failed to fetch user performance ', performanceResult.message);
          }
        }

      } catch (err: any) {
        console.error('Error fetching supervisor dashboard ', err);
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

  // Calculate derived stats from the full stats object if available
  const totalProjects = stats?.totalProjects || 0;
  const activeProjects = stats?.activeProjects || 0;
  const completedProjects = stats?.completedProjects || 0;
  const pendingApprovals = stats?.pendingApprovals || 0;
  const totalUsers = stats?.totalUsers || 0;
  const activeUsers = stats?.activeUsers || 0;

  // Filter projects for display (show only first few)
  const displayedProjects = projects.slice(0, 5); // Limit to 5 for brevity

  return (
    <div className="container mx-auto py-6 px-4 md:px-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">مرحباً، {user.firstName || 'مشرف'}</h1>
        <p className="text-muted-foreground">
          لوحة تحكم المشرف. تحقق من مشاريعك وطلبات الموافقة.
        </p>
      </div>

      {/* Quick Stats Cards */}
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
              <CardDescription>إجمالي المشاريع</CardDescription>
              <CardTitle className="text-2xl font-bold">{totalProjects}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground">
                <TrendingUp className="inline w-3 h-3 mr-1" />
                {activeProjects} نشطة
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>المشاريع المكتملة</CardDescription>
              <CardTitle className="text-2xl font-bold">{completedProjects}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground">
                <CheckCircle className="inline w-3 h-3 mr-1" />
                {pendingApprovals} بانتظار الموافقة
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>عدد المستخدمين</CardDescription>
              <CardTitle className="text-2xl font-bold">{totalUsers}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground">
                <Users className="inline w-3 h-3 mr-1" />
                {activeUsers} نشط
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>طلبات الموافقة</CardDescription>
              <CardTitle className="text-2xl font-bold">{pendingApprovals}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground">
                <Clock className="inline w-3 h-3 mr-1" />
                معلقة
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Projects Section */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderOpen className="w-5 h-5" />
            المشاريع تحت الإشراف
          </CardTitle>
          <CardDescription>
            المشاريع التي تشرف عليها وحالتها.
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
            <p className="text-muted-foreground text-center py-4">لا توجد مشاريع تحت إشرافك حالياً.</p>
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
                        <span>{project.progressPercentage.toFixed(2)}%</span>
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(project.deadline)}</TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/supervisor/projects/${project.projectId}`}>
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

      {/* Pending Approvals Section */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            طلبات الموافقة المعلقة
          </CardTitle>
          <CardDescription>
            مراجعة الترجمات المطلوبة الموافقة عليها.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, idx) => (
                <Skeleton key={idx} className="h-16 w-full" />
              ))}
            </div>
          ) : approvals.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">لا توجد طلبات موافقة معلقة.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>المشروع</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>النص</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {approvals.map((approval) => (
                  <TableRow key={approval.approvalId}>
                    <TableCell className="font-medium">{approval.projectName || 'غير محدد'}</TableCell>
                    <TableCell>
                      <Badge variant={getApprovalStatusBadgeVariant(approval.decision)}>
                        <div className="flex items-center gap-1">
                          {getApprovalStatusIcon(approval.decision)}
                          {approval.decision || 'معلقة'}
                        </div>
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {approval.paragraphText ? approval.paragraphText.substring(0, 100) + '...' : 'لا يوجد نص'}
                    </TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/supervisor/approvals/${approval.approvalId}`}>
                          مراجعة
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

      {/* Team Performance Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            أداء الفريق
          </CardTitle>
          <CardDescription>
            إحصائيات أداء المستخدمين.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, idx) => (
                <Skeleton key={idx} className="h-16 w-full" />
              ))}
            </div>
          ) : userPerformance.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">لا توجد بيانات أداء الفريق.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>المستخدم</TableHead>
                  <TableHead>الدور</TableHead>
                  <TableHead>المشاريع المكتملة</TableHead>
                  <TableHead>الترجمات المكتملة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {userPerformance.map((userPerf) => (
                  <TableRow key={userPerf.userId}>
                    <TableCell className="font-medium">{userPerf.userName}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{userPerf.userType}</Badge>
                    </TableCell>
                    <TableCell>{userPerf.completedProjects}</TableCell>
                    <TableCell>{userPerf.completedTranslations}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}