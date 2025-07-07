import React, { createContext, useContext, useRef, useCallback } from 'react';

interface WebSocketContextType {
  connect: () => void;
  disconnect: () => void;
  addListener: (cb: (msg: any) => void) => () => void;
  send: (data: any) => void;
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const wsRef = useRef<WebSocket | null>(null);
  const listenersRef = useRef<((msg: any) => void)[]>([]);
  const messageQueueRef = useRef<any[]>([]);

  const connect = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) return;
    const user_id = sessionStorage.getItem('user_id');
    const session_id = sessionStorage.getItem('session_id');
    const timestamp = Date.now();
    if (!user_id || !session_id) return;
    const wsUrl = "wss://0hfl6s0efg.execute-api.ap-south-1.amazonaws.com/dev/";
    wsRef.current = new WebSocket(wsUrl);
    wsRef.current.onopen = () => {
      console.log('[WebSocket] Connection opened');
      // Send all queued messages
      while (messageQueueRef.current.length > 0) {
        const data = messageQueueRef.current.shift();
        const msg = typeof data === 'string' ? data : JSON.stringify(data);
        wsRef.current?.send(msg);
        console.log('[WebSocket] Sent (from queue):', data);
      }
    };
    wsRef.current.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        console.log('[WebSocket] Received:', message);
        listenersRef.current.forEach((cb) => cb(message));
      } catch {}
    };
    wsRef.current.onclose = (event) => {
      console.error('[WebSocket] Connection closed:', event);
    };
    wsRef.current.onerror = (event) => {
      console.error('[WebSocket] Error:', event);
    };
    // Optionally handle onclose, onerror
  }, []);

  const disconnect = useCallback(() => {
    wsRef.current?.close();
    wsRef.current = null;
  }, []);

  const addListener = useCallback((cb: (msg: any) => void) => {
    listenersRef.current.push(cb);
    return () => {
      listenersRef.current = listenersRef.current.filter((fn) => fn !== cb);
    };
  }, []);

  // Add a send method to log outgoing messages
  const send = useCallback((data: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      const msg = typeof data === 'string' ? data : JSON.stringify(data);
      wsRef.current.send(msg);
      console.log('[WebSocket] Sent:', data);
    } else {
      // Queue the message if socket is not open
      messageQueueRef.current.push(data);
      console.warn('[WebSocket] Socket not open, message queued:', data);
    }
  }, []);

  return (
    <WebSocketContext.Provider value={{ connect, disconnect, addListener, send }}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = () => {
  const ctx = useContext(WebSocketContext);
  if (!ctx) throw new Error('useWebSocket must be used within a WebSocketProvider');
  return ctx;
}; 