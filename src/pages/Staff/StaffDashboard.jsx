import { useAuth } from '../../context/AuthContext';
import { UserPlus, ShoppingCart, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function StaffDashboard() {
  const { user } = useAuth();

  const quickActions = [
    { label: 'Register Customer', icon: UserPlus, color: 'from-cyan-500 to-blue-600', link: '/staff/register-customer' },
    { label: 'New Sale', icon: ShoppingCart, color: 'from-emerald-500 to-teal-600', link: '/staff/sales' },
    { label: 'Search Customer', icon: Search, color: 'from-purple-500 to-indigo-600', link: '/staff/search' },
  ];

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Staff Dashboard</h1>
        <p className="text-slate-400 text-sm mt-1">Welcome, {user?.name || user?.email}</p>
      </div>

      <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {quickActions.map((action) => (
          <Link key={action.label} to={action.link} className="glass-card p-6 block text-center">
            <div className={`w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br ${action.color} flex items-center justify-center mb-4`}>
              <action.icon size={24} className="text-white" />
            </div>
            <p className="text-white font-semibold">{action.label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
