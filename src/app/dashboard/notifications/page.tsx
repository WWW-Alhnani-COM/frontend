// // src/app/dashboard/data-entry/notifications/page.tsx
// 'use client';

// import { useState, useEffect, useCallback } from 'react';
// import { 
//   Card, 
//   CardContent, 
//   CardHeader, 
//   CardTitle, 
//   CardDescription 
// } from '@/components/ui/card';
// import { Button } from '@/components/ui/button';
// import { Badge } from '@/components/ui/badge';
// import { Checkbox } from '@/components/ui/checkbox';
// import { 
//   Bell, 
//   CheckCircle2, 
//   AlertCircle, 
//   User, 
//   FileText, 
//   Filter, 
//   Eye,
//   EyeOff,
//   Loader2,
//   ChevronLeft,
//   RefreshCw,
//   ChevronDown,
//   ChevronUp,
//   Trash2,
//   Archive,
//   Clock,
//   ArrowLeft,
//   ArrowRight,
//   MoreVertical,
//   Link,
//   Languages,
//   Settings
// } from 'lucide-react';
// import { useAuth } from '@/context/AuthContext';
// import { useRouter } from 'next/navigation';
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu"
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select"
// import {
//   Tabs,
//   TabsContent,
//   TabsList,
//   TabsTrigger,
// } from "@/components/ui/tabs"
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table"
// import {
//   Pagination,
//   PaginationContent,
//   PaginationItem,
//   PaginationLink,
//   PaginationNext,
//   PaginationPrevious,
// } from "@/components/"

// export default function NotificationsPage() {
//   const { user } = useAuth();
//   const router = useRouter();
//   const [notifications, setNotifications] = useState<any[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [refreshing, setRefreshing] = useState(false);
//   const [activeTab, setActiveTab] = useState('unread');
//   const [notificationFilter, setNotificationFilter] = useState('all');
//   const [dateFilter, setDateFilter] = useState('all');
//   const [selectedNotifications, setSelectedNotifications] = useState<number[]>([]);
//   const [page, setPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [expandedNotifications, setExpandedNotifications] = useState<Record<number, boolean>>({});

//   const fetchNotifications = useCallback(async (tab = activeTab, page = 1) => {
//     if (!user?.userId) return;
    
//     try {
//       setLoading(true);
//       setError(null);
      
//       let url = '';
//       if (tab === 'unread') {
//         url = `/api/notifications/user/${user.userId}/unread?page=${page}&pageSize=10`;
//       } else if (tab === 'read') {
//         url = `/api/notifications/user/${user.userId}/read?page=${page}&pageSize=10`;
//       } else {
//         url = `/api/notifications/user/${user.userId}?page=${page}&pageSize=10`;
//       }
      
//       const response = await fetch(url);
      
//       if (response.status === 401) {
//         localStorage.removeItem('user');
//         router.push('/login?session_expired=true');
//         return;
//       }
      
//       if (!response.ok) {
//         throw new Error('فشل في تحميل الإشعارات');
//       }
      
//       const data = await response.json();
//       setNotifications(data.data.notifications || []);
//       setTotalPages(data.data.totalPages || 1);
      
//     } catch (err: any) {
//       setError(err.message || 'فشل في تحميل الإشعارات');
//     } finally {
//       setLoading(false);
//     }
//   }, [user?.userId, activeTab, router]);

//   useEffect(() => {
//     fetchNotifications(activeTab, page);
//   }, [fetchNotifications, activeTab, page]);

//   const refreshNotifications = async () => {
//     setRefreshing(true);
//     setError(null);
//     try {
//       await fetchNotifications(activeTab, page);
//     } catch (err: any) {
//       setError('فشل في تحديث الإشعارات');
//     } finally {
//       setRefreshing(false);
//     }
//   };

//   const markAsRead = async (notificationId: number, read: boolean) => {
//     try {
//       const response = await fetch(`/api/notifications/${notificationId}/${read ? 'read' : 'unread'}`, {
//         method: 'PATCH',
//       });
      
//       if (!response.ok) {
//         throw new Error(`فشل في ${read ? 'تعليم' : 'إلغاء تعليم'} الإشعار كمقروء`);
//       }
      
//       setNotifications(prev => 
//         prev.map(n => n.notificationId === notificationId ? { ...n, isRead: read } : n)
//       );
      
//       if (read && activeTab === 'unread') {
//         setNotifications(prev => prev.filter(n => n.notificationId !== notificationId));
//       }
      
//     } catch (err: any) {
//       setError(err.message || 'فشل في تحديث حالة الإشعار');
//     }
//   };

//   const markSelectedAsRead = async () => {
//     if (selectedNotifications.length === 0) return;
    
//     try {
//       const response = await fetch(`/api/notifications/user/${user?.userId}/read-selected`, {
//         method: 'PATCH',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ notificationIds: selectedNotifications }),
//       });
      
//       if (!response.ok) {
//         throw new Error('فشل في تعليم الإشعارات المحددة كمقروءة');
//       }
      
//       setNotifications(prev => 
//         prev.map(n => selectedNotifications.includes(n.notificationId) ? { ...n, isRead: true } : n)
//       );
      
