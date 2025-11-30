import { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';

const SocketContext = createContext();

// Подключение к серверу (адрес сервера можно изменить при необходимости)
const SERVER_URL = process.env.REACT_APP_SERVER_URL || 'http://localhost:5000';

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Создаем соединение с сервером
    const newSocket = io(SERVER_URL, {
      withCredentials: true,
      transports: ['websocket', 'polling']
    });

    newSocket.on('connect', () => {
      console.log('Подключено к серверу:', newSocket.id);
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Отключено от сервера');
      setIsConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('Ошибка подключения:', error);
      setIsConnected(false);
    });

    setSocket(newSocket);

    // Очищаем соединение при размонтировании
    return () => {
      newSocket.close();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};