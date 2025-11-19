// src/components/layout/SidebarLayout.tsx
'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
// import { DataEntrySidebar } from './';
// import { TranslatorSidebar } from './ReviewerSidebar';
import { ReviewerSidebar } from './ReviewerSidebar';
import { SupervisorSidebar } from './SupervisorSidebar';
import { ManagerSidebar } from './ManagerSidebar';
import { TranslatorSidebar } from './TranslatorSidebar';
import { DataEntrySidebar } from './DataEntrySidebar';

interface SidebarLayoutProps {
  children: React.ReactNode;
}

export function SidebarLayout({ children }: SidebarLayoutProps) {
  const [userRole, setUserRole] = useState<'Translator' | 'Reviewer' | 'Supervisor' | 'Manager' | 'DataEntry'>('Manager');
  const pathname = usePathname();

  useEffect(() => {
    // الحصول على دور المستخدم من localStorage
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        if (['Translator', 'Reviewer', 'Supervisor', 'Manager', 'DataEntry'].includes(user.userType)) {
          setUserRole(user.userType as any);
        }
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
  }, [pathname]);

  // تحديد القائمة الجانبية بناءً على دور المستخدم
  const renderSidebar = () => {
    switch (userRole) {
      case 'DataEntry':
        return <DataEntrySidebar userRole={userRole} />;
      case 'Translator':
        return <TranslatorSidebar userRole={userRole} />;
      case 'Reviewer':
        return <ReviewerSidebar userRole={userRole} />;
      case 'Supervisor':
        return <SupervisorSidebar userRole={userRole} />;
      case 'Manager':
        return <ManagerSidebar userRole={userRole} />;
      default:
        return <ManagerSidebar userRole="Manager" />;
    }
  };

  return (
    <div className="flex h-screen bg-background">
      {renderSidebar()}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}