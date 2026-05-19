import { useAuth } from '../../context/AuthContext';
import { ShoppingBag, Car, Calendar, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CustomerDashboard() {
  const { user } = useAuth();

  const quickActions = [
    { label: 'Browse Parts', icon: ShoppingBag, color: 'from-emerald-500 to-teal-600', link: '/customer/shop' },
    { label: 'My Vehicles', icon: Car, color: 'from-cyan-500 to-blue-600', link: '/customer/vehicles' },
    { label: 'Appointments', icon: Calendar, color: 'from-purple-500 to-indigo-600', link: '/customer/appointments' },
    { label: 'Leave a Review', icon: Star, color: 'from-amber-500 to-orange-600', link: '/customer/reviews' },
  ];

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Welcome, {user?.name || 'Customer'}</h1>
        <p className="text-slate-400 text-sm mt-1">Manage your vehicles, shop for parts, and book appointments</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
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
