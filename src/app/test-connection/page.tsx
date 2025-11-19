'use client';

import { useState, useEffect } from 'react';

export default function ConnectionTestPage() {
  const [result, setResult] = useState({
    status: 'idle',
    message: '',
    timestamp: '',
    url: ''
  });

  useEffect(() => {
    const testConnection = async () => {
      const apiUrl = 'http://localhost:5296/api/test/connection';
      
      setResult(prev => ({ ...prev, status: 'loading', url: apiUrl }));
      
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        
        const response = await fetch(apiUrl, { signal: controller.signal });
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        setResult({
          status: 'success',
          message: data.message,
          timestamp: new Date(data.timestamp).toLocaleString(),
          url: apiUrl
        });
      } catch (error) {
        setResult(prev => ({
          ...prev,
          status: 'error',
          message: error instanceof Error ? error.message : 'Unknown error'
        }));
      }
    };

    testConnection();
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-md p-6 space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Backend Connection Test
          </h1>
          <p className="text-gray-600">
            Testing direct connection to ASP.NET Core Backend
          </p>
          <p className="text-xs text-blue-500 mt-1">
            URL: {result.url}
          </p>
        </div>

        <div className="flex justify-center">
          {result.status === 'idle' && <div>Click to test</div>}
          {result.status === 'loading' && <div className="text-blue-500">Testing...</div>}
          {result.status === 'success' && (
            <div className="text-green-500 text-4xl">✓</div>
          )}
          {result.status === 'error' && (
            <div className="text-red-500 text-4xl">✗</div>
          )}
        </div>

        {result.status === 'success' && (
          <div className="bg-green-50 p-4 rounded-lg space-y-2">
            <p className="text-green-700">{result.message}</p>
            <p className="text-sm text-gray-600">Time: {result.timestamp}</p>
          </div>
        )}

        {result.status === 'error' && (
          <div className="bg-red-50 p-4 rounded-lg space-y-2">
            <p className="text-red-700">Error: {result.message}</p>
            <div className="text-xs text-gray-500 space-y-1">
              <p>1. Open this URL directly in browser:</p>
              <p className="font-mono bg-gray-100 p-1 rounded">{result.url}</p>
              <p>2. If it works there, check CORS in backend</p>
              <p>3. If not, restart backend server</p>
            </div>
          </div>
        )}

        <button 
          onClick={() => window.location.reload()}
          className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition"
        >
          Retry Connection
        </button>
      </div>
    </div>
  );
}