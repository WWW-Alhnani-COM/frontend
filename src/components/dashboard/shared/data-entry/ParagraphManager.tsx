// src/components/dashboard/data-entry/ParagraphManager.tsx
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, FileText, Upload, Type } from 'lucide-react';
import { ParagraphEditor } from './ParagraphEditor';
import { ParagraphList } from './ParagraphList';

export interface Paragraph {
  paragraphId: number;
  projectId: number;
  originalText: string;
  paragraphType?: string;
  position: number;
  wordCount: number;
  createdAt: string;
}

interface ParagraphManagerProps {
  projectId: number;
  paragraphs: Paragraph[];
  onParagraphsUpdate: (paragraphs: Paragraph[]) => void;
}

export function ParagraphManager({ projectId, paragraphs, onParagraphsUpdate }: ParagraphManagerProps) {
  const [activeTab, setActiveTab] = useState('list');
  const [editingParagraph, setEditingParagraph] = useState<Paragraph | null>(null);

  // إضافة فقرة جديدة
  const handleAddParagraph = async (text: string, paragraphType?: string) => {
    try {
      const newParagraph = {
        projectId,
        originalText: text,
        paragraphType: paragraphType || 'Normal',
        position: paragraphs.length + 1,
        wordCount: text.split(/\s+/).filter(word => word.length > 0).length
      };

      const response = await fetch('http://localhost:5296/api/Paragraphs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newParagraph),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'فشل في إضافة الفقرة');
      }

      if (result.success) {
        const updatedParagraphs = [...paragraphs, result.data];
        onParagraphsUpdate(updatedParagraphs);
        setActiveTab('list');
        return true;
      } else {
        throw new Error(result.message || 'فشل في إضافة الفقرة');
      }
    } catch (error) {
      console.error('Error adding paragraph:', error);
      throw error;
    }
  };

  // تعديل فقرة موجودة
  const handleEditParagraph = async (paragraphId: number, text: string, paragraphType?: string) => {
    try {
      const updatedParagraph = {
        originalText: text,
        paragraphType: paragraphType || 'Normal',
        wordCount: text.split(/\s+/).filter(word => word.length > 0).length
      };

      const response = await fetch(`http://localhost:5296/api/Paragraphs/${paragraphId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedParagraph),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'فشل في تعديل الفقرة');
      }

      if (result.success) {
        const updatedParagraphs = paragraphs.map(p => 
          p.paragraphId === paragraphId ? { ...p, ...updatedParagraph } : p
        );
        onParagraphsUpdate(updatedParagraphs);
        setEditingParagraph(null);
        setActiveTab('list');
        return true;
      } else {
        throw new Error(result.message || 'فشل في تعديل الفقرة');
      }
    } catch (error) {
      console.error('Error editing paragraph:', error);
      throw error;
    }
  };

  // حذف فقرة
  const handleDeleteParagraph = async (paragraphId: number) => {
    try {
      const response = await fetch(`http://localhost:5296/api/Paragraphs/${paragraphId}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'فشل في حذف الفقرة');
      }

      if (result.success) {
        const updatedParagraphs = paragraphs.filter(p => p.paragraphId !== paragraphId);
        onParagraphsUpdate(updatedParagraphs);
        return true;
      } else {
        throw new Error(result.message || 'فشل في حذف الفقرة');
      }
    } catch (error) {
      console.error('Error deleting paragraph:', error);
      throw error;
    }
  };

  // بدء التعديل
  const startEditing = (paragraph: Paragraph) => {
    setEditingParagraph(paragraph);
    setActiveTab('edit');
  };

  // إلغاء التعديل
  const cancelEditing = () => {
    setEditingParagraph(null);
    setActiveTab('list');
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <CardTitle>إدارة الفقرات</CardTitle>
            <CardDescription>
              أضف، عدل، أو احذف فقرات النص للمشروع
            </CardDescription>
          </div>
          
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setEditingParagraph(null);
                setActiveTab('add');
              }}
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              فقرة جديدة
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="list" className="gap-2">
              <FileText className="w-4 h-4" />
              قائمة الفقرات
            </TabsTrigger>
            <TabsTrigger value="add" className="gap-2">
              <Plus className="w-4 h-4" />
              إضافة فقرة
            </TabsTrigger>
            <TabsTrigger value="edit" className="gap-2" disabled={!editingParagraph}>
              <Type className="w-4 h-4" />
              تعديل فقرة
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="list" className="space-y-4">
            <ParagraphList
              paragraphs={paragraphs}
              onEdit={startEditing}
              onDelete={handleDeleteParagraph}
            />
          </TabsContent>
          
          <TabsContent value="add">
            <ParagraphEditor
              mode="add"
              onSubmit={handleAddParagraph}
              onCancel={() => setActiveTab('list')}
            />
          </TabsContent>
          
          <TabsContent value="edit">
            {editingParagraph && (
              <ParagraphEditor
                mode="edit"
                paragraph={editingParagraph}
                onSubmit={(text: string, type: string | undefined) => handleEditParagraph(editingParagraph.paragraphId, text, type)}
                onCancel={cancelEditing}
              />
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}