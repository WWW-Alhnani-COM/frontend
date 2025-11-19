import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Clock, CheckCircle, Star, TrendingUp } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface ReviewerStats {
  pendingReviews: number;
  completedReviews: number;
  averageRating: number;
  totalWordsReviewed: number;
  onTimeCompletionRate: number;
  recentActivity: any[];
}

interface ReviewStatsProps {
  stats: ReviewerStats;
}

export default function ReviewStats({ stats }: ReviewStatsProps) {
  const statCards = [
    {
      title: 'في انتظار المراجعة',
      value: stats.pendingReviews,
      icon: Clock,
      description: 'مراجعة معلقة',
      color: 'text-amber-500'
    },
    {
      title: 'مكتملة',
      value: stats.completedReviews,
      icon: CheckCircle,
      description: 'مراجعة منجزة',
      color: 'text-green-500'
    },
    {
      title: 'متوسط التقييم',
      value: stats.averageRating.toFixed(1),
      icon: Star,
      description: 'من 10 نقاط',
      color: 'text-yellow-500'
    },
    {
      title: 'كلمات تمت مراجعتها',
      value: (stats.totalWordsReviewed / 1000).toFixed(1) + 'K',
      icon: FileText,
      description: 'إجمالي الكلمات',
      color: 'text-blue-500'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((stat, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {stat.title}
            </CardTitle>
            <stat.icon className={`h-4 w-4 ${stat.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">
              {stat.description}
            </p>
          </CardContent>
        </Card>
      ))}
      
      {/* شريط التقدم */}
      <Card className="md:col-span-2 lg:col-span-4">
        <CardContent className="pt-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">معدل الإنجاز في الوقت</span>
              <span className="text-sm text-muted-foreground">{stats.onTimeCompletionRate}%</span>
            </div>
            <Progress value={stats.onTimeCompletionRate} className="h-2" />
            <p className="text-xs text-muted-foreground">
              نسبة المراجعات المكتملة قبل الموعد النهائي
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}