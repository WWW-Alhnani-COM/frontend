// src/app/dashboard/translator/drafts/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, FileText, Clock, Edit3, Trash2, Search, Filter, ChevronDown, ChevronUp, CheckCircle } from "lucide-react";
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// --- Interfaces based on API documentation ---
interface TranslationResponseDto {
  translationId: number;
  paragraphId: number;
  originalText: string;
  translatedText: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  // ... other fields if needed
}

interface ParagraphResponseDto {
  paragraphId: number;
  projectId: number;
  originalText: string;
  paragraphType?: string;
  position: number;
  wordCount: number;
  createdAt: string;
  // ... other fields if needed
}

interface AssignmentResponseDto {
  assignmentId: number;
  projectId: number;
  projectName: string;
  userId: number;
  userName: string;
  userEmail: string;
  role: string;
  targetLanguageId: number;
  targetLanguageName: string;
  status: string;
  assignedAt: string;
  deadline?: string;
  completedAt?: string;
  isOverdue: boolean;
  translationCount: number;
  reviewCount: number;
  // ... other fields if needed
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
  timestamp?: string;
}

// --- Helper functions ---
const formatDate = (dateString: string | undefined | null) => {
  if (!dateString) return 'غير محدد';
  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('ar-EG', options);
};

const getStatusBadgeVariant = (status: string) => {
  switch (status.toLowerCase()) {
    case 'draft':
      return 'outline';
    case 'submitted':
      return 'default';
    case 'in review':
      return 'secondary';
    case 'approved':
      return 'default'; // Changed from 'success' to 'default' to match shadcn/ui
    case 'rejected':
      return 'destructive';
    default:
      return 'outline';
  }
};

const getStatusIcon = (status: string) => {
  switch (status.toLowerCase()) {
    case 'draft':
      return <Clock className="w-4 h-4" />;
    case 'submitted':
      return <FileText className="w-4 h-4" />;
    case 'in review':
      return <FileText className="w-4 h-4" />;
    case 'approved':
      return <CheckCircle className="w-4 h-4" />;
    case 'rejected':
      return <AlertCircle className="w-4 h-4" />;
    default:
      return <AlertCircle className="w-4 h-4" />;
  }
};

export default function TranslatorDraftsPage() {
  const [translations, setTranslations] = useState<TranslationResponseDto[]>([]);
  const [filteredTranslations, setFilteredTranslations] = useState<TranslationResponseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<{ userId: number; userType: string; firstName: string } | null>(null);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortField, setSortField] = useState<'createdAt' | 'updatedAt'>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    // Get user info from localStorage
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          setUser(userData);
        } catch (e) {
          console.error('Error parsing user from localStorage:', e);
          setError('Failed to parse user information.');
        }
      } else {
        setError('User information not found. Please log in.');
      }
    }
  }, []);

  useEffect(() => {
    if (!user?.userId) return;

    const fetchData = async () => {
      try {
        // Fetch Drafts for Translator user
        // Using the endpoint to get translations with status = Draft for the user
        const translationsResponse = await fetch(`http://localhost:5296/api/Translations/user/${user.userId}?status=Draft`);
        if (!translationsResponse.ok) {
          throw new Error(`HTTP error! status: ${translationsResponse.status}`);
        }
        const translationsResult: ApiResponse<TranslationResponseDto[]> = await translationsResponse.json();
        if (translationsResult.success && translationsResult.data) {
          setTranslations(translationsResult.data);
          setFilteredTranslations(translationsResult.data);
        } else {
          throw new Error(translationsResult.message || 'Failed to fetch drafts.');
        }

      } catch (err: any) {
        console.error('Error fetching translator drafts ', err);
        setError(err.message || 'An unexpected error occurred while fetching drafts data.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.userId]);

  // Apply filters and sorting whenever filters or translations change
  useEffect(() => {
    let result = [...translations];

    // Apply status filter
    if (statusFilter !== 'all') {
      result = result.filter(translation => translation.status.toLowerCase() === statusFilter.toLowerCase());
    }

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(translation => 
        translation.originalText.toLowerCase().includes(query) ||
        translation.translatedText.toLowerCase().includes(query)
      );
    }

    // Apply sorting
    result.sort((a, b) => {
      const dateA = a[sortField] ? new Date(a[sortField]).getTime() : 0; // Fixed: Check for undefined
      const dateB = b[sortField] ? new Date(b[sortField]).getTime() : 0; // Fixed: Check for undefined
      return sortDirection === 'asc' ? dateA - dateB : dateB - dateA;
    });

    setFilteredTranslations(result);
  }, [translations, statusFilter, searchQuery, sortField, sortDirection]);

  if (error) {
    return (
      <div className="container mx-auto py-6 px-4 md:px-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!user) {
    return null; // Or redirect to login if no user in localStorage
  }

  // Get counts for stats
  const draftCount = translations.filter(t => t.status === 'Draft').length;
  const submittedCount = translations.filter(t => t.status === 'Submitted').length;
  const inReviewCount = translations.filter(t => t.status === 'In Review').length;

  return (
    <div className="container mx-auto py-6 px-4 md:px-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">إدارة المسودات</h1>
        <p className="text-muted-foreground">
          إدارة المسودات غير المكتملة.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>المسودات النشطة</CardDescription>
            <CardTitle className="text-2xl font-bold">{draftCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>الترجمات المقدمة</CardDescription>
            <CardTitle className="text-2xl font-bold">{submittedCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>الترجمات في المراجعة</CardDescription>
            <CardTitle className="text-2xl font-bold">{inReviewCount}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            تصفية وبحث
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="بحث في النصوص..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
            />
          </div>
          
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border rounded-md px-3 py-2 text-sm"
            >
              <option value="all">جميع الحالات</option>
              <option value="Draft">مسودة</option>
              <option value="Submitted">مقدمة</option>
              <option value="In Review">قيد المراجعة</option>
              <option value="Approved">موافق عليها</option>
              <option value="Rejected">مرفوضة</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Drafts Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>المسودات</span>
            <Button variant="outline" size="sm">
              <ChevronDown className="w-4 h-4 mr-1" />
              ترتيب حسب
              <select
                value={sortField}
                onChange={(e) => setSortField(e.target.value as any)}
                className="ml-2 bg-transparent border-none outline-none"
              >
                <option value="createdAt">تاريخ الإنشاء</option>
                <option value="updatedAt">آخر تحديث</option>
              </select>
              {sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />}
            </Button>
          </CardTitle>
          <CardDescription>
            المسودات غير المكتملة.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, idx) => (
                <Skeleton key={idx} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredTranslations.length === 0 ? (
            <div className="text-center py-8">
              <Alert variant="default">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  لا توجد مسودات متاحة.
                </AlertDescription>
              </Alert>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>النص الأصلي</TableHead>
                  <TableHead>الترجمة</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>الإدخال</TableHead>
                  <TableHead>التحديث</TableHead>
                  <TableHead>الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTranslations.map((translation) => (
                  <TableRow key={translation.translationId}>
                    <TableCell className="max-w-xs truncate">
                      {translation.originalText.substring(0, 100)}...
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {translation.translatedText.substring(0, 100)}...
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(translation.status)}>
                        <div className="flex items-center gap-1">
                          {getStatusIcon(translation.status)}
                          {translation.status}
                        </div>
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDate(translation.createdAt)}</TableCell>
                    <TableCell>{formatDate(translation.updatedAt)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/dashboard/translator/translations/${translation.translationId}/edit`}>
                            <Edit3 className="w-4 h-4" />
                          </Link>
                        </Button>
                        <Button variant="outline" size="sm" className="text-red-500 hover:text-red-700">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}