// src/components/dashboard/data-entry/ProjectCard.tsx
'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Calendar, Users, FileText } from 'lucide-react';
import Link from 'next/link';

interface Project {
  projectId: number;
  projectName: string;
  description?: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  totalParagraphs: number;
  wordCount: number;
}

interface ProjectCardProps {
  project: Project;
  progress: number;
}

export function ProjectCard({ project, progress }: ProjectCardProps) {
  const getStatusBadge = (status: string) => {
    const statusConfig: { [key: string]: { variant: "default" | "secondary" | "destructive" | "outline", label: string } } = {
      'Active': { variant: 'default', label: 'نشط' },
      'Pending': { variant: 'secondary', label: 'في الانتظار' },
      'Completed': { variant: 'outline', label: 'مكتمل' },
      'Overdue': { variant: 'destructive', label: 'متأخر' },
      'Draft': { variant: 'secondary', label: 'مسودة' }
    };
    
    const config = statusConfig[status] || statusConfig['Pending'];
    
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <h3 className="font-semibold text-lg">{project.projectName}</h3>
            {getStatusBadge(project.status)}
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/dashboard/data-entry/projects/${project.projectId}`}>
              التفاصيل
            </Link>
          </Button>
        </div>

        {project.description && (
          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
            {project.description}
          </p>
        )}

        {/* شريط التقدم */}
        <div className="space-y-2 mb-3">
          <div className="flex justify-between text-sm">
            <span>التقدم</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* الإحصائيات */}
        <div className="grid grid-cols-3 gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span>{formatDate(project.createdAt)}</span>
          </div>
          <div className="flex items-center gap-1">
            <FileText className="w-4 h-4" />
            <span>{project.totalParagraphs} فقرة</span>
          </div>
          <div className="flex items-center gap-1">
            <FileText className="w-4 h-4" />
            <span>{project.wordCount} كلمة</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}