//       if (activeTab === 'unread') {
//         setNotifications(prev => prev.filter(n => !selectedNotifications.includes(n.notificationId)));
//       }
      
//       setSelectedNotifications([]);
      
//     } catch (err: any) {
//       setError(err.message || 'فشل في تحديث حالة الإشعارات');
//     }
//   };

//   const markAllAsRead = async () => {
//     if (!user?.userId) return;
    
//     try {
//       const response = await fetch(`/api/notifications/user/${user.userId}/read-all`, {
//         method: 'PATCH',
//       });
      
//       if (!response.ok) {
//         throw new Error('فشل في تعليم جميع الإشعارات كمقروءة');
//       }
      
//       setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      
//       if (activeTab === 'unread') {
//         setNotifications([]);
//       }
      
//     } catch (err: any) {
//       setError(err.message || 'فشل في تحديث حالة الإشعارات');
//     }
//   };

//   const deleteNotification = async (notificationId: number) => {
//     if (!confirm('هل أنت متأكد من حذف هذا الإشعار؟')) return;
    
//     try {
//       const response = await fetch(`/api/notifications/${notificationId}`, {
//         method: 'DELETE',
//       });
      
//       if (!response.ok) {
//         throw new Error('فشل في حذف الإشعار');
//       }
      
//       setNotifications(prev => prev.filter(n => n.notificationId !== notificationId));
      
//     } catch (err: any) {
//       setError(err.message || 'فشل في حذف الإشعار');
//     }
//   };

//   const deleteSelected = async () => {
//     if (selectedNotifications.length === 0 || !confirm('هل أنت متأكد من حذف الإشعارات المحددة؟')) return;
    
//     try {
//       const response = await fetch(`/api/notifications/batch-delete`, {
//         method: 'DELETE',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ notificationIds: selectedNotifications }),
//       });
      
//       if (!response.ok) {
//         throw new Error('فشل في حذف الإشعارات المحددة');
//       }
      
//       setNotifications(prev => prev.filter(n => !selectedNotifications.includes(n.notificationId)));
//       setSelectedNotifications([]);
      
//     } catch (err: any) {
//       setError(err.message || 'فشل في حذف الإشعارات');
//     }
//   };

//   const archiveSelected = async () => {
//     if (selectedNotifications.length === 0 || !confirm('هل أنت متأكد من أرشفة الإشعارات المحددة؟')) return;
    
//     try {
//       const response = await fetch(`/api/notifications/archive`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ notificationIds: selectedNotifications }),
//       });
      
//       if (!response.ok) {
//         throw new Error('فشل في أرشفة الإشعارات المحددة');
//       }
      
//       setNotifications(prev => prev.filter(n => !selectedNotifications.includes(n.notificationId)));
//       setSelectedNotifications([]);
      
//     } catch (err: any) {
//       setError(err.message || 'فشل في أرشفة الإشعارات');
//     }
//   };

//   const getNotificationIcon = (type: string) => {
//     switch (type) {
//       case 'Assignment':
//         return <User className="w-5 h-5 text-blue-500" />;
//       case 'Translation':
//         return <Languages className="w-5 h-5 text-purple-500" />;
//       case 'Review':
//         return <FileText className="w-5 h-5 text-green-500" />;
//       case 'Approval':
//         return <CheckCircle2 className="w-5 h-5 text-yellow-500" />;
//       case 'System':
//         return <Settings className="w-5 h-5 text-gray-500" />;
//       default:
//         return <Bell className="w-5 h-5 text-muted-foreground" />;
//     }
//   };

//   const getNotificationBadge = (type: string) => {
//     switch (type) {
//       case 'Assignment':
//         return <Badge variant="secondary" className="bg-blue-500/10 text-blue-500 border-blue-500/20">مهمة جديدة</Badge>;
//       case 'Translation':
//         return <Badge variant="secondary" className="bg-purple-500/10 text-purple-500 border-purple-500/20">ترجمة</Badge>;
//       case 'Review':
//         return <Badge variant="secondary" className="bg-green-500/10 text-green-500 border-green-500/20">مراجعة</Badge>;
//       case 'Approval':
//         return <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">اعتماد</Badge>;
//       case 'System':
//         return <Badge variant="secondary" className="bg-gray-500/10 text-gray-500 border-gray-500/20">نظام</Badge>;
//       default:
//         return <Badge variant="secondary">{type}</Badge>;
//     }
//   };

//   const toggleNotification = (notificationId: number) => {
//     setExpandedNotifications(prev => ({
//       ...prev,
//       [notificationId]: !prev[notificationId]
//     }));
//   };

//   const toggleSelectNotification = (notificationId: number) => {
//     setSelectedNotifications(prev => 
//       prev.includes(notificationId) 
//         ? prev.filter(id => id !== notificationId)
//         : [...prev, notificationId]
//     );
//   };

//   const selectAll = () => {
//     if (selectedNotifications.length === notifications.length) {
//       setSelectedNotifications([]);
//     } else {
//       setSelectedNotifications(notifications.map(n => n.notificationId));
//     }
//   };

