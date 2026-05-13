import React from 'react';
import { formatPercentage } from '../../utils/formatters';

const ProgressBar = ({ progress = 0, showLabel = true, size = 'md' }) => {
  const sizeClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-4',
  };

  const textSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  return (
    <div>
      <div className={`w-full bg-gray-200 rounded-full overflow-hidden ${sizeClasses[size]}`}>
        <div
          className="bg-gradient-to-r from-blue-600 to-purple-600 h-full transition-all duration-300 rounded-full"
          style={{ width: `${Math.min(progress, 100)}%` }}
        ></div>
      </div>
      {showLabel && (
        <p className={`mt-1 text-gray-600 ${textSizeClasses[size]}`}>
          {formatPercentage(progress)} Complete
        </p>
      )}
    </div>
  );
};

export default ProgressBar;