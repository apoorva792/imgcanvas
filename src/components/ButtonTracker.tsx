import React from 'react';
import { usePostHog } from 'posthog-js/react';
import { useAuth } from '../contexts/AuthContext';
import { Button, ButtonProps } from './ui/button';

interface TrackedButtonProps extends ButtonProps {
  trackingName: string;
  trackingContext?: Record<string, any>;
  children: React.ReactNode;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

export const TrackedButton: React.FC<TrackedButtonProps> = ({
  trackingName,
  trackingContext = {},
  children,
  onClick,
  ...buttonProps
}) => {
  const posthog = usePostHog();
  const { user } = useAuth();

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    const userName = user?.name || 'Guest';

    console.log(`PostHog tracking - ${trackingName}:`, {
      userName,
      user,
      userEmail: user?.email,
      userNameFromUser: user?.name,
      ...trackingContext
    });

    posthog.capture(`${trackingName}`, {
      button_name: trackingName,
      user_name: userName,
      user_email: user?.email || 'unknown',
      user_id: user?.id || 'unknown',
      timestamp: new Date().toISOString(),
      page_url: window.location.href,
      page_path: window.location.pathname,
      ...trackingContext
    });

    if (onClick) {
      onClick(event);
    }
  };

  return (
    <Button onClick={handleClick} {...buttonProps}>
      {children}
    </Button>
  );
};

// Hook for tracking any clickable element
export const useTrackedClick = () => {
  const posthog = usePostHog();
  const { user } = useAuth();

  const trackClick = (
    elementName: string,
    trackingContext: Record<string, any> = {}
  ) => {
    const userName = user?.name || 'Guest';

    console.log(`PostHog tracking - ${elementName}:`, {
      userName,
      user,
      userEmail: user?.email,
      userNameFromUser: user?.name,
      ...trackingContext
    });

    posthog.capture(`${elementName}`, {
      element_name: elementName,
      user_name: userName,
      user_email: user?.email || 'unknown',
      user_id: user?.id || 'unknown',
      timestamp: new Date().toISOString(),
      page_url: window.location.href,
      page_path: window.location.pathname,
      ...trackingContext
    });
  };

  return trackClick;
};

// Higher-order component for tracking any component
export const withTracking = <P extends object>(
  WrappedComponent: React.ComponentType<P>,
  trackingName: string
) => {
  return (props: P) => {
    const posthog = usePostHog();
    const { user } = useAuth();

    const handleClick = (event: any) => {
      const userName = user?.name || 'Guest';

      console.log(`PostHog tracking - ${trackingName}:`, {
        userName,
        user,
        userEmail: user?.email,
        userNameFromUser: user?.name
      });

      posthog.capture('component_clicked', {
        component_name: trackingName,
        user_name: userName,
        user_email: user?.email || 'unknown',
        user_id: user?.id || 'unknown',
        timestamp: new Date().toISOString(),
        page_url: window.location.href,
        page_path: window.location.pathname
      });

      // Call original onClick if it exists in props
      if (typeof (props as any).onClick === 'function') {
        (props as any).onClick(event);
      }
    };

    return <WrappedComponent {...props} onClick={handleClick} />;
  };
};

export const trackError = (
  error: any,
  context: Record<string, any> = {}
) => {
  const posthog = usePostHog();
  const { user } = useAuth();

  React.useEffect(() => {
    const userName = user?.name || 'Guest';
    const errorMessage = error?.message || String(error);
    const stackTrace = error?.stack || 'No stack trace';

    console.error('PostHog error tracking:', {
      errorMessage,
      stackTrace,
      userName,
      user,
      ...context
    });

    posthog.capture('error_occurred', {
      error_message: errorMessage,
      stack_trace: stackTrace,
      user_name: userName,
      user_email: user?.email || 'unknown',
      user_id: user?.id || 'unknown',
      timestamp: new Date().toISOString(),
      page_url: window.location.href,
      page_path: window.location.pathname,
      ...context
    });
  }, [error]);
};

