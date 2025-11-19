// src/components/dashboard/data-entry/UserAssignmentForm.tsx
'use client';

import { useState, useEffect, SetStateAction } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Save, X, User, CalendarIcon, Languages } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';

interface Project {
  projectId: number;
  targetLanguages: Array<{ 
    languageId: number;
    languageName: string;
    languageCode: string;
  }>;
}

interface Assignment {
  userId: number;
  role: 'Translator' | 'Reviewer';
  targetLanguageId: number;
}

interface UserAssignmentFormProps {
  project: Project;
  existingAssignments: Assignment[];
  availableUsers: any[];
  onSubmit: (data: {
    userId: number;
    role: 'Translator' | 'Reviewer';
    targetLanguageId: number;
    deadline?: string;
  }) => Promise<boolean>;
  onCancel: () => void;
}

export function UserAssignmentForm({ 
  project, 
  existingAssignments, 
  availableUsers, 
  onSubmit, 
  onCancel 
}: UserAssignmentFormProps) {
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<'Translator' | 'Reviewer'>('Translator');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const [deadline, setDeadline] = useState<Date>();
  const [manualDate, setManualDate] = useState<string>('');
  const [showCalendar, setShowCalendar] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // تصفية المستخدمين المتاحين حسب الدور واللغة
  const getFilteredUsers = () => {
    let filtered = availableUsers.filter(user => user.userType === selectedRole);
    
    // استبعاد المستخدمين المعينين مسبقاً على نفس اللغة والدور
    if (selectedLanguage) {
      const languageId = parseInt(selectedLanguage);
      filtered = filtered.filter(user => 
        !existingAssignments.some(assignment => 
          assignment.userId === user.userId && 
          assignment.role === selectedRole && 
          assignment.targetLanguageId === languageId
        )
      );
    }
    
    return filtered;
  };

  const filteredUsers = getFilteredUsers();
  const selectedUserData = availableUsers.find(user => user.userId.toString() === selectedUser);

  // دالة مساعدة لتنسيق التاريخ
  const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // دالة لتحويل نص التاريخ إلى كائن Date
  const parseDate = (dateString: string): Date | undefined => {
    if (!dateString) return undefined;
    
    const parts = dateString.split('-');
    if (parts.length !== 3) return undefined;
    
    const year = parseInt(parts[0]);
    const month = parseInt(parts[1]) - 1;
    const day = parseInt(parts[2]);
    
    const date = new Date(year, month, day);
    return isNaN(date.getTime()) ? undefined : date;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedUser) {
      setError('يرجى اختيار مستخدم');
      return;
    }

    if (!selectedLanguage) {
      setError('يرجى اختيار لغة الهدف');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // استخدام التاريخ من التقويم أو الإدخال اليدوي
      let finalDeadline: string | undefined;
      if (deadline) {
        finalDeadline = formatDate(deadline);
      } else if (manualDate) {
        const parsedDate = parseDate(manualDate);
        if (parsedDate) {
          finalDeadline = formatDate(parsedDate);
        }
      }

      const assignmentData = {
        userId: parseInt(selectedUser),
        role: selectedRole,
        targetLanguageId: parseInt(selectedLanguage),
        deadline: finalDeadline
      };

      const success = await onSubmit(assignmentData);
      if (success) {
        setSelectedUser('');
        setSelectedLanguage('');
        setDeadline(undefined);
        setManualDate('');
      }
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء تعيين المستخدم');
    } finally {
      setLoading(false);
    }
  };

  // إعادة تعيين عند تغيير الدور
  useEffect(() => {
    setSelectedUser('');
    setSelectedLanguage('');
  }, [selectedRole]);

  // تحديث الإدخال اليدوي عند تغيير التاريخ من التقويم
  useEffect(() => {
    if (deadline) {
      setManualDate(formatDate(deadline));
    }
  }, [deadline]);

  // تحديث التقويم عند تغيير الإدخال اليدوي
  useEffect(() => {
    if (manualDate) {
      const parsedDate = parseDate(manualDate);
      if (parsedDate) {
        setDeadline(parsedDate);
      }
    }
  }, [manualDate]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <User className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-semibold">تعيين مستخدم جديد</h3>
      </div>

      {error && (
        <div className="bg-destructive/10 border border-destructive rounded-lg p-4">
          <div className="flex items-center gap-2 text-destructive">
            <User className="w-4 h-4" />
            <span className="font-medium">{error}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* اختيار الدور */}
        <div className="space-y-2">
          <Label htmlFor="role">الدور *</Label>
          <Select value={selectedRole} onValueChange={(value: 'Translator' | 'Reviewer') => setSelectedRole(value)}>
            <SelectTrigger>
              <SelectValue placeholder="اختر الدور" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Translator">مترجم</SelectItem>
              <SelectItem value="Reviewer">مراجع</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            {selectedRole === 'Translator' 
              ? 'المترجم يقوم بترجمة الفقرات من لغة المصدر إلى لغة الهدف'
              : 'المراجع يقوم بمراجعة الترجمات وتصحيح الأخطاء'
            }
          </p>
        </div>

        {/* اختيار لغة الهدف */}
        <div className="space-y-2">
          <Label htmlFor="language">لغة الهدف *</Label>
          <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
            <SelectTrigger>
              <SelectValue placeholder="اختر لغة الهدف" />
            </SelectTrigger>
            <SelectContent>
              {project.targetLanguages.map((language) => (
                <SelectItem key={language.languageId} value={language.languageId.toString()}>
                  <div className="flex items-center gap-2">
                    <Languages className="w-4 h-4" />
                    <span>{language.languageName}</span>
                    <Badge variant="outline" className="text-xs">
                      {language.languageCode}
                    </Badge>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            اختر اللغة التي سيعمل عليها {selectedRole === 'Translator' ? 'المترجم' : 'المراجع'}
          </p>
        </div>

        {/* اختيار المستخدم */}
        <div className="space-y-2">
          <Label htmlFor="user">المستخدم *</Label>
          <Select value={selectedUser} onValueChange={setSelectedUser} disabled={!selectedLanguage}>
            <SelectTrigger>
              <SelectValue placeholder={!selectedLanguage ? "اختر اللغة أولاً" : "اختر المستخدم"} />
            </SelectTrigger>
            <SelectContent>
              {filteredUsers.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground">
                  {!selectedLanguage 
                    ? 'اختر لغة الهدف أولاً'
                    : `لا يوجد ${selectedRole === 'Translator' ? 'مترجمين' : 'مراجعين'} متاحين لهذه اللغة`
                  }
                </div>
              ) : (
                filteredUsers.map((user) => (
                  <SelectItem key={user.userId} value={user.userId.toString()}>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-xs font-medium text-primary">
                          {user.firstName?.[0]}{user.lastName?.[0]}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium">{user.firstName} {user.lastName}</div>
                        <div className="text-xs text-muted-foreground">{user.email}</div>
                      </div>
                    </div>
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            {filteredUsers.length} {selectedRole === 'Translator' ? 'مترجم' : 'مراجع'} متاح
          </p>
        </div>

        {/* معلومات المستخدم المختار */}
        {selectedUserData && (
          <div className="bg-muted/30 rounded-lg p-4">
            <h4 className="font-medium mb-2">المستخدم المختار:</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">الاسم:</span>
                <div className="font-medium">{selectedUserData.firstName} {selectedUserData.lastName}</div>
              </div>
              <div>
                <span className="text-muted-foreground">البريد الإلكتروني:</span>
                <div className="font-medium">{selectedUserData.email}</div>
              </div>
              <div>
                <span className="text-muted-foreground">الدور:</span>
                <Badge variant="secondary">
                  {selectedRole === 'Translator' ? 'مترجم' : 'مراجع'}
                </Badge>
              </div>
              <div>
                <span className="text-muted-foreground">لغة الهدف:</span>
                <div className="font-medium">
                  {project.targetLanguages.find(l => l.languageId.toString() === selectedLanguage)?.languageName}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* موعد التسليم */}
        <div className="space-y-4">
          <Label>موعد التسليم (اختياري)</Label>
          
          {/* الإدخال اليدوي */}
          <div className="space-y-2">
            <Input
              type="date"
              value={manualDate}
              onChange={(e) => setManualDate(e.target.value)}
              placeholder="YYYY-MM-DD"
              min={new Date().toISOString().split('T')[0]}
            />
            <p className="text-xs text-muted-foreground">
              أدخل التاريخ بصيغة YYYY-MM-DD أو استخدم التقويم
            </p>
          </div>

          {/* التقويم */}
          <Popover open={showCalendar} onOpenChange={setShowCalendar}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-start text-left font-normal gap-2"
              >
                <CalendarIcon className="w-4 h-4" />
                {deadline ? `اختيار تاريخ آخر (${manualDate})` : 'اختر من التقويم'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={deadline}
                onSelect={(date: SetStateAction<Date | undefined>) => {
                  setDeadline(date);
                  setShowCalendar(false);
                }}
                disabled={(date: Date) => date < new Date()}
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* أزرار الإجراء */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
          <Button 
            type="submit" 
            disabled={loading || !selectedUser || !selectedLanguage}
            className="gap-2 flex-1"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                جاري التعيين...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                تعيين المستخدم
              </>
            )}
          </Button>
          
          <Button 
            type="button" 
            variant="outline" 
            onClick={onCancel}
            disabled={loading}
            className="flex-1 sm:flex-none gap-2"
          >
            <X className="w-4 h-4" />
            إلغاء
          </Button>
        </div>
      </form>

      {/* معلومات إضافية */}
      <div className="bg-muted/30 rounded-lg p-4">
        <h4 className="font-medium text-sm mb-2">ملاحظات مهمة:</h4>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li>• يمكن تعيين أكثر من مترجم ومراجع لنفس اللغة</li>
          <li>• لا يمكن تعيين نفس المستخدم لنفس اللغة والدور مرتين</li>
          <li>• يمكن للمترجمين والمراجعين العمل على لغات متعددة</li>
          <li>• سيتم إشعار المستخدم المعين بالبريد الإلكتروني</li>
          <li>• يمكنك تعديل التعيينات لاحقاً من قائمة التعيينات</li>
          <li>• استخدم موعد التسليم لتحديد وقت انتهاء المهمة</li>
        </ul>
      </div>
    </div>
  );
}