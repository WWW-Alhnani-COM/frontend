'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Filter, Download, FileText } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import ReviewsList from '../components/ReviewsList';

interface ReviewAssignment {
  reviewId: number;
  translationId: number;
  projectName: string;
  translatorName: string;
  targetLanguageName: string;
  status: 'Completed';
  assignedAt: string;
  completedAt: string;
  wordCount: number;
  qualityScore: number;
  isOverdue: boolean;
  paragraphText: string;
  translatedText: string;
}

export default function ReviewHistoryPage() {
  const { user } = useAuth();
  const router = useRouter();
  
  const [reviews, setReviews] = useState<ReviewAssignment[]>([]);
  const [filteredReviews, setFilteredReviews] = useState<ReviewAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [qualityFilter, setQualityFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  const fetchReviewHistory = async () => {
    if (!user?.userId) return;

    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:5296/api/Reviews/reviewer/${user.userId}`
      );

      if (response.ok) {
        const data = await response.json();
        const completedReviews = (data.data || []).filter(
          (review: any) => review.status === 'Completed'
        );
        setReviews(completedReviews);
        setFilteredReviews(completedReviews);
      }
    } catch (error) {
      console.error('Error fetching review history:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviewHistory();
  }, [user?.userId]);

  // تطبيق الفلاتر
  useEffect(() => {
    let filtered = reviews;

    // فلترة البحث
    if (searchQuery) {
      filtered = filtered.filter(review =>
        review.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        review.translatorName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // فلترة الجودة
    if (qualityFilter !== 'all') {
      const minScore = parseInt(qualityFilter);
      filtered = filtered.filter(review => review.qualityScore >= minScore);
    }

    // فلترة التاريخ
    if (dateFilter !== 'all') {
      const now = new Date();
      const filterDate = new Date();

      switch (dateFilter) {
        case 'week':
          filterDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          filterDate.setMonth(now.getMonth() - 1);
          break;
        case 'quarter':
          filterDate.setMonth(now.getMonth() - 3);
          break;
      }

      filtered = filtered.filter(review => 
        new Date(review.completedAt) >= filterDate
      );
    }

    setFilteredReviews(filtered);
  }, [searchQuery, qualityFilter, dateFilter, reviews]);

  // تصدير السجل
  const exportHistory = () => {
    const dataToExport = filteredReviews.map(review => ({
      'المشروع': review.projectName,
      'المترجم': review.translatorName,
      'اللغة': review.targetLanguageName,
      'التقييم': review.qualityScore,
      'الكلمات': review.wordCount,
      'تاريخ الإكمال': new Date(review.completedAt).toLocaleDateString('ar-SA')
    }));

    const csv = convertToCSV(dataToExport);
    downloadCSV(csv, 'سجل_المراجعات.csv');
  };

  const convertToCSV = (data: any[]) => {
    if (data.length === 0) return '';
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(row => Object.values(row).map(val => `"${val}"`).join(','));
    return [headers, ...rows].join('\n');
  };

  const downloadCSV = (csv: string, filename: string) => {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">جاري تحميل سجل المراجعات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* رأس الصفحة */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">سجل المراجعات</h1>
          <p className="text-muted-foreground">
            عرض تاريخ المراجعات المكتملة
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button 
            variant="outline"
            onClick={exportHistory}
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            تصدير السجل
          </Button>
          
          <Button 
            onClick={() => router.push('/dashboard/reviewer')}
            variant="outline"
          >
            العودة للوحة التحكم
          </Button>
        </div>
      </div>

      {/* أدوات البحث والتصفية */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* شريط البحث */}
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="ابحث في المشاريع أو المترجمين..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>

            {/* فلتر الجودة */}
            <Select value={qualityFilter} onValueChange={setQualityFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <Filter className="w-4 h-4 ml-2" />
                <SelectValue placeholder="مستوى الجودة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع المستويات</SelectItem>
                <SelectItem value="8">ممتاز (8-10)</SelectItem>
                <SelectItem value="6">جيد (6-7.9)</SelectItem>
                <SelectItem value="4">مقبول (4-5.9)</SelectItem>
                <SelectItem value="1">ضعيف (1-3.9)</SelectItem>
              </SelectContent>
            </Select>

            {/* فلتر التاريخ */}
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="الفترة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الفترات</SelectItem>
                <SelectItem value="week">آخر أسبوع</SelectItem>
                <SelectItem value="month">آخر شهر</SelectItem>
                <SelectItem value="quarter">آخر 3 أشهر</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* إحصائيات السجل */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold">{reviews.length}</div>
              <p className="text-sm text-muted-foreground">إجمالي المراجعات</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold">
                {reviews.length > 0 
                  ? (reviews.reduce((sum, review) => sum + review.qualityScore, 0) / reviews.length).toFixed(1)
                  : '0'
                }
              </div>
              <p className="text-sm text-muted-foreground">متوسط التقييم</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold">
                {reviews.reduce((sum, review) => sum + review.wordCount, 0).toLocaleString()}
              </div>
              <p className="text-sm text-muted-foreground">كلمات تمت مراجعتها</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* قائمة المراجعات */}
      <Card>
        <CardHeader>
          <CardTitle>المراجعات المكتملة</CardTitle>
          <CardDescription>
            {filteredReviews.length} مراجعة مكتملة ({reviews.length} إجمالي)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ReviewsList 
            reviews={filteredReviews}
            emptyMessage="لا توجد مراجعات مكتملة تطابق معايير البحث"
            onReviewClick={(review) => router.push(`/dashboard/reviewer/reviews/${review.reviewId}`)}
            showQualityScore={true}
            showCompletionDate={true}
          />
        </CardContent>
      </Card>
    </div>
  );
}