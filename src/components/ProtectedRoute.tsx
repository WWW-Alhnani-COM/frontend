// src/components/ProtectedRoute.tsx
'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedTypes: string[];
}

export default function ProtectedRoute({ children, allowedTypes }: ProtectedRouteProps) {
  const router = useRouter();

  useEffect(() => {
    const userJson = localStorage.getItem('user');
    if (!userJson) {
      router.push('/login');
      return;
    }

    try {
      const user = JSON.parse(userJson);
      
      // التحقق من وجود userType في الكائن
      if (!user || typeof user.userType !== 'string') {
        localStorage.removeItem('user');
        router.push('/login');
        return;
      }

      // السماح للمستخدمين من نوع DataEntry بالوصول إلى لوحة التحكم
      if (!allowedTypes.includes(user.userType)) {
        // إعادة التوجيه حسب نوع المستخدم
        switch (user.userType) {
          case 'Translator':
            router.push('/dashboard/translator');
            break;
          case 'Reviewer':
            router.push('/dashboard/reviewer');
            break;
          case 'Supervisor':
            router.push('/dashboard/supervisor');
            break;
          case 'Manager':
            router.push('/dashboard/manager');
            break;
          case 'DataEntry':
            router.push('/dashboard/data-entry');
            break;
          default:
            localStorage.removeItem('user');
            router.push('/login');
        }
        return;
      }
    } catch (e) {
      console.error('Error in ProtectedRoute:', e);
      localStorage.removeItem('user');
      router.push('/login');
    }
  }, [router, allowedTypes]);

  return <>{children}</>;
}