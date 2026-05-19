import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, User, Car, ShoppingBag, Calendar,
  PackageX, Star, History, LogOut
} from 'lucide-react';

const customerLinks = [
  { to: '/customer', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/customer/profile', icon: User, label: 'My Profile' },
  { to: '/customer/vehicles', icon: Car, label: 'My Vehicles' },
  { to: '/customer/shop', icon: ShoppingBag, label: 'Parts Shop' },
  { to: '/customer/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/customer/unavailable-parts', icon: PackageX, label: 'Part Requests' },
  { to: '/customer/reviews', icon: Star, label: 'My Reviews' },
  { to: '/customer/history', icon: History, label: 'Order History' },
];

export default function CustomerLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen">
      <aside className="sidebar flex flex-col">
        <div className="p-5 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <User size={20} className="text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Customer Portal</p>
              <p className="text-xs text-slate-500 truncate max-w-[150px]">{user?.email}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 py-4 overflow-y-auto scrollbar-thin">
          {customerLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <link.icon size={18} />
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5">
          <button
            onClick={handleLogout}
            className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
