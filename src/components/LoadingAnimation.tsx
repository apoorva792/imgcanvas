
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

interface LoadingAnimationProps {
  message?: string;
}

const LoadingAnimation: React.FC<LoadingAnimationProps> = ({ 
  message = "Analyzing and enhancing your listing..." 
}) => {
  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardContent className="flex flex-col items-center justify-center py-16 space-y-6">
        {/* Loading Spinner */}
        <div className="relative">
          <div className="w-16 h-16 border-4 border-muted rounded-full"></div>
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin absolute inset-0"></div>
        </div>
        
        {/* Loading Message */}
        <div className="text-center space-y-2">
          <p className="text-lg font-medium text-foreground">{message}</p>
          <div className="flex items-center justify-center space-x-1">
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-75"></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-150"></div>
          </div>
        </div>
        
        {/* Progress Steps */}
        <div className="flex flex-col items-center space-y-2 text-sm text-muted-foreground">
          <div className="animate-pulse">Analyzing content structure</div>
          <div className="animate-pulse delay-300">Optimizing keywords and phrases</div>
          <div className="animate-pulse delay-500">Enhancing product features</div>
        </div>
      </CardContent>
    </Card>
  );
};

export default LoadingAnimation;
