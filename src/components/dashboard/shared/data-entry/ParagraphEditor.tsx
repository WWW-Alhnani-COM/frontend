// src/components/dashboard/data-entry/ParagraphEditor.tsx
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Save, X, Type, FileText } from 'lucide-react';
import { Paragraph } from './ParagraphManager';

interface ParagraphEditorProps {
  mode: 'add' | 'edit';
  paragraph?: Paragraph;
  onSubmit: (text: string, paragraphType?: string) => Promise<boolean>;
  onCancel: () => void;
}

export function ParagraphEditor({ mode, paragraph, onSubmit, onCancel }: ParagraphEditorProps) {
  const [text, setText] = useState(paragraph?.originalText || '');
  const [paragraphType, setParagraphType] = useState(paragraph?.paragraphType || 'Normal');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (paragraph) {
      setText(paragraph.originalText);
      setParagraphType(paragraph.paragraphType || 'Normal');
    }
  }, [paragraph]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!text.trim()) {
      setError('نص الفقرة مطلوب');
      return;
    }

    if (text.trim().length < 5) {
      setError('النص يجب أن يكون على الأقل 5 أحرف');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const success = await onSubmit(text.trim(), paragraphType);
      if (success) {
        setText('');
        setParagraphType('Normal');
      }
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء حفظ الفقرة');
    } finally {
      setLoading(false);
    }
  };

  const wordCount = text.split(/\s+/).filter(word => word.length > 0).length;
  const charCount = text.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Type className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-semibold">
          {mode === 'add' ? 'إضافة فقرة جديدة' : 'تعديل الفقرة'}
        </h3>
      </div>

      {error && (
        <div className="bg-destructive/10 border border-destructive rounded-lg p-4">
          <div className="flex items-center gap-2 text-destructive">
            <FileText className="w-4 h-4" />
            <span className="font-medium">{error}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* نوع الفقرة */}
        <div className="space-y-2">
          <Label htmlFor="paragraphType">نوع الفقرة</Label>
          <Select value={paragraphType} onValueChange={setParagraphType}>
            <SelectTrigger>
              <SelectValue placeholder="اختر نوع الفقرة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Normal">عادي</SelectItem>
              <SelectItem value="Title">عنوان</SelectItem>
              <SelectItem value="Subtitle">عنوان فرعي</SelectItem>
              <SelectItem value="Quote">اقتباس</SelectItem>
              <SelectItem value="Note">ملاحظة</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* نص الفقرة */}
        <div className="space-y-2">
          <Label htmlFor="paragraphText">
            نص الفقرة *
            <Badge variant="outline" className="mr-2 text-xs">
              {wordCount} كلمة
            </Badge>
            <Badge variant="outline" className="text-xs">
              {charCount} حرف
            </Badge>
          </Label>
          <Textarea
            id="paragraphText"
            placeholder="أدخل نص الفقرة هنا... (5 أحرف على الأقل)"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setError(null);
            }}
            disabled={loading}
            className="min-h-[150px] resize-vertical font-medium text-lg leading-relaxed"
            dir="auto"
          />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>أدخل النص بلغة المصدر للمشروع</span>
            <span>{charCount}/5000 حرف</span>
          </div>
        </div>

        {/* أزرار الإجراء */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
          <Button 
            type="submit" 
            disabled={loading || !text.trim() || text.trim().length < 5}
            className="gap-2 flex-1"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                جاري الحفظ...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                {mode === 'add' ? 'إضافة الفقرة' : 'حفظ التعديلات'}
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

      {/* تلميحات */}
      <div className="bg-muted/30 rounded-lg p-4">
        <h4 className="font-medium text-sm mb-2">نصائح للإدخال:</h4>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li>• أدخل فقرات قصيرة وواضحة لتسهيل الترجمة</li>
          <li>• استخدم نوع "عنوان" للعناوين الرئيسية</li>
          <li>• استخدم نوع "اقتباس" للنصوص المنقولة</li>
          <li>• تأكد من صحة النص الإملائي والنحوي</li>
          <li>• تجنب الفقرات الطويلة جداً (أكثر من 200 كلمة)</li>
        </ul>
      </div>
    </div>
  );
}