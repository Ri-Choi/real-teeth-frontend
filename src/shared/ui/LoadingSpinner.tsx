import React from 'react';

interface LoadingSpinnerProps {
  message?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  message = '로딩 중...' 
}) => {
  return (
    <div className="text-center p-4">
      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mb-2"></div>
      <p className="text-gray-600">{message}</p>
    </div>
  );
};
