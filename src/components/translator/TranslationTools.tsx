'use client';

import { useState } from 'react';
import { Search, Book, Database, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface TranslationToolsProps {
  onTermSelect: (term: string) => void;
  currentText: string;
}

export function TranslationTools({ onTermSelect, currentText }: TranslationToolsProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [dictionaryResults, setDictionaryResults] = useState<any[]>([]);
  const [memoryResults, setMemoryResults] = useState<any[]>([]);

  const searchDictionary = async () => {
    // محاكاة البحث في القاموس
    const mockResults = [
      { term: searchTerm, translation: 'ترجمة المقصود', category: 'عام' },
      { term: searchTerm, translation: 'ترجمة أخرى', category: 'متخصص' }
    ];
    setDictionaryResults(mockResults);
  };

  const searchTranslationMemory = async () => {
    // محاكاة البحث في ذاكرة الترجمة
    const mockResults = [
      { source: 'نص مشابه', target: 'Similar text', similarity: 0.85 },
      { source: 'نص آخر', target: 'Another text', similarity: 0.72 }
    ];
    setMemoryResults(mockResults);
  };

  const analyzeText = () => {
    // محاكاة تحليل النص
    const words = currentText.split(/\s+/).filter(word => word.length > 0);
    const characters = currentText.length;
    
    return { words: words.length, characters };
  };

  const textStats = analyzeText();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          أدوات الترجمة المساعدة
        </CardTitle>
        <CardDescription>
          استخدم هذه الأدوات لتحسين جودة وسرعة الترجمة
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <Tabs defaultValue="dictionary" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="dictionary" className="flex items-center gap-2">
              <Book className="h-4 w-4" />
              القواميس
            </TabsTrigger>
            <TabsTrigger value="memory" className="flex items-center gap-2">
              <Database className="h-4 w-4" />
              الذاكرة
            </TabsTrigger>
            <TabsTrigger value="analysis" className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              التحليل
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="dictionary" className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="ابحث عن مصطلح..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Button onClick={searchDictionary}>
                <Search className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="space-y-2">
              {dictionaryResults.map((result, index) => (
                <div key={index} className="p-3 border rounded-lg hover:bg-muted cursor-pointer">
                  <div className="font-medium">{result.term}</div>
                  <div className="text-sm text-muted-foreground">{result.translation}</div>
                  <div className="text-xs text-primary mt-1">{result.category}</div>
                </div>
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="memory" className="space-y-4">
            <Button onClick={searchTranslationMemory} className="w-full">
              البحث في ذاكرة الترجمة
            </Button>
            
            <div className="space-y-2">
              {memoryResults.map((result, index) => (
                <div key={index} className="p-3 border rounded-lg">
                  <div className="font-medium">{result.source}</div>
                  <div className="text-sm text-muted-foreground">{result.target}</div>
                  <div className="text-xs text-primary mt-1">
                    تشابه: {(result.similarity * 100).toFixed(1)}%
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="analysis" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold">{textStats.words}</div>
                  <div className="text-sm text-muted-foreground">كلمة</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold">{textStats.characters}</div>
                  <div className="text-sm text-muted-foreground">حرف</div>
                </CardContent>
              </Card>
            </div>
            
            <div className="text-sm text-muted-foreground">
              <div>• الوقت المقدر: {(textStats.words / 250 * 60).toFixed(0)} دقيقة</div>
              <div>• مستوى الصعوبة: متوسط</div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}