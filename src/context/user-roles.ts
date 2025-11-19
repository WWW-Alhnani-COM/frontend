// src/lib/contexts/user-roles.ts
export const USER_ROLE_LABELS: Record<string, { ar: string; en: string }> = {
  Translator: {
    ar: 'مترجم',
    en: 'Translator'
  },
  Reviewer: {
    ar: 'مدقق',
    en: 'Reviewer'
  },
  Supervisor: {
    ar: 'مشرف',
    en: 'Supervisor'
  },
  Manager: {
    ar: 'مدير',
    en: 'Manager'
  },
  DataEntry: {
    ar: 'مدخل بيانات',
    en: 'Data Entry'
  }
};

export const USER_ROLE_LABELS_SAFE = {
  get: (role: string | undefined) => {
    if (!role) return { ar: 'مستخدم', en: 'User' };
    return USER_ROLE_LABELS[role] || { ar: 'مستخدم', en: 'User' };
  }
};