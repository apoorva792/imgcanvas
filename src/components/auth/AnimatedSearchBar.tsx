
import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';

const searchQueries = [
  "How to list products on Amazon",
  "Check my listing score",
  "Check product business metrics",
  "How to list 500 products on Amazon in 10 minutes"
];

export const AnimatedSearchBar: React.FC = () => {
  const [currentQueryIndex, setCurrentQueryIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);

  useEffect(() => {
    const currentQuery = searchQueries[currentQueryIndex];
    
    if (isTyping) {
      if (displayedText.length < currentQuery.length) {
        const timeout = setTimeout(() => {
          setDisplayedText(currentQuery.slice(0, displayedText.length + 1));
        }, 50);
        return () => clearTimeout(timeout);
      } else {
        const timeout = setTimeout(() => {
          setIsTyping(false);
        }, 2000);
        return () => clearTimeout(timeout);
      }
    } else {
      if (displayedText.length > 0) {
        const timeout = setTimeout(() => {
          setDisplayedText(displayedText.slice(0, -1));
        }, 30);
        return () => clearTimeout(timeout);
      } else {
        setCurrentQueryIndex((prev) => (prev + 1) % searchQueries.length);
        setIsTyping(true);
      }
    }
  }, [displayedText, isTyping, currentQueryIndex]);

  return (
    <div className="w-full max-w-md">
      <div className="text-center mb-8">
        <img 
          src="/alister-logo.png" 
          alt="A-Lister" 
          className="h-16 mx-auto mb-4"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
          }}
        />
        <h2 className="text-2xl font-bold text-white mb-2">A-Lister</h2>
        <p className="text-white/90">Your Amazon listing optimization assistant</p>
      </div>
      
      <div className="relative">
        <div className="bg-white rounded-lg shadow-lg p-4 flex items-center space-x-3">
          <Search className="text-gray-400 h-5 w-5" />
          <div className="flex-1 min-h-[24px] flex items-center">
            <span className="text-gray-700">{displayedText}</span>
            <span className="animate-pulse text-gray-700 ml-1">|</span>
          </div>
        </div>
        
        <div className="mt-6 text-center">
          <div className="flex justify-center space-x-2">
            {searchQueries.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                  index === currentQueryIndex 
                    ? 'bg-white' 
                    : 'bg-white/50'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
