// src/components/layout/sidebar-nav-items.ts
'use client';

import React from 'react';
import {
  LayoutDashboard,
  FolderOpen,
  Languages,
  FileCheck,
  CheckCircle,
  Users,
  Settings,
  BarChart3,
  Bell,
  Database,
  Plus,
  BookOpen,
  ClipboardList
} from 'lucide-react';

// تعريف أنواع المستخدمين
export type UserRole = 'Translator' | 'Reviewer' | 'Supervisor' | 'Manager' | 'DataEntry';

// واجهة عنصر القائمة
export interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  roles: UserRole[];
  group?: string;
}

// تعريف مجموعات القائمة
export const NAV_GROUPS = {
  MAIN: 'main',
  WORK: 'work',
  MANAGEMENT: 'management',
  REPORTS: 'reports',
  SYSTEM: 'system'
} as const;

// جميع عناصر القائمة - تم تصحيح بناء عناصر React
export const ALL_NAV_ITEMS: NavItem[] = [
  // المجموعة الرئيسية - للجميع
  {
    label: 'لوحة التحكم',
    href: '/dashboard',
    icon: React.createElement(LayoutDashboard, { className: "w-5 h-5" }),
    roles: ['Manager'],
    group: NAV_GROUPS.MAIN
  },
  {
    label: 'لوحة تحكم المُدخل',
    href: '/dashboard/data-entry',
    icon: React.createElement(Database, { className: "w-5 h-5" }),
    roles: ['DataEntry'],
    group: NAV_GROUPS.MAIN
  },
  {
    label: 'لوحة تحكم المترجم',
    href: '/dashboard/translator',
    icon: React.createElement(Languages, { className: "w-5 h-5" }),
    roles: ['Translator'],
    group: NAV_GROUPS.MAIN
  },
  {
    label: 'لوحة تحكم المراجع',
    href: '/dashboard/reviewer',
    icon: React.createElement(FileCheck, { className: "w-5 h-5" }),
    roles: ['Reviewer'],
    group: NAV_GROUPS.MAIN
  },
  {
    label: 'لوحة تحكم المشرف',
    href: '/dashboard/supervisor',
    icon: React.createElement(CheckCircle, { className: "w-5 h-5" }),
    roles: ['Supervisor'],
    group: NAV_GROUPS.MAIN
  },

  // مجموعة العمل - المُدخل
  {
    label: 'إدارة المشاريع',
    href: '/dashboard/data-entry/projects',
    icon: React.createElement(FolderOpen, { className: "w-5 h-5" }),
    roles: ['DataEntry'],
    group: NAV_GROUPS.WORK
  },
  {
    label: 'المشاريع المكتملة',
    href: '/dashboard/data-entry/projects/approved',
    icon: React.createElement(CheckCircle, { className: "w-5 h-5" }),
    roles: ['DataEntry'],
    group: NAV_GROUPS.WORK
  },
  {
    label: 'إنشاء مشروع جديد',
    href: '/dashboard/data-entry/projects/new',
    icon: React.createElement(Plus, { className: "w-5 h-5" }),
    roles: ['DataEntry'],
    group: NAV_GROUPS.WORK
  },
  {
    label: 'إدارة الفقرات',
    href: '/dashboard/data-entry/paragraphs',
    icon: React.createElement(BookOpen, { className: "w-5 h-5" }),
    roles: ['DataEntry'],
    group: NAV_GROUPS.WORK
  },

  // مجموعة العمل - المترجم
  {
    label: 'المهام',
    href: '/dashboard/translator/assignments',
    icon: React.createElement(ClipboardList, { className: "w-5 h-5" }),
    roles: ['Translator'],
    group: NAV_GROUPS.WORK
  },
  {
    label: 'المشاريع',
    href: '/dashboard/translator/projects',
    icon: React.createElement(FolderOpen, { className: "w-5 h-5" }),
    roles: ['Translator'],
    group: NAV_GROUPS.WORK
  },
  {
    label: 'الترجمات',
    href: '/dashboard/translator/translations',
    icon: React.createElement(Languages, { className: "w-5 h-5" }),
    roles: ['Translator'],
    group: NAV_GROUPS.WORK
  },

  // مجموعة العمل - المراجع
  {
    label: 'مراجعاتي',
    href: '/dashboard/reviewer/reviews',
    icon: React.createElement(FileCheck, { className: "w-5 h-5" }),
    roles: ['Reviewer'],
    group: NAV_GROUPS.WORK
  },
  {
    label: 'المشاريع',
    href: '/dashboard/reviewer/projects',
    icon: React.createElement(FolderOpen, { className: "w-5 h-5" }),
    roles: ['Reviewer'],
    group: NAV_GROUPS.WORK
  },

  // مجموعة العمل - المشرف
  {
    label: 'الاعتمادات',
    href: '/dashboard/supervisor/approvals',
    icon: React.createElement(CheckCircle, { className: "w-5 h-5" }),
    roles: ['Supervisor'],
    group: NAV_GROUPS.WORK
  },
  {
    label: 'فريق العمل',
    href: '/dashboard/supervisor/team',
    icon: React.createElement(Users, { className: "w-5 h-5" }),
    roles: ['Supervisor'],
    group: NAV_GROUPS.WORK
  },

  // مجموعة الإدارة - للمديرين والمشرفين
  {
    label: 'المستخدمين',
    href: '/dashboard/admin/users',
    icon: React.createElement(Users, { className: "w-5 h-5" }),
    roles: ['Manager'],
    group: NAV_GROUPS.MANAGEMENT
  },
  {
    label: 'إدارة المشاريع',
    href: '/dashboard/admin/projects',
    icon: React.createElement(FolderOpen, { className: "w-5 h-5" }),
    roles: ['Manager'],
    group: NAV_GROUPS.MANAGEMENT
  },
  {
    label: 'إدارة المترجمين',
    href: '/dashboard/admin/translators',
    icon: React.createElement(Languages, { className: "w-5 h-5" }),
    roles: ['Manager'],
    group: NAV_GROUPS.MANAGEMENT
  },
  {
    label: 'إدارة المراجعين',
    href: '/dashboard/admin/reviewers',
    icon: React.createElement(FileCheck, { className: "w-5 h-5" }),
    roles: ['Manager'],
    group: NAV_GROUPS.MANAGEMENT
  },
  {
    label: 'إدارة المشرفين',
    href: '/dashboard/admin/supervisors',
    icon: React.createElement(CheckCircle, { className: "w-5 h-5" }),
    roles: ['Manager'],
    group: NAV_GROUPS.MANAGEMENT
  },

  // مجموعة التقارير - للمديرين والمشرفين
  {
    label: 'التقارير',
    href: '/dashboard/reports',
    icon: React.createElement(BarChart3, { className: "w-5 h-5" }),
    roles: ['Manager', 'Supervisor'],
    group: NAV_GROUPS.REPORTS
  },
  {
    label: 'إحصائيات النظام',
    href: '/dashboard/reports/system',
    icon: React.createElement(ClipboardList, { className: "w-5 h-5" }),
    roles: ['Manager'],
    group: NAV_GROUPS.REPORTS
  },
  {
    label: 'أداء الفريق',
    href: '/dashboard/reports/performance',
    icon: React.createElement(BarChart3, { className: "w-5 h-5" }),
    roles: ['Manager', 'Supervisor'],
    group: NAV_GROUPS.REPORTS
  },

  // مجموعة النظام - للجميع
  {
    label: 'الإشعارات',
    href: '/dashboard/notifications',
    icon: React.createElement(Bell, { className: "w-5 h-5" }),
    roles: ['Translator', 'Reviewer', 'Supervisor', 'Manager', 'DataEntry'],
    group: NAV_GROUPS.SYSTEM
  },
  {
    label: 'الإعدادات',
    href: '/dashboard/settings',
    icon: React.createElement(Settings, { className: "w-5 h-5" }),
    roles: ['Translator', 'Reviewer', 'Supervisor', 'Manager', 'DataEntry'],
    group: NAV_GROUPS.SYSTEM
  }
];