//   const filteredNotifications = notifications.filter(notification => {
//     const matchesType = notificationFilter === 'all' || notification.relatedType === notificationFilter;
//     const matchesDate = dateFilter === 'all' || 
//       (dateFilter === 'today' && new Date(notification.createdAt).toDateString() === new Date().toDateString()) ||
//       (dateFilter === 'week' && new Date(notification.createdAt) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) ||
//       (dateFilter === 'month' && new Date(notification.createdAt) >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
    
//     return matchesType && matchesDate;
//   });

//   return (
//     <div className="space-y-6 p-4 md:p-8">
//       {/* الهيدر */}
//       <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
//         <div>
//           <Button 
//             variant="ghost" 
//             onClick={() => window.history.back()}
//             className="mb-2 gap-2"
//           >
//             <ChevronLeft className="w-4 h-4" />
//             العودة
//           </Button>
//           <h1 className="text-2xl md:text-3xl font-bold">إدارة الإشعارات</h1>
//           <p className="text-muted-foreground mt-1">
//             عرض وتنظيم جميع الإشعارات الخاصة بك
//           </p>
//         </div>
//         <div className="flex gap-2">
//           <Button variant="outline" onClick={refreshNotifications} disabled={refreshing} className="gap-2">
//             {refreshing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
//             تحديث
//           </Button>
//           {activeTab === 'unread' && notifications.length > 0 && (
//             <Button onClick={markAllAsRead} className="gap-2">
//               <CheckCircle2 className="w-4 h-4" />
//               تعليم الكل كمقروء
//             </Button>
//           )}
//         </div>
//       </div>

//       {/* عناصر التحكم */}
//       <Card className="border-border">
//         <CardContent className="pt-6">
//           <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
//             <div className="flex flex-wrap gap-2">
//               <Select value={notificationFilter} onValueChange={setNotificationFilter}>
//                 <SelectTrigger className="w-[180px]">
//                   <SelectValue placeholder="نوع الإشعار" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">جميع الأنواع</SelectItem>
//                   <SelectItem value="Assignment">مهام</SelectItem>
//                   <SelectItem value="Translation">ترجمات</SelectItem>
//                   <SelectItem value="Review">مراجعات</SelectItem>
//                   <SelectItem value="Approval">اعتمادات</SelectItem>
//                   <SelectItem value="System">نظام</SelectItem>
//                 </SelectContent>
//               </Select>
              
//               <Select value={dateFilter} onValueChange={setDateFilter}>
//                 <SelectTrigger className="w-[180px]">
//                   <SelectValue placeholder="وقت الإشعار" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">الكل</SelectItem>
//                   <SelectItem value="today">اليوم</SelectItem>
//                   <SelectItem value="week">هذا الأسبوع</SelectItem>
//                   <SelectItem value="month">هذا الشهر</SelectItem>
//                 </SelectContent>
//               </Select>
              
//               <Button variant="outline" size="icon">
//                 <Filter className="w-4 h-4" />
//               </Button>
//             </div>
            
//             {selectedNotifications.length > 0 && (
//               <div className="flex flex-wrap gap-2">
//                 <DropdownMenu>
//                   <DropdownMenuTrigger asChild>
//                     <Button variant="outline">
//                       <Eye className="w-4 h-4 mr-1" />
//                       الإجراءات ({selectedNotifications.length})
//                     </Button>
//                   </DropdownMenuTrigger>
//                   <DropdownMenuContent align="end">
//                     <DropdownMenuItem onClick={markSelectedAsRead}>
//                       <CheckCircle2 className="w-4 h-4 mr-2 text-green-500" />
//                       تعليم كمقروء
//                     </DropdownMenuItem>
//                     <DropdownMenuItem onClick={archiveSelected}>
//                       <Archive className="w-4 h-4 mr-2 text-blue-500" />
//                       أرشفة
//                     </DropdownMenuItem>
//                     <DropdownMenuItem onClick={deleteSelected} className="text-destructive focus:text-destructive focus:bg-destructive/10">
//                       <Trash2 className="w-4 h-4 mr-2 text-destructive" />
//                       حذف
//                     </DropdownMenuItem>
//                   </DropdownMenuContent>
//                 </DropdownMenu>
                
//                 <Button 
//                   variant="destructive" 
//                   onClick={deleteSelected}
//                   className="gap-2"
//                 >
//                   <Trash2 className="w-4 h-4" />
//                   حذف المحدد
//                 </Button>
//               </div>
//             )}
//           </div>
//         </CardContent>
//       </Card>

//       {/* علامات التبويب */}
//       <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
//         <TabsList className="grid w-full grid-cols-3">
//           <TabsTrigger value="all">الكل</TabsTrigger>
//           <TabsTrigger value="unread">غير مقروء ({notifications.filter(n => !n.isRead).length})</TabsTrigger>
//           <TabsTrigger value="read">مقروء</TabsTrigger>
//         </TabsList>

