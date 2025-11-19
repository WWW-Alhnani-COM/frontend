// src/app/dashboard/translator/projects/[projectId]/paragraphs/[paragraphId]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertCircle, FileText, Languages, Clock, Loader2, Save, Send, History, Undo2, ChevronRight, CheckCircle } from 'lucide-react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { cn } from '@/lib/utils';

interface Paragraph {
  paragraphId: number;
  projectId: number;
  projectName: string;
  originalText: string;
  paragraphType?: string;
  position: number;
  wordCount: number;
  createdAt: string;
  translations: Array<{
    translationId: number;
    assignmentId: number;
    translatedText: string;
    status: 'Draft' | 'Submitted' | 'InReview' | 'Rejected' | 'Approved';
    createdAt: string;
    updatedAt?: string;
    translatorName: string;
    targetLanguageName: string;
  }>;
}

interface Project {
  projectId: number;
  projectName: string;
  sourceLanguageName: string;
  targetLanguages: Array<{ 
    languageId: number; 
    languageName: string;
  }>;
}

export default function TranslatorParagraphPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const paragraphId = params.paragraphId as string;
  const [paragraph, setParagraph] = useState<Paragraph | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('translate');
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // جلب الفقرة
        const paragraphResponse = await fetch(`http://localhost:5296/api/Paragraphs/${paragraphId}`);
        if (!paragraphResponse.ok) {
          throw new Error('فشل في تحميل الفقرة');
        }
        const paragraphData = await paragraphResponse.json();
        setParagraph(paragraphData.data);

        // جلب معلومات المشروع
        const projectResponse = await fetch(`http://localhost:5296/api/Projects/${projectId}`);
        if (!projectResponse.ok) {
          throw new Error('فشل في تحميل معلومات المشروع');
        }
        const projectData = await projectResponse.json();
        setProject(projectData.data);
      } catch (err: any) {
        console.error('Error fetching ', err);
        setError(err.message || 'حدث خطأ أثناء تحميل البيانات');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [projectId, paragraphId]);

  const getTranslationStatus = (translations: any[]) => {
    if (!translations || translations.length === 0) return { status: 'Pending', text: 'في الانتظار', variant: 'outline' as const };
    
    const status = translations[0].status;
    switch (status) {
      case 'Draft':
        return { status: 'Draft', text: 'مسودة', variant: 'outline' as const };
      case 'Submitted':
        return { status: 'Submitted', text: 'مقدم للمراجعة', variant: 'secondary' as const };
      case 'InReview':
        return { status: 'InReview', text: 'قيد المراجعة', variant: 'secondary' as const };
      case 'Rejected':
        return { status: 'Rejected', text: 'مرفوض', variant: 'destructive' as const };
      case 'Approved':
        return { status: 'Approved', text: 'معتمد', variant: 'default' as const };
      default:
        return { status: 'Pending', text: 'في الانتظار', variant: 'outline' as const };
    }
  };

  const handleSaveDraft = async (translatedText: string) => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (!user.userId) {
        throw new Error('لم يتم العثور على بيانات المستخدم');
      }

      if (!paragraph) {
        throw new Error('لم يتم تحميل الفقرة');
      }

      // البحث عن الترجمة الحالية لهذا المستخدم
      const userTranslation = paragraph.translations.find(t => 
        t.translatorName === `${user.firstName} ${user.lastName}`
      );

      if (userTranslation) {
        // تحديث ترجمة موجودة
        const response = await fetch(`http://localhost:5296/api/Translations/${userTranslation.translationId}/draft`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(translatedText)
        });

        if (!response.ok) {
          throw new Error('فشل في حفظ المسودة');
        }
      } else {
        // إنشاء ترجمة جديدة
        // أولاً نحصل على المهمة لهذا المستخدم والمشروع
        const assignmentsResponse = await fetch(`http://localhost:5296/api/Assignments/user/${user.userId}`);
        if (!assignmentsResponse.ok) {
          throw new Error('فشل في تحميل المهام');
        }
        const assignmentsData = await assignmentsResponse.json();
        
        const assignment = assignmentsData.data.find((a: any) => a.projectId === parseInt(projectId));
        if (!assignment) {
          throw new Error('لم يتم العثور على مهمة لهذا المشروع');
        }

        const newTranslation = {
          paragraphId: parseInt(paragraphId),
          assignmentId: assignment.assignmentId,
          translatedText: translatedText,
          status: 'Draft'
        };
        
        const response = await fetch('http://localhost:5296/api/Translations', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(newTranslation)
        });

        if (!response.ok) {
          throw new Error('فشل في إنشاء المسودة');
        }
        
        const data = await response.json();
        // تحديث حالة الفقرة مع الترجمة الجديدة
        setParagraph(prev => {
          if (!prev) return null;
          return {
            ...prev,
            translations: [
              ...(prev.translations || []),
              {
                translationId: data.data.translationId,
                assignmentId: assignment.assignmentId,
                translatedText: translatedText,
                status: 'Draft',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                translatorName: `${user.firstName} ${user.lastName}`,
                targetLanguageName: project?.targetLanguages[0]?.languageName || 'غير معروف'
              }
            ]
          };
        });
      }

      setSuccess('تم حفظ المسودة بنجاح!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      console.error('Error saving draft:', err);
      setError(err.message || 'فشل في حفظ المسودة');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitTranslation = async (translatedText: string) => {
    try {
      setSubmitting(true);
      setError(null);
      setSuccess(null);

      // التحقق من وجود نص مترجم
      if (!translatedText.trim()) {
        throw new Error('يرجى إدخال النص المترجم قبل التسليم');
      }

      if (!paragraph) {
        throw new Error('لم يتم تحميل الفقرة');
      }

      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (!user.userId) {
        throw new Error('لم يتم العثور على بيانات المستخدم');
      }

      // البحث عن الترجمة الحالية لهذا المستخدم
      const userTranslation = paragraph.translations.find(t => 
        t.translatorName === `${user.firstName} ${user.lastName}`
      );

      if (!userTranslation) {
        throw new Error('لم يتم العثور على ترجمة لهذا المستخدم. يرجى حفظ المسودة أولاً');
      }

      // تحديث الترجمة أولاً
      const updateResponse = await fetch(`http://localhost:5296/api/Translations/${userTranslation.translationId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          translatedText: translatedText,
          finalWordCount: translatedText.trim().split(/\s+/).filter(word => word.length > 0).length
        })
      });

      if (!updateResponse.ok) {
        throw new Error('فشل في تحديث الترجمة');
      }

      // تسليم الترجمة
      const submitResponse = await fetch(`http://localhost:5296/api/Translations/${userTranslation.translationId}/submit`, {
        method: 'PATCH'
      });

      if (!submitResponse.ok) {
        throw new Error('فشل في تسليم الترجمة');
      }

      setSuccess('تم تسليم الترجمة بنجاح! سيتم مراجعتها من قبل المراجع.');
      
      // إعادة التوجيه بعد 2 ثانية
      setTimeout(() => {
        router.push(`/dashboard/translator/projects/${projectId}`);
      }, 2000);
    } catch (err: any) {
      console.error('Error submitting translation:', err);
      setError(err.message || 'فشل في تسليم الترجمة');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <ProtectedRoute allowedTypes={['Translator']}>
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mb-4"></div>
            <p className="text-lg text-muted-foreground">جاري تحميل الفقرة...</p>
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

  if (!paragraph || !project) {
    return (
      <ProtectedRoute allowedTypes={['Translator']}>
        <div className="container max-w-4xl mx-auto p-4 md:p-6">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="flex flex-col items-center justify-center gap-4">
                <FileText className="w-12 h-12 text-muted-foreground" />
                <h3 className="text-lg font-semibold">لم يتم العثور على الفقرة أو المشروع</h3>
                <p className="text-muted-foreground">الرجاء التحقق من الرابط أو الاتصال بالمسؤول</p>
                <Button onClick={() => router.push(`/dashboard/translator/projects/${projectId}`)} variant="outline">
                  العودة إلى المشروع
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </ProtectedRoute>
    );
  }

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const userTranslation = paragraph.translations.find(t => 
    t.translatorName === `${user.firstName} ${user.lastName}`
  );
  const translationStatus = userTranslation ? getTranslationStatus([userTranslation]) : { status: 'Pending', text: 'في الانتظار', variant: 'outline' as const };
  const translatedText = userTranslation ? userTranslation.translatedText : '';
  const isApproved = userTranslation?.status === 'Approved';
  const targetLanguage = project.targetLanguages[0]?.languageName || 'غير معروف';

  return (
    <ProtectedRoute allowedTypes={['Translator']}>
      <div className="container max-w-4xl mx-auto p-4 md:p-6">
        <div className="mb-6">
          <Button 
            variant="outline" 
            onClick={() => router.push(`/dashboard/translator/projects/${projectId}`)}
            className="mb-4"
          >
            <Undo2 className="ml-2 h-4 w-4" />
            العودة إلى المشروع
          </Button>
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground">ترجمة الفقرة</h1>
              <p className="text-muted-foreground mt-2">
                مشروع: {project.projectName} | الفقرة رقم {paragraph.position}
              </p>
            </div>
            <Badge variant={translationStatus.variant}>
              {translationStatus.text}
            </Badge>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="translate" className="flex items-center gap-2">
              <Languages className="w-4 h-4" />
              الترجمة
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <History className="w-4 h-4" />
              سجل الترجمة
            </TabsTrigger>
          </TabsList>

          <TabsContent value="translate">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-muted-foreground" />
                    <span>النص الأصلي</span>
                  </CardTitle>
                  <CardDescription>النص الذي تحتاج إلى ترجمته</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted p-4 rounded-md min-h-[200px] flex items-center">
                    <p className="text-lg leading-relaxed whitespace-pre-wrap">
                      {paragraph.originalText}
                    </p>
                  </div>
                </CardContent>
                <CardFooter className="flex flex-wrap gap-2">
                  <Badge variant="secondary">عدد الكلمات: {paragraph.wordCount}</Badge>
                  <Badge variant="outline">اللغة: {project.sourceLanguageName}</Badge>
                </CardFooter>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Languages className="w-5 h-5 text-primary" />
                    <span>النص المترجم</span>
                  </CardTitle>
                  <CardDescription>أدخل الترجمة هنا إلى {targetLanguage}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={translatedText}
                    onChange={(e) => {
                      // إذا لم تكن هناك ترجمة للمستخدم، نقوم بإنشاء واحدة فارغة
                      if (!userTranslation) {
                        setParagraph(prev => {
                          if (!prev) return null;
                          return {
                            ...prev,
                            translations: [
                              ...(prev.translations || []),
                              {
                                translationId: 0, // سيتم تعيينه عند الحفظ
                                assignmentId: 0, // سيتم تعيينه عند الحفظ
                                translatedText: e.target.value,
                                status: 'Draft',
                                createdAt: new Date().toISOString(),
                                updatedAt: new Date().toISOString(),
                                translatorName: `${user.firstName} ${user.lastName}`,
                                targetLanguageName: targetLanguage
                              }
                            ]
                          };
                        });
                      } else {
                        // تحديث الترجمة الحالية
                        setParagraph(prev => {
                          if (!prev) return null;
                          return {
                            ...prev,
                            translations: prev.translations.map(t => 
                              t.translatorName === `${user.firstName} ${user.lastName}`
                                ? { ...t, translatedText: e.target.value }
                                : t
                            )
                          };
                        });
                      }
                    }}
                    placeholder="أدخل الترجمة هنا..."
                    className="min-h-[200px] text-lg"
                    disabled={isApproved}
                  />
                </CardContent>
                <CardFooter className="flex flex-col sm:flex-row justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant={translationStatus.variant}>
                      {translationStatus.text}
                    </Badge>
                    <Badge variant="secondary">
                      عدد الكلمات: {translatedText.trim().split(/\s+/).filter(word => word.length > 0).length}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button 
                      onClick={async () => {
                        const currentText = userTranslation ? userTranslation.translatedText : '';
                        await handleSaveDraft(currentText);
                      }}
                      disabled={saving || isApproved || !translatedText.trim()}
                      variant="outline"
                    >
                      {saving ? (
                        <span className="flex items-center">
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          يتم الحفظ...
                        </span>
                      ) : (
                        <span className="flex items-center">
                          <Save className="mr-2 h-4 w-4" />
                          حفظ كمسودة
                        </span>
                      )}
                    </Button>
                    <Button 
                      onClick={async () => {
                        const currentText = userTranslation ? userTranslation.translatedText : '';
                        await handleSubmitTranslation(currentText);
                      }}
                      disabled={submitting || isApproved || !translatedText.trim()}
                    >
                      {submitting ? (
                        <span className="flex items-center">
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          يتم التسليم...
                        </span>
                      ) : (
                        <span className="flex items-center">
                          <Send className="mr-2 h-4 w-4" />
                          تسليم للمراجعة
                        </span>
                      )}
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            </div>

            {/* رسائل الحالة */}
            {success && (
              <div className="mb-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-200 p-4 rounded-md">
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <p>{success}</p>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-6 bg-destructive/10 border border-destructive text-destructive p-4 rounded-md">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
              </div>
            )}

            {/* نصائح للمترجم */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-muted-foreground" />
                  <span>نصائح للترجمة</span>
                </CardTitle>
                <CardDescription>نصائح لتحسين جودة الترجمة</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  • اقرأ الفقرة الأصلية بالكامل قبل البدء في الترجمة لفهم السياق الكامل.
                </p>
                <p className="text-sm text-muted-foreground">
                  • ركز على نقل المعنى وليس الترجمة الحرفية للكلمات.
                </p>
                <p className="text-sm text-muted-foreground">
                  • استخدم المصطلحات الموحدة المستخدمة في المشروع.
                </p>
                <p className="text-sm text-muted-foreground">
                  • تحقق من جودة الترجمة قبل التسليم (قواعد، إملاء، سلاسة).
                </p>
                <p className="text-sm text-muted-foreground">
                  • تأكد من تطابق عدد الكلمات مع متطلبات المشروع.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history">
            <Card>
              <CardHeader>
                <CardTitle>سجل الترجمة</CardTitle>
                <CardDescription>التاريخ الكامل للترجمات لهذه الفقرة</CardDescription>
              </CardHeader>
              <CardContent>
                {paragraph.translations.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <History className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                    <p>لا يوجد سجل ترجمة لهذه الفقرة حتى الآن</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {paragraph.translations.map((translation, index) => (
                      <div key={translation.translationId} className="border rounded-lg p-4 space-y-3">
                        <div className="flex flex-wrap justify-between items-start gap-2">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium">{translation.translatorName}</h4>
                              <Badge variant={getTranslationStatus([translation]).variant}>
                                {getTranslationStatus([translation]).text}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {translation.targetLanguageName}
                            </p>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            <p>أنشئت: {new Date(translation.createdAt).toLocaleDateString('ar-SA', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}</p>
                            {translation.updatedAt && (
                              <p className="mt-1">محدثة: {new Date(translation.updatedAt).toLocaleDateString('ar-SA', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}</p>
                            )}
                          </div>
                        </div>
                        <div className="bg-muted p-3 rounded-md">
                          <p className="whitespace-pre-wrap">{translation.translatedText}</p>
                        </div>
                        {index < paragraph.translations.length - 1 && (
                          <div className="flex items-center justify-center">
                            <ChevronRight className="w-5 h-5 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* الإجراءات السريعة */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>الإجراءات السريعة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button 
                className="w-full"
                onClick={() => router.push(`/dashboard/translator/projects/${projectId}`)}
              >
                <FileText className="ml-2 h-4 w-4" />
                عرض جميع الفقرات
              </Button>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => router.push('/dashboard/translator/assignments')}
              >
                <FileText className="ml-2 h-4 w-4" />
                مهامي الأخرى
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