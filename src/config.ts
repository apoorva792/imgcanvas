// API Configuration
export const API_CONFIG = {
  // Require VITE_API_URL to be set in environment
  BASE_URL: import.meta.env.VITE_API_URL || (() => {
    throw new Error('VITE_API_URL environment variable is required. Please set it in your .env file.');
  })(),
  TIMEOUT: 120000, // 2 minutes - increased for AI processing
};

// App Configuration
export const APP_CONFIG = {
  NAME: import.meta.env.VITE_APP_NAME || 'A-Lister',
  VERSION: import.meta.env.VITE_APP_VERSION || '1.0.0',
}; 