// src/app/dashboard/translator/projects/[projectId]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { AlertCircle, FileText, Languages, Clock, CheckCircle } from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { cn } from '@/lib/utils';

interface Paragraph {
  paragraphId: number;
  originalText: string;
  position: number;
  wordCount: number;
  translations: Array<{
    translationId: number;
    status: 'Draft' | 'Submitted' | 'InReview' | 'Rejected' | 'Approved';
    translatedText: string;
    translatorName: string;
    createdAt: string;
    updatedAt?: string;
  }>;
}

interface Project {
  projectId: number;
  projectName: string;
  description?: string;
  sourceLanguageName: string;
  targetLanguages: Array<{ 
    languageId: number; 
    languageName: string;
    languageCode: string;
  }>;
  status: string;
  createdAt: string;
  updatedAt?: string;
  deadline?: string;
  totalParagraphs: number;
  completedParagraphs: number;
  paragraphs: Paragraph[];
}

export default function TranslatorProjectPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchProject = async () => {
      try {
        setLoading(true);
        setError(null);

        // جلب معلومات المشروع
        const projectResponse = await fetch(`http://localhost:5296/api/Projects/${projectId}`);
        if (!projectResponse.ok) {
          throw new Error('فشل في تحميل معلومات المشروع');
        }
        const projectData = await projectResponse.json();

        // جلب الفقرات للمشروع
        const paragraphsResponse = await fetch(`http://localhost:5296/api/paragraphs/project/${projectId}`);
        if (!paragraphsResponse.ok) {
          throw new Error('فشل في تحميل الفقرات');
        }
        const paragraphsData = await paragraphsResponse.json();

        // الحصول على بيانات المستخدم الحالي
        const userData = localStorage.getItem('user');
        if (!userData) {
          throw new Error('لم يتم العثور على بيانات المستخدم');
        }
        const user = JSON.parse(userData);
        const userId = user.userId;

        // الحصول على المهام المخصصة لهذا المستخدم
        const assignmentsResponse = await fetch(`http://localhost:5296/api/assignments/user/${userId}`);
        if (!assignmentsResponse.ok) {
          throw new Error('فشل في تحميل المهام');
        }
        const assignmentsResult = await assignmentsResponse.json();

        // تصفية الفقرات التي تحتوي على ترجمات لهذا المستخدم
        if (assignmentsResult.success && assignmentsResult.data.length > 0) {
          // الحصول على معرفات المشاريع المخصصة للمستخدم
          const assignedProjectIds = assignmentsResult.data
            .filter((assignment: { projectId: number; }) => assignment.projectId === parseInt(projectId))
            .map((assignment: { assignmentId: any; }) => assignment.assignmentId);

          // تصفية الفقرات التي تحتوي على ترجمات لهذا المستخدم
          const filteredParagraphs = paragraphsData.data.filter((paragraph: any) => 
            paragraph.translations.some((translation: any) => 
              assignedProjectIds.includes(translation.assignmentId)
            )
          );

          setProject({
            ...projectData.data,
            paragraphs: filteredParagraphs
          });
        } else {
          setProject({
            ...projectData.data,
            paragraphs: []
          });
        }
      } catch (err: any) {
        console.error('Error fetching project:', err);
        setError(err.message || 'حدث خطأ أثناء تحميل البيانات');
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [projectId]);

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };

  const getTranslationStatus = (translation: any) => {
    switch (translation.status) {
      case 'Draft':
        return { text: 'مسودة', variant: 'outline' as const };
      case 'Submitted':
        return { text: 'مقدم للمراجعة', variant: 'secondary' as const };
      case 'InReview':
        return { text: 'قيد المراجعة', variant: 'secondary' as const };
      case 'Rejected':
        return { text: 'مرفوض', variant: 'destructive' as const };
      case 'Approved':
        return { text: 'معتمد', variant: 'default' as const };
      default:
        return { text: 'غير معروف', variant: 'outline' as const };
    }
  };

  const getProjectStatusBadge = () => {
    if (!project) return { text: 'غير معروف', variant: 'outline' as const };
    
    switch (project.status) {
      case 'Draft':
        return { text: 'مسودة', variant: 'outline' as const };
      case 'Pending':
        return { text: 'في الانتظار', variant: 'outline' as const };
      case 'InProgress':
        return { text: 'قيد التنفيذ', variant: 'secondary' as const };
      case 'UnderReview':
        return { text: 'تحت المراجعة', variant: 'secondary' as const };
      case 'Completed':
        return { text: 'مكتمل', variant: 'default' as const };
      case 'Approved':
        return { text: 'معتمد', variant: 'default' as const };
      case 'Cancelled':
        return { text: 'ملغى', variant: 'destructive' as const };
      default:
        return { text: 'غير معروف', variant: 'outline' as const };
    }
  };

  const getCompletionPercentage = () => {
    if (!project || project.totalParagraphs === 0) return 0;
    return Math.round((project.completedParagraphs / project.totalParagraphs) * 100);
  };

  if (loading) {
    return (
      <ProtectedRoute allowedTypes={['Translator']}>
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mb-4"></div>
            <p className="text-lg text-muted-foreground">جاري تحميل المشروع...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (error) {
    return (
      <ProtectedRoute allowedTypes={['Translator']}>
        <div className="container max-w-4xl mx-auto p-4 md:p-6">
          <Card className="border-destructive">
            <CardContent className="p-6 text-center">
              <div className="flex flex-col items-center justify-center gap-4">
                <AlertCircle className="w-12 h-12 text-destructive" />
                <h3 className="text-lg font-semibold">حدث خطأ</h3>
                <p className="text-muted-foreground">{error}</p>
                <Button onClick={() => router.back()} variant="outline">
                  العودة للخلف
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </ProtectedRoute>
    );
  }

  if (!project) {
    return (
      <ProtectedRoute allowedTypes={['Translator']}>
        <div className="container max-w-4xl mx-auto p-4 md:p-6">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="flex flex-col items-center justify-center gap-4">
                <FileText className="w-12 h-12 text-muted-foreground" />
                <h3 className="text-lg font-semibold">لم يتم العثور على المشروع</h3>
                <p className="text-muted-foreground">الرجاء التحقق من الرابط أو الاتصال بالمسؤول</p>
                <Button onClick={() => router.push('/dashboard/translator/assignments')} variant="outline">
                  العودة إلى المهام
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </ProtectedRoute>
    );
  }

  const projectStatus = getProjectStatusBadge();
  const userParagraphs = project.paragraphs;

  return (
    <ProtectedRoute allowedTypes={['Translator']}>
      <div className="container max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        {/* معلومات المشروع الرئيسية */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">{project.projectName}</h1>
            <p className="text-muted-foreground">{project.description || 'لا يوجد وصف'}</p>
            <div className="flex flex-wrap gap-2 mt-2">
              <Badge variant="secondary">
                {project.sourceLanguageName} → {project.targetLanguages.map(l => l.languageName).join(', ')}
              </Badge>
              <Badge variant={projectStatus.variant}>
                {projectStatus.text}
              </Badge>
            </div>
          </div>
          <Button onClick={() => router.push('/dashboard/translator/assignments')}>
            العودة إلى المهام
          </Button>
        </div>

        {/* إحصائيات التقدم */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>التقدم العام</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">الإكمال الكلي</span>
                    <span className="text-sm text-muted-foreground">{getCompletionPercentage()}%</span>
                  </div>
                  <Progress value={getCompletionPercentage()} className="h-2" />
                </div>
                <div className="flex justify-between text-sm">
                  <span>الفقرات المترجمة</span>
                  <span>{project.completedParagraphs} من {project.totalParagraphs}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>الجدول الزمني</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span>تاريخ البدء: {formatDate(project.createdAt)}</span>
                </div>
                {project.updatedAt && (
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium">آخر تحديث: {formatDate(project.updatedAt)}</span>
                  </div>
                )}
                {project.deadline && (
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium text-destructive">الموعد النهائي: {formatDate(project.deadline)}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>ملخص الترجمة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">الفقرات المعتمدة</span>
                  </div>
                  <span className="font-medium">
                    {userParagraphs.filter(p => 
                      p.translations.some(t => t.status === 'Approved')
                    ).length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm">الفقرات قيد المراجعة</span>
                  </div>
                  <span className="font-medium">
                    {userParagraphs.filter(p => 
                      p.translations.some(t => t.status === 'InReview' || t.status === 'Submitted')
                    ).length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-500" />
                    <span className="text-sm">الفقرات المرفوضة</span>
                  </div>
                  <span className="font-medium">
                    {userParagraphs.filter(p => 
                      p.translations.some(t => t.status === 'Rejected')
                    ).length}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* جدول الفقرات */}
        <Card>
          <CardHeader>
            <CardTitle>الفقرات المخصصة لك</CardTitle>
            <CardDescription>
              {userParagraphs.length} فقرة مخصصة لك للترجمة في هذا المشروع
            </CardDescription>
          </CardHeader>
          <CardContent>
            {userParagraphs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Languages className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                <p>لا توجد فقرات مخصصة لك في هذا المشروع</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[80px]">رقم الفقرة</TableHead>
                      <TableHead>النص الأصلي</TableHead>
                      <TableHead className="w-[120px]">عدد الكلمات</TableHead>
                      <TableHead className="w-[150px]">الحالة</TableHead>
                      <TableHead className="w-[150px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {userParagraphs.map((paragraph) => {
                      // الحصول على حالة الترجمة لهذا المستخدم
                      const userTranslation = paragraph.translations[0]; // نفترض أن أول ترجمة هي للمستخدم الحالي
                      const statusInfo = getTranslationStatus(userTranslation);
                      
                      return (
                        <TableRow 
                          key={paragraph.paragraphId} 
                          className={cn(
                            userTranslation.status === 'Approved' && 'bg-green-500/5',
                            userTranslation.status === 'Rejected' && 'bg-red-500/5',
                            userTranslation.status === 'InReview' && 'bg-yellow-500/5'
                          )}
                        >
                          <TableCell className="font-medium">{paragraph.position}</TableCell>
                          <TableCell>
                            <p className="line-clamp-2 text-sm">{paragraph.originalText}</p>
                          </TableCell>
                          <TableCell>{paragraph.wordCount}</TableCell>
                          <TableCell>
                            <Badge variant={statusInfo.variant}>
                              {statusInfo.text}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button 
                              size="sm"
                              onClick={() => router.push(`/dashboard/translator/projects/${projectId}/paragraphs/${paragraph.paragraphId}`)}
                            >
                              {userTranslation.status === 'Approved' ? 'عرض' : 'ترجمة'}
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* الإجراءات السريعة */}
        <Card>
          <CardHeader>
            <CardTitle>الإجراءات السريعة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button 
                className="w-full"
                onClick={() => router.push(`/dashboard/translator/projects/${projectId}/paragraphs`)}
              >
                <Languages className="ml-2 h-4 w-4" />
                بدء الترجمة
              </Button>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => router.push('/dashboard/translator/assignments')}
              >
                <FileText className="ml-2 h-4 w-4" />
                المهام الأخرى
              </Button>
              <Button 
                variant="secondary" 
                className="w-full"
                onClick={() => router.push('/dashboard/translator/projects')}
              >
                <CheckCircle className="ml-2 h-4 w-4" />
                جميع المشاريع
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}