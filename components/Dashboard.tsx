
import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, Legend, AreaChart, Area 
} from 'recharts';
import { Invoice } from '../types';

interface DashboardProps {
  invoices: Invoice[];
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const Dashboard: React.FC<DashboardProps> = ({ invoices }) => {
  // Memoized calculations for metrics
  const stats = useMemo(() => {
    const totalSales = invoices.reduce((sum, inv) => sum + inv.subtotal, 0);
    const avgTicket = totalSales / (invoices.length || 1);
    const uniqueCustomers = new Set(invoices.map(inv => inv.customer.id)).size;
    const vatExemptCount = invoices.filter(inv => inv.is_vat_exempt).length;

    return { totalSales, avgTicket, uniqueCustomers, vatExemptCount, count: invoices.length };
  }, [invoices]);

  const salesTrend = useMemo(() => {
    const dates = [...new Set(invoices.map(inv => inv.date))].sort();
    return dates.map(date => ({
      date,
      total: invoices.filter(inv => inv.date === date).reduce((s, i) => s + i.subtotal, 0)
    }));
  }, [invoices]);

  const salesByAdvisor = useMemo(() => {
    const advisorsMap = invoices.reduce((acc, inv) => {
      acc[inv.advisor] = (acc[inv.advisor] || 0) + inv.subtotal;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(advisorsMap)
      .map(([name, value]) => ({ name, value }))
      // Fix: Cast parameters to any to allow arithmetic subtraction if types are ambiguous
      .sort((a: any, b: any) => b.value - a.value);
  }, [invoices]);

  const paymentMethods = useMemo(() => {
    const methodsMap = invoices.reduce((acc, inv) => {
      acc[inv.payment_method] = (acc[inv.payment_method] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(methodsMap).map(([name, value]) => ({ name, value }));
  }, [invoices]);

  const topProducts = useMemo(() => {
    const productsMap = invoices.flatMap(inv => inv.items).reduce((acc, item) => {
      acc[item.description] = (acc[item.description] || 0) + item.quantity;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(productsMap)
      .map(([name, value]) => ({ name, value }))
      // Fix: Cast parameters to any to allow arithmetic subtraction if types are ambiguous
      .sort((a: any, b: any) => b.value - a.value)
      .slice(0, 5);
  }, [invoices]);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard 
          label="Ventas Netas Totales" 
          value={`$${stats.totalSales.toLocaleString()}`} 
          icon="fa-dollar-sign" 
          color="bg-indigo-500" 
          trend="+12.5%" 
        />
        <KpiCard 
          label="Ticket Promedio" 
          value={`$${stats.avgTicket.toLocaleString()}`} 
          icon="fa-receipt" 
          color="bg-emerald-500" 
          trend="+2.1%"
        />
        <KpiCard 
          label="Clientes Únicos" 
          value={stats.uniqueCustomers.toString()} 
          icon="fa-users" 
          color="bg-amber-500" 
          trend="+5"
        />
        <KpiCard 
          label="Facturas Exentas" 
          value={stats.vatExemptCount.toString()} 
          icon="fa-file-shield" 
          color="bg-slate-500" 
          subText={`De ${stats.count} totales`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Sales Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800">Tendencia de Ventas Netas</h3>
            <div className="text-xs text-slate-500 flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-indigo-500"></span>
              <span>Subtotal Diario</span>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesTrend}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  formatter={(val: number) => [`$${val.toLocaleString()}`, 'Ventas Netas']}
                />
                <Area type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Methods Pie */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-6">Métodos de Pago</h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentMethods}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {paymentMethods.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Advisor Performance */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-6">Ventas por Asesor</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesByAdvisor} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={100} tick={{fontSize: 12}} />
                <Tooltip formatter={(val: number) => `$${val.toLocaleString()}`} />
                <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Best Selling Products */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-6">Top 5 Productos Vendidos</h3>
          <div className="overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                  <th className="pb-3 pr-4">Producto</th>
                  <th className="pb-3 text-right">Cant. Vendida</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topProducts.map((p, idx) => (
                  <tr key={idx} className="group">
                    <td className="py-4 pr-4">
                      <div className="flex items-center space-x-3">
                        <span className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-xs">
                          {idx + 1}
                        </span>
                        <span className="text-sm font-medium text-slate-700">{p.name}</span>
                      </div>
                    </td>
                    <td className="py-4 text-right">
                      <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold">
                        {p.value} uds
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const KpiCard = ({ label, value, icon, color, trend, subText }: any) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
    <div className={`${color} h-12 w-12 rounded-xl flex items-center justify-center text-white shrink-0`}>
      <i className={`fas ${icon} text-lg`}></i>
    </div>
    <div>
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{label}</p>
      <div className="flex items-center space-x-2">
        <h4 className="text-xl font-bold text-slate-900">{value}</h4>
        {trend && <span className="text-[10px] font-bold text-emerald-500 px-1.5 py-0.5 bg-emerald-50 rounded">{trend}</span>}
      </div>
      {subText && <p className="text-[10px] text-slate-400">{subText}</p>}
    </div>
  </div>
);

export default Dashboard;