// عناوين المجموعات
export const GROUP_LABELS: Record<string, string> = {
  [NAV_GROUPS.MAIN]: 'الرئيسية',
  [NAV_GROUPS.WORK]: 'العمل',
  [NAV_GROUPS.MANAGEMENT]: 'الإدارة',
  [NAV_GROUPS.REPORTS]: 'التقارير',
  [NAV_GROUPS.SYSTEM]: 'النظام'
};

// الحصول على العناصر المخصصة حسب نوع المستخدم
export const getNavItemsByRole = (userRole: UserRole): NavItem[] => {
  return ALL_NAV_ITEMS.filter(item => item.roles.includes(userRole));
};

// الحصول على العناصر مجمعة حسب المجموعة
export const getGroupedNavItems = (userRole: UserRole): Record<string, NavItem[]> => {
  const userItems = getNavItemsByRole(userRole);
  const grouped: Record<string, NavItem[]> = {};
  
  userItems.forEach(item => {
    const group = item.group || NAV_GROUPS.MAIN;
    if (!grouped[group]) {
      grouped[group] = [];
    }
    grouped[group].push(item);
  });
  
  return grouped;
};

// تعريف الأدوار مع الأوصاف
export const ROLE_CONFIG: Record<UserRole, { 
  label: string; 
  description: string;
  defaultRoute: string;
}> = {
  Translator: {
    label: 'مترجم',
    description: 'يقوم بترجمة النصوص والفقرات',
    defaultRoute: '/dashboard/translator'
  },
  Reviewer: {
    label: 'مدقق',
    description: 'يراجع ويدقق الترجمات',
    defaultRoute: '/dashboard/reviewer'
  },
  Supervisor: {
    label: 'مشرف',
    description: 'يشرف على العملية ويعتمد النتائج',
    defaultRoute: '/dashboard/supervisor'
  },
  Manager: {
    label: 'مدير',
    description: 'يدير النظام والمستخدمين والمشاريع',
    defaultRoute: '/dashboard'
  },
  DataEntry: {
    label: 'مدخل بيانات',
    description: 'يدخل البيانات والفقرات للنظام',
    defaultRoute: '/dashboard/data-entry'
  }
};