
export interface InvoiceItem {
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Customer {
  name: string;
  id: string;
  address: string;
  city: string;
  phone: string;
  email: string;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  date: string;
  customer: Customer;
  advisor: string;
  payment_method: 'Efectivo' | 'Transferencia' | 'Tarjeta' | 'Crédito';
  items: InvoiceItem[];
  subtotal: number;
  vat: number;
  total: number;
  is_vat_exempt: boolean;
}

export type ViewType = 'dashboard' | 'invoices' | 'upload' | 'summary';

export interface DashboardStats {
  totalSales: number;
  prevPeriodSales: number;
  invoiceCount: number;
  avgTicket: number;
  uniqueCustomers: number;
}
