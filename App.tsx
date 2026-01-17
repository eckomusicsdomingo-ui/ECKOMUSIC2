
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import InvoiceUploader from './components/InvoiceUploader';
import ExecutiveSummary from './components/ExecutiveSummary';
import { Invoice, ViewType } from './types';
import { MOCK_INVOICES } from './constants';

const App: React.FC = () => {
  const [view, setView] = useState<ViewType>('dashboard');
  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const saved = localStorage.getItem('factura_ai_data');
    return saved ? JSON.parse(saved) : MOCK_INVOICES;
  });

  useEffect(() => {
    localStorage.setItem('factura_ai_data', JSON.stringify(invoices));
  }, [invoices]);

  const handleAddInvoice = (newInvoice: Invoice) => {
    setInvoices(prev => [newInvoice, ...prev]);
  };

  const deleteInvoice = (id: string) => {
    if (window.confirm('¿Deseas eliminar permanentemente esta factura? Esta acción no se puede deshacer.')) {
      setInvoices(prev => prev.filter(inv => inv.id !== id));
    }
  };

  const deleteAllInvoices = () => {
    if (window.confirm('¡ATENCIÓN! Estás a punto de borrar TODAS las facturas del sistema. ¿Deseas continuar?')) {
      setInvoices([]);
      localStorage.removeItem('factura_ai_data');
    }
  };

  return (
    <Layout activeView={view} setActiveView={setView}>
      {view === 'dashboard' && <Dashboard invoices={invoices} />}
      
      {view === 'invoices' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Listado de Facturas</h2>
              <p className="text-sm text-slate-500">Documentos procesados en el sistema ({invoices.length})</p>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={deleteAllInvoices}
                disabled={invoices.length === 0}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                  invoices.length === 0 
                    ? 'bg-slate-50 text-slate-300 cursor-not-allowed' 
                    : 'bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-100'
                }`}
              >
                <i className="fas fa-trash-sweep"></i>
                <span>Limpiar Base de Datos</span>
              </button>
              <button 
                onClick={() => setView('upload')}
                className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20"
              >
                <i className="fas fa-plus"></i>
                <span>Cargar Nueva</span>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Documento</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Fecha</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Cliente / Ubicación</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Monto Neto</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Impuestos</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoices.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-16 text-center text-slate-400">
                        <div className="flex flex-col items-center">
                          <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                            <i className="fas fa-file-invoice text-2xl text-slate-200"></i>
                          </div>
                          <p className="font-medium text-slate-500">No hay facturas registradas</p>
                          <p className="text-xs text-slate-400 mt-1 italic">Carga documentos para ver el listado.</p>
                          <button onClick={() => setView('upload')} className="mt-4 bg-indigo-50 text-indigo-600 px-6 py-2 rounded-full font-bold text-xs hover:bg-indigo-100 transition-all">
                            Cargar primera factura
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    invoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-900">{inv.invoice_number}</div>
                          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{inv.advisor}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600 font-medium">{inv.date}</td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-bold text-slate-800">{inv.customer.name}</div>
                          <div className="text-xs text-slate-500 flex items-center">
                            <i className="fas fa-map-marker-alt mr-1 text-slate-300"></i>
                            {inv.customer.city}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-bold text-indigo-600 text-base">${inv.subtotal.toLocaleString()}</div>
                          <div className="text-[10px] text-slate-400 font-bold">{inv.payment_method}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-lg text-[10px] font-black tracking-tight uppercase ${
                            inv.is_vat_exempt 
                              ? 'bg-amber-100 text-amber-700' 
                              : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {inv.is_vat_exempt ? 'EXENTO DE IVA' : `IVA: $${inv.vat.toLocaleString()}`}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {/* BOTÓN DE BORRADO ACTIVADO SEGÚN SOLICITUD */}
                          <button 
                            onClick={() => deleteInvoice(inv.id)}
                            className="inline-flex items-center justify-center w-10 h-10 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-all duration-200"
                            title="Eliminar Factura"
                          >
                            <i className="fas fa-trash-alt text-lg"></i>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {view === 'upload' && (
        <InvoiceUploader onAddInvoice={handleAddInvoice} />
      )}

      {view === 'summary' && (
        <ExecutiveSummary invoices={invoices} />
      )}
    </Layout>
  );
};

export default App;
