import { useAuth } from '../../context/AuthContext';
import { Users, Truck, Package, BarChart3, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ staff: 0, vendors: 0, parts: 0, lowStock: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [staffRes, vendorRes, partsRes] = await Promise.all([
          api.get('/api/Staff').catch(() => ({ data: [] })),
          api.get('/api/Vendor').catch(() => ({ data: [] })),
          api.get('/api/Parts').catch(() => ({ data: [] })),
        ]);
        const parts = Array.isArray(partsRes.data) ? partsRes.data : [];
        setStats({
          staff: Array.isArray(staffRes.data) ? staffRes.data.length : 0,
          vendors: Array.isArray(vendorRes.data) ? vendorRes.data.length : 0,
          parts: parts.length,
          lowStock: parts.filter((p) => p.stockQuantity < (p.minimumStockLevel || 10)).length,
        });
      } catch { /* ignore */ }
      setLoading(false);
    };
    fetchStats();
  }, []);

  const cards = [
    { label: 'Staff Members', value: stats.staff, icon: Users, color: 'from-purple-500 to-indigo-600', link: '/admin/staff' },
    { label: 'Vendors', value: stats.vendors, icon: Truck, color: 'from-cyan-500 to-blue-600', link: '/admin/vendors' },
    { label: 'Parts Catalog', value: stats.parts, icon: Package, color: 'from-emerald-500 to-teal-600', link: '/admin/parts' },
    { label: 'Low Stock Items', value: stats.lowStock, icon: AlertTriangle, color: 'from-amber-500 to-orange-600', link: '/admin/parts' },
  ];

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Welcome back, {user?.name || 'Admin'}</h1>
        <p className="text-slate-400 text-sm mt-1">Here is an overview of your system</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((card) => (
          <Link key={card.label} to={card.link} className="glass-card stat-card p-5 block">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center`}>
                <card.icon size={20} className="text-white" />
              </div>
            </div>
            <p className="text-2xl font-bold text-white">
              {loading ? <span className="skeleton inline-block w-12 h-7" /> : card.value}
            </p>
            <p className="text-sm text-slate-400 mt-1">{card.label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
