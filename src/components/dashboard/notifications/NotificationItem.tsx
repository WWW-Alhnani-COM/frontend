// src/components/dashboard/notifications/NotificationItem.tsx
'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Trash2, Clock, ExternalLink } from 'lucide-react';

interface Notification {
  notificationId: number;
  userId: number;
  title: string;
  message: string;
  relatedType?: string;
  relatedId?: number;
  isRead: boolean;
  createdAt: string;
}

interface NotificationItemProps {
  notification: Notification;
  onMarkAsRead: (id: number) => void;
  onDelete: (id: number) => void;
  getIcon: (type?: string) => React.ReactNode;
  getColor: (type?: string) => string;
}

export function NotificationItem({ 
  notification, 
  onMarkAsRead, 
  onDelete, 
  getIcon, 
  getColor 
}: NotificationItemProps) {
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'الآن';
    if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
    if (diffHours < 24) return `منذ ${diffHours} ساعة`;
    if (diffDays < 7) return `منذ ${diffDays} يوم`;
    
    return date.toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleAction = () => {
    if (notification.relatedType && notification.relatedId) {
      // التنقل إلى الصفحة ذات الصلة
      switch (notification.relatedType) {
        case 'Assignment':
          window.location.href = `/dashboard/assignments/${notification.relatedId}`;
          break;
        case 'Project':
          window.location.href = `/dashboard/projects/${notification.relatedId}`;
          break;
        case 'Review':
          window.location.href = `/dashboard/reviews/${notification.relatedId}`;
          break;
        default:
          break;
      }
    }
  };

  return (
    <Card className={`
      transition-all duration-200 hover:shadow-md
      ${!notification.isRead ? 'border-l-4 border-l-blue-500 bg-blue-50/50' : ''}
    `}>
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          {/* أيقونة النوع */}
          <div className={`p-2 rounded-lg ${getColor(notification.relatedType)}`}>
            {getIcon(notification.relatedType)}
          </div>

          {/* محتوى الإشعار */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex-1">
                <h4 className={`font-medium ${!notification.isRead ? 'text-foreground' : 'text-muted-foreground'}`}>
                  {notification.title}
                </h4>
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                  {notification.message}
                </p>
              </div>
              
              {!notification.isRead && (
                <Badge variant="default" className="flex-shrink-0">
                  جديد
                </Badge>
              )}
            </div>

            {/* معلومات إضافية وأزرار */}
            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{formatTime(notification.createdAt)}</span>
                </div>
                
                {notification.relatedType && (
                  <Badge variant="outline" className="text-xs">
                    {notification.relatedType}
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-1">
                {notification.relatedType && notification.relatedId && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleAction}
                    className="h-8 text-xs gap-1"
                  >
                    <ExternalLink className="w-3 h-3" />
                    عرض
                  </Button>
                )}
                
                {!notification.isRead && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onMarkAsRead(notification.notificationId)}
                    className="h-8 text-xs gap-1"
                  >
                    <CheckCircle className="w-3 h-3" />
                    مقروء
                  </Button>
                )}
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(notification.notificationId)}
                  className="h-8 text-xs text-destructive hover:text-destructive gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  حذف
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}