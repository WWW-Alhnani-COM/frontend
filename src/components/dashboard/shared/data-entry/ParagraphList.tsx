// src/components/dashboard/data-entry/ParagraphList.tsx
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Edit, Trash2, Eye, MoreHorizontal } from 'lucide-react';
import { Paragraph } from './ParagraphManager';

interface ParagraphListProps {
  paragraphs: Paragraph[];
  onEdit: (paragraph: Paragraph) => void;
  onDelete: (paragraphId: number) => void;
}

export function ParagraphList({ paragraphs, onEdit, onDelete }: ParagraphListProps) {
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = async (paragraphId: number) => {
    if (!confirm('هل أنت متأكد من حذف هذه الفقرة؟ لا يمكن التراجع عن هذا الإجراء.')) {
      return;
    }

    setDeletingId(paragraphId);
    try {
      await onDelete(paragraphId);
    } catch (error) {
      console.error('Error deleting paragraph:', error);
    } finally {
      setDeletingId(null);
    }
  };

  const getTypeBadge = (type?: string) => {
    const typeConfig = {
      Normal: { variant: 'outline' as const, label: 'عادي' },
      Title: { variant: 'default' as const, label: 'عنوان' },
      Subtitle: { variant: 'secondary' as const, label: 'عنوان فرعي' },
      Quote: { variant: 'default' as const, label: 'اقتباس' },
      Note: { variant: 'outline' as const, label: 'ملاحظة' }
    };
    
    return typeConfig[type as keyof typeof typeConfig] || typeConfig.Normal;
  };

  if (paragraphs.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
          <Eye className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">لا توجد فقرات</h3>
        <p className="text-muted-foreground mb-6">
          ابدأ بإضافة أول فقرة للمشروع
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">#</TableHead>
            <TableHead>نص الفقرة</TableHead>
            <TableHead className="w-24">النوع</TableHead>
            <TableHead className="w-20">الكلمات</TableHead>
            <TableHead className="w-32">الإجراءات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paragraphs.map((paragraph, index) => {
            const typeInfo = getTypeBadge(paragraph.paragraphType);
            const previewText = paragraph.originalText.length > 100 
              ? paragraph.originalText.substring(0, 100) + '...' 
              : paragraph.originalText;

            return (
              <TableRow key={paragraph.paragraphId}>
                <TableCell className="font-medium">
                  {index + 1}
                </TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <div className="text-sm line-clamp-2" dir="auto">
                      {previewText}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(paragraph.createdAt).toLocaleDateString('ar-SA')}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={typeInfo.variant}>
                    {typeInfo.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="text-center">
                    <span className="font-medium">{paragraph.wordCount}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(paragraph)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(paragraph.paragraphId)}
                      disabled={deletingId === paragraph.paragraphId}
                    >
                      {deletingId === paragraph.paragraphId ? (
                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}