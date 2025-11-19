// src/components/dashboard/data-entry/RecentActivity.tsx
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { UserPlus, FileText, CheckCircle, AlertCircle } from 'lucide-react';

export function RecentActivity() {
  // بيانات تجريبية - سيتم استبدالها ببيانات حقيقية من API
  const recentActivities = [
    {
      id: 1,
      type: 'assignment',
      message: 'تم تعيين أحمد محمد كمترجم',
      time: '2024-01-08T10:30:00Z',
      user: 'مدخل البيانات'
    },
    {
      id: 2,
      type: 'project',
      message: 'تم إنشاء مشروع جديد "الترجمة الطبية"',
      time: '2024-01-08T09:15:00Z',
      user: 'مدخل البيانات'
    },
    {
      id: 3,
      type: 'completion',
      message: 'اكتمل تقسيم فقرات مشروع الأدب',
      time: '2024-01-07T16:45:00Z',
      user: 'مدخل البيانات'
    }
  ];

  const getActivityIcon = (type: string) => {
    const iconConfig = {
      assignment: UserPlus,
      project: FileText,
      completion: CheckCircle,
      alert: AlertCircle
    };
    
    return iconConfig[type as keyof typeof iconConfig] || FileText;
  };

  const getActivityColor = (type: string) => {
    const colorConfig = {
      assignment: 'text-blue-600',
      project: 'text-green-600',
      completion: 'text-purple-600',
      alert: 'text-amber-600'
    };
    
    return colorConfig[type as keyof typeof colorConfig] || 'text-gray-600';
  };

  const formatTime = (timeString: string) => {
    const time = new Date(timeString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - time.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'منذ قليل';
    if (diffInHours < 24) return `منذ ${diffInHours} ساعة`;
    if (diffInHours < 168) return `منذ ${Math.floor(diffInHours / 24)} يوم`;
    
    return time.toLocaleDateString('ar-SA');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>النشاط الحديث</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {recentActivities.map((activity) => {
          const IconComponent = getActivityIcon(activity.type);
          const iconColor = getActivityColor(activity.type);
          
          return (
            <div key={activity.id} className="flex items-start gap-3">
              <div className={`p-2 rounded-full bg-muted ${iconColor}`}>
                <IconComponent className="w-4 h-4" />
              </div>
              <div className="flex-1 space-y-1">
                <p className="text-sm font-medium">{activity.message}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{activity.user}</span>
                  <span>•</span>
                  <span>{formatTime(activity.time)}</span>
                </div>
              </div>
            </div>
          );
        })}
        
        {recentActivities.length === 0 && (
          <div className="text-center py-4 text-muted-foreground">
            لا يوجد نشاط حديث
          </div>
        )}
      </CardContent>
    </Card>
  );
}