'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Settings, 
  Bell, 
  Lock, 
  Moon, 
  Sun, 
  Languages, 
  CheckCircle2,
  AlertCircle,
  Loader2
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState('profile');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  
  // Profile settings
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  
  // Account settings
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Notification settings
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [notificationFrequency, setNotificationFrequency] = useState('immediate');
  
  // Theme settings
  const [theme, setTheme] = useState('system');
  const [language, setLanguage] = useState('ar');

  // التحقق من حالة المستخدم عند التحميل الأولي
  useEffect(() => {
    const loadUserData = () => {
      try {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
          router.push('/login');
          return;
        }
        
        const userData = JSON.parse(storedUser);
        setUser(userData);
        
        // تهيئة الحقول من بيانات المستخدم
        setFirstName(userData.firstName || '');
        setLastName(userData.lastName || '');
        setEmail(userData.email || '');
        setPhoneNumber(userData.phoneNumber || '');
        setLanguage('ar'); // Default to Arabic
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error loading user data:', error);
        router.push('/login');
      }
    };
    
    loadUserData();
  }, [router]);

  useEffect(() => {
    if (user) {
      const storedTheme = localStorage.getItem('theme') || 'system';
      const storedLanguage = localStorage.getItem('language') || 'ar';
      
      setTheme(storedTheme);
      setLanguage(storedLanguage);
      
      // تطبيق الوضع الليلي/النهاري
      if (storedTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else if (storedTheme === 'light') {
        document.documentElement.classList.remove('dark');
      } else {
        const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (isDark) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      }
    }
  }, [user]);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(`http://localhost:5296/api/users/${user?.userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phoneNumber: phoneNumber || null
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'فشل في تحديث الملف الشخصي');
      }
      
      // Update localStorage
      const updatedUser = { ...user, firstName, lastName, email, phoneNumber };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      setSuccess('تم تحديث الملف الشخصي بنجاح');
      
    } catch (err: any) {
      console.error('Profile update error:', err);
      setError(err.message || 'حدث خطأ أثناء تحديث الملف الشخصي');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    if (newPassword !== confirmPassword) {
      setError('كلمة المرور الجديدة وتأكيد كلمة المرور غير متطابقين');
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch(`http://localhost:5296/api/users/${user?.userId}/change-password`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'فشل في تغيير كلمة المرور');
      }
      
      setSuccess('تم تغيير كلمة المرور بنجاح');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      
    } catch (err: any) {
      console.error('Password change error:', err);
      setError(err.message || 'حدث خطأ أثناء تغيير كلمة المرور');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNotificationUpdate = async () => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(`http://localhost:5296/api/users/${user?.userId}/notifications`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          emailNotifications,
          pushNotifications,
          notificationFrequency
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'فشل في تحديث إعدادات الإشعارات');
      }
      
      setSuccess('تم تحديث إعدادات الإشعارات بنجاح');
      
    } catch (err: any) {
      console.error('Notification update error:', err);
      setError(err.message || 'حدث خطأ أثناء تحديث إعدادات الإشعارات');
    } finally {
      setIsLoading(false);
    }
  };

  const handleThemeUpdate = async () => {
    // Save theme to localStorage
    localStorage.setItem('theme', theme);
    localStorage.setItem('language', language);
    
    // Apply theme immediately
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (theme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      // System theme
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (isDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
    
    setSuccess('تم تحديث إعدادات المظهر واللغة');
  };

  // عرض شاشة التحميل أثناء التحقق من حالة المستخدم
  if (isLoading && !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // إذا لم يتم تحميل المستخدم بعد (وليس في حالة التحميل)
  if (!user) {
    return null;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">الإعدادات</h1>
          <p className="text-muted-foreground">إدارة إعدادات حسابك وتفضيلاتك</p>
        </div>
        <Badge variant="outline" className="flex items-center gap-1">
          <Settings className="h-3 w-3" />
          {user.userType === 'Translator' ? 'مترجم' :
           user.userType === 'Reviewer' ? 'مراجع' :
           user.userType === 'Supervisor' ? 'مشرف' :
           user.userType === 'Manager' ? 'مدير' : 'مدير النظام'}
        </Badge>
      </div>

      {error && (
        <div className="p-4 bg-destructive/10 text-destructive rounded-md flex items-start gap-2">
          <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}
      
      {success && (
        <div className="p-4 bg-green-500/10 text-green-500 rounded-md flex items-start gap-2">
          <CheckCircle2 className="h-5 w-5 mt-0.5 flex-shrink-0" />
          <p>{success}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>الفئات</CardTitle>
            <CardDescription>اختر الفئة التي تريد تغييرها</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <button
                onClick={() => setActiveTab('profile')}
                className={cn(
                  "w-full flex items-center gap-2 p-2 rounded-lg text-left transition-colors",
                  activeTab === 'profile' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'hover:bg-muted'
                )}
              >
                <div className="p-1.5 rounded-lg bg-muted/50">
                  <Settings className={cn(
                    "h-4 w-4",
                    activeTab === 'profile' ? 'text-primary-foreground' : 'text-muted-foreground'
                  )} />
                </div>
                <span>الملف الشخصي</span>
              </button>
              
              <button
                onClick={() => setActiveTab('account')}
                className={cn(
                  "w-full flex items-center gap-2 p-2 rounded-lg text-left transition-colors",
                  activeTab === 'account' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'hover:bg-muted'
                )}
              >
                <div className="p-1.5 rounded-lg bg-muted/50">
                  <Lock className={cn(
                    "h-4 w-4",
                    activeTab === 'account' ? 'text-primary-foreground' : 'text-muted-foreground'
                  )} />
                </div>
                <span>الحساب</span>
              </button>
              
              <button
                onClick={() => setActiveTab('notifications')}
                className={cn(
                  "w-full flex items-center gap-2 p-2 rounded-lg text-left transition-colors",
                  activeTab === 'notifications' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'hover:bg-muted'
                )}
              >
                <div className="p-1.5 rounded-lg bg-muted/50">
                  <Bell className={cn(
                    "h-4 w-4",
                    activeTab === 'notifications' ? 'text-primary-foreground' : 'text-muted-foreground'
                  )} />
                </div>
                <span>الإشعارات</span>
              </button>
              
              <button
                onClick={() => setActiveTab('appearance')}
                className={cn(
                  "w-full flex items-center gap-2 p-2 rounded-lg text-left transition-colors",
                  activeTab === 'appearance' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'hover:bg-muted'
                )}
              >
                <div className="p-1.5 rounded-lg bg-muted/50">
                  <Moon className={cn(
                    "h-4 w-4",
                    activeTab === 'appearance' ? 'text-primary-foreground' : 'text-muted-foreground'
                  )} />
                </div>
                <span>المظهر</span>
              </button>
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-3 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>
                {activeTab === 'profile' && 'الملف الشخصي'}
                {activeTab === 'account' && 'إعدادات الحساب'}
                {activeTab === 'notifications' && 'إعدادات الإشعارات'}
                {activeTab === 'appearance' && 'إعدادات المظهر'}
              </CardTitle>
              <CardDescription>
                {activeTab === 'profile' && 'تحديث معلوماتك الشخصية'}
                {activeTab === 'account' && 'تغيير كلمة المرور وإعدادات الأمان'}
                {activeTab === 'notifications' && 'إدارة تفضيلات الإشعارات'}
                {activeTab === 'appearance' && 'تخصيص مظهر التطبيق واللغة'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {activeTab === 'profile' && (
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">الاسم الأول</Label>
                      <Input
                        id="firstName"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="أدخل اسمك الأول"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">اسم العائلة</Label>
                      <Input
                        id="lastName"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="أدخل اسم عائلتك"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="email">البريد الإلكتروني</Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="أدخل بريدك الإلكتروني"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="phone">رقم الجوال</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="05XXXXXXXX"
                      pattern="[0-9]{10}"
                    />
                  </div>
                  
                  <CardFooter className="p-0 mt-6">
                    <Button type="submit" disabled={isLoading}>
                      {isLoading ? (
                        <span className="flex items-center">
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          جاري التحديث...
                        </span>
                      ) : (
                        <>
                          <CheckCircle2 className="ml-2 h-4 w-4" />
                          تحديث الملف الشخصي
                        </>
                      )}
                    </Button>
                  </CardFooter>
                </form>
              )}
              
              {activeTab === 'account' && (
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword">كلمة المرور الحالية</Label>
                    <Input
                      id="currentPassword"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="أدخل كلمة المرور الحالية"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">كلمة المرور الجديدة</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="أدخل كلمة المرور الجديدة"
                      minLength={6}
                      required
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      يجب أن تحتوي كلمة المرور على 6 أحرف على الأقل
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">تأكيد كلمة المرور الجديدة</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="أعد إدخال كلمة المرور الجديدة"
                      required
                    />
                  </div>
                  
                  <CardFooter className="p-0 mt-6">
                    <Button type="submit" disabled={isLoading}>
                      {isLoading ? (
                        <span className="flex items-center">
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          جاري التحديث...
                        </span>
                      ) : (
                        <>
                          <Lock className="ml-2 h-4 w-4" />
                          تغيير كلمة المرور
                        </>
                      )}
                    </Button>
                  </CardFooter>
                </form>
              )}
              
              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>إشعارات البريد الإلكتروني</Label>
                        <p className="text-sm text-muted-foreground">
                          استقبل إشعارات عبر البريد الإلكتروني
                        </p>
                      </div>
                      <Switch
                        checked={emailNotifications}
                        onCheckedChange={setEmailNotifications}
                        aria-label="تفعيل إشعارات البريد الإلكتروني"
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>إشعارات التطبيق</Label>
                        <p className="text-sm text-muted-foreground">
                          استقبل إشعارات داخل التطبيق
                        </p>
                      </div>
                      <Switch
                        checked={pushNotifications}
                        onCheckedChange={setPushNotifications}
                        aria-label="تفعيل إشعارات التطبيق"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="notificationFrequency">تكرار الإشعارات</Label>
                    <Select value={notificationFrequency} onValueChange={setNotificationFrequency}>
                      <SelectTrigger id="notificationFrequency">
                        <SelectValue placeholder="اختر تكرار الإشعارات" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="immediate">فوري</SelectItem>
                        <SelectItem value="daily">يومي</SelectItem>
                        <SelectItem value="weekly">أسبوعي</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <CardFooter className="p-0 mt-2">
                    <Button onClick={handleNotificationUpdate} disabled={isLoading}>
                      {isLoading ? (
                        <span className="flex items-center">
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          جاري التحديث...
                        </span>
                      ) : (
                        <>
                          <Bell className="ml-2 h-4 w-4" />
                          حفظ تفضيلات الإشعارات
                        </>
                      )}
                    </Button>
                  </CardFooter>
                </div>
              )}
              
              {activeTab === 'appearance' && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="theme">وضع العرض</Label>
                    <Select value={theme} onValueChange={setTheme}>
                      <SelectTrigger id="theme">
                        <SelectValue placeholder="اختر وضع العرض" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="system">نظام</SelectItem>
                        <SelectItem value="light">نهاري</SelectItem>
                        <SelectItem value="dark">ليلي</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground mt-1">
                      {theme === 'system' && 'سيتبع وضع النظام الحالي'}
                      {theme === 'light' && 'وضع النهار مع خلفية فاتحة'}
                      {theme === 'dark' && 'وضع الليل مع خلفية داكنة'}
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="language">اللغة</Label>
                    <Select value={language} onValueChange={setLanguage} disabled>
                      <SelectTrigger id="language">
                        <SelectValue placeholder="اختر اللغة" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ar">العربية</SelectItem>
                        <SelectItem value="en" disabled>الإنجليزية (قيد التطوير)</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground mt-1">
                      اللغة العربية هي اللغة الوحيدة المدعومة حالياً
                    </p>
                  </div>
                  
                  <CardFooter className="p-0 mt-2">
                    <Button onClick={handleThemeUpdate} disabled={isLoading}>
                      {isLoading ? (
                        <span className="flex items-center">
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          جاري التحديث...
                        </span>
                      ) : (
                        <>
                          <Moon className="ml-2 h-4 w-4" />
                          تحديث إعدادات المظهر
                        </>
                      )}
                    </Button>
                  </CardFooter>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}