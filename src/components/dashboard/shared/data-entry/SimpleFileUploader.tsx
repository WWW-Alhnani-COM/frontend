// components/dashboard/shared/data-entry/SimpleFileUploader.tsx
'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { FileText, Upload, X, AlertCircle, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SimpleFileUploaderProps {
  projectId: number;
  onFileProcessed: (paragraphs: any[]) => void;
  acceptedFileTypes?: string;
  maxSize?: number;
}

export function SimpleFileUploader({ 
  projectId, 
  onFileProcessed,
  acceptedFileTypes = ".doc,.docx,.pdf,.txt",
  maxSize = 10 * 1024 * 1024 // 10MB
}: SimpleFileUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // التحقق من نوع الملف
    const allowedTypes = acceptedFileTypes.split(',').map(type => type.trim());
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    
    if (!allowedTypes.includes(fileExtension)) {
      setError(`نوع الملف غير مدعوم. المسموح: ${acceptedFileTypes}`);
      return;
    }

    // التحقق من حجم الملف
    if (file.size > maxSize) {
      setError(`حجم الملف كبير جداً. الحد الأقصى: ${maxSize / 1024 / 1024}MB`);
      return;
    }

    setUploadedFile(file);
    setError(null);
    handleFileUpload(file);
  };

  const handleFileUpload = async (file: File) => {
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('projectId', projectId.toString());

      const response = await fetch(`http://localhost:5296/api/Paragraphs/upload/${projectId}`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('فشل في معالجة الملف');
      }

      const result = await response.json();
      
      if (result.success) {
        onFileProcessed(result.data);
      } else {
        throw new Error(result.message || 'حدث خطأ أثناء معالجة الملف');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) {
      setUploadedFile(file);
      setError(null);
      handleFileUpload(file);
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept={acceptedFileTypes}
        className="hidden"
      />

      {!uploadedFile ? (
        <Card 
          className="border-2 border-dashed border-muted-foreground/25 cursor-pointer transition-colors hover:border-primary"
          onClick={triggerFileInput}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <CardContent className="p-6 text-center">
            <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <div className="space-y-2">
              <p className="font-medium">
                انقر لاختيار ملف أو اسحبه هنا
              </p>
              <p className="text-sm text-muted-foreground">
                يدعم: DOC, DOCX, PDF, TXT (بحد أقصى 10MB)
              </p>
              <Button type="button" variant="outline" className="mt-2">
                اختر ملف
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-muted/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="w-8 h-8 text-primary" />
                <div>
                  <p className="font-medium">{uploadedFile.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={removeFile}
                disabled={uploading}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {uploading && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
          جاري معالجة الملف...
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 text-sm text-destructive">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {!uploading && !error && uploadedFile && (
        <div className="flex items-center gap-2 text-sm text-green-600">
          <CheckCircle className="w-4 h-4" />
          تم معالجة الملف بنجاح
        </div>
      )}
    </div>
  );
}