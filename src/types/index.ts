export interface User {
  userId: number;
  username: string;
  email: string;
  fullName: string;
  userType: 'Manager' | 'Supervisor' | 'Reviewer' | 'Translator' | 'DataEntry';
  isActive: boolean;
  createdAt?: string;
  lastLogin?: string;
}

export interface Project {
  projectId: number;
  projectName: string;
  description?: string;
  sourceLanguageId: number;
  sourceLanguage?: Language;
  targetLanguages?: Language[];
  status: 'Active' | 'Completed' | 'Delayed' | 'OnHold';
  createdBy: number;
  createdAt: string;
  updatedAt?: string;
}

export interface Language {
  languageId: number;
  name: string;
  code: string;
  isActive: boolean;
  direction?: 'LTR' | 'RTL';
}

export interface Paragraph {
  paragraphId: number;
  projectId: number;
  text: string;
  order: number;
  createdAt: string;
}

export interface Assignment {
  assignmentId: number;
  projectId: number;
  project?: Project;
  userId: number;
  user?: User;
  role: 'Translator' | 'Reviewer' | 'DataEntry';
  targetLanguageId?: number;
  targetLanguage?: Language;
  status: 'Pending' | 'InProgress' | 'Completed';
  assignedAt: string;
  completedAt?: string;
}

export interface Translation {
  translationId: number;
  assignmentId: number;
  assignment?: Assignment;
  paragraphId: number;
  paragraph?: Paragraph;
  translatedText: string;
  status: 'Draft' | 'Submitted' | 'InReview' | 'Approved' | 'Rejected';
  createdAt: string;
  submittedAt?: string;
}

export interface Review {
  reviewId: number;
  translationId: number;
  translation?: Translation;
  reviewerId: number;
  reviewer?: User;
  reviewedText: string;
  qualityScore?: number;
  comments?: string;
  status: 'Pending' | 'Submitted';
  createdAt: string;
  submittedAt?: string;
}

export interface Approval {
  approvalId: number;
  reviewId: number;
  review?: Review;
  supervisorId: number;
  supervisor?: User;
  decision: 'Pending' | 'Approved' | 'Rejected';
  comments?: string;
  decidedAt?: string;
}

export interface Notification {
  notificationId: number;
  userId: number;
  message: string;
  type: 'Info' | 'Warning' | 'Success' | 'Error';
  isRead: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalUsers: number;
  activeUsers: number;
  totalTranslations: number;
  pendingReviews: number;
  pendingApprovals: number;
}

export interface UserPerformance {
  userId: number;
  userName: string;
  totalAssignments: number;
  completedAssignments: number;
  averageQualityScore?: number;
  averageCompletionTime?: number;
}

export interface ProjectStats {
  projectId: number;
  projectName: string;
  totalParagraphs: number;
  translatedParagraphs: number;
  reviewedParagraphs: number;
  approvedParagraphs: number;
  progressPercentage: number;
}
