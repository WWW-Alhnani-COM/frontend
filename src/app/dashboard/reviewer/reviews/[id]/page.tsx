// src/app/dashboard/reviewer/reviews/[id]/page.tsx
'use client';

import { useState, useEffect, } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, CheckCircle, XCircle, Loader2, ArrowLeft, FileText } from "lucide-react";
import Link from 'next/link';

// --- Interfaces based on API documentation (Pasted_Text_1763508275090.txt) ---
// Assuming ReviewResponseDto structure from the schema
interface ReviewResponseDto {
  reviewId: number;
  translationId: number;
  originalText: string;
  translatedText: string;
  reviewerAssignmentId: number;
  reviewerName: string;
  reviewedText?: string; // Text after review/editing
  changesMade?: string; // Suggested changes
  qualityScore?: number; // Score 1-10
  comments?: string; // Reviewer's comments
  status: 'Pending' | 'Completed' | 'Approved' | 'Rejected';
  assignedAt: string; // ISO date string
  completedAt?: string; // ISO date string, optional
  projectName?: string; // Might need to fetch separately
  translatorName?: string; // Might need to fetch separately
  targetLanguageName?: string; // Might need to fetch separately
}

// Assuming TranslationResponseDto structure (partial)
interface TranslationResponseDto {
  translationId: number;
  paragraphId: number;
  originalText: string;
  translatedText: string;
  status: 'Draft' | 'Submitted' | 'InReview' | 'Approved' | 'Rejected';
  // ... other fields
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
  timestamp?: string;
}

// --- Helper functions ---
const formatDate = (dateString: string) => {
  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(dateString).toLocaleDateString('ar-EG', options);
};

const getReviewStatusBadgeVariant = (status: string) => {
  switch (status.toLowerCase()) {
    case 'pending':
      return 'outline'; // Default or custom color for pending
    case 'completed':
      return 'secondary'; // Or default for completed
    case 'approved':
      return 'secondary'; // Success variant
    case 'rejected':
      return 'destructive'; // Error variant for rejected
    default:
      return 'outline';
  }
};

const getReviewStatusIcon = (status: string) => {
  switch (status.toLowerCase()) {
    case 'pending':
      return <AlertCircle className="w-4 h-4" />;
    case 'completed':
    case 'approved':
      return <CheckCircle className="w-4 h-4" />;
    case 'rejected':
      return <XCircle className="w-4 h-4" />;
    default:
      return <AlertCircle className="w-4 h-4" />;
  }
};

