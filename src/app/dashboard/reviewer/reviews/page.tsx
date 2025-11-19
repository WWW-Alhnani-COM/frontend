'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Filter, Plus, FileText } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import ReviewsList from '../components/ReviewsList';

interface ReviewAssignment {
  reviewId: number;
  translationId: number;
  projectName: string;
  translatorName: string;
  targetLanguageName: string;
  status: 'Pending' | 'InProgress' | 'Completed';
  assignedAt: string;
  deadline?: string;
  wordCount: number;
  qualityScore?: number;
  isOverdue: boolean;
  paragraphText: string;
  translatedText: string;
}

export default function ReviewsPage() {
  const { user } = useAuth();
  const router = useRouter();
  
  const [reviews, setReviews] = useState<ReviewAssignment[]>([]);
  const [filteredReviews, setFilteredReviews] = useState<ReviewAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [languageFilter, setLanguageFilter] = useState('all');

  const fetchReviews = async () => {
    if (!user?.userId) return;

    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:5296/api/Reviews/reviewer/${user.userId}`
      );

      if (response.ok) {
        const data = await response.json();
        setReviews(data.data || []);
        setFilteredReviews(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [user?.userId]);

  // تطبيق الفلاتر
  useEffect(() => {
    let filtered = reviews;

    // فلترة البحث
    if (searchQuery) {
      filtered = filtered.filter(review =>
        review.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        review.translatorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        review.paragraphText.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // فلترة الحالة
    if (statusFilter !== 'all') {
      filtered = filtered.filter(review => review.status === statusFilter);
    }

    // فلترة اللغة
    if (languageFilter !== 'all') {
      filtered = filtered.filter(review => review.targetLanguageName === languageFilter);
    }

    setFilteredReviews(filtered);
  }, [searchQuery, statusFilter, languageFilter, reviews]);

  // الحصول على اللغات الفريدة
  const uniqueLanguages = [...new Set(reviews.map(review => review.targetLanguageName))];

  if (loading) {
    return (
      <ProtectedRoute allowedTypes={['Reviewer', 'Manager']}>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">جاري تحميل المراجعات...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedTypes={['Reviewer', 'Manager']}>
      <div className="space-y-6 p-6">
        {/* رأس الصفحة */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">جميع المراجعات</h1>
            <p className="text-muted-foreground">
              إدارة وعرض جميع مهام المراجعة
            </p>
          </div>
          
          <Button 
            onClick={() => router.push('/dashboard/reviewer')}
            variant="outline"
            className="flex items-center gap-2"
          >
            العودة للوحة التحكم
          </Button>
        </div>

        {/* أدوات البحث والتصفية */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              {/* شريط البحث */}
              <div className="flex-1 relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="ابحث في المشاريع أو المترجمين أو النص..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10"
                />
              </div>

              {/* فلتر الحالة */}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <Filter className="w-4 h-4 ml-2" />
                  <SelectValue placeholder="حالة المراجعة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الحالات</SelectItem>
                  <SelectItem value="Pending">في الانتظار</SelectItem>
                  <SelectItem value="InProgress">قيد المراجعة</SelectItem>
                  <SelectItem value="Completed">مكتملة</SelectItem>
                </SelectContent>
              </Select>

              {/* فلتر اللغة */}
              <Select value={languageFilter} onValueChange={setLanguageFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="اللغة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع اللغات</SelectItem>
                  {uniqueLanguages.map(language => (
                    <SelectItem key={language} value={language}>
                      {language}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* إحصائيات سريعة */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-amber-50 rounded-lg">
                  <FileText className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">إجمالي المراجعات</p>
                  <p className="text-2xl font-bold">{reviews.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">في الانتظار</p>
                  <p className="text-2xl font-bold">
                    {reviews.filter(r => r.status === 'Pending').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-50 rounded-lg">
                  <FileText className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">مكتملة</p>
                  <p className="text-2xl font-bold">
                    {reviews.filter(r => r.status === 'Completed').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-red-50 rounded-lg">
                  <FileText className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">متأخرة</p>
                  <p className="text-2xl font-bold">
                    {reviews.filter(r => r.isOverdue).length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* قائمة المراجعات */}
        <Card>
          <CardHeader>
            <CardTitle>قائمة المراجعات</CardTitle>
            <CardDescription>
              {filteredReviews.length} مراجعة ({reviews.length} إجمالي)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ReviewsList 
              reviews={filteredReviews}
              emptyMessage="لا توجد مراجعات تطابق معايير البحث"
              onReviewClick={(review) => router.push(`/dashboard/reviewer/reviews/${review.reviewId}`)}
              showDeadline={true}
              showQualityScore={true}
            />
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}