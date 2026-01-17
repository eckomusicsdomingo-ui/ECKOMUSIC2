
import React from 'react';
import { ViewType } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeView, setActiveView }) => {
  const navItems: { id: ViewType; icon: string; label: string }[] = [
    { id: 'dashboard', icon: 'fa-chart-line', label: 'Dashboard' },
    { id: 'invoices', icon: 'fa-file-invoice-dollar', label: 'Facturas' },
    { id: 'upload', icon: 'fa-cloud-upload-alt', label: 'Cargar Facturas' },
    { id: 'summary', icon: 'fa-file-alt', label: 'Resumen Ejecutivo' },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-white flex flex-col no-print">
        <div className="p-6 flex items-center space-x-3">
          <div className="bg-indigo-500 p-2 rounded-lg">
            <i className="fas fa-robot text-xl"></i>
          </div>
          <span className="text-xl font-bold tracking-tight">FacturaAI</span>
        </div>
        
        <nav className="flex-1 px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                activeView === item.id 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <i className={`fas ${item.icon} w-5`}></i>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 mt-auto">
          <div className="bg-slate-800 rounded-xl p-4 flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-500/20 rounded-full flex items-center justify-center text-indigo-400">
              <i className="fas fa-user-tie"></i>
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate">Administrador</p>
              <p className="text-xs text-slate-400 truncate">Control de Gestión</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-screen overflow-y-auto overflow-x-hidden p-4 md:p-8">
        <header className="flex justify-between items-center mb-8 no-print">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {navItems.find(n => n.id === activeView)?.label}
            </h1>
            <p className="text-slate-500 text-sm">Panel de Control Inteligente</p>
          </div>
          <div className="flex space-x-3">
            <button className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
              <i className="far fa-bell text-xl"></i>
            </button>
            <div className="h-10 w-[1px] bg-slate-200 mx-2"></div>
            <button className="flex items-center space-x-2 bg-white border border-slate-200 px-4 py-2 rounded-lg shadow-sm hover:bg-slate-50 transition-colors">
              <i className="far fa-calendar-alt text-slate-400"></i>
              <span className="text-sm font-medium">Periodo Actual</span>
            </button>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
};

export default Layout;
