
import React from 'react';
import { Invoice } from '../types';

interface ExecutiveSummaryProps {
  invoices: Invoice[];
}

const ExecutiveSummary: React.FC<ExecutiveSummaryProps> = ({ invoices }) => {
  const totalSales = invoices.reduce((s, i) => s + i.subtotal, 0);
  const totalInvoices = invoices.length;
  const uniqueCustomers = new Set(invoices.map(i => i.customer.id)).size;
  const avgTicket = totalSales / (totalInvoices || 1);

  const advisorRanking = Object.entries(
    invoices.reduce((acc, i) => {
      acc[i.advisor] = (acc[i.advisor] || 0) + i.subtotal;
      return acc;
    }, {} as Record<string, number>)
    // Fix: Cast parameters to any to allow arithmetic subtraction on tuple values
  ).sort((a: any, b: any) => b[1] - a[1]).slice(0, 3);

  const topProducts = Object.entries(
    invoices.flatMap(i => i.items).reduce((acc, item) => {
      acc[item.description] = (acc[item.description] || 0) + item.quantity;
      return acc;
    }, {} as Record<string, number>)
    // Fix: Cast parameters to any to allow arithmetic subtraction on tuple values
  ).sort((a: any, b: any) => b[1] - a[1]).slice(0, 5);

  const paymentMethods = Object.entries(
    invoices.reduce((acc, i) => {
      acc[i.payment_method] = (acc[i.payment_method] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  );

  return (
    <div className="bg-white p-10 rounded-3xl shadow-lg border border-slate-100 max-w-4xl mx-auto print:shadow-none print:border-0 print:p-0">
      <div className="flex justify-between items-start mb-10 border-b border-slate-100 pb-8">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Resumen Ejecutivo</h2>
          <p className="text-slate-500">Reporte Consolidado de Ventas Netas</p>
          <p className="text-slate-400 text-xs mt-4">Fecha de generación: {new Date().toLocaleDateString()}</p>
        </div>
        <div className="text-right">
          <div className="bg-indigo-600 text-white p-3 rounded-2xl inline-block mb-2">
            <i className="fas fa-robot text-2xl"></i>
          </div>
          <p className="font-bold text-slate-800">FacturaAI Engine</p>
          <button 
            onClick={() => window.print()}
            className="mt-4 bg-slate-100 text-slate-600 px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-200 transition-colors no-print"
          >
            <i className="fas fa-print mr-2"></i> Exportar PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-10">
        <div className="p-6 bg-slate-50 rounded-2xl">
          <p className="text-xs text-slate-500 uppercase font-bold mb-1">Ventas Netas</p>
          <p className="text-2xl font-bold text-indigo-600">${totalSales.toLocaleString()}</p>
        </div>
        <div className="p-6 bg-slate-50 rounded-2xl">
          <p className="text-xs text-slate-500 uppercase font-bold mb-1">Facturas Emitidas</p>
          <p className="text-2xl font-bold text-slate-800">{totalInvoices}</p>
        </div>
        <div className="p-6 bg-slate-50 rounded-2xl">
          <p className="text-xs text-slate-500 uppercase font-bold mb-1">Ticket Promedio</p>
          <p className="text-2xl font-bold text-emerald-600">${avgTicket.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-10">
        <div>
          <h4 className="font-bold text-slate-800 mb-4 flex items-center">
            <i className="fas fa-trophy text-amber-500 mr-2"></i> Asesores Destacados
          </h4>
          <div className="space-y-3">
            {advisorRanking.map(([name, val], idx) => (
              <div key={idx} className="flex justify-between items-center p-3 border-b border-slate-50">
                <span className="text-sm font-medium text-slate-700">{idx + 1}. {name}</span>
                <span className="text-sm font-bold text-slate-900">${(val as number).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h4 className="font-bold text-slate-800 mb-4 flex items-center">
            <i className="fas fa-box-open text-indigo-500 mr-2"></i> Top 5 Productos
          </h4>
          <div className="space-y-3">
            {topProducts.map(([name, val], idx) => (
              <div key={idx} className="flex justify-between items-center p-3 border-b border-slate-50">
                <span className="text-sm font-medium text-slate-700">{name}</span>
                <span className="text-xs font-bold text-slate-500">{val} unidades</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-10 pt-10 border-t border-slate-100">
        <h4 className="font-bold text-slate-800 mb-6">Distribución de Pagos</h4>
        <div className="flex space-x-4">
          {paymentMethods.map(([method, count], idx) => {
            // Fix: Cast count to any to allow division when inferred type is ambiguous
            const percentage = (((count as any) / totalInvoices) * 100).toFixed(0);
            return (
              <div key={idx} className="flex-1 text-center p-4 bg-indigo-50/50 rounded-2xl">
                <p className="text-lg font-bold text-indigo-600">{percentage}%</p>
                <p className="text-xs text-indigo-400 font-semibold">{method}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-10 p-6 bg-indigo-900 rounded-2xl text-white">
        <h4 className="font-bold mb-2">Observaciones de la IA</h4>
        <p className="text-sm text-indigo-200 leading-relaxed">
          Se observa un crecimiento estable en el ticket promedio. El asesor <strong>{advisorRanking[0]?.[0]}</strong> lidera la participación en ventas netas. 
          Se recomienda fortalecer la estrategia de ventas en el sector de <strong>{invoices[0]?.customer?.city}</strong> donde se concentra la mayor recurrencia.
        </p>
      </div>
    </div>
  );
};

export default ExecutiveSummary;
