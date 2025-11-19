import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, CheckCircle, AlertTriangle, Star, FileText } from 'lucide-react';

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

interface ReviewsListProps {
  reviews: ReviewAssignment[];
  emptyMessage: string;
  onReviewClick: (review: ReviewAssignment) => void;
  showQualityScore?: boolean;
  showDeadline?: boolean;
  showCompletionDate?: boolean;
}

export default function ReviewsList({
  reviews,
  emptyMessage,
  onReviewClick,
  showQualityScore = false,
  showDeadline = false,
  showCompletionDate = false
}: ReviewsListProps) {
  const getStatusBadge = (review: ReviewAssignment) => {
    const statusConfig = {
      Pending: { variant: 'outline' as const, label: 'في الانتظار', icon: Clock },
      InProgress: { variant: 'secondary' as const, label: 'قيد المراجعة', icon: FileText },
      Completed: { variant: 'default' as const, label: 'مكتملة', icon: CheckCircle }
    };

    const config = statusConfig[review.status];
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA');
  };

  if (reviews.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <FileText className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">لا توجد مراجعات</h3>
          <p className="text-muted-foreground text-center mt-2">
            {emptyMessage}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <Card key={review.reviewId} className="cursor-pointer hover:bg-muted/50 transition-colors">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-3 flex-wrap">
                  <h3 className="font-semibold text-lg">{review.projectName}</h3>
                  {getStatusBadge(review)}
                  
                  {review.isOverdue && (
                    <Badge variant="destructive" className="flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3" />
                      متأخرة
                    </Badge>
                  )}

                  {showQualityScore && review.qualityScore && (
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <Star className="h-3 w-3" />
                      {review.qualityScore}/10
                    </Badge>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <span>المترجم:</span>
                    <span className="font-medium">{review.translatorName}</span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <span>اللغة:</span>
                    <span className="font-medium">{review.targetLanguageName}</span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <span>الكلمات:</span>
                    <span className="font-medium">{review.wordCount}</span>
                  </div>

                  {showDeadline && review.deadline && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>الموعد: {formatDate(review.deadline)}</span>
                    </div>
                  )}

                  {showCompletionDate && (
                    <div className="flex items-center gap-1">
                      <CheckCircle className="h-4 w-4" />
                      <span>تمت: {formatDate(review.assignedAt)}</span>
                    </div>
                  )}
                </div>

                {/* معاينة النص */}
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    <strong>النص الأصلي:</strong> {review.paragraphText}
                  </p>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    <strong>الترجمة:</strong> {review.translatedText}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => onReviewClick(review)}
                  variant={review.status === 'Completed' ? 'outline' : 'default'}
                >
                  {review.status === 'Completed' ? 'عرض التفاصيل' : 'بدء المراجعة'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}