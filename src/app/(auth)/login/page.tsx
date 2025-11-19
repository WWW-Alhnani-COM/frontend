// src/app/(auth)/login/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5296/api/users/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const contentType = response.headers.get('content-type');
      let data;
      if (contentType?.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        console.error('Non-JSON response from server:', text);
        throw new Error('استجابة غير متوقعة من الخادم');
      }

      if (!response.ok) {
        setError(data.message || 'فشل في تسجيل الدخول');
        return;
      }

      //  تخزين بيانات المستخدم
      localStorage.setItem('user', JSON.stringify(data.data));

      //  التوجيه حسب نوع المستخدم
      const userType = data.data.userType;
      switch (userType) {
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
           case 'DataEntry': 
          router.push('/dashboard/data-entry');
          break;
          break;
        default:
          router.push('/dashboard'); 
      }
    } catch (err: any) {
      setError(err.message || 'حدث خطأ غير متوقع');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2 text-center">
          <CardTitle className="text-2xl">مرحباً بك مجدداً</CardTitle>
          <CardDescription>
            سجّل الدخول لاستكمال عملك في نظام إدارة الترجمة
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-destructive text-sm">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="username">اسم المستخدم</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="أدخل اسم المستخدم"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">كلمة المرور</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="أدخل كلمة المرور"
                required
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'جاري التحقق...' : 'تسجيل الدخول'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center text-sm text-muted-foreground">
          ليس لديك حساب؟{' '}
          <Button
            variant="link"
            className="px-1 h-auto font-normal"
            onClick={() => router.push('/register')}
          >
            أنشئ حساباً
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}