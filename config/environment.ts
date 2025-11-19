// تحديد نوع لعملية البيئة
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NEXT_PUBLIC_API_BASE_URL: string;
      NEXT_PUBLIC_API_TIMEOUT: string;
      NEXT_PUBLIC_ENV: string;
    }
  }
}

// استخدام متغيرات البيئة مع قيم افتراضية آمنة
const getEnvVar = (key: string, defaultValue: string): string => {
  return typeof process !== 'undefined' ? process.env[key] || defaultValue : defaultValue;
};

export const ENV = {
  isDevelopment: getEnvVar('NEXT_PUBLIC_ENV', 'development') === 'development',
  isProduction: getEnvVar('NEXT_PUBLIC_ENV', 'development') === 'production',
  apiUrl: getEnvVar('NEXT_PUBLIC_API_BASE_URL', 'http://localhost:5001/api'),
  timeout: parseInt(getEnvVar('NEXT_PUBLIC_API_TIMEOUT', '10000')),
  environment: getEnvVar('NEXT_PUBLIC_ENV', 'development'),
};