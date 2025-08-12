import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import React from 'react';
import ReactDOM from 'react-dom/client';
import { WebSocketProvider } from './contexts/WebSocketContext';
import { AuthProvider } from './contexts/AuthContext';
import { PostHogProvider } from 'posthog-js/react';
// import { SESSION_RECORDING_CONFIG } from './lib/session-recording';
import { posthog } from 'posthog-js';
// import { getUserFromLocalStorageOrContext } from './auth/utils'; // hypothetical helper

// Remove the useAuth import since we can't use hooks here
// import { useAuth } from './contexts/AuthContext.tsx';

// Move error handlers to use posthog directly without user context
window.onerror = (message, source, lineno, colno, error) => {
  posthog.capture('global_error', {
    error_message: message?.toString(),
    source,
    lineno,
    colno,
    stack_trace: error?.stack,
    user_name: 'Guest', // Will be updated once PostHog is initialized
    user_email: 'unknown',
    page_url: window.location.href,
    timestamp: new Date().toISOString()
  });
};

window.onunhandledrejection = (event) => {
  posthog.capture('unhandled_promise_rejection', {
    reason: event.reason?.message || event.reason || 'Unknown rejection',
    stack_trace: event.reason?.stack || 'No stack',
    user_name: 'Guest', // Will be updated once PostHog is initialized
    user_email: 'unknown',
    page_url: window.location.href,
    timestamp: new Date().toISOString()
  });
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <WebSocketProvider>
      <AuthProvider>
        <PostHogProvider apiKey="phc_jMS9dk5sKn1KvT7Xw7jKq0Ip7QaU5gt3sIjsG1cF98O" options={{
        api_host: 'https://us.i.posthog.com',
        capture_pageview: true,
        capture_pageleave: true,
        autocapture: true,
        // disable_session_recording: !SESSION_RECORDING_CONFIG.enabled,
        // enable_recording_console_log: SESSION_RECORDING_CONFIG.recordConsole,
        loaded: (posthog) => {
            console.log('✅ PostHog loaded successfully:', posthog)
            posthog.capture('app_loaded', {
                timestamp: new Date().toISOString()
            })
        }
      }}>
        <App />
      </PostHogProvider>
      </AuthProvider>
    </WebSocketProvider>
  </React.StrictMode>
);
