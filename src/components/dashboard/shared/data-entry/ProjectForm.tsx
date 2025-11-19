// src/components/dashboard/data-entry/ProjectForm.tsx
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertCircle, X, Languages } from 'lucide-react';
import { Language, CreateProjectData } from '@/app/dashboard/data-entry/projects/new/page';

interface ProjectFormProps {
  languages: Language[];
  onSubmit: (data: CreateProjectData) => Promise<void>;
  error?: string | null;
}

export function ProjectForm({ languages, onSubmit, error }: ProjectFormProps) {
  const [formData, setFormData] = useState<CreateProjectData>({
    projectName: '',
    description: '',
    sourceLanguageId: 0,
    targetLanguageIds: [],
    createdBy: 0
  });
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // معالجة تغيير الحقول النصية
  const handleInputChange = (field: keyof CreateProjectData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setFormError(null);
  };

  // معالجة تغيير لغة المصدر
  const handleSourceLanguageChange = (value: string) => {
    const languageId = parseInt(value);
    setFormData(prev => ({
      ...prev,
      sourceLanguageId: languageId,
      // إزالة لغة المصدر من لغات الهدف إذا كانت موجودة
      targetLanguageIds: prev.targetLanguageIds.filter(id => id !== languageId)
    }));
    setFormError(null);
  };

  // معالجة تغيير لغات الهدف
  const handleTargetLanguageChange = (languageId: number, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      targetLanguageIds: checked
        ? [...prev.targetLanguageIds, languageId]
        : prev.targetLanguageIds.filter(id => id !== languageId)
    }));
    setFormError(null);
  };

  // إزالة لغة هدف
  const removeTargetLanguage = (languageId: number) => {
    setFormData(prev => ({
      ...prev,
      targetLanguageIds: prev.targetLanguageIds.filter(id => id !== languageId)
    }));
  };

  // التحقق من صحة النموذج
  const validateForm = (): boolean => {
    if (!formData.projectName.trim()) {
      setFormError('اسم المشروع مطلوب');
      return false;
    }

    if (formData.projectName.trim().length < 3) {
      setFormError('اسم المشروع يجب أن يكون على الأقل 3 أحرف');
      return false;
    }

    if (!formData.sourceLanguageId) {
      setFormError('لغة المصدر مطلوبة');
      return false;
    }

    if (formData.targetLanguageIds.length === 0) {
      setFormError('يجب اختيار لغة هدف واحدة على الأقل');
      return false;
    }

    if (formData.targetLanguageIds.includes(formData.sourceLanguageId)) {
      setFormError('لغة المصدر لا يمكن أن تكون من لغات الهدف');
      return false;
    }

    return true;
  };

  // معالجة إرسال النموذج
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setFormError(null);

    try {
      await onSubmit(formData);
    } catch (err: any) {
      setFormError(err.message || 'حدث خطأ أثناء إنشاء المشروع');
    } finally {
      setLoading(false);
    }
  };

  // الحصول على اسم اللغة من المعرف
  const getLanguageName = (languageId: number) => {
    const language = languages.find(lang => lang.languageId === languageId);
    return language ? language.languageName : 'غير معروف';
  };

  // تصفية اللغات المتاحة للهدف (استبعاد لغة المصدر)
  const availableTargetLanguages = languages.filter(
    lang => lang.languageId !== formData.sourceLanguageId
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* رسائل الخطأ */}
      {(error || formError) && (
        <div className="bg-destructive/10 border border-destructive rounded-lg p-4">
          <div className="flex items-center gap-2 text-destructive">
            <AlertCircle className="w-5 h-5" />
            <span className="font-medium">{formError || error}</span>
          </div>
        </div>
      )}

      {/* حقل اسم المشروع */}
      <div className="space-y-2">
        <Label htmlFor="projectName" className="text-sm font-medium">
          اسم المشروع *
        </Label>
        <Input
          id="projectName"
          type="text"
          placeholder="أدخل اسم المشروع (مثال: ترجمة المستندات الطبية)"
          value={formData.projectName}
          onChange={(e) => handleInputChange('projectName', e.target.value)}
          disabled={loading}
          className="bg-background"
          minLength={3}
          maxLength={255}
        />
        <p className="text-xs text-muted-foreground">
          اختر اسمًا واضحًا يصف محتوى المشروع (3-255 حرف)
        </p>
      </div>

      {/* حقل وصف المشروع */}
      <div className="space-y-2">
        <Label htmlFor="description" className="text-sm font-medium">
          وصف المشروع
        </Label>
        <Textarea
          id="description"
          placeholder="أدخل وصفًا مختصرًا للمشروع (اختياري)"
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          disabled={loading}
          className="bg-background min-h-[100px] resize-vertical"
          maxLength={1000}
        />
        <p className="text-xs text-muted-foreground">
          {formData.description.length}/1000 حرف
        </p>
      </div>

      {/* قسم اللغات */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* لغة المصدر */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sourceLanguage" className="text-sm font-medium flex items-center gap-2">
              <Languages className="w-4 h-4" />
              لغة المصدر *
            </Label>
            <Select
              value={formData.sourceLanguageId.toString()}
              onValueChange={handleSourceLanguageChange}
              disabled={loading}
            >
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="اختر لغة المصدر" />
              </SelectTrigger>
              <SelectContent>
                {languages.map((language) => (
                  <SelectItem 
                    key={language.languageId} 
                    value={language.languageId.toString()}
                  >
                    <div className="flex items-center gap-2">
                      <span>{language.languageName}</span>
                      <Badge variant="outline" className="text-xs">
                        {language.languageCode}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {language.textDirection === 'RTL' ? 'يمين' : 'يسار'}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              اللغة الأصلية للنص المراد ترجمته
            </p>
          </div>

          {/* لغة المصدر المختارة */}
          {formData.sourceLanguageId > 0 && (
            <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Languages className="w-4 h-4 text-primary" />
                  <span className="font-medium">
                    {getLanguageName(formData.sourceLanguageId)}
                  </span>
                </div>
                <Badge variant="default">لغة المصدر</Badge>
              </div>
            </div>
          )}
        </div>

        {/* لغات الهدف */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Languages className="w-4 h-4" />
              لغات الهدف *
            </Label>
            
            {/* قائمة لغات الهدف المختارة */}
            {formData.targetLanguageIds.length > 0 && (
              <div className="flex flex-wrap gap-2 p-3 bg-muted/50 rounded-lg min-h-[42px]">
                {formData.targetLanguageIds.map(languageId => (
                  <Badge 
                    key={languageId} 
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    {getLanguageName(languageId)}
                    <button
                      type="button"
                      onClick={() => removeTargetLanguage(languageId)}
                      className="hover:text-destructive transition-colors"
                      disabled={loading}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}

            {/* قائمة الاختيار */}
            <div className="space-y-2 max-h-48 overflow-y-auto border rounded-lg p-3">
              {availableTargetLanguages.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  {formData.sourceLanguageId 
                    ? 'اختر لغة المصدر أولاً' 
                    : 'لا توجد لغات متاحة'
                  }
                </p>
              ) : (
                availableTargetLanguages.map((language) => (
                  <div key={language.languageId} className="flex items-center space-x-2 space-x-reverse">
                    <Checkbox
                      id={`target-${language.languageId}`}
                      checked={formData.targetLanguageIds.includes(language.languageId)}
                      onCheckedChange={(checked: boolean) => 
                        handleTargetLanguageChange(language.languageId, checked as boolean)
                      }
                      disabled={loading}
                    />
                    <Label
                      htmlFor={`target-${language.languageId}`}
                      className="flex items-center gap-2 text-sm font-normal flex-1 cursor-pointer py-2"
                    >
                      <span>{language.languageName}</span>
                      <Badge variant="outline" className="text-xs">
                        {language.languageCode}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {language.textDirection === 'RTL' ? 'يمين' : 'يسار'}
                      </Badge>
                    </Label>
                  </div>
                ))
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              اختر واحدة أو أكثر من اللغات المستهدفة للترجمة
            </p>
          </div>
        </div>
      </div>

      {/* أزرار الإجراء */}
      <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
        <Button 
          type="submit" 
          disabled={loading}
          className="gap-2 flex-1"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              جاري الإنشاء...
            </>
          ) : (
            <>
              <Languages className="w-4 h-4" />
              إنشاء المشروع والمتابعة
            </>
          )}
        </Button>
        
        <Button 
          type="button" 
          variant="outline" 
          disabled={loading}
          asChild
          className="flex-1 sm:flex-none"
        >
          <a href="/dashboard/data-entry/projects">
            إلغاء
          </a>
        </Button>
      </div>

      {/* معلومات إضافية */}
      <div className="bg-muted/30 rounded-lg p-4">
        <h4 className="font-medium text-sm mb-2">ماذا يحدث بعد الإنشاء؟</h4>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li>• سيتم توجيهك تلقائيًا إلى صفحة إدارة الفقرات</li>
          <li>• يمكنك إضافة النصوص يدويًا أو تقسيم النص الكبير إلى فقرات</li>
          <li>• بعد إضافة النصوص، يمكنك تعيين المترجمين والمراجعين</li>
          <li>• يمكنك تعديل بيانات المشروع في أي وقت</li>
        </ul>
      </div>
    </form>
  );
}