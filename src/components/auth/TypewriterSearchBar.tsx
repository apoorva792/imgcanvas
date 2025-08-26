import React, { useEffect, useRef, useState } from 'react';

const messages = [
  'List products on Amazon in minutes',
  'Check your Amazon listing score',
  'Fix low-converting bullet points',
  'Upload 500 products instantly',
];

export const TypewriterSearchBar: React.FC = () => {
  const [messageIndex, setMessageIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [typing, setTyping] = useState(true);
  const [charIndex, setCharIndex] = useState(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (typing) {
      if (charIndex < messages[messageIndex].length) {
        timeoutRef.current = setTimeout(() => {
          setDisplayedText((prev) => prev + messages[messageIndex][charIndex]);
          setCharIndex((prev) => prev + 1);
        }, 60);
      } else {
        setTyping(false);
        timeoutRef.current = setTimeout(() => {
          setTyping(false);
        }, 1200);
      }
    } else {
      timeoutRef.current = setTimeout(() => {
        setDisplayedText('');
        setCharIndex(0);
        setTyping(true);
        setMessageIndex((prev) => (prev + 1) % messages.length);
      }, 1000);
    }
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [charIndex, typing, messageIndex]);

  return (
    <div className="w-full max-w-xl flex items-center bg-white/60 backdrop-blur-md rounded-2xl px-8 py-5 shadow-lg hover:shadow-2xl hover:scale-[1.03] transition-all border border-gray-200 group cursor-pointer">
      <span className="mr-4 text-gray-500 group-hover:text-gray-700 transition-colors">
        <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
      </span>
      <span className="text-xl text-gray-800 font-medium whitespace-nowrap">
        {displayedText}
        <span className="animate-pulse">|</span>
      </span>
    </div>
  );
}; 