//         <TabsContent value="all" className="space-y-6">
//           {loading ? (
//             <div className="space-y-4">
//               {[...Array(5)].map((_, i) => (
//                 <div key={i} className="flex items-start gap-4 p-4 bg-card border border-border rounded-lg animate-pulse">
//                   <div className="w-10 h-10 bg-muted rounded-full"></div>
//                   <div className="flex-1 space-y-2">
//                     <div className="h-4 bg-muted rounded w-1/3"></div>
//                     <div className="h-3 bg-muted rounded w-2/3"></div>
//                     <div className="h-3 bg-muted rounded w-1/4"></div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           ) : error ? (
//             <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
//               <AlertCircle className="w-10 h-10 mb-2 text-yellow-500" />
//               <p>{error}</p>
//               <Button variant="outline" className="mt-4" onClick={refreshNotifications}>
//                 إعادة المحاولة
//               </Button>
//             </div>
//           ) : filteredNotifications.length === 0 ? (
//             <div className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
//               <Bell className="w-16 h-16 mb-4 opacity-50" />
//               <h3 className="text-lg font-medium mb-1 text-foreground">لا توجد إشعارات</h3>
//               <p className="mb-4">
//                 {activeTab === 'unread' && 'لا توجد إشعارات غير مقروءة حالياً'}
//                 {activeTab === 'read' && 'لا توجد إشعارات مقروءة حالياً'}
//                 {activeTab === 'all' && 'لا توجد إشعارات حالياً'}
//               </p>
//               <Button onClick={refreshNotifications} className="gap-2">
//                 <RefreshCw className="w-4 h-4" />
//                 تحديث الإشعارات
//               </Button>
//             </div>
//           ) : (
//             <div className="space-y-4">
//               {filteredNotifications.map((notification) => (
//                 <div 
//                   key={notification.notificationId} 
//                   className={`border rounded-lg p-4 bg-card transition-colors ${
//                     !notification.isRead ? 'border-primary/20 bg-primary/5' : 'border-border'
//                   }`}
//                 >
//                   <div className="flex items-start gap-4">
//                     <div className="flex-shrink-0 mt-0.5">
//                       <Checkbox
//                         id={`notification-${notification.notificationId}`}
//                         checked={selectedNotifications.includes(notification.notificationId)}
//                         onCheckedChange={() => toggleSelectNotification(notification.notificationId)}
//                       />
//                     </div>
//                     <div className="flex-1 min-w-0">
//                       <div className="flex items-start justify-between gap-2">
//                         <div className="flex items-start gap-3 flex-1 min-w-0">
//                           <div className="mt-1 p-2 rounded-lg bg-muted/50">
//                             {getNotificationIcon(notification.relatedType)}
//                           </div>
//                           <div className="flex-1 min-w-0">
//                             <div className="flex items-center gap-2 mb-1">
//                               <h3 className={`font-medium line-clamp-1 ${!notification.isRead ? 'text-foreground' : 'text-muted-foreground'}`}>
//                                 {notification.title}
//                               </h3>
//                               {getNotificationBadge(notification.relatedType)}
//                             </div>
//                             <p className={`text-sm mb-2 line-clamp-2 ${!notification.isRead ? 'text-foreground' : 'text-muted-foreground'}`}>
//                               {notification.message}
//                             </p>
//                             <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
//                               <div className="flex items-center gap-1">
//                                 <Clock className="w-3 h-3" />
//                                 {new Date(notification.createdAt).toLocaleDateString('ar-SA', {
//                                   day: 'numeric',
//                                   month: 'short',
//                                   year: 'numeric'
//                                 })} • {new Date(notification.createdAt).toLocaleTimeString('ar-SA', {
//                                   hour: '2-digit',
//                                   minute: '2-digit'
//                                 })}
//                               </div>
//                               {notification.relatedId && (
//                                 <div className="flex items-center gap-1">
//                                   <Link href={getNotificationLink(notification)} className="text-primary hover:underline">
//                                     عرض التفاصيل
//                                   </Link>
//                                 </div>
//                               )}
//                             </div>
//                           </div>
//                         </div>
//                         <div className="flex flex-col items-end gap-1">
//                           <Button 
//                             variant="ghost" 
//                             size="sm" 
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               toggleNotification(notification.notificationId);
//                             }}
//                           >
//                             {expandedNotifications[notification.notificationId] ? (
//                               <ChevronUp className="w-4 h-4" />
//                             ) : (
//                               <ChevronDown className="w-4 h-4" />
//                             )}
//                           </Button>
//                           <DropdownMenu>
//                             <DropdownMenuTrigger asChild>
//                               <Button variant="ghost" size="icon">
//                                 <MoreVertical className="w-4 h-4" />
//                               </Button>
//                             </DropdownMenuTrigger>
//                             <DropdownMenuContent align="end">
//                               {!notification.isRead ? (
//                                 <DropdownMenuItem onClick={(e) => {
//                                   e.stopPropagation();
//                                   markAsRead(notification.notificationId, true);
//                                 }}>
//                                   <CheckCircle2 className="w-4 h-4 mr-2 text-green-500" />
//                                   تعليم كمقروء
//                                 </DropdownMenuItem>
//                               ) : (
//                                 <DropdownMenuItem onClick={(e) => {
//                                   e.stopPropagation();
//                                   markAsRead(notification.notificationId, false);
//                                 }}>
//                                   <EyeOff className="w-4 h-4 mr-2 text-yellow-500" />
//                                   تعليم كغير مقروء
//                                 </DropdownMenuItem>
//                               )}
//                               <DropdownMenuItem onClick={(e) => {
//                                 e.stopPropagation();
//                                 deleteNotification(notification.notificationId);
//                               }} className="text-destructive focus:text-destructive focus:bg-destructive/10">
//                                 <Trash2 className="w-4 h-4 mr-2 text-destructive" />
//                                 حذف
//                               </DropdownMenuItem>
//                             </DropdownMenuContent>
//                           </DropdownMenu>
//                         </div>
//                       </div>
//                       {expandedNotifications[notification.notificationId] && (
//                         <div className="mt-3 p-3 bg-muted/30 rounded-lg border border-border animate-in fade-in">
//                           <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//                             <div>
//                               <p className="text-sm font-medium mb-1">التفاصيل الإضافية:</p>
//                               <p className="text-sm text-muted-foreground">
//                                 {notification.details || 'لا توجد تفاصيل إضافية'}
//                               </p>
//                             </div>
//                             {notification.relatedData && (
//                               <div>
//                                 <p className="text-sm font-medium mb-1">بيانات متعلقة:</p>
//                                 <div className="text-sm text-muted-foreground space-y-1">
//                                   {Object.entries(notification.relatedData).map(([key, value]) => (
//                                     <div key={key} className="flex justify-between">
//                                       <span>{key}:</span>
//                                       <span className="font-medium text-foreground">{String(value)}</span>
//                                     </div>
//                                   ))}
//                                 </div>
//                               </div>
//                             )}
//                           </div>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}

//           {/* التنقل بين الصفحات */}
//           {totalPages > 1 && (
//             <Pagination>
//               <PaginationContent>
//                 <PaginationItem>
//                   <Button 
//                     variant="outline" 
//                     size="icon" 
//                     onClick={() => setPage(prev => Math.max(1, prev - 1))}
//                     disabled={page === 1}
//                   >
//                     <ArrowLeft className="w-4 h-4" />
//                   </Button>
//                 </PaginationItem>
//                 {[...Array(totalPages)].map((_, i) => (
//                   <PaginationItem key={i}>
//                     <Button 
//                       variant={page === i + 1 ? "default" : "outline"} 
//                       onClick={() => setPage(i + 1)}
//                     >
//                       {i + 1}
//                     </Button>
//                   </PaginationItem>
//                 ))}
//                 <PaginationItem>
//                   <Button 
//                     variant="outline" 
//                     size="icon" 
//                     onClick={() => setPage(prev => Math.min(totalPages, prev + 1))}
//                     disabled={page === totalPages}
//                   >
//                     <ArrowRight className="w-4 h-4" />
//                   </Button>
//                 </PaginationItem>
//               </PaginationContent>
//             </Pagination>
//           )}
//         </TabsContent>

//         <TabsContent value="unread" className="space-y-6">
//           {loading ? (
//             <div className="space-y-4">
//               {[...Array(5)].map((_, i) => (
//                 <div key={i} className="flex items-start gap-4 p-4 bg-card border border-border rounded-lg animate-pulse">
//                   <div className="w-10 h-10 bg-muted rounded-full"></div>
//                   <div className="flex-1 space-y-2">
//                     <div className="h-4 bg-muted rounded w-1/3"></div>
//                     <div className="h-3 bg-muted rounded w-2/3"></div>
//                     <div className="h-3 bg-muted rounded w-1/4"></div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           ) : error ? (
//             <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
//               <AlertCircle className="w-10 h-10 mb-2 text-yellow-500" />
//               <p>{error}</p>
//               <Button variant="outline" className="mt-4" onClick={refreshNotifications}>
//                 إعادة المحاولة
//               </Button>
//             </div>
//           ) : filteredNotifications.length === 0 ? (
//             <div className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
//               <Bell className="w-16 h-16 mb-4 opacity-50" />
//               <h3 className="text-lg font-medium mb-1 text-foreground">لا توجد إشعارات غير مقروءة</h3>
//               <p className="mb-4">كل الإشعارات مقروءة حالياً</p>
//               <Button onClick={refreshNotifications} className="gap-2">
//                 <RefreshCw className="w-4 h-4" />
//                 تحديث الإشعارات
//               </Button>
//             </div>
//           ) : (
//             <div className="space-y-4">
//               {filteredNotifications.map((notification) => (
//                 <div 
//                   key={notification.notificationId} 
//                   className="border border-primary/20 bg-primary/5 rounded-lg p-4 transition-colors"
//                 >
//                   <div className="flex items-start gap-4">
//                     <div className="flex-shrink-0 mt-0.5">
//                       <Checkbox
//                         id={`notification-${notification.notificationId}`}
//                         checked={selectedNotifications.includes(notification.notificationId)}
//                         onCheckedChange={() => toggleSelectNotification(notification.notificationId)}
//                       />
//                     </div>
//                     <div className="flex-1 min-w-0">
//                       <div className="flex items-start justify-between gap-2">
//                         <div className="flex items-start gap-3 flex-1 min-w-0">
//                           <div className="mt-1 p-2 rounded-lg bg-muted/50">
//                             {getNotificationIcon(notification.relatedType)}
//                           </div>
//                           <div className="flex-1 min-w-0">
//                             <div className="flex items-center gap-2 mb-1">
//                               <h3 className="font-medium line-clamp-1 text-foreground">
//                                 {notification.title}
//                               </h3>
//                               {getNotificationBadge(notification.relatedType)}
//                             </div>
//                             <p className="text-sm mb-2 line-clamp-2 text-foreground">
//                               {notification.message}
//                             </p>
//                             <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
//                               <div className="flex items-center gap-1">
//                                 <Clock className="w-3 h-3" />
//                                 {new Date(notification.createdAt).toLocaleDateString('ar-SA', {
//                                   day: 'numeric',
//                                   month: 'short',
//                                   year: 'numeric'
//                                 })} • {new Date(notification.createdAt).toLocaleTimeString('ar-SA', {
//                                   hour: '2-digit',
//                                   minute: '2-digit'
//                                 })}
//                               </div>
//                               {notification.relatedId && (
//                                 <div className="flex items-center gap-1">
//                                   <Link href={getNotificationLink(notification)} className="text-primary hover:underline">
//                                     عرض التفاصيل
//                                   </Link>
//                                 </div>
//                               )}
//                             </div>
//                           </div>
//                         </div>
//                         <div className="flex flex-col items-end gap-1">
//                           <Button 
//                             variant="ghost" 
//                             size="sm" 
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               toggleNotification(notification.notificationId);
//                             }}
//                           >
//                             {expandedNotifications[notification.notificationId] ? (
//                               <ChevronUp className="w-4 h-4" />
//                             ) : (
//                               <ChevronDown className="w-4 h-4" />
//                             )}
//                           </Button>
//                           <DropdownMenu>
//                             <DropdownMenuTrigger asChild>
//                               <Button variant="ghost" size="icon">
//                                 <MoreVertical className="w-4 h-4" />
//                               </Button>
//                             </DropdownMenuTrigger>
//                             <DropdownMenuContent align="end">
//                               <DropdownMenuItem onClick={(e) => {
//                                 e.stopPropagation();
//                                 markAsRead(notification.notificationId, true);
//                               }}>
//                                 <CheckCircle2 className="w-4 h-4 mr-2 text-green-500" />
//                                 تعليم كمقروء
//                               </DropdownMenuItem>
//                               <DropdownMenuItem onClick={(e) => {
//                                 e.stopPropagation();
//                                 deleteNotification(notification.notificationId);
//                               }} className="text-destructive focus:text-destructive focus:bg-destructive/10">
//                                 <Trash2 className="w-4 h-4 mr-2 text-destructive" />
//                                 حذف
//                               </DropdownMenuItem>
//                             </DropdownMenuContent>
//                           </DropdownMenu>
//                         </div>
//                       </div>
//                       {expandedNotifications[notification.notificationId] && (
//                         <div className="mt-3 p-3 bg-muted/30 rounded-lg border border-border animate-in fade-in">
//                           <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//                             <div>
//                               <p className="text-sm font-medium mb-1">التفاصيل الإضافية:</p>
//                               <p className="text-sm text-muted-foreground">
//                                 {notification.details || 'لا توجد تفاصيل إضافية'}
//                               </p>
//                             </div>
//                             {notification.relatedData && (
//                               <div>
//                                 <p className="text-sm font-medium mb-1">بيانات متعلقة:</p>
//                                 <div className="text-sm text-muted-foreground space-y-1">
//                                   {Object.entries(notification.relatedData).map(([key, value]) => (
//                                     <div key={key} className="flex justify-between">
//                                       <span>{key}:</span>
//                                       <span className="font-medium text-foreground">{String(value)}</span>
//                                     </div>
//                                   ))}
//                                 </div>
//                               </div>
//                             )}
//                           </div>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}

//           {/* التنقل بين الصفحات */}
//           {totalPages > 1 && (
//             <Pagination>
//               <PaginationContent>
//                 <PaginationItem>
//                   <Button 
//                     variant="outline" 
//                     size="icon" 
//                     onClick={() => setPage(prev => Math.max(1, prev - 1))}
//                     disabled={page === 1}
//                   >
//                     <ArrowLeft className="w-4 h-4" />
//                   </Button>
//                 </PaginationItem>
//                 {[...Array(totalPages)].map((_, i) => (
//                   <PaginationItem key={i}>
//                     <Button 
//                       variant={page === i + 1 ? "default" : "outline"} 
//                       onClick={() => setPage(i + 1)}
//                     >
//                       {i + 1}
//                     </Button>
//                   </PaginationItem>
//                 ))}
//                 <PaginationItem>
//                   <Button 
//                     variant="outline" 
//                     size="icon" 
//                     onClick={() => setPage(prev => Math.min(totalPages, prev + 1))}
//                     disabled={page === totalPages}
//                   >
//                     <ArrowRight className="w-4 h-4" />
//                   </Button>
//                 </PaginationItem>
//               </PaginationContent>
//             </Pagination>
//           )}
//         </TabsContent>

//         <TabsContent value="read" className="space-y-6">
//           {loading ? (
//             <div className="space-y-4">
//               {[...Array(5)].map((_, i) => (
//                 <div key={i} className="flex items-start gap-4 p-4 bg-card border border-border rounded-lg animate-pulse">
//                   <div className="w-10 h-10 bg-muted rounded-full"></div>
//                   <div className="flex-1 space-y-2">
//                     <div className="h-4 bg-muted rounded w-1/3"></div>
//                     <div className="h-3 bg-muted rounded w-2/3"></div>
//                     <div className="h-3 bg-muted rounded w-1/4"></div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           ) : error ? (
//             <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
//               <AlertCircle className="w-10 h-10 mb-2 text-yellow-500" />
//               <p>{error}</p>
//               <Button variant="outline" className="mt-4" onClick={refreshNotifications}>
//                 إعادة المحاولة
//               </Button>
//             </div>
//           ) : filteredNotifications.length === 0 ? (
//             <div className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
//               <Bell className="w-16 h-16 mb-4 opacity-50" />
//               <h3 className="text-lg font-medium mb-1 text-foreground">لا توجد إشعارات مقروءة</h3>
//               <p className="mb-4">لم يتم قراءة أي إشعارات بعد</p>
//               <Button onClick={refreshNotifications} className="gap-2">
//                 <RefreshCw className="w-4 h-4" />
//                 تحديث الإشعارات
//               </Button>
//             </div>
//           ) : (
//             <div className="space-y-4">
//               {filteredNotifications.map((notification) => (
//                 <div 
//                   key={notification.notificationId} 
//                   className="border border-border rounded-lg p-4 bg-card transition-colors"
//                 >
//                   <div className="flex items-start gap-4">
//                     <div className="flex-shrink-0 mt-0.5">
//                       <Checkbox
//                         id={`notification-${notification.notificationId}`}
//                         checked={selectedNotifications.includes(notification.notificationId)}
//                         onCheckedChange={() => toggleSelectNotification(notification.notificationId)}
//                       />
//                     </div>
//                     <div className="flex-1 min-w-0">
//                       <div className="flex items-start justify-between gap-2">
//                         <div className="flex items-start gap-3 flex-1 min-w-0">
//                           <div className="mt-1 p-2 rounded-lg bg-muted/50">
//                             {getNotificationIcon(notification.relatedType)}
//                           </div>
//                           <div className="flex-1 min-w-0">
//                             <div className="flex items-center gap-2 mb-1">
//                               <h3 className="font-medium line-clamp-1 text-muted-foreground">
//                                 {notification.title}
//                               </h3>
//                               {getNotificationBadge(notification.relatedType)}
//                             </div>
//                             <p className="text-sm mb-2 line-clamp-2 text-muted-foreground">
//                               {notification.message}
//                             </p>
//                             <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
//                               <div className="flex items-center gap-1">
//                                 <Clock className="w-3 h-3" />
//                                 {new Date(notification.createdAt).toLocaleDateString('ar-SA', {
//                                   day: 'numeric',
//                                   month: 'short',
//                                   year: 'numeric'
//                                 })} • {new Date(notification.createdAt).toLocaleTimeString('ar-SA', {
//                                   hour: '2-digit',
//                                   minute: '2-digit'
//                                 })}
//                               </div>
//                               {notification.relatedId && (
//                                 <div className="flex items-center gap-1">
//                                   <Link href={getNotificationLink(notification)} className="text-primary hover:underline">
//                                     عرض التفاصيل
//                                   </Link>
//                                 </div>
//                               )}
//                             </div>
//                           </div>
//                         </div>
//                         <div className="flex flex-col items-end gap-1">
//                           <Button 
//                             variant="ghost" 
//                             size="sm" 
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               toggleNotification(notification.notificationId);
//                             }}
//                           >
//                             {expandedNotifications[notification.notificationId] ? (
//                               <ChevronUp className="w-4 h-4" />
//                             ) : (
//                               <ChevronDown className="w-4 h-4" />
//                             )}
//                           </Button>
//                           <DropdownMenu>
//                             <DropdownMenuTrigger asChild>
//                               <Button variant="ghost" size="icon">
//                                 <MoreVertical className="w-4 h-4" />
//                               </Button>
//                             </DropdownMenuTrigger>
//                             <DropdownMenuContent align="end">
//                               <DropdownMenuItem onClick={(e) => {
//                                 e.stopPropagation();
//                                 markAsRead(notification.notificationId, false);
//                               }}>
//                                 <EyeOff className="w-4 h-4 mr-2 text-yellow-500" />
//                                 تعليم كغير مقروء
//                               </DropdownMenuItem>
//                               <DropdownMenuItem onClick={(e) => {
//                                 e.stopPropagation();
//                                 deleteNotification(notification.notificationId);
//                               }} className="text-destructive focus:text-destructive focus:bg-destructive/10">
//                                 <Trash2 className="w-4 h-4 mr-2 text-destructive" />
//                                 حذف
//                               </DropdownMenuItem>
//                             </DropdownMenuContent>
//                           </DropdownMenu>
//                         </div>
//                       </div>
//                       {expandedNotifications[notification.notificationId] && (
//                         <div className="mt-3 p-3 bg-muted/30 rounded-lg border border-border animate-in fade-in">
//                           <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//                             <div>
//                               <p className="text-sm font-medium mb-1">التفاصيل الإضافية:</p>
//                               <p className="text-sm text-muted-foreground">
//                                 {notification.details || 'لا توجد تفاصيل إضافية'}
//                               </p>
//                             </div>
//                             {notification.relatedData && (
//                               <div>
//                                 <p className="text-sm font-medium mb-1">بيانات متعلقة:</p>
//                                 <div className="text-sm text-muted-foreground space-y-1">
//                                   {Object.entries(notification.relatedData).map(([key, value]) => (
//                                     <div key={key} className="flex justify-between">
//                                       <span>{key}:</span>
//                                       <span className="font-medium text-foreground">{String(value)}</span>
//                                     </div>
//                                   ))}
//                                 </div>
//                               </div>
//                             )}
//                           </div>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}

//           {/* التنقل بين الصفحات */}
//           {totalPages > 1 && (
//             <Pagination>
//               <PaginationContent>
//                 <PaginationItem>
//                   <Button 
//                     variant="outline" 
//                     size="icon" 
//                     onClick={() => setPage(prev => Math.max(1, prev - 1))}
//                     disabled={page === 1}
//                   >
//                     <ArrowLeft className="w-4 h-4" />
//                   </Button>
//                 </PaginationItem>
//                 {[...Array(totalPages)].map((_, i) => (
//                   <PaginationItem key={i}>
//                     <Button 
//                       variant={page === i + 1 ? "default" : "outline"} 
//                       onClick={() => setPage(i + 1)}
//                     >
//                       {i + 1}
//                     </Button>
//                   </PaginationItem>
//                 ))}
//                 <PaginationItem>
//                   <Button 
//                     variant="outline" 
//                     size="icon" 
//                     onClick={() => setPage(prev => Math.min(totalPages, prev + 1))}
//                     disabled={page === totalPages}
//                   >
//                     <ArrowRight className="w-4 h-4" />
//                   </Button>
//                 </PaginationItem>
//               </PaginationContent>
//             </Pagination>
//           )}
//         </TabsContent>
//       </Tabs>

//       {/* الإحصائيات السريعة */}
//       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//         <StatCard 
//           title="الإشعارات غير المقروءة" 
//           value={notifications.filter(n => !n.isRead).length} 
//           icon={<Bell className="w-5 h-5 text-blue-500" />}
//           description="الإشعارات التي لم تقرأ بعد"
//         />
//         <StatCard 
//           title="إشعارات اليوم" 
//           value={notifications.filter(n => 
//             new Date(n.createdAt).toDateString() === new Date().toDateString()
//           ).length} 
//           icon={<Clock className="w-5 h-5 text-purple-500" />}
//           description="الإشعارات المستلمة اليوم"
//         />
//         <StatCard 
//           title="مهمات جديدة" 
//           value={notifications.filter(n => n.relatedType === 'Assignment' && !n.isRead).length} 
//           icon={<User className="w-5 h-5 text-green-500" />}
//           description="مهام جديدة بانتظارك"
//         />
//         <StatCard 
//           title="مراجعات بانتظارك" 
//           value={notifications.filter(n => n.relatedType === 'Review' && !n.isRead).length} 
//           icon={<FileText className="w-5 h-5 text-yellow-500" />}
//           description="ترجمات بحاجة لمراجعتك"
//         />
//       </div>
//     </div>
//   );
// }

// // دالة مساعدة للحصول على رابط الإشعار
// function getNotificationLink(notification: any): string {
//   switch (notification.relatedType) {
//     case 'Assignment':
//       return `/dashboard/assignments/${notification.relatedId}`;
//     case 'Translation':
//       return `/dashboard/translations/${notification.relatedId}`;
//     case 'Review':
//       return `/dashboard/reviews/${notification.relatedId}`;
//     case 'Approval':
//       return `/dashboard/approvals/${notification.relatedId}`;
//     case 'Project':
//       return `/dashboard/projects/${notification.relatedId}`;
//     default:
//       return '/dashboard/notifications';
//   }
// }

// // مكون فرعي للبطاقات الإحصائية
// function StatCard({ title, value, icon, description }: { 
//   title: string; 
//   value: number; 
//   icon: React.ReactNode; 
//   description: string;
// }) {
//   return (
//     <Card className="border-border hover:shadow-md transition-shadow">
//       <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//         <CardTitle className="text-sm font-medium text-foreground">{title}</CardTitle>
//         <div className="text-muted-foreground">
//           {icon}
//         </div>
//       </CardHeader>
//       <CardContent>
//         <div className="text-2xl font-bold text-foreground">{value}</div>
//         <p className="text-xs text-muted-foreground mt-1">{description}</p>
//       </CardContent>
//     </Card>
//   );
// }