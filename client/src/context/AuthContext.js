import React, { createContext, useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// Crear el contexto
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const navigate = useNavigate();

  // Configurar axios para incluir el token en las peticiones
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['x-token'] = token;
      cargarUsuario();
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line
  }, [token]);

  // Cargar la información del usuario autenticado
  const cargarUsuario = async () => {
    try {
      const res = await axios.get('/api/auth');
      setUser(res.data.usuario);
      setIsAuthenticated(true);
    } catch (err) {
      console.error('Error al cargar el usuario:', err);
      logout();
    } finally {
      setLoading(false);
    }
  };

  // Iniciar sesión
  const login = async (email, password) => {
    try {
      setLoading(true);
      const res = await axios.post('/api/auth', { email, password });
      const { token, usuario } = res.data;
      
      // Guardar el token en localStorage
      localStorage.setItem('token', token);
      
      // Actualizar el estado
      setToken(token);
      setUser(usuario);
      setIsAuthenticated(true);
      setError(null);
      
      return { success: true };
    } catch (err) {
      const errorMsg = err.response?.data?.msg || 'Error al iniciar sesión';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Cerrar sesión
  const logout = () => {
    // Eliminar el token del almacenamiento local
    localStorage.removeItem('token');
    
    // Eliminar el token de las cabeceras de axios
    delete axios.defaults.headers.common['x-token'];
    
    // Restablecer el estado
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
    
    // Redirigir al login
    navigate('/login');
  };

  // Registrar un nuevo usuario (solo administradores)
  const register = async (userData) => {
    try {
      setLoading(true);
      const res = await axios.post('/api/usuarios', userData);
      return { success: true, data: res.data };
    } catch (err) {
      const errorMsg = err.response?.data?.errors?.[0]?.msg || 'Error al registrar el usuario';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Actualizar perfil de usuario
  const updateProfile = async (userData) => {
    try {
      setLoading(true);
      const res = await axios.put(`/api/usuarios/${user._id}`, userData);
      setUser(res.data.usuario);
      return { success: true, data: res.data };
    } catch (err) {
      const errorMsg = err.response?.data?.errors?.[0]?.msg || 'Error al actualizar el perfil';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Cambiar contraseña
  const changePassword = async (currentPassword, newPassword) => {
    try {
      setLoading(true);
      await axios.put(`/api/usuarios/cambiar-password/${user._id}`, {
        currentPassword,
        newPassword
      });
      return { success: true };
    } catch (err) {
      const errorMsg = err.response?.data?.msg || 'Error al cambiar la contraseña';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Verificar si el usuario tiene un rol específico
  const hasRole = (role) => {
    if (!user) return false;
    return user.rol === role;
  };

  // Verificar si el usuario tiene al menos uno de los roles especificados
  const hasAnyRole = (roles) => {
    if (!user) return false;
    return roles.includes(user.rol);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        loading,
        error,
        login,
        logout,
        register,
        updateProfile,
        changePassword,
        hasRole,
        hasAnyRole,
        setError
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Hook personalizado para usar el contexto de autenticación
export const useAuth = () => {
  return useContext(AuthContext);
};

export default AuthContext;
