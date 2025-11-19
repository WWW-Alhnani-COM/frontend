// src/components/dashboard/notifications/NotificationsList.tsx
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, CheckCircle, Trash2, Clock, FileText, Users, Settings, AlertTriangle } from 'lucide-react';
import { NotificationItem } from './NotificationItem';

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

interface NotificationsListProps {
  notifications: Notification[];
  onNotificationsChange: (notifications: Notification[]) => void;
}

export function NotificationsList({ notifications, onNotificationsChange }: NotificationsListProps) {
  //标记为已读
  const markAsRead = async (notificationId: number) => {
    try {
      // في الواقع، ستحتاج لاستدعاء API لتحديث الإشعار
      const response = await fetch(`http://localhost:5296/api/Notifications/${notificationId}/read`, {
        method: 'PATCH',
      });

      if (response.ok) {
        const updatedNotifications = notifications.map(notification =>
          notification.notificationId === notificationId
            ? { ...notification, isRead: true }
            : notification
        );
        onNotificationsChange(updatedNotifications);
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
      // Fallback: update locally
      const updatedNotifications = notifications.map(notification =>
        notification.notificationId === notificationId
          ? { ...notification, isRead: true }
          : notification
      );
      onNotificationsChange(updatedNotifications);
    }
  };

  // حذف إشعار
  const deleteNotification = async (notificationId: number) => {
    try {
      // في الواقع، ستحتاج لاستدعاء API لحذف الإشعار
      const response = await fetch(`http://localhost:5296/api/Notifications/${notificationId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        const updatedNotifications = notifications.filter(
          notification => notification.notificationId !== notificationId
        );
        onNotificationsChange(updatedNotifications);
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
      // Fallback: delete locally
      const updatedNotifications = notifications.filter(
        notification => notification.notificationId !== notificationId
      );
      onNotificationsChange(updatedNotifications);
    }
  };

  // الحصول على أيقونة حسب النوع
  const getNotificationIcon = (type?: string) => {
    switch (type) {
      case 'Assignment':
        return <FileText className="w-4 h-4" />;
      case 'Review':
        return <CheckCircle className="w-4 h-4" />;
      case 'Project':
        return <Users className="w-4 h-4" />;
      case 'System':
        return <Settings className="w-4 h-4" />;
      default:
        return <Bell className="w-4 h-4" />;
    }
  };

  // الحصول على لون حسب النوع
  const getNotificationColor = (type?: string) => {
    switch (type) {
      case 'Assignment':
        return 'text-blue-600 bg-blue-50';
      case 'Review':
        return 'text-green-600 bg-green-50';
      case 'Project':
        return 'text-purple-600 bg-purple-50';
      case 'System':
        return 'text-amber-600 bg-amber-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  if (notifications.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Bell className="w-16 h-16 text-muted-foreground/50 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">لا توجد إشعارات</h3>
          <p className="text-muted-foreground mb-6">
            {notifications.length === 0 ? 
              'جميع الإشعارات محدثة، سيظهر هنا الإشعارات الجديدة' : 
              'لا توجد إشعارات تطابق معايير البحث'
            }
          </p>
          <div className="flex gap-2 justify-center">
            <Button variant="outline">
              تحديث الصفحة
            </Button>
            <Button>
              إعدادات الإشعارات
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {notifications.map((notification) => (
        <NotificationItem
          key={notification.notificationId}
          notification={notification}
          onMarkAsRead={markAsRead}
          onDelete={deleteNotification}
          getIcon={getNotificationIcon}
          getColor={getNotificationColor}
        />
      ))}
    </div>
  );
}