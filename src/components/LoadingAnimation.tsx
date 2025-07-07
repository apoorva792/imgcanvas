
import React from 'react';
import { Sparkles, Brain, Wand2 } from 'lucide-react';

interface LoadingAnimationProps {
  message?: string;
}

const LoadingAnimation: React.FC<LoadingAnimationProps> = ({ 
  message = "🧠 Enhancing your listing with AI magic…" 
}) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[40vh] space-y-6">
      {/* Animated Icons */}
      <div className="relative">
        <div className="flex items-center space-x-4">
          <div className="animate-pulse">
            <Brain className="w-8 h-8 text-purple-500" />
          </div>
          <div className="animate-bounce">
            <Sparkles className="w-8 h-8 text-blue-500" />
          </div>
          <div className="animate-pulse delay-150">
            <Wand2 className="w-8 h-8 text-green-500" />
          </div>
        </div>
        
        {/* Pulse Ring */}
        <div className="absolute inset-0 -m-4">
          <div className="w-full h-full rounded-full border-2 border-purple-200 animate-ping"></div>
        </div>
      </div>
      
      {/* Loading Message */}
      <div className="text-center space-y-2">
        <p className="text-lg font-semibold text-purple-700">{message}</p>
        <div className="flex items-center justify-center space-x-1">
          <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce delay-75"></div>
          <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce delay-150"></div>
        </div>
      </div>
      
      {/* Progress Steps */}
      <div className="flex items-center space-x-2 text-sm text-gray-600">
        <span className="animate-pulse">Analyzing content</span>
        <span>→</span>
        <span className="animate-pulse delay-300">Optimizing keywords</span>
        <span>→</span>
        <span className="animate-pulse delay-500">Enhancing structure</span>
      </div>
    </div>
  );
};

export default LoadingAnimation;
