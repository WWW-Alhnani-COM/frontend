// src/app/dashboard/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, Calendar, Clock, CheckCircle, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";


// تعريف نوع البيانات المستلمة من الـ API (حسب التوثيق وحسب الكود المزود حديثًا)
interface ProjectProgressDto {
  projectId: number;
  projectName: string;
  progressPercentage: number;
  status: string; // على سبيل المثال: "Active", "Pending", "Completed"
  deadline: string; // التاريخ بصيغة ISO string
}

interface LanguageStatsDto {
  languageName: string | null;
  projectCount: number;
  wordCount: number;
  averageQuality: number;
}

interface DashboardStatsDto {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  pendingProjects: number; // تم إضافته من الكود المزود
  totalUsers: number;
  activeUsers: number;
  totalParagraphs: number; // تم إضافته من الكود الأصلي
  translatedParagraphs: number; // تم إضافته من الكود الأصلي
  pendingReviews: number; // تم إضافته من الكود الأصلي
  pendingApprovals: number; // تم إضافته من الكود الأصلي
  totalTranslations: number;
  pendingTranslations: number;
  completedTranslations: number;
  totalWordsTranslated: number;
  averageQualityScore: number;
  recentProjects: ProjectProgressDto[]; // تم إضافته من الكود المزود
  languageStats: LanguageStatsDto[]; // تم إضافته من الكود المزود
}

// تعريف نوع البيانات لرد الـ API (Success Response)
interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
  timestamp?: string;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStatsDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('http://localhost:5296/api/Statistics/dashboard');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const result: ApiResponse<DashboardStatsDto> = await response.json();
        if (result.success && result.data) {
          setStats(result.data);
        } else {
          throw new Error(result.message || 'فشل في استلام البيانات من الخادم.');
        }
      } catch (err: any) {
        console.error('Error fetching dashboard stats:', err);
        setError(err.message || 'حدث خطأ غير متوقع أثناء جلب البيانات.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('ar-EG', options);
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
      case 'in progress':
        return 'default'; // لون افتراضي مثلاً أزرق
      case 'completed':
        return 'secondary'; // لون ثانوي مثلاً أخضر
      case 'pending':
        return 'outline'; // لون م-outline مثلاً أصفر/برتقالي
      default:
        return 'outline';
    }
  };

  return (
    <div className="container mx-auto py-6 px-4 md:px-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">الرئيسية</h1>
        <p className="text-muted-foreground">
          نظرة عامة على أداء النظام وآخر التحديثات.
        </p>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {error}
          </AlertDescription>
        </Alert>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[...Array(4)].map((_, index) => (
            <Card key={index}>
              <CardHeader className="pb-2">
                {/* --- تعديل السطر التالي --- */}
                <CardTitle className="pb-2"> {/* أزل "as='h3'" */}
                  <h3 className="text-sm font-medium"> {/* استخدم h3 ك(child) داخلي */}
                    <Skeleton className="h-4 w-3/4" />
                  </h3>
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
      ) : stats ? (
        <>
          {/* قسم الإحصائيات السريعة */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>إجمالي المشاريع</CardDescription>
                <CardTitle className="text-2xl font-bold">{stats.totalProjects}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>المشاريع النشطة</CardDescription>
                <CardTitle className="text-2xl font-bold">{stats.activeProjects}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>المشاريع المكتملة</CardDescription>
                <CardTitle className="text-2xl font-bold">{stats.completedProjects}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>المشاريع المعلقة</CardDescription>
                <CardTitle className="text-2xl font-bold">{stats.pendingProjects}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>إجمالي المستخدمين</CardDescription>
                <CardTitle className="text-2xl font-bold">{stats.totalUsers}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xs text-muted-foreground">
                  نشط {stats.activeUsers}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>إجمالي الفقرات</CardDescription>
                <CardTitle className="text-2xl font-bold">{stats.totalParagraphs}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xs text-muted-foreground">
                  مترجمة {stats.translatedParagraphs}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>المراجعات المعلقة</CardDescription>
                <CardTitle className="text-2xl font-bold">{stats.pendingReviews}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>الاعتمادات المعلقة</CardDescription>
                <CardTitle className="text-2xl font-bold">{stats.pendingApprovals}</CardTitle>
              </CardHeader>
            </Card>
          </div>

          {/* قسم المشاريع الحديثة */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                المشاريع الحديثة
              </CardTitle>
              <CardDescription>آخر المشاريع المُضافة أو المُحدثة.</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                 <div className="space-y-2">
                    {[...Array(3)].map((_, idx) => (
                      <Skeleton key={idx} className="h-16 w-full" />
                    ))}
                  </div>
              ) : stats.recentProjects && stats.recentProjects.length > 0 ? (
                <div className="space-y-4">
                  {stats.recentProjects.map((project) => (
                    <div key={project.projectId} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                      <div>
                        <h4 className="font-semibold">{project.projectName}</h4>
                        <div className="flex items-center text-sm text-muted-foreground gap-4 mt-1">
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>النهاية: {formatDate(project.deadline)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <CheckCircle className="w-4 h-4" />
                            <span>الحالة: {project.status}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={getStatusBadgeVariant(project.status)}>
                          {project.progressPercentage.toFixed(2)}%
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-4">لا توجد مشاريع حديثة.</p>
              )}
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}