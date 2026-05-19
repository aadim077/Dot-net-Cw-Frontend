import { useState, useEffect } from 'react';
import { FileText, History, Package, Clock, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function CustomerHistoryView() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await api.get(`/api/SaleInvoices/customer/${user.id}`);
      setInvoices(res.data);
    } catch (err) {
      toast.error('Failed to load purchase history');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-10 w-1/3"></div>
        <div className="skeleton h-64 w-full"></div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Order History</h1>
        <p className="text-slate-400 text-sm mt-1">Review your past purchases and service invoices</p>
      </div>

      <div className="glass-card overflow-hidden">
        {invoices.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order Info</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.saleInvoiceId} className="group">
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                          <FileText size={20} />
                        </div>
                        <div>
                          <p className="font-mono text-white font-medium">{inv.invoiceNumber}</p>
                          <p className="text-xs text-slate-400 uppercase tracking-wider">{inv.paymentMethod}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2 text-slate-300">
                        <Clock size={14} className="text-slate-500" />
                        {new Date(inv.invoiceDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td>
                      <div className="space-y-1">
                        {inv.items?.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-sm text-slate-300">
                            <Package size={12} className="text-slate-500" />
                            <span>{item.quantity}x {item.partName}</span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1 font-bold text-white text-lg">
                        <DollarSign size={16} className="text-emerald-400" />
                        {inv.totalAmount?.toFixed(2)}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${inv.status === 'Credit' ? 'bg-amber-500/20 text-amber-400' : 'badge-success'}`}>
                        {inv.status || 'Paid'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center text-slate-400">
            <History size={48} className="mx-auto mb-4 opacity-50 text-emerald-500" />
            <p className="text-lg font-medium text-white mb-1">No orders found</p>
            <p>You haven't made any purchases yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
