import React from 'react';

interface ErrorMessageProps {
  message: string;
  description?: string;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ 
  message, 
  description 
}) => {
  return (
    <div className="text-center p-4 text-red-500">
      <p className="font-semibold">{message}</p>
      {description && <p className="text-sm mt-1">{description}</p>}
    </div>
  );
};
