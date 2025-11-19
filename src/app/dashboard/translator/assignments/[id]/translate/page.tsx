// src/app/dashboard/translator/assignments/[id]/translate/page.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, FileText, Clock, CheckCircle, Ban, ArrowLeft, Save, Send, Edit3, Copy, Download, Upload, RefreshCw, ClipboardList } from "lucide-react";
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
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

export default function TranslatorTranslationPage() {
  const { id } = useParams(); // Extract assignmentId from URL params
  const router = useRouter();
  const [assignment, setAssignment] = useState<AssignmentResponseDto | null>(null);
  const [project, setProject] = useState<ProjectResponseDto | null>(null);
  const [paragraphs, setParagraphs] = useState<ParagraphResponseDto[]>([]);
  const [currentParagraphIndex, setCurrentParagraphIndex] = useState(0);
  const [translations, setTranslations] = useState<Record<number, TranslationResponseDto>>({}); // paragraphId -> Translation
  const [currentTranslation, setCurrentTranslation] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<{ userId: number; userType: string; firstName: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Refs for scroll positioning
  const paragraphRef = useRef<HTMLDivElement>(null);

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
        setIsLoading(true);
        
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

        // Fetch Paragraphs for this project
        if (assignmentResult.data?.projectId) {
          const paragraphsResponse = await fetch(`http://localhost:5296/api/Paragraphs/project/${assignmentResult.data.projectId}`);
          if (!paragraphsResponse.ok) {
            console.warn(`Failed to fetch paragraphs: ${paragraphsResponse.status}`);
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
        console.error('Error fetching translation data ', err);
        setError(err.message || 'An unexpected error occurred while fetching translation data.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user?.userId, id]); // Dependency on userId and id to refetch when needed

  // Load initial translation for current paragraph
  useEffect(() => {
    if (paragraphs.length > 0 && currentParagraphIndex < paragraphs.length) {
      const currentParagraph = paragraphs[currentParagraphIndex];
      
      // Try to load existing translation
      const existingTranslation = translations[currentParagraph.paragraphId];
      if (existingTranslation && existingTranslation.translatedText) {
        setCurrentTranslation(existingTranslation.translatedText);
      } else {
        // If no translation exists, start with empty text
        setCurrentTranslation('');
      }
    }
  }, [currentParagraphIndex, paragraphs, translations]);

  // Scroll to paragraph when index changes
  useEffect(() => {
    if (paragraphRef.current) {
      paragraphRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [currentParagraphIndex]);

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

  if (isLoading) {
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

  // Get current paragraph
  const currentParagraph = paragraphs[currentParagraphIndex];

  // Get translation for current paragraph
  const currentTranslationObj = translations[currentParagraph?.paragraphId || 0];

  // Calculate progress
  const totalParagraphs = paragraphs.length;
  const completedParagraphs = Object.keys(translations).length;
  const progressPercentage = totalParagraphs > 0 ? Math.round((completedParagraphs / totalParagraphs) * 100) : 0;

  // Handle saving draft
  const handleSaveDraft = async () => {
    if (!currentParagraph || !currentTranslation) return;

    setIsSaving(true);
    setSaveSuccess(false);
    setError(null);

    try {
      // Check if translation already exists
      let translationId = null;
      if (currentTranslationObj && currentTranslationObj.translationId) {
        translationId = currentTranslationObj.translationId;
      }

      let response;
      if (translationId) {
        // Update existing translation
        response = await fetch(`http://localhost:5296/api/Translations/${translationId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            paragraphId: currentParagraph.paragraphId,
            assignmentId: assignment.assignmentId,
            translatedText: currentTranslation,
            status: 'Draft' // Set status to Draft
          })
        });
      } else {
        // Create new translation
        response = await fetch(`http://localhost:5296/api/Translations`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            paragraphId: currentParagraph.paragraphId,
            assignmentId: assignment.assignmentId,
            translatedText: currentTranslation,
            status: 'Draft' // Set status to Draft
          })
        });
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'خطأ في الخادم' }));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const result: ApiResponse<TranslationResponseDto> = await response.json();
      if (result.success && result.data) {
        // Update translations state
        setTranslations(prev => ({
          ...prev,
          [currentParagraph.paragraphId]: result.data!
        }));
        setSaveSuccess(true);
        // Reset success message after delay
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        throw new Error(result.message || 'فشل في حفظ المسودة.');
      }
    } catch (err: any) {
      console.error('Error saving draft:', err);
      setError(err.message || 'حدث خطأ أثناء حفظ المسودة.');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle submitting translation
  // ... (الكود السابق)

  // Handle submitting translation
  const handleSubmitTranslation = async () => {
    if (!currentParagraph || !currentTranslation) return;

    setIsSubmitting(true);
    setSubmitSuccess(false);
    setError(null);

    try {
      // Check if translation already exists
      let translationId = null;
      if (currentTranslationObj && currentTranslationObj.translationId) {
        translationId = currentTranslationObj.translationId;
      }

      let response;
      if (translationId) {
        // Update existing translation
        response = await fetch(`http://localhost:5296/api/Translations/${translationId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            paragraphId: currentParagraph.paragraphId,
            assignmentId: assignment.assignmentId,
            translatedText: currentTranslation,
            status: 'Submitted' // Set status to Submitted
          })
        });
      } else {
        // Create new translation
        response = await fetch(`http://localhost:5296/api/Translations`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            paragraphId: currentParagraph.paragraphId,
            assignmentId: assignment.assignmentId,
            translatedText: currentTranslation,
            status: 'Submitted' // Set status to Submitted
          })
        });
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'خطأ في الخادم' }));
        // Check if the error is about duplicate translation
        if (errorData.message && errorData.message.includes('موجودة مسبقاً')) {
          // Handle duplicate translation error gracefully
          setError('هذه الترجمة موجودة بالفعل في النظام.');
          // Optionally, you can still navigate to drafts or assignments
          // For now, we'll just show the error
          return;
        }
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const result: ApiResponse<TranslationResponseDto> = await response.json();
      if (result.success && result.data) {
        // Update translations state
        setTranslations(prev => ({
          ...prev,
          [currentParagraph.paragraphId]: result.data!
        }));
        setSubmitSuccess(true);
        // Reset success message after delay
        setTimeout(() => setSubmitSuccess(false), 3000);
        
        // If we've submitted the last paragraph, update assignment status
        // This is a simplified example - in real app you might want to check if all are done
        if (currentParagraphIndex === paragraphs.length - 1) {
          console.log('All paragraphs submitted for this assignment.');
          // Optionally, redirect to assignments page after final submission
          // router.push(`/dashboard/translator/assignments/${assignment.assignmentId}`);
        }
      } else {
        throw new Error(result.message || 'فشل في تقديم الترجمة.');
      }
    } catch (err: any) {
      console.error('Error submitting translation:', err);
      // Check if it's the duplicate error from earlier
      if (err.message && err.message.includes('موجودة مسبقاً')) {
        setError('هذه الترجمة موجودة بالفعل في النظام.');
      } else {
        setError(err.message || 'حدث خطأ أثناء تقديم الترجمة.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

// ... (الكود التالي)
  // Navigation functions
  const goToPreviousParagraph = () => {
    if (currentParagraphIndex > 0) {
      setCurrentParagraphIndex(currentParagraphIndex - 1);
    }
  };

  const goToNextParagraph = () => {
    if (currentParagraphIndex < paragraphs.length - 1) {
      setCurrentParagraphIndex(currentParagraphIndex + 1);
    }
  };

  // Handle text change
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCurrentTranslation(e.target.value);
  };

  // Handle refresh (re-fetch data)
  const handleRefresh = () => {
    if (!user?.userId || !id) return;
    // Simple reload by re-fetching
    window.location.reload();
  };

  return (
    <div className="container mx-auto py-6 px-4 md:px-6">
      <div className="mb-6">
        <Button asChild variant="ghost" className="mb-4">
          <Link href={`/dashboard/translator/assignments/${assignment.assignmentId}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            العودة إلى تفاصيل المهمة
          </Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">واجهة الترجمة</h1>
        <p className="text-muted-foreground">
          ترجمة الفقرة الحالية.
        </p>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm mb-1">
          <span>التقدم: {progressPercentage}%</span>
          <span>{completedParagraphs} / {totalParagraphs} فقرة</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-blue-500 rounded-full transition-all duration-300 ease-in-out" 
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Project & Assignment Info */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              معلومات المهمة
            </CardTitle>
            <CardDescription>
              تفاصيل المشروع والمهام
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">اسم المشروع</p>
              <p className="font-medium">{assignment.projectName}</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">اللغة المستهدفة</p>
              <p className="font-medium">{assignment.targetLanguageName}</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">حالة المهمة</p>
              <Badge variant={getStatusBadgeVariant(assignment.status)}>
                <div className="flex items-center gap-1">
                  {getStatusIcon(assignment.status)}
                  {assignment.status}
                </div>
              </Badge>
            </div>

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

            <div>
              <p className="text-sm text-muted-foreground">معلومات التقدم</p>
              <p className="font-medium">
                {assignment.translationCount}/{assignment.reviewCount} فقرة مترجمة
              </p>
            </div>

            <div className="pt-2">
              <h3 className="font-medium mb-2">الإجراءات</h3>
              <div className="space-y-2">
                <Button 
                  onClick={handleSaveDraft} 
                  disabled={isSaving || !currentTranslation}
                  variant="outline" 
                  className="w-full"
                >
                  {isSaving ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      جاري الحفظ...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      حفظ المسودة
                    </>
                  )}
                </Button>
                
                <Button 
                  onClick={handleSubmitTranslation} 
                  disabled={isSubmitting || !currentTranslation}
                  variant="default" 
                  className="w-full"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      جاري التقديم...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      تقديم للتدقيق
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Middle Column - Translation Editor */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>الترجمة</span>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={handleRefresh}
                >
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>
            </CardTitle>
            <CardDescription>
              ترجمة الفقرة الحالية
            </CardDescription>
          </CardHeader>
          <CardContent>
            {saveSuccess && (
              <Alert className="mb-4">
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  تم حفظ المسودة بنجاح!
                </AlertDescription>
              </Alert>
            )}
            
            {submitSuccess && (
              <Alert className="mb-4">
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  تم تقديم الترجمة بنجاح!
                </AlertDescription>
              </Alert>
            )}

            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {error}
                </AlertDescription>
              </Alert>
            )}

            {currentParagraph ? (
              <div className="space-y-6">
                <div ref={paragraphRef}>
                  <div className="mb-4">
                    <h3 className="text-lg font-medium mb-2">الفقرة #{currentParagraph.position}</h3>
                    <p className="text-sm text-muted-foreground mb-2">عدد الكلمات: {currentParagraph.wordCount}</p>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="whitespace-pre-wrap">{currentParagraph.originalText}</p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-2">
                      الترجمة (اللغة: {assignment.targetLanguageName})
                    </label>
                    <Textarea
                      placeholder="اكتب ترجمتك هنا..."
                      value={currentTranslation}
                      onChange={handleTextChange}
                      rows={8}
                      className="font-mono"
                    />
                  </div>

                  <div className="flex justify-between">
                    <Button 
                      onClick={goToPreviousParagraph}
                      disabled={currentParagraphIndex === 0}
                      variant="outline"
                    >
                      السابق
                    </Button>
                    
                    <div className="flex gap-2">
                      <Button 
                        onClick={handleSaveDraft} 
                        disabled={isSaving || !currentTranslation}
                        variant="outline"
                      >
                        {isSaving ? (
                          <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Save className="mr-2 h-4 w-4" />
                        )}
                        حفظ المسودة
                      </Button>
                      
                      <Button 
                        onClick={handleSubmitTranslation} 
                        disabled={isSubmitting || !currentTranslation}
                        variant="default"
                      >
                        {isSubmitting ? (
                          <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="mr-2 h-4 w-4" />
                        )}
                        تقديم للتدقيق
                      </Button>
                    </div>
                    
                    <Button 
                      onClick={goToNextParagraph}
                      disabled={currentParagraphIndex === paragraphs.length - 1}
                      variant="outline"
                    >
                      التالي
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Alert variant="default">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    لا توجد فقرات متاحة للترجمة في هذا المشروع.
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Paragraph Navigation */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5" />
            تصفح الفقرات
          </CardTitle>
          <CardDescription>
            انتقل بين الفقرات في المشروع
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {paragraphs.map((paragraph, index) => (
              <Button
                key={paragraph.paragraphId}
                variant={index === currentParagraphIndex ? "default" : "outline"}
                size="sm"
                onClick={() => setCurrentParagraphIndex(index)}
                className={index === currentParagraphIndex ? "bg-blue-500 text-white hover:bg-blue-600" : ""}
              >
                الفقرة {paragraph.position}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}