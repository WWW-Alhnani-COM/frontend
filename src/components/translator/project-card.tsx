'use client';

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  assignment: {
    projectId: string;
    projectName: string;
    sourceLanguage: string;
    targetLanguage: string;
  };
  children?: React.ReactNode;
  className?: string;
}

export function ProjectCard({ assignment, children, className }: ProjectCardProps) {
  return (
    <Card className={cn("border-border hover:border-primary/50 transition-colors", className)}>
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-lg">{assignment.projectName}</h3>
            <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
              <span>{assignment.sourceLanguage}</span>
              <span>→</span>
              <span>{assignment.targetLanguage}</span>
            </div>
          </div>
          <div className="bg-primary/10 text-primary rounded-full h-8 w-8 flex items-center justify-center font-medium">
            {assignment.projectName.charAt(0)}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {children}
      </CardContent>
    </Card>
  );
}