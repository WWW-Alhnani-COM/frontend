const API_BASE_URL = 'http://localhost:5296/api';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public errors?: string[]
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
  const contentType = response.headers.get('content-type');
  
  if (!contentType?.includes('application/json')) {
    if (!response.ok) {
      throw new ApiError(
        `HTTP error! status: ${response.status}`,
        response.status
      );
    }
    return { success: true };
  }

  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(
      data.message || `HTTP error! status: ${response.status}`,
      response.status,
      data.errors
    );
  }

  return data;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    return await handleResponse<T>(response);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(
      error instanceof Error ? error.message : 'Network error occurred'
    );
  }
}

export const api = {
  // Generic methods
  get: <T>(endpoint: string) => request<T>(endpoint, { method: 'GET' }),
  
  post: <T>(endpoint: string, data?: any) =>
    request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }),
  
  put: <T>(endpoint: string, data?: any) =>
    request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }),
  
  patch: <T>(endpoint: string, data?: any) =>
    request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    }),
  
  delete: <T>(endpoint: string) =>
    request<T>(endpoint, { method: 'DELETE' }),

  // Users
  users: {
    register: (data: any) => request('/Users/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (data: any) => request('/Users/login', { method: 'POST', body: JSON.stringify(data) }),
    getAll: () => request('/Users'),
    getById: (id: number) => request(`/Users/${id}`),
    update: (id: number, data: any) => request(`/Users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request(`/Users/${id}`, { method: 'DELETE' }),
    getByType: (type: string) => request(`/Users/type/${type}`),
    activate: (id: number) => request(`/Users/${id}/activate`, { method: 'PATCH' }),
    deactivate: (id: number) => request(`/Users/${id}/deactivate`, { method: 'PATCH' }),
    changePassword: (id: number, data: any) => request(`/Users/${id}/change-password`, { method: 'POST', body: JSON.stringify(data) }),
  },

  // Projects
  projects: {
    create: (data: any) => request('/Projects', { method: 'POST', body: JSON.stringify(data) }),
    getAll: () => request('/Projects'),
    getById: (id: number) => request(`/Projects/${id}`),
    update: (id: number, data: any) => request(`/Projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request(`/Projects/${id}`, { method: 'DELETE' }),
    getByUser: (userId: number) => request(`/Projects/user/${userId}`),
    getByStatus: (status: string) => request(`/Projects/status/${status}`),
    getStats: (id: number) => request(`/Projects/${id}/stats`),
    addTargetLanguage: (id: number, languageId: number) => 
      request(`/Projects/${id}/target-languages/${languageId}`, { method: 'POST' }),
    removeTargetLanguage: (id: number, languageId: number) => 
      request(`/Projects/${id}/target-languages/${languageId}`, { method: 'DELETE' }),
    updateStatus: (id: number, data: any) => 
      request(`/Projects/${id}/status`, { method: 'PATCH', body: JSON.stringify(data) }),
  },

  // Languages
  languages: {
    create: (data: any) => request('/Languages', { method: 'POST', body: JSON.stringify(data) }),
    getAll: () => request('/Languages'),
    getActive: () => request('/Languages/active'),
    getById: (id: number) => request(`/Languages/${id}`),
    update: (id: number, data: any) => request(`/Languages/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request(`/Languages/${id}`, { method: 'DELETE' }),
    activate: (id: number) => request(`/Languages/${id}/activate`, { method: 'PATCH' }),
    deactivate: (id: number) => request(`/Languages/${id}/deactivate`, { method: 'PATCH' }),
  },

  // Paragraphs
  paragraphs: {
    create: (data: any) => request('/Paragraphs', { method: 'POST', body: JSON.stringify(data) }),
    upload: (projectId: number, data: any) => 
      request(`/Paragraphs/upload/${projectId}`, { method: 'POST', body: JSON.stringify(data) }),
    autoSplit: (projectId: number, data: any) => 
      request(`/Paragraphs/auto-split/${projectId}`, { method: 'POST', body: JSON.stringify(data) }),
    getById: (id: number) => request(`/Paragraphs/${id}`),
    update: (id: number, data: any) => request(`/Paragraphs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request(`/Paragraphs/${id}`, { method: 'DELETE' }),
    getByProject: (projectId: number) => request(`/Paragraphs/project/${projectId}`),
    updatePosition: (id: number, newPosition: number) => 
      request(`/Paragraphs/${id}/position/${newPosition}`, { method: 'PATCH' }),
  },

  // Assignments
  assignments: {
    create: (data: any) => request('/Assignments', { method: 'POST', body: JSON.stringify(data) }),
    getAll: () => request('/Assignments'),
    getById: (id: number) => request(`/Assignments/${id}`),
    update: (id: number, data: any) => request(`/Assignments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request(`/Assignments/${id}`, { method: 'DELETE' }),
    getByUser: (userId: number, role?: string) => {
      const endpoint = role ? `/Assignments/user/${userId}?role=${role}` : `/Assignments/user/${userId}`;
      return request(endpoint);
    },
    getByProject: (projectId: number) => request(`/Assignments/project/${projectId}`),
    getByRole: (role: string) => request(`/Assignments/role/${role}`),
    updateStatus: (id: number, status: string) => 
      request(`/Assignments/${id}/status/${status}`, { method: 'PATCH' }),
  },

  // Translations
  translations: {
    create: (data: any) => request('/Translations', { method: 'POST', body: JSON.stringify(data) }),
    getById: (id: number) => request(`/Translations/${id}`),
    update: (id: number, data: any) => request(`/Translations/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request(`/Translations/${id}`, { method: 'DELETE' }),
    getByAssignment: (assignmentId: number) => request(`/Translations/assignment/${assignmentId}`),
    getByParagraph: (paragraphId: number) => request(`/Translations/paragraph/${paragraphId}`),
    submit: (id: number) => request(`/Translations/${id}/submit`, { method: 'PATCH' }),
    saveDraft: (id: number, data: any) => 
      request(`/Translations/${id}/draft`, { method: 'PATCH', body: JSON.stringify(data) }),
  },

  // Reviews
  reviews: {
    getAll: () => request('/Reviews'),
    create: (data: any) => request('/Reviews', { method: 'POST', body: JSON.stringify(data) }),
    getPending: () => request('/Reviews/pending'),
    getById: (id: number) => request(`/Reviews/${id}`),
    update: (id: number, data: any) => request(`/Reviews/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request(`/Reviews/${id}`, { method: 'DELETE' }),
    getByTranslation: (translationId: number) => request(`/Reviews/translation/${translationId}`),
    getByReviewer: (reviewerId: number, status?: string) => {
      const endpoint = status ? `/Reviews/reviewer/${reviewerId}?status=${status}` : `/Reviews/reviewer/${reviewerId}`;
      return request(endpoint);
    },
    submit: (id: number) => request(`/Reviews/${id}/submit`, { method: 'PATCH' }),
  },

  // Approvals
  approvals: {
    create: (data: any) => request('/Approvals', { method: 'POST', body: JSON.stringify(data) }),
    getById: (id: number) => request(`/Approvals/${id}`),
    delete: (id: number) => request(`/Approvals/${id}`, { method: 'DELETE' }),
    getByProject: (projectId: number) => request(`/Approvals/project/${projectId}`),
    getBySupervisor: (supervisorId: number, decision?: string) => {
      const endpoint = decision 
        ? `/Approvals/supervisor/${supervisorId}?decision=${decision}` 
        : `/Approvals/supervisor/${supervisorId}`;
      return request(endpoint);
    },
    approve: (id: number) => request(`/Approvals/${id}/approve`, { method: 'PATCH' }),
    reject: (id: number, data?: any) => 
      request(`/Approvals/${id}/reject`, { method: 'PATCH', body: data ? JSON.stringify(data) : undefined }),
  },

  // Notifications
  notifications: {
    create: (data: any) => request('/Notifications', { method: 'POST', body: JSON.stringify(data) }),
    getById: (id: number) => request(`/Notifications/${id}`),
    delete: (id: number) => request(`/Notifications/${id}`, { method: 'DELETE' }),
    getByUser: (userId: number) => request(`/Notifications/user/${userId}`),
    getUnread: (userId: number) => request(`/Notifications/user/${userId}/unread`),
    markAsRead: (id: number) => request(`/Notifications/${id}/read`, { method: 'PATCH' }),
    markAllAsRead: (userId: number) => request(`/Notifications/user/${userId}/read-all`, { method: 'PATCH' }),
  },

  // Statistics
  statistics: {
    getDashboard: () => request('/Statistics/dashboard'),
    getUserDashboard: (userId: number) => request(`/Statistics/dashboard/user/${userId}`),
    getProjectsProgress: () => request('/Statistics/projects/progress'),
    getLanguages: () => request('/Statistics/languages'),
    getUsersPerformance: () => request('/Statistics/users/performance'),
  },

  // Test
  test: {
    connection: () => request('/Test/connection'),
  },
};
