import { useState, useEffect } from 'react';
import { User, Mail, Phone, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/client';

export default function CustomerProfile() {
  const [profile, setProfile] = useState({ fullName: '', phoneNumber: '', email: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/api/Customer/profile');
      setProfile(res.data);
    } catch (err) {
      toast.error('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/api/Customer/profile', {
        fullName: profile.fullName,
        phoneNumber: profile.phoneNumber
      });
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-10 w-1/3"></div>
        <div className="skeleton h-64 w-full max-w-2xl"></div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">My Profile</h1>
        <p className="text-slate-400 text-sm mt-1">Manage your personal information</p>
      </div>

      <div className="glass-card p-6 max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/5">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white">
              <User size={32} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">{profile.fullName}</h2>
              <p className="text-sm text-slate-400">Customer Account</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
            <div className="relative">
              <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                type="text" 
                value={profile.fullName} 
                onChange={(e) => setProfile({...profile, fullName: e.target.value})}
                className="glass-input pl-11" 
                required 
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
            <div className="relative">
              <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                type="email" 
                value={profile.email || ''} 
                className="glass-input pl-11 opacity-50 cursor-not-allowed" 
                disabled 
                title="Email cannot be changed"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Phone Number</label>
            <div className="relative">
              <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                type="tel" 
                value={profile.phoneNumber || ''} 
                onChange={(e) => setProfile({...profile, phoneNumber: e.target.value})}
                className="glass-input pl-11" 
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
              {saving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save size={18} />}
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
