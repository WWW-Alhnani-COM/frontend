

'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { 
  ChevronLeft, 
  ChevronRight,
  LayoutGrid,
  List,
  FileText,
  ChevronDown
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Assignment {
  assignmentId: number;
  projectId: string;
  projectName: string;
  status: string;
}

interface ProjectSwitcherProps {
  assignments: Assignment[];
}

export function ProjectSwitcher({ assignments }: ProjectSwitcherProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  // تقسيم المشاريع إلى صفحات
  const totalPages = Math.ceil(assignments.length / itemsPerPage);
  const currentProjects = assignments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="flex items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            <FileText className="h-4 w-4 ml-2" />
            المشاريع
            <ChevronDown className="h-4 w-4 mr-1" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          {assignments.map((project) => (
            <DropdownMenuItem 
              key={project.assignmentId}
              onClick={() => window.location.href = `/dashboard/translator/projects/${project.projectId}`}
              className="flex items-center gap-2"
            >
              <span className="truncate">{project.projectName}</span>
              <span className={`ml-auto text-xs px-2 py-0.5 rounded ${
                project.status === 'InProgress' ? 'bg-blue-100 text-blue-800' :
                project.status === 'Completed' ? 'bg-green-100 text-green-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {project.status === 'InProgress' ? 'نشط' : 
                 project.status === 'Completed' ? 'مكتمل' : 'معلق'}
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="flex items-center gap-1 border rounded-md border-border">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setViewMode('grid')}
          className={viewMode === 'grid' ? 'bg-accent' : ''}
        >
          <LayoutGrid className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setViewMode('list')}
          className={viewMode === 'list' ? 'bg-accent' : ''}
        >
          <List className="h-4 w-4" />
        </Button>
        <div className="border-l border-border h-6 mx-1"></div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
          disabled={currentPage === 1}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm px-2">
          {currentPage} من {totalPages}
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
          disabled={currentPage === totalPages}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}