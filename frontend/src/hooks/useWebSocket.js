import { useEffect, useRef, useState, useCallback } from 'react';

const WS_URL = 'ws://localhost:3001';

export const useWebSocket = () => {
  const wsRef             = useRef(null);
  const reconnectRef      = useRef(null);
  const [isConnected, setIsConnected]   = useState(false);
  const [lastMessage, setLastMessage]   = useState(null);

  const connect = useCallback(() => {
    // Evitar conexiones duplicadas
    if (wsRef.current?.readyState === WebSocket.OPEN ||
        wsRef.current?.readyState === WebSocket.CONNECTING) return;

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      if (reconnectRef.current) {
        clearTimeout(reconnectRef.current);
        reconnectRef.current = null;
      }
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        setLastMessage(msg);
      } catch {
        // ignorar mensajes malformados
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      // Reconexión automática a los 3 segundos
      reconnectRef.current = setTimeout(connect, 3000);
    };

    ws.onerror = () => {
      ws.close();
    };
  }, []);

  useEffect(() => {
    connect();
    return () => {
      if (reconnectRef.current) clearTimeout(reconnectRef.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, [connect]);

  return { isConnected, lastMessage };
};
