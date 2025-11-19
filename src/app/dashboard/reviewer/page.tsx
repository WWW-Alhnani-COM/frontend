// src/app/dashboard/reviewer/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, FileText, Clock, CheckCircle, Ban, RotateCcw } from "lucide-react";
import Link from 'next/link';
import { Button } from "@/components/ui/button";

// --- Interfaces based on API documentation (Pasted_Text_1763508275090.txt) ---
interface ReviewResponseDto {
  reviewId: number;
  translationId: number;
  // ... other fields like originalText, translatedText, reviewerName, etc.
  status: ReviewStatus; // Pending, Completed, etc. (from UpdateReviewDto)
  assignedAt: string; // ISO date string
  completedAt?: string; // ISO date string, optional
  // Add fields to link back to project/user for display
  projectName?: string; // Might need to fetch separately or have in API response
  translatorName?: string; // Might need to fetch separately or have in API response
  targetLanguageName?: string; // Might need to fetch separately or have in API response
}

// Assuming ReviewStatus from UpdateReviewDto: Pending, Completed, Approved, Rejected
type ReviewStatus = 'Pending' | 'Completed' | 'Approved' | 'Rejected';

// Assuming TranslationStatus from TranslationResponseDto: Draft, Submitted, InReview, Approved, Rejected
type TranslationStatus = 'Draft' | 'Submitted' | 'InReview' | 'Approved' | 'Rejected';

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
  timestamp?: string;
}

// --- Helper functions ---
const formatDate = (dateString: string) => {
  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('ar-EG', options);
};

const getReviewStatusBadgeVariant = (status: ReviewStatus) => {
  switch (status.toLowerCase()) {
    case 'pending':
      return 'outline'; // Default or custom color for pending
    case 'completed':
      return 'secondary'; // Or default for completed
    case 'approved':
      return 'secondary'; // Or a success variant if available
    case 'rejected':
      return 'destructive'; // Error variant for rejected
    default:
      return 'outline';
  }
};

const getReviewStatusIcon = (status: ReviewStatus) => {
  switch (status.toLowerCase()) {
    case 'pending':
      return <Clock className="w-4 h-4" />;
    case 'completed':
    case 'approved':
      return <CheckCircle className="w-4 h-4" />;
    case 'rejected':
      return <Ban className="w-4 h-4" />;
    default:
      return <AlertCircle className="w-4 h-4" />;
  }
};

// Placeholder for TranslationStatus badge (might be needed if showing translation status alongside review status)
const getTranslationStatusBadgeVariant = (status: TranslationStatus) => {
  switch (status.toLowerCase()) {
    case 'submitted':
      return 'default';
    case 'inreview':
      return 'default'; // Or a different variant
    case 'approved':
      return 'secondary';
    case 'rejected':
      return 'destructive';
    default:
      return 'outline';
  }
};

export default function ReviewerDashboardPage() {
  const [reviews, setReviews] = useState<ReviewResponseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<{ userId: number; userType: string; firstName: string } | null>(null);

  // دالة جلب المهام (مُحسّنة باستخدام useCallback)
  const fetchReviews = useCallback(async () => {
    if (!user?.userId) return;

    try {
      // Use GET /api/Reviews with query params for reviewer and status
      // This endpoint might need to be adjusted based on actual backend implementation
      const response = await fetch(`http://localhost:5296/api/Reviews?reviewerId=${user.userId}&status=Pending`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result: ApiResponse<ReviewResponseDto[]> = await response.json();
      if (result.success && result.data) {
        setReviews(result.data);
      } else {
        throw new Error(result.message || 'Failed to fetch reviews data.');
      }
    } catch (err: any) {
      console.error('Error fetching reviews:', err);
      setError(err.message || 'An unexpected error occurred while fetching reviews.');
    }
  }, [user?.userId]);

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
    if (user?.userId) {
      fetchReviews().finally(() => setLoading(false));
    } else {
      setLoading(false); // Stop loading if no user
    }
  }, [user?.userId, fetchReviews]);

  // --- تحديث دوري ---
  useEffect(() => {
    if (!user?.userId) return; // لا تبدأ التحديث إذا لم يكن المستخدم مسجلاً

    const interval = setInterval(() => {
      // لا نعيد التحميل إذا كانت البيانات قيد التحميل بالفعل لتجنب التزامن
      if (!loading) {
          fetchReviews();
      }
    }, 30000); // تحديث كل 30 ثانية

    return () => clearInterval(interval); // تنظيف عند مغادرة المكون
  }, [user?.userId, fetchReviews, loading]); // Include loading to prevent fetching if already loading


  // Calculate stats (based on all fetched reviews for the user)
  const pendingCount = reviews.filter(r => r.status === 'Pending').length;
  const completedCount = reviews.filter(r => r.status === 'Completed' || r.status === 'Approved' || r.status === 'Rejected').length;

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

  // دالة يدوية لتحديث البيانات
  const handleRefresh = async () => {
    setLoading(true);
    setError(null); // مسح الخطأ عند التحديث
    await fetchReviews();
    setLoading(false);
  };

  return (
    <div className="container mx-auto py-6 px-4 md:px-6">
      <div className="mb-6 flex justify-between items-center"> {/* تعديل الهيدر لاحتواء زر التحديث */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">مرحباً، {user.firstName || 'مراجع'}</h1>
          <p className="text-muted-foreground">
            هذه لوحة تحكم المراجع. يمكنك متابعة مهام المراجعة الخاصة بك هنا.
          </p>
        </div>
        {/* زر التحديث */}
        <Button variant="outline" size="sm" onClick={handleRefresh} disabled={loading}>
          <RotateCcw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'جاري التحديث...' : 'تحديث'}
        </Button>
      </div>

      {/* Quick Stats Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {[...Array(2)].map((_, index) => (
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
              <CardTitle className="text-2xl font-bold">{pendingCount}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>المهام المكتملة</CardDescription>
              <CardTitle className="text-2xl font-bold">{completedCount}</CardTitle>
            </CardHeader>
          </Card>
          {/* Add a total card if needed */}
          {/* <Card>
            <CardHeader className="pb-2">
              <CardDescription>إجمالي المهام</CardDescription>
              <CardTitle className="text-2xl font-bold">{reviews.length}</CardTitle>
            </CardHeader>
          </Card> */}
        </div>
      )}

      {/* Reviews List Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            مهام المراجعة
          </CardTitle>
          <CardDescription>قائمة المهام المُسندة لك للمراجعة.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, idx) => (
                <Skeleton key={idx} className="h-16 w-full" />
              ))}
            </div>
          ) : error ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : reviews.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">لا توجد مهام مراجعة مُسندة لك حالياً.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>المشروع</TableHead>
                  <TableHead>المترجم</TableHead>
                  <TableHead>اللغة</TableHead>
                  {/* <TableHead>حالة الترجمة</TableHead>  */}
                  <TableHead>حالة المراجعة</TableHead>
                  <TableHead>التحديث</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reviews.map((review) => (
                  <TableRow key={review.reviewId}>
                    <TableCell className="font-medium">{review.projectName || 'N/A'}</TableCell>
                    <TableCell>{review.translatorName || 'N/A'}</TableCell>
                    <TableCell>{review.targetLanguageName || 'N/A'}</TableCell>
                    {/* <TableCell>
                      <Badge variant={getTranslationStatusBadgeVariant(translation.status)}>
                        {translation.status}
                      </Badge>
                    </TableCell> */}
                    <TableCell>
                      <Badge variant={getReviewStatusBadgeVariant(review.status)}>
                        <div className="flex items-center gap-1">
                          {getReviewStatusIcon(review.status)}
                          {review.status}
                        </div>
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDate(review.assignedAt)}</TableCell> {/* Or completedAt if available and review is done */}
                    <TableCell>
                      {/* Link to review interface (to be created later) */}
                      <Link href={`/dashboard/reviewer/reviews/${review.reviewId}`}>
                        <Button variant="outline" size="sm">
                          مراجعة الترجمة
                        </Button>
                      </Link>
                    </TableCell>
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