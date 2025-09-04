import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';

interface LoadingAnimationProps {
  message?: string;
}

const steps = [
  "Analyzing content structure",
  "Optimizing keywords and phrases",
  "Enhancing product features",
];

const LoadingAnimation: React.FC<LoadingAnimationProps> = ({ 
  message = "Analyzing and enhancing your listing..." 
}) => {
  const [visibleSteps, setVisibleSteps] = useState<number>(0);

  useEffect(() => {
    steps.forEach((_, index) => {
      setTimeout(() => {
        setVisibleSteps((prev) => index + 1);
      }, index * 2000); 
    });
  }, []);

  return (
    <Card className="w-full max-w-2xl mx-auto bg-white text-black border-none">
      <CardContent className="flex flex-col items-center justify-center py-16 space-y-6 border-none">
        
        {/* Loading Spinner */}
        <div className="relative">
          <div className="w-16 h-16 border-4 border-[#dbdee4] rounded-full"></div>
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin absolute inset-0"></div>
        </div>
        
        {/* Loading Message */}
        <div className="text-center space-y-2">
          <p className="text-lg font-medium">{message}</p>
          <div className="flex items-center justify-center space-x-1">
            <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
            <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
          </div>
        </div>
        
        {/* Progress Steps */}
        <div className="flex flex-col items-center space-y-2 text-sm text-gray-800">
          {steps.map((step, index) => (
            <div
              key={index}
              className={`transition-opacity duration-500 ${index < visibleSteps ? 'opacity-100' : 'opacity-0'}`}
            >
              {step}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default LoadingAnimation;