export default function ReviewDetailPage() {
  const { id } = useParams(); // Extract reviewId from URL params
  const router = useRouter();
  const [review, setReview] = useState<ReviewResponseDto | null>(null);
  const [translation, setTranslation] = useState<TranslationResponseDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [reviewedText, setReviewedText] = useState('');
  const [comments, setComments] = useState('');
  const [qualityScore, setQualityScore] = useState<number | ''>('');
  const [changesMade, setChangesMade] = useState('');

  // Fetch review detail
  useEffect(() => {
    if (!id) {
      setError('معرف المراجعة غير متوفر.');
      setLoading(false);
      return;
    }

    const fetchReview = async () => {
      try {
        const response = await fetch(`http://localhost:5296/api/Reviews/${id}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const result: ApiResponse<ReviewResponseDto> = await response.json();
        if (result.success && result.data) {
          setReview(result.data);
          // Initialize form fields with existing data
          setReviewedText(result.data.reviewedText || '');
          setComments(result.data.comments || '');
          setQualityScore(result.data.qualityScore || '');
          setChangesMade(result.data.changesMade || '');
        } else {
          throw new Error(result.message || 'فشل في جلب بيانات المراجعة.');
        }
      } catch (err: any) {
        console.error('Error fetching review:', err);
        setError(err.message || 'حدث خطأ غير متوقع أثناء جلب بيانات المراجعة.');
      } finally {
        setLoading(false);
      }
    };

    // Also fetch translation details if needed for display
    const fetchTranslation = async () => {
      if (review?.translationId) {
        try {
          const response = await fetch(`http://localhost:5296/api/Translations/${review.translationId}`);
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          const result: ApiResponse<TranslationResponseDto> = await response.json();
          if (result.success && result.data) {
            setTranslation(result.data);
          } else {
            console.warn('Failed to fetch translation details:', result.message);
            // Continue without translation details
          }
        } catch (err: any) {
          console.warn('Error fetching translation:', err);
          // Continue without translation details
        }
      }
    };

    fetchReview();
    // Note: We're calling fetchTranslation here but it depends on review being loaded.
    // A better approach would be to call it inside the review fetch success block,
    // but since we want to load both in parallel, we'll rely on the useEffect dependency.
    // For simplicity in this example, we'll just ensure it runs after review is set.
    // fetchTranslation(); // This will run on first render, but review might not be set yet.

    // Better approach: Run fetchTranslation after review is loaded
    if (review) {
      fetchTranslation();
    }
  }, [id, review]); // Dependency array includes review to trigger translation fetch

  // When review is loaded, fetch translation details
  useEffect(() => {
    if (review?.translationId) {
      const fetchTranslation = async () => {
        try {
          const response = await fetch(`http://localhost:5296/api/Translations/${review.translationId}`);
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          const result: ApiResponse<TranslationResponseDto> = await response.json();
          if (result.success && result.data) {
            setTranslation(result.data);
          } else {
            console.warn('Failed to fetch translation details:', result.message);
          }
        } catch (err: any) {
          console.warn('Error fetching translation:', err);
        }
      };

      fetchTranslation();
    }
  }, [review?.translationId]); // Only fetch when translationId changes or review loads


  // Handle saving review changes (PUT)
  const handleSave = async () => {
    if (!review || review.status !== 'Pending') {
      setError('لا يمكن تعديل المراجعة لأنها ليست في حالة معلقة.');
      return;
    }

    setSaving(true);
    setError(null);
    setSaveSuccess(false);

    try {
      const payload = {
        reviewedText: reviewedText || undefined,
        comments: comments || undefined,
        qualityScore: qualityScore !== '' ? Number(qualityScore) : undefined,
        changesMade: changesMade || undefined,
        // Note: We don't send status here as it should be updated via /submit
      };

      // Remove undefined values to avoid sending nulls
      const cleanPayload = Object.fromEntries(
        Object.entries(payload).filter(([_, v]) => v !== undefined)
      );

      const response = await fetch(`http://localhost:5296/api/Reviews/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cleanPayload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'خطأ في الخادم' }));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const result: ApiResponse<ReviewResponseDto> = await response.json();
      if (result.success && result.data) {
        setReview(result.data);
        setSaveSuccess(true);
        // Optionally update local state with new data
        // setReviewedText(result.data.reviewedText || '');
        // setComments(result.data.comments || '');
        // setQualityScore(result.data.qualityScore || '');
        // setChangesMade(result.data.changesMade || '');
      } else {
        throw new Error(result.message || 'فشل في حفظ المراجعة.');
      }
    } catch (err: any) {
      console.error('Error saving review:', err);
      setError(err.message || 'حدث خطأ أثناء حفظ المراجعة.');
    } finally {
      setSaving(false);
    }
  };

  // Handle submitting the review (PATCH to /submit)
  const handleSubmit = async () => {
    if (!review || review.status !== 'Pending') {
      setError('لا يمكن تقديم المراجعة لأنها ليست في حالة معلقة.');
      return;
    }

    setSaving(true);
    setError(null);
    setSaveSuccess(false);

    try {
      // First, save any unsaved changes
      await handleSave();

      // Then submit the review
      const submitResponse = await fetch(`http://localhost:5296/api/Reviews/${id}/submit`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        // No body needed, just the action
      });

      if (!submitResponse.ok) {
        const errorData = await submitResponse.json().catch(() => ({ message: 'خطأ في الخادم' }));
        throw new Error(errorData.message || `HTTP error! status: ${submitResponse.status}`);
      }

      const submitResult: ApiResponse<ReviewResponseDto> = await submitResponse.json();
      if (submitResult.success && submitResult.data) {
        setReview(submitResult.data);
        setSaveSuccess(true);
        // Redirect to the list page after successful submission
        setTimeout(() => {
          router.push('/dashboard/reviewer');
        }, 2000); // Delay before redirect
      } else {
        throw new Error(submitResult.message || 'فشل في تقديم المراجعة.');
      }
    } catch (err: any) {
      console.error('Error submitting review:', err);
      setError(err.message || 'حدث خطأ أثناء تقديم المراجعة.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-6 px-4 md:px-6 flex items-center justify-center h-64">
        <div className="flex flex-col items-center">
          <Loader2 className="h-8 w-8 animate-spin mb-2" />
          <p>جاري تحميل تفاصيل المراجعة...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-6 px-4 md:px-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <div className="mt-4">
          <Button asChild>
            <Link href="/dashboard/reviewer">
              <ArrowLeft className="mr-2 h-4 w-4" />
              العودة إلى قائمة المراجعات
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!review) {
    return (
      <div className="container mx-auto py-6 px-4 md:px-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>لم يتم العثور على مراجعة بمعرف {id}.</AlertDescription>
        </Alert>
        <div className="mt-4">
          <Button asChild>
            <Link href="/dashboard/reviewer">
              <ArrowLeft className="mr-2 h-4 w-4" />
              العودة إلى قائمة المراجعات
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  // Ensure required fields are present
  const projectName = review.projectName || 'غير محدد';
  const translatorName = review.translatorName || 'غير محدد';
  const targetLanguageName = review.targetLanguageName || 'غير محدد';

  return (
    <div className="container mx-auto py-6 px-4 md:px-6">
      <div className="mb-6">
        <Button asChild variant="ghost" className="mb-4">
          <Link href="/dashboard/reviewer">
            <ArrowLeft className="mr-2 h-4 w-4" />
            العودة إلى قائمة المراجعات
          </Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">تفاصيل المراجعة</h1>
        <p className="text-muted-foreground">
          مراجعة الترجمة للمشروع "{projectName}".
        </p>
      </div>

      {/* Status Alert */}
      {saveSuccess && (
        <Alert className="mb-6">
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            تم حفظ المراجعة بنجاح!
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Review Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              تفاصيل المراجعة
            </CardTitle>
            <CardDescription>
              معلومات المراجعة والترجمة
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted-foreground">المشروع</p>
                <p className="font-medium">{projectName}</p>
              </div>
              <Badge variant={getReviewStatusBadgeVariant(review.status)}>
                <div className="flex items-center gap-1">
                  {getReviewStatusIcon(review.status)}
                  {review.status}
                </div>
              </Badge>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">المترجم</p>
              <p className="font-medium">{translatorName}</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">اللغة</p>
              <p className="font-medium">{targetLanguageName}</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">تاريخ التعيين</p>
              <p className="font-medium">{formatDate(review.assignedAt)}</p>
            </div>

            {review.completedAt && (
              <div>
                <p className="text-sm text-muted-foreground">تاريخ الإكمال</p>
                <p className="font-medium">{formatDate(review.completedAt)}</p>
              </div>
            )}

            <div>
              <Label htmlFor="qualityScore">تقييم الجودة (1-10)</Label>
              <Input
                id="qualityScore"
                type="number"
                min="1"
                max="10"
                value={qualityScore}
                onChange={(e) => setQualityScore(e.target.value ? Number(e.target.value) : '')}
                disabled={review.status !== 'Pending'}
                className="w-20"
              />
            </div>

            <div>
              <Label htmlFor="comments">تعليقات المراجعة</Label>
              <Textarea
                id="comments"
                placeholder="أدخل تعليقاتك حول الترجمة..."
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                disabled={review.status !== 'Pending'}
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Right Column - Original & Translated Text */}
        <div className="space-y-6">
          {/* Original Text */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                النص الأصلي
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{review.originalText}</p>
            </CardContent>
          </Card>

          {/* Translated Text */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                الترجمة المقدمة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{review.translatedText}</p>
            </CardContent>
          </Card>

          {/* Reviewed Text */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                الترجمة المُراجعة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="أدخل النص المُراجع (إذا كان هناك تعديلات)..."
                value={reviewedText}
                onChange={(e) => setReviewedText(e.target.value)}
                disabled={review.status !== 'Pending'}
                rows={4}
              />
            </CardContent>
          </Card>

          {/* Changes Made */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                التعديلات المقترحة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="أدخل التعديلات المقترحة..."
                value={changesMade}
                onChange={(e) => setChangesMade(e.target.value)}
                disabled={review.status !== 'Pending'}
                rows={3}
              />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-8 flex flex-wrap gap-3">
        <Button
          onClick={handleSave}
          disabled={review.status !== 'Pending' || saving}
          variant="default"
        >
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              جاري الحفظ...
            </>
          ) : (
            'حفظ التغييرات'
          )}
        </Button>

        <Button
          onClick={handleSubmit}
          disabled={review.status !== 'Pending' || saving}
          variant="default"
        >
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              جاري التقديم...
            </>
          ) : (
            'تقديم المراجعة'
          )}
        </Button>

        <Button asChild variant="outline">
          <Link href="/dashboard/reviewer">
            إلغاء
          </Link>
        </Button>
      </div>
    </div>
  );
}