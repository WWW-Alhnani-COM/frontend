'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { 
  Home, 
  FileText, 
  Languages, 
  CheckCircle, 
  Users, 
  BarChart2, 
  Settings,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Bell,
  User
} from "lucide-react";
import Image from 'next/image';
import Link from 'next/link';

interface SidebarProps {
  userType: string;
}

export function Sidebar({ userType }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const pathname = usePathname();
  const router = useRouter();

  // للتأكد من أن الكود يعمل في جانب العميل فقط
  useEffect(() => {
    setMounted(true);
    
    // جلب عدد الإشعارات غير المقروءة
    const fetchUnreadNotifications = async () => {
      const user = localStorage.getItem('user');
      if (!user) return;
      
      try {
        const userData = JSON.parse(user);
        const response = await fetch(`http://localhost:5296/api/notifications/user/${userData.userId}/unread`, {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          setUnreadNotifications(data.data?.length || 0);
        }
      } catch (error) {
        console.warn('Failed to fetch unread notifications:', error);
      }
    };
    
    fetchUnreadNotifications();
    
    // تحديث حالة الطي من localStorage
    const savedCollapseState = localStorage.getItem('sidebarCollapsed');
    if (savedCollapseState) {
      setIsCollapsed(JSON.parse(savedCollapseState));
    }
  }, []);

  // حفظ حالة الطي في localStorage
  useEffect(() => {
    if (mounted) {
      localStorage.setItem('sidebarCollapsed', JSON.stringify(isCollapsed));
    }
  }, [isCollapsed, mounted]);

  // تحديد العناصر بناءً على نوع المستخدم
  const getNavigationItems = () => {
    const baseItems = [
      { 
        title: isCollapsed ? '' : 'الرئيسية', 
        href: '/dashboard', 
        icon: Home,
        active: pathname === '/dashboard'
      },
      { 
        title: isCollapsed ? '' : 'المشاريع', 
        href: '/dashboard/projects', 
        icon: FileText,
        active: pathname.startsWith('/dashboard/projects')
      },
      { 
        title: isCollapsed ? '' : 'الإشعارات', 
        href: '/dashboard/notifications', 
        icon: Bell,
        badge: unreadNotifications > 0 ? unreadNotifications.toString() : null,
        active: pathname.startsWith('/dashboard/notifications')
      },
    ];

    // عناصر خاصة بالمترجم
    if (userType === 'Translator') {
      return [
        ...baseItems,
        { 
          title: isCollapsed ? '' : 'مهامي', 
          href: '/dashboard/assignments', 
          icon: Languages,
          active: pathname.startsWith('/dashboard/assignments')
        },
        { 
          title: isCollapsed ? '' : 'الترجمات', 
          href: '/dashboard/translations', 
          icon: MessageSquare,
          active: pathname.startsWith('/dashboard/translations')
        },
      ];
    }
    
    // عناصر خاصة بالمراجع
    if (userType === 'Reviewer') {
      return [
        ...baseItems,
        { 
          title: isCollapsed ? '' : 'المراجعات', 
          href: '/dashboard/reviews', 
          icon: CheckCircle,
          active: pathname.startsWith('/dashboard/reviews')
        },
      ];
    }
    
    // عناصر خاصة بالمشرف
    if (userType === 'Supervisor') {
      return [
        ...baseItems,
        { 
          title: isCollapsed ? '' : 'الفريق', 
          href: '/dashboard/team', 
          icon: Users,
          active: pathname.startsWith('/dashboard/team')
        },
        { 
          title: isCollapsed ? '' : 'المراجعات', 
          href: '/dashboard/reviews', 
          icon: CheckCircle,
          active: pathname.startsWith('/dashboard/reviews')
        },
      ];
    }
    
    // عناصر خاصة بالمدير
    if (userType === 'Manager') {
      return [
        ...baseItems,
        { 
          title: isCollapsed ? '' : 'الفريق', 
          href: '/dashboard/team', 
          icon: Users,
          active: pathname.startsWith('/dashboard/team')
        },
        { 
          title: isCollapsed ? '' : 'المراجعات', 
          href: '/dashboard/reviews', 
          icon: CheckCircle,
          active: pathname.startsWith('/dashboard/reviews')
        },
        { 
          title: isCollapsed ? '' : 'التقارير', 
          href: '/dashboard/reports', 
          icon: BarChart2,
          active: pathname.startsWith('/dashboard/reports')
        },
        { 
          title: isCollapsed ? '' : 'الإعدادات', 
          href: '/dashboard/settings', 
          icon: Settings,
          active: pathname.startsWith('/dashboard/settings')
        },
      ];
    }
    
    return baseItems;
  };

  // الحصول على العناصر الحالية
  const navigationItems = getNavigationItems();

  if (!mounted) {
    return (
      <div className={`bg-background border-r border-border transition-all duration-300 h-screen fixed left-0 top-0 z-40 ${isCollapsed ? 'w-16' : 'w-64'}`}>
        <div className="p-4 flex items-center justify-between h-16">
          <div className="h-8 w-8 bg-muted rounded animate-pulse"></div>
          <div className="h-8 w-8 bg-muted rounded animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`bg-background border-r border-border transition-all duration-300 h-screen fixed left-0 top-0 z-40 ${isCollapsed ? 'w-16' : 'w-64'}`}
    >
      {/* شعار وتبويب الطي */}
      <div className="p-4 flex items-center justify-between h-16 border-b border-border">
        {!isCollapsed ? (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Languages className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">نظام الترجمة</span>
          </div>
        ) : (
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Languages className="h-4 w-4 text-primary-foreground" />
          </div>
        )}
        
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hover:bg-accent"
        >
          {isCollapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </Button>
      </div>

      {/* القائمة الرئيسية */}
      <div className="px-3 py-4">
        <nav className="space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  item.active 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-foreground hover:bg-accent hover:text-accent-foreground'
                }`}
              >
                <Icon className={`h-5 w-5 ${item.active ? 'text-primary-foreground' : 'text-muted-foreground'}`} />
                {!isCollapsed && (
                  <span className="font-medium">{item.title}</span>
                )}
                {item.badge && !isCollapsed && (
                  <Badge variant="destructive" className="ml-auto">
                    {item.badge}
                  </Badge>
                )}
                {item.badge && isCollapsed && (
                  <Badge variant="destructive" className="absolute right-2">
                    {item.badge}
                  </Badge>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <Separator className="my-4 mx-3" />

      {/* منطقة المستخدم */}
      <div className="absolute bottom-0 left-0 w-full p-3 border-t border-border">
        {!isCollapsed ? (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-medium">
              {userType.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{userType === 'Translator' ? 'مترجم' : userType === 'Reviewer' ? 'مراجع' : userType === 'Supervisor' ? 'مشرف' : 'مدير'}</p>
              <p className="text-xs text-muted-foreground truncate">
                {localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!).fullName : 'مستخدم'}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                localStorage.removeItem('user');
                router.push('/login');
              }}
              className="hover:bg-accent text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="flex justify-center">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                localStorage.removeItem('user');
                router.push('/login');
              }}
              className="hover:bg-accent text-muted-foreground hover:text-foreground"
            >
              <User className="h-5 w-5" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}