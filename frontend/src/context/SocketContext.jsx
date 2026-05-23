import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

const SOCKET_URL = process.env.REACT_APP_SERVER_URL || 'http://localhost:5000';

export const SocketProvider = ({ children }) => {
  const { userInfo } = useAuth();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (userInfo) {
      const newSocket = io(SOCKET_URL, {
        transports: ['websocket', 'polling'],
      });

      newSocket.on('connect', () => {
        console.log('🔌 Socket connected:', newSocket.id);
      });

      newSocket.on('disconnect', () => {
        console.log('🔌 Socket disconnected');
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    } else {
      // Disconnect if user logs out
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    }
  }, [userInfo]); // Re-connect when auth changes

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
