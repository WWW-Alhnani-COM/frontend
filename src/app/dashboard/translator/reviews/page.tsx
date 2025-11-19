// src/app/dashboard/translator/reviews/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, FileText, Ban, Search, Filter, ChevronDown, ChevronUp, CheckCircle } from "lucide-react"; // Added CheckCircle
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// --- Interfaces based on API documentation ---
interface ReviewResponseDto {
  reviewId: number;
  translationId: number;
  originalText: string;
  translatedText: string;
  reviewerAssignmentId: number;
  reviewerName: string;
  reviewedText: string;
  changesMade?: string;
  qualityScore?: number;
  comments?: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  // ... other fields if needed
}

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
  status: string;
  assignedAt: string;
  deadline?: string;
  completedAt?: string;
  isOverdue: boolean;
  translationCount: number;
  reviewCount: number;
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
    case 'completed':
      return 'secondary';
    case 'approved':
      return 'default'; // Changed from 'success' to 'default' to match shadcn/ui
    case 'rejected':
      return 'destructive';
    default:
      return 'outline';
  }
};

const getStatusIcon = (status: string) => {
  switch (status.toLowerCase()) {
    case 'pending':
      return <FileText className="w-4 h-4" />;
    case 'completed':
      return <CheckCircle className="w-4 h-4" />;
    case 'approved':
      return <CheckCircle className="w-4 h-4" />;
    case 'rejected':
      return <Ban className="w-4 h-4" />;
    default:
      return <AlertCircle className="w-4 h-4" />;
  }
};

export default function TranslatorReviewsPage() {
  const [reviews, setReviews] = useState<ReviewResponseDto[]>([]);
  const [filteredReviews, setFilteredReviews] = useState<ReviewResponseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<{ userId: number; userType: string; firstName: string } | null>(null);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortField, setSortField] = useState<'createdAt' | 'updatedAt'>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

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
        // Fetch Reviews for Translator user
        // Using the endpoint to get reviews assigned to the user
        const reviewsResponse = await fetch(`http://localhost:5296/api/Reviews/reviewer/${user.userId}`);
        if (!reviewsResponse.ok) {
          throw new Error(`HTTP error! status: ${reviewsResponse.status}`);
        }
        const reviewsResult: ApiResponse<ReviewResponseDto[]> = await reviewsResponse.json();
        if (reviewsResult.success && reviewsResult.data) {
          setReviews(reviewsResult.data);
          setFilteredReviews(reviewsResult.data);
        } else {
          throw new Error(reviewsResult.message || 'Failed to fetch reviews.');
        }

      } catch (err: any) {
        console.error('Error fetching translator reviews ', err);
        setError(err.message || 'An unexpected error occurred while fetching reviews data.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.userId]);

  // Apply filters and sorting whenever filters or reviews change
  useEffect(() => {
    let result = [...reviews];

    // Apply status filter
    if (statusFilter !== 'all') {
      result = result.filter(review => review.status.toLowerCase() === statusFilter.toLowerCase());
    }

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(review => 
        review.originalText.toLowerCase().includes(query) ||
        review.translatedText.toLowerCase().includes(query) ||
        review.reviewedText.toLowerCase().includes(query) ||
        review.comments?.toLowerCase().includes(query)
      );
    }

    // Apply sorting
    result.sort((a, b) => {
      const dateA = a[sortField] ? new Date(a[sortField]).getTime() : 0; // Fixed: Check for undefined
      const dateB = b[sortField] ? new Date(b[sortField]).getTime() : 0; // Fixed: Check for undefined
      return sortDirection === 'asc' ? dateA - dateB : dateB - dateA;
    });

    setFilteredReviews(result);
  }, [reviews, statusFilter, searchQuery, sortField, sortDirection]);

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

  // Get counts for stats
  const pendingReviews = reviews.filter(r => r.status === 'Pending').length;
  const completedReviews = reviews.filter(r => r.status === 'Completed').length;
  const approvedReviews = reviews.filter(r => r.status === 'Approved').length;
  const rejectedReviews = reviews.filter(r => r.status === 'Rejected').length;

  return (
    <div className="container mx-auto py-6 px-4 md:px-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">المراجعات</h1>
        <p className="text-muted-foreground">
          المراجعات التي تم تقديمها لك أو التي قمت بها.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>المراجعات المعلقة</CardDescription>
            <CardTitle className="text-2xl font-bold">{pendingReviews}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>المراجعات المكتملة</CardDescription>
            <CardTitle className="text-2xl font-bold">{completedReviews}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>المراجعات الموافقة</CardDescription>
            <CardTitle className="text-2xl font-bold">{approvedReviews}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>المراجعات المرفوضة</CardDescription>
            <CardTitle className="text-2xl font-bold">{rejectedReviews}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            تصفية وبحث
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="بحث في المراجعات..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
            />
          </div>
          
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border rounded-md px-3 py-2 text-sm"
            >
              <option value="all">جميع الحالات</option>
              <option value="Pending">معلقة</option>
              <option value="Completed">مكتملة</option>
              <option value="Approved">موافقة</option>
              <option value="Rejected">مرفوضة</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Reviews Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>المراجعات</span>
            <Button variant="outline" size="sm">
              <ChevronDown className="w-4 h-4 mr-1" />
              ترتيب حسب
              <select
                value={sortField}
                onChange={(e) => setSortField(e.target.value as any)}
                className="ml-2 bg-transparent border-none outline-none"
              >
                <option value="createdAt">تاريخ الإنشاء</option>
                <option value="updatedAt">آخر تحديث</option>
              </select>
              {sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />}
            </Button>
          </CardTitle>
          <CardDescription>
            المراجعات التي تم تقديمها لك أو التي قمت بها.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, idx) => (
                <Skeleton key={idx} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredReviews.length === 0 ? (
            <div className="text-center py-8">
              <Alert variant="default">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  لا توجد مراجعات متاحة.
                </AlertDescription>
              </Alert>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>النص الأصلي</TableHead>
                  <TableHead>الترجمة</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>المراجع</TableHead>
                  <TableHead>الإدخال</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReviews.map((review) => (
                  <TableRow key={review.reviewId}>
                    <TableCell className="max-w-xs truncate">
                      {review.originalText.substring(0, 100)}...
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {review.translatedText.substring(0, 100)}...
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(review.status)}>
                        <div className="flex items-center gap-1">
                          {getStatusIcon(review.status)}
                          {review.status}
                        </div>
                      </Badge>
                    </TableCell>
                    <TableCell>{review.reviewerName}</TableCell>
                    <TableCell>{formatDate(review.createdAt)}</TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/translator/reviews/${review.reviewId}`}>
                          عرض التفاصيل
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
    </div>
  );
}