import React from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './context/FirebaseAuthContext';

// Layouts
import MainLayout from './components/layout/MainLayout';

// Páginas de autenticación
import Login from './pages/auth/Login';

// Páginas de Operativo
import Contratos from './pages/operativo/Contratos';

// Componente de ruta protegida
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }
  
  return children;
};

// Componente de ruta de autenticación (para login)
const AuthRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

// Layout de autenticación
const AuthLayout = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Outlet />
    </div>
  );
};

function App() {
  return (
    <Routes>
      {/* Ruta de autenticación */}
      <Route path="/auth" element={
        <AuthRoute>
          <AuthLayout />
        </AuthRoute>
      }>
        <Route path="login" element={<Login />} />
        <Route index element={<Navigate to="login" replace />} />
      </Route>

      {/* Ruta principal protegida */}
      <Route path="/" element={
        <ProtectedRoute>
          <MainLayout />
        </ProtectedRoute>
      }>
        {/* Rutas de Operativo */}
        <Route path="operativo">
          <Route path="contratos" element={<Contratos />} />
          <Route index element={<Navigate to="contratos" replace />} />
        </Route>
        
        {/* Redirigir a /operativo/contratos por defecto */}
        <Route index element={<Navigate to="operativo/contratos" replace />} />
      </Route>

      {/* Ruta por defecto para páginas no encontradas */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
