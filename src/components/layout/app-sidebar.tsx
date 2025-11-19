// src/components/layout/AppSidebar.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  ChevronRight,
  User,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/lib/types'; // استيراد من ملف الأنواع الموحد
import { 
  getGroupedNavItems, 
  GROUP_LABELS, 
  ROLE_CONFIG,
  NAV_GROUPS 
} from './sidebar-nav-items';

export function AppSidebar() {
  const { user, logout } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();

  if (!user) return null;

  // الحصول على العناصر المجمعة حسب نوع المستخدم
  const groupedNavItems = getGroupedNavItems(user.userType as UserRole);
  
  // ترتيب المجموعات حسب الأهمية
  const groupOrder = [
    NAV_GROUPS.MAIN,
    NAV_GROUPS.WORK,
    NAV_GROUPS.MANAGEMENT,
    NAV_GROUPS.REPORTS,
    NAV_GROUPS.SYSTEM
  ];

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const roleConfig = ROLE_CONFIG[user.userType as UserRole];

  return (
    <aside
      className={cn(
        'bg-background border-r border-border h-screen flex flex-col transition-all duration-300 sticky top-0',
        isCollapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* الهيدر */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-border">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">ت</span>
            </div>
            <h1 className="text-lg font-semibold">نظام الترجمة</h1>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="flex-shrink-0"
        >
          {isCollapsed ? <Menu className="w-5 h-5" /> : <X className="w-5 h-5" />}
        </Button>
      </div>

      {/* محتوى القائمة */}
      <nav className="flex-1 p-3 space-y-6 overflow-y-auto">
        {groupOrder.map((groupKey) => {
          const items = groupedNavItems[groupKey];
          if (!items || items.length === 0) return null;

          return (
            <div key={groupKey} className="space-y-2">
              {/* عنوان المجموعة */}
              {!isCollapsed && (
                <div className="px-3 py-1">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    {GROUP_LABELS[groupKey]}
                  </h3>
                </div>
              )}
              
              {/* عناصر المجموعة */}
              <div className="space-y-1">
                {items.map((item) => {
                  const isActive =
                    pathname === item.href || pathname.startsWith(`${item.href}/`);
                  
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
                        'text-foreground hover:bg-muted hover:text-foreground',
                        isActive 
                          ? 'bg-primary/10 text-primary border-r-2 border-primary font-medium' 
                          : 'text-muted-foreground',
                        isCollapsed && 'justify-center'
                      )}
                      title={isCollapsed ? item.label : undefined}
                    >
                      <div className={cn(
                        'flex-shrink-0',
                        isActive ? 'text-primary' : 'text-muted-foreground'
                      )}>
                        {item.icon}
                      </div>
                      
                      {!isCollapsed && (
                        <>
                          <span className="text-sm flex-1">{item.label}</span>
                          {isActive && (
                            <ChevronRight className="w-4 h-4 flex-shrink-0 text-primary" />
                          )}
                        </>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* تذييل القائمة - معلومات المستخدم */}
      <div className="p-3 border-t border-border space-y-2">
        {/* بطاقة المستخدم */}
        <div
          className={cn(
            'flex items-center gap-3 p-3 rounded-lg bg-muted/50 transition-colors',
            isCollapsed && 'justify-center'
          )}
        >
          <Avatar className="w-8 h-8 flex-shrink-0">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs">
              {getInitials(`${user.firstName} ${user.lastName}`)}
            </AvatarFallback>
          </Avatar>
          
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {roleConfig.label}
              </p>
              <p className="text-xs text-muted-foreground/70 truncate mt-0.5">
                {roleConfig.description}
              </p>
            </div>
          )}
        </div>

        {/* أزرار الإجراءات */}
        {!isCollapsed && (
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="flex-1 gap-2 text-xs"
              asChild
            >
              <Link href="/dashboard/profile">
                <User className="w-3 h-3" />
                الملف الشخصي
              </Link>
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              className="gap-2 text-xs text-destructive hover:text-destructive"
              onClick={logout}
            >
              <LogOut className="w-3 h-3" />
              تسجيل خروج
            </Button>
          </div>
        )}

        {/* النسخة المصغرة */}
        {isCollapsed && (
          <div className="flex justify-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8"
              asChild
            >
              <Link href="/dashboard/profile">
                <User className="w-3 h-3" />
              </Link>
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 text-destructive hover:text-destructive"
              onClick={logout}
            >
              <LogOut className="w-3 h-3" />
            </Button>
          </div>
        )}
      </div>
    </aside>
  );
}