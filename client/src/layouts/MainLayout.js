import React, { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/FirebaseAuthContext';
import { 
  FiMenu, 
  FiX, 
  FiHome, 
  FiBriefcase, 
  FiClipboard, 
  FiLogOut, 
  FiChevronDown 
} from 'react-icons/fi';

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeSubmenu, setActiveSubmenu] = useState('');

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleSubmenu = (menu) => {
    setActiveSubmenu(activeSubmenu === menu ? '' : menu);
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const isMenuActive = (paths) => {
    return paths.some(path => location.pathname.startsWith(path));
  };

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900">
      {/* Sidebar - Desktop */}
      <div 
        className={`${sidebarOpen ? 'w-64' : 'w-20'} 
        bg-white border-r border-gray-200 shadow-sm transition-all duration-300 ease-in-out 
        fixed h-full z-30 hidden md:flex flex-col`}
      >
        <div className="p-4 flex items-center justify-between">
          {sidebarOpen ? (
            <h1 className="text-xl font-bold text-blue-600">Seguimiento Contratos</h1>
          ) : (
            <h1 className="text-xl font-bold mx-auto text-blue-600">SC</h1>
          )}
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1 rounded-full hover:bg-gray-100"
          >
            {sidebarOpen ? (
              <FiX className="text-gray-600" size={24} />
            ) : (
              <FiMenu className="text-gray-600" size={24} />
            )}
          </button>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4">
          <div className="px-3 space-y-1">
            <Link
              to="/"
              className={`flex items-center p-3 rounded-lg ${
                isActive('/') ? 'bg-blue-100 text-blue-700' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <FiHome className="text-lg" />
              {sidebarOpen && <span className="ml-3">Inicio</span>}
            </Link>

            {/* Sección Administrativo */}
            <div className="mt-2">
              <button
                onClick={() => toggleSubmenu('administrativo')}
                className={`w-full flex items-center justify-between p-3 rounded-lg ${
                  isMenuActive(['/administrativo']) ? 'bg-blue-100 text-blue-700' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center">
                  <FiBriefcase className="text-lg" />
                  {sidebarOpen && <span className="ml-3">Administrativo</span>}
                </div>
                {sidebarOpen && (
                  <FiChevronDown 
                    className={`transition-transform ${
                      activeSubmenu === 'administrativo' ? 'transform rotate-180' : ''
                    }`} 
                  />
                )}
              </button>
              {activeSubmenu === 'administrativo' && sidebarOpen && (
                <div className="pl-8 py-1 space-y-1">
                  <Link
                    to="/administrativo/licitaciones"
                    className={`block p-2 text-sm rounded ${
                      isActive('/administrativo/licitaciones') ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    Licitaciones
                  </Link>
                </div>
              )}
            </div>

            {/* Sección Operativo */}
            <div className="mt-1">
              <button
                onClick={() => toggleSubmenu('operativo')}
                className={`w-full flex items-center justify-between p-3 rounded-lg ${
                  isMenuActive(['/operativo']) ? 'bg-blue-100 text-blue-700' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center">
                  <FiClipboard className="text-lg" />
                  {sidebarOpen && <span className="ml-3">Operativo</span>}
                </div>
                {sidebarOpen && (
                  <FiChevronDown 
                    className={`transition-transform ${
                      activeSubmenu === 'operativo' ? 'transform rotate-180' : ''
                    }`} 
                  />
                )}
              </button>
              {activeSubmenu === 'operativo' && sidebarOpen && (
                <div className="pl-8 py-1 space-y-1">
                  <Link
                    to="/operativo/contratos"
                    className={`block p-2 text-sm rounded ${
                      isActive('/operativo/contratos') ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    Contratos Activos
                  </Link>
                </div>
              )}
            </div>
          </div>
        </nav>

        {/* User profile at bottom */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center">
            <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-lg font-semibold">
              {user?.displayName?.charAt(0) || 'U'}
            </div>
            {sidebarOpen && (
              <div className="ml-3 overflow-hidden">
                <p className="text-sm font-medium text-gray-800 truncate">
                  {user?.displayName || 'Usuario'}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {user?.email || 'usuario@ejemplo.com'}
                </p>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="mt-3 w-full flex items-center p-2 text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium"
          >
            <FiLogOut className="mr-2" />
            {sidebarOpen && 'Cerrar sesión'}
          </button>
        </div>
      </div>

      {/* Mobile menu button */}
      <div className="md:hidden fixed top-4 right-4 z-40">
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 rounded-md text-gray-700 hover:bg-gray-100 focus:outline-none"
        >
          <FiMenu className="h-6 w-6" />
        </button>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 flex z-50">
          <div 
            className="fixed inset-0 bg-black bg-opacity-50"
            onClick={() => setMobileMenuOpen(false)}
          ></div>
          <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-lg z-50">
            <div className="p-4 flex items-center justify-between border-b border-gray-200">
              <h1 className="text-xl font-bold text-gray-900">Menú</h1>
              <button 
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <FiX className="h-6 w-6 text-gray-600" />
              </button>
            </div>
            <nav className="p-4 space-y-2">
              <Link 
                to="/" 
                className="flex items-center p-3 text-gray-700 hover:bg-gray-100 rounded-lg"
                onClick={() => setMobileMenuOpen(false)}
              >
                <FiHome className="text-lg" />
                <span className="ml-3">Inicio</span>
              </Link>

              <div>
                <button
                  onClick={() => toggleSubmenu('mobile-administrativo')}
                  className="w-full flex items-center justify-between p-3 text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  <div className="flex items-center">
                    <FiBriefcase className="text-lg" />
                    <span className="ml-3">Administrativo</span>
                  </div>
                  <FiChevronDown className={`transition-transform ${
                    activeSubmenu === 'mobile-administrativo' ? 'transform rotate-180' : ''
                  }`} />
                </button>
                {activeSubmenu === 'mobile-administrativo' && (
                  <div className="pl-8 py-1 space-y-1">
                    <Link
                      to="/administrativo/licitaciones"
                      className="block p-2 text-sm text-gray-600 hover:bg-gray-100 rounded"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Licitaciones
                    </Link>
                  </div>
                )}
              </div>

              <div>
                <button
                  onClick={() => toggleSubmenu('mobile-operativo')}
                  className="w-full flex items-center justify-between p-3 text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  <div className="flex items-center">
                    <FiClipboard className="text-lg" />
                    <span className="ml-3">Operativo</span>
                  </div>
                  <FiChevronDown className={`transition-transform ${
                    activeSubmenu === 'mobile-operativo' ? 'transform rotate-180' : ''
                  }`} />
                </button>
                {activeSubmenu === 'mobile-operativo' && (
                  <div className="pl-8 py-1 space-y-1">
                    <Link
                      to="/operativo/contratos"
                      className="block p-2 text-sm text-gray-600 hover:bg-gray-100 rounded"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Contratos Activos
                    </Link>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-gray-200 mt-4">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center p-3 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <FiLogOut className="text-lg" />
                  <span className="ml-3">Cerrar sesión</span>
                </button>
              </div>
            </nav>
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col md:ml-20 lg:ml-64 transition-all duration-300">
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
