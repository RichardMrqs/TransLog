import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { 
  Map, Route, Users, Truck, BarChart3, 
  LogOut, Menu, X, Radio
} from 'lucide-react';
import Mapa from './pages/Mapa';
import Rotas from './pages/Rotas';
import Motoristas from './pages/Motoristas';
import Caminhoes from './pages/Caminhoes';
import Rastreadores from './pages/Rastreadores';
import Relatorios from './pages/Relatorios';
import Login from './pages/Login';

export default function App() {
  const [currentPage, setCurrentPage] = useState('map');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
    }
  }, []);

  function handleLogout() {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setCurrentPage('map');
  }

  function handleLogin() {
    setIsAuthenticated(true);
  }

  if (!isAuthenticated) {
    return (
      <>
        <Login onLogin={handleLogin} />
        <Toaster position="top-right" />
      </>
    );
  }

  const menuItems = [
    { id: 'map', label: 'Mapa', icon: Map },
    { id: 'routes', label: 'Rotas', icon: Route },
    { id: 'drivers', label: 'Motoristas', icon: Users },
    { id: 'trucks', label: 'Caminhões', icon: Truck },
    { id: 'trackers', label: 'Rastreadores', icon: Radio },
    { id: 'reports', label: 'Relatórios', icon: BarChart3 }
  ];

  const currentPageTitle = menuItems.find(item => item.id === currentPage)?.label || 'Dashboard';

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className={`sidebar ${!sidebarOpen ? 'hidden' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">TRANSLOG</div>
          <div className="text-muted text-sm">Sistema de Gestão de Frota</div>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
                onClick={() => setCurrentPage(item.id)}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div style={{ padding: '16px', borderTop: '1px solid var(--border)' }}>
          <button 
            className="button button-danger" 
            onClick={handleLogout}
            style={{ width: '100%' }}
          >
            <LogOut size={16} />
            Sair
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Topbar */}
        <div className="topbar">
          <div className="flex items-center gap-4">
            <button 
              className="button button-sm"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h1 className="topbar-title">{currentPageTitle}</h1>
          </div>

          <div className="topbar-actions">
            <div className="user-info">
              <div>
                <div className="text-sm font-semibold">Administrador</div>
                <div className="text-xs text-muted">admin@admin.com</div>
              </div>
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div style={{ flex: 1, overflow: 'hidden' }}>
          {currentPage === 'map' && <Mapa />}
          {currentPage === 'routes' && <Rotas />}
          {currentPage === 'drivers' && <Motoristas />}
          {currentPage === 'trucks' && <Caminhoes />}
          {currentPage === 'trackers' && <Rastreadores />}
          {currentPage === 'reports' && <Relatorios />}
        </div>
      </div>

      {/* Toast Notifications */}
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: 'var(--panel)',
            color: 'var(--text)',
            border: '1px solid var(--border)'
          },
          success: {
            iconTheme: {
              primary: 'var(--success)',
              secondary: 'white'
            }
          },
          error: {
            iconTheme: {
              primary: 'var(--danger)',
              secondary: 'white'
            }
          }
        }}
      />
    </div>
  );
}
