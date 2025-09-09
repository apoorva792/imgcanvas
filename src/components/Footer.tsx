// Footer.tsx
import React from "react";
import { Heart } from "lucide-react";

const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300">
      <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col md:flex-row justify-between items-center gap-3">
        <p className="text-sm flex items-center gap-1">
          Crafted with
          <Heart className="w-4 h-4 text-red-500 mx-1" fill="currentColor" />
          by <span className="ml-1 font-semibold text-gray-900 dark:text-white">Alaiy</span>
        </p>

        <div className="flex gap-4 text-sm">
          <a href="/contact" className="hover:underline">Contact Us</a>
          <a href="/privacy-policy" className="hover:underline">Privacy Policy</a>
          <a href="/terms-of-service" className="hover:underline">Terms of Service</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
