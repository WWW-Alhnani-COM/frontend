'use client';

import { useState, useEffect, useRef } from 'react';
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { 
  Undo2, 
  Redo2, 
  Languages, 
  SpellCheck,
  History
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TranslationEditorProps {
  value: string;
  onChange: (value: string) => void;
  sourceLanguage: string;
  targetLanguage: string;
  originalText: string;
  className?: string;
}

export function TranslationEditor({ 
  value, 
  onChange, 
  sourceLanguage, 
  targetLanguage, 
  originalText,
  className 
}: TranslationEditorProps) {
  const [history, setHistory] = useState<string[]>([value]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [spellingErrors, setSpellingErrors] = useState<number[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // حفظ التاريخ عند التغيير
  useEffect(() => {
    if (value !== history[historyIndex]) {
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(value);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
    }
  }, [value]);

  // التحقق من الأخطاء الإملائية (مبدئي)
  useEffect(() => {
    const checkSpelling = () => {
      // في الإنتاج، استخدم مكتبة مثل spellchecker
      const words = value.split(/\s+/);
      const errorPositions = words
        .map((word, index) => {
          if (word.length > 0 && word.length < 3 && !/^\d+$/.test(word)) {
            return index;
          }
          return null;
        })
        .filter((pos): pos is number => pos !== null);
      
      setSpellingErrors(errorPositions);
    };
    
    const timer = setTimeout(checkSpelling, 1000);
    return () => clearTimeout(timer);
  }, [value]);

  const undo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(prev => prev - 1);
      onChange(history[historyIndex - 1]);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(prev => prev + 1);
      onChange(history[historyIndex + 1]);
    }
  };

  const restoreOriginal = () => {
    onChange(originalText);
  };

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-center justify-between p-2 border-b border-border bg-muted/50 rounded-t-lg">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm font-medium">
            <Languages className="h-3 w-3" />
            {targetLanguage}
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={restoreOriginal}
            className="hover:bg-accent"
          >
            <History className="h-4 w-4 mr-1" />
            استعادة الأصلي
          </Button>
        </div>
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={undo}
            disabled={historyIndex === 0}
            className="hover:bg-accent"
          >
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={redo}
            disabled={historyIndex === history.length - 1}
            className="hover:bg-accent"
          >
            <Redo2 className="h-4 w-4" />
          </Button>
          <div className="border-l border-border h-4 mx-1"></div>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <SpellCheck className={`h-4 w-4 ${spellingErrors.length > 0 ? 'text-yellow-500' : 'text-green-500'}`} />
            <span>{spellingErrors.length} أخطاء إملائية</span>
          </div>
        </div>
      </div>
      
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`اكتب الترجمة إلى ${targetLanguage}...`}
        className="min-h-[300px] font-medium text-lg resize-none rounded-t-none focus-visible:ring-0 focus-visible:ring-offset-0"
        dir="auto"
      />
      
      {spellingErrors.length > 0 && (
        <div className="text-xs text-yellow-500 bg-yellow-50/50 p-2 rounded-b-lg">
          <div className="flex items-center gap-1">
            <SpellCheck className="h-3 w-3" />
            <span>تم اكتشاف {spellingErrors.length} أخطاء إملائية. يرجى المراجعة قبل التسليم.</span>
          </div>
        </div>
      )}
    </div>
  );
}