import { Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import ToastContainer from './components/Toast';
import Login from './pages/Login';
import CustomerPortal from './pages/customer/CustomerPortal';
import MechanicPortal from './pages/mechanic/MechanicPortal';
import ManagerPortal from './pages/manager/ManagerPortal';

function ProtectedRoute({ children, requiredRole }) {
  const { state } = useApp();
  if (!state.currentUser) return <Navigate to="/" replace />;
  if (state.currentUser.role !== requiredRole) return <Navigate to="/" replace />;
  return children;
}

function AppRoutes() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/customer" element={
          <ProtectedRoute requiredRole="customer"><CustomerPortal /></ProtectedRoute>
        } />
        <Route path="/mechanic" element={
          <ProtectedRoute requiredRole="mechanic"><MechanicPortal /></ProtectedRoute>
        } />
        <Route path="/manager" element={
          <ProtectedRoute requiredRole="manager"><ManagerPortal /></ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
}
