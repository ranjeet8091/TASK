import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import { useSelector } from 'react-redux';
import { ToastContainer, toast } from 'react-toastify';
import { io } from 'socket.io-client';
import { useDispatch } from 'react-redux';
import { socketTaskCreated, socketTaskUpdated, socketTaskDeleted } from './slices/taskSlice';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

function App() {
  const dispatch = useDispatch();
  const { token } = useSelector((s) => s.auth);

  useEffect(() => {
    const socket = io(SOCKET_URL, { autoConnect: true });
    socket.on('connect', () => console.log('connected socket', socket.id));
    socket.on('task:created', (data) => {
      toast.info(`Task created: ${data.title}`);
      dispatch(socketTaskCreated({ task: data.task }));
    });
    socket.on('task:updated', (data) => {
      toast.info(`Task updated: ${data.title}`);
      dispatch(socketTaskUpdated({ task: data.task }));
    });
    socket.on('task:deleted', (data) => {
      toast.info(`Task deleted: ${data.title}`);
      dispatch(socketTaskDeleted({ taskId: data.taskId }));
    });
    return () => { socket.disconnect(); };
  }, [dispatch, token]);

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        </Routes>
      </BrowserRouter>
      <ToastContainer position="top-right" />
    </>
  );
}

function PrivateRoute({ children }) {
  const { token } = useSelector((s) => s.auth);
  if (!token) return <Navigate to="/login" />;
  return children;
}

export default App;
