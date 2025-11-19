// src/components/layout/sidebar/DataEntrySidebar.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { getGroupedNavItems, GROUP_LABELS, NAV_GROUPS } from '../sidebar-nav-items';
import { Button } from '@/components/ui/button';
import { 
  ChevronLeft, 
  ChevronRight,
  ArrowLeftRight,
  LayoutDashboard,
  FolderPlus,
  FolderCheck,
  BookOpen,
  Users
} from 'lucide-react';

interface DataEntrySidebarProps {
  userRole: 'DataEntry';
}

export function DataEntrySidebar({ userRole }: DataEntrySidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();
  const groupedItems = getGroupedNavItems(userRole);

  // عناصر مخصصة للمُدخل
  const dataEntryQuickActions = [
    {
      label: 'مشروع جديد',
      href: '/dashboard/data-entry/projects/new',
      icon: <FolderPlus className="w-4 h-4" />,
      color: 'bg-blue-500 hover:bg-blue-600'
    },
    {
      label: 'تعيين المترجمين',
      href: '/dashboard/data-entry/projects/assign',
      icon: <Users className="w-4 h-4" />,
      color: 'bg-green-500 hover:bg-green-600'
    },
    {
      label: 'إدارة الفقرات',
      href: '/dashboard/data-entry/paragraphs',
      icon: <BookOpen className="w-4 h-4" />,
      color: 'bg-purple-500 hover:bg-purple-600'
    }
  ];

  return (
    <div className={cn(
      "bg-background border-r border-border h-screen flex flex-col transition-all duration-300",
      isCollapsed ? "w-20" : "w-64"
    )}>
      {/* رأس القائمة */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-border">
        {!isCollapsed && (
          <h1 className="text-lg font-semibold text-primary flex items-center gap-2">
            <ArrowLeftRight className="w-5 h-5" />
            <span>نظام الترجمة</span>
          </h1>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="h-8 w-8"
          aria-label={isCollapsed ? "فتح القائمة" : "إغلاق القائمة"}
        >
          {isCollapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <ChevronLeft className="w-5 h-5" />
          )}
        </Button>
      </div>

      {/* الإجراءات السريعة للمُدخل */}
      {!isCollapsed && (
        <div className="p-4 border-b border-border">
          <div className="grid grid-cols-3 gap-2">
            {dataEntryQuickActions.map((action) => (
              <Button
                key={action.href}
                variant="outline"
                className={cn(
                  "flex flex-col items-center justify-center p-2 h-auto hover:bg-muted/50",
                  action.color
                )}
                asChild
              >
                <Link href={action.href}>
                  <div className="bg-white/10 p-1 rounded-full mb-1">
                    {action.icon}
                  </div>
                  <span className="text-xs font-medium text-white">{action.label}</span>
                </Link>
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* القائمة الرئيسية للمُدخل */}
      <nav className="flex-1 overflow-y-auto py-4">
        {Object.entries(groupedItems).map(([groupKey, items]) => (
          <div key={groupKey} className={cn(
            "mb-1",
            groupKey === NAV_GROUPS.MAIN && "px-2"
          )}>
            {!isCollapsed && groupKey !== NAV_GROUPS.MAIN && (
              <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {GROUP_LABELS[groupKey] || groupKey}
              </div>
            )}
            
            <div className="space-y-1">
              {items.map((item) => {
                const isActive = pathname === item.href || 
                                  pathname.startsWith(`${item.href}/`);
                
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors",
                      "text-foreground hover:bg-muted/50",
                      isActive && "bg-muted font-medium shadow-sm",
                      isCollapsed && "justify-center px-2"
                    )}
                  >
                    <div className={cn(
                      "p-1.5 rounded-lg transition-all",
                      isActive ? "bg-primary/10 text-primary" : "text-muted-foreground"
                    )}>
                      {item.icon}
                    </div>
                    {!isCollapsed && (
                      <span className="text-sm font-medium">{item.label}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* معلومات المستخدم في الأسفل */}
      <div className={cn(
        "border-t border-border p-4",
        isCollapsed ? "py-3" : "py-4"
      )}>
        {/* يمكنك إضافة معلومات المستخدم هنا */}
        {!isCollapsed && (
          <div className="text-sm">
            <p className="font-medium">المُدخل</p>
            <p className="text-xs text-muted-foreground">الوصول إلى المشاريع والفقرات</p>
          </div>
        )}
      </div>
    </div>
  );
}