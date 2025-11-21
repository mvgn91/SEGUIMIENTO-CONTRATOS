import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { FiMenu, FiX, FiGrid, FiFileText, FiUsers, FiSettings, FiLogOut } from 'react-icons/fi';

const MainLayout = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const [activeCategory, setActiveCategory] = useState('OPERATIVO');
  const [activeSubmenu, setActiveSubmenu] = useState('contratos');

  const menuItems = {
    OPERATIVO: [
      { name: 'Contratos', path: '/operativo/contratos', icon: <FiFileText className="mr-3" /> },
      { name: 'Clientes', path: '/operativo/clientes', icon: <FiUsers className="mr-3" /> },
    ],
    ADMINISTRATIVO: [
      { name: 'Usuarios', path: '/administrativo/usuarios', icon: <FiUsers className="mr-3" /> },
      { name: 'Configuración', path: '/administrativo/configuracion', icon: <FiSettings className="mr-3" /> },
    ]
  };

  return (
    <div className="dashboard-layout">
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="p-2 rounded-md text-gray-700 hover:bg-gray-100 focus:outline-none"
        >
          {isMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`sidebar bg-white shadow-sm z-40 transform ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 ease-in-out`}>
        <div className="p-4 border-b border-gray-200">
          <h1 className="text-xl font-bold text-center">SISTEMA DE CONTRATOS</h1>
        </div>
        
        <nav className="mt-6">
          {/* Categories */}
          <div className="px-4 mb-6">
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Categorías</h2>
            <div className="space-y-1">
              <button
                onClick={() => setActiveCategory('OPERATIVO')}
                className={`w-full text-left px-4 py-2 rounded-md transition-colors ${
                  activeCategory === 'OPERATIVO' 
                    ? 'bg-gray-100 text-black font-medium' 
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                OPERATIVO
              </button>
              <button
                onClick={() => setActiveCategory('ADMINISTRATIVO')}
                className={`w-full text-left px-4 py-2 rounded-md transition-colors ${
                  activeCategory === 'ADMINISTRATIVO'
                    ? 'bg-gray-100 text-black font-medium' 
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                ADMINISTRATIVO
              </button>
            </div>
          </div>

          {/* Menu Items */}
          <div className="px-4">
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Menú</h2>
            <div className="space-y-1">
              {menuItems[activeCategory].map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center px-4 py-2 text-sm rounded-md transition-colors ${
                    location.pathname === item.path
                      ? 'bg-gray-100 text-black font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                  onClick={() => setActiveSubmenu(item.path.split('/')[1])}
                >
                  {item.icon}
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        </nav>

        {/* User Menu */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <button className="flex items-center w-full text-left text-gray-700 hover:text-red-600 transition-colors">
            <FiLogOut className="mr-2" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};

export default MainLayout;
