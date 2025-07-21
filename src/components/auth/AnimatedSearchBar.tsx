
import React from 'react';
import { Search } from 'lucide-react';

export const AnimatedSearchBar: React.FC = () => {
  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-center justify-center space-y-8">
      {/* Tagline */}
      <div className="text-center">
        <h2 className="text-2xl font-medium text-gray-800 leading-relaxed">
          Your Amazon listing optimization assistant
        </h2>
      </div>
      
      {/* Search Bar */}
      <div className="relative w-full max-w-md">
        <div className="relative bg-white rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300">
          <div className="flex items-center p-4 space-x-3">
            <Search className="text-gray-400 h-5 w-5 flex-shrink-0" />
            <input
              type="text"
              placeholder="Check my listing score"
              className="flex-1 bg-transparent outline-none text-gray-700 placeholder-gray-400 text-base"
              readOnly
            />
          </div>
        </div>
      </div>
      
      {/* Decorative elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 right-1/4 w-32 h-32 bg-orange-100 rounded-full blur-3xl opacity-30"></div>
        <div className="absolute bottom-1/3 left-1/4 w-24 h-24 bg-orange-50 rounded-full blur-2xl opacity-40"></div>
      </div>
    </div>
  );
};
