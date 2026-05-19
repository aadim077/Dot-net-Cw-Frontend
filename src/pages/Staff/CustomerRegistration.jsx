import { useState } from 'react';
import { UserPlus, Car, User, Mail, Phone, Lock, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/client';

export default function CustomerRegistration() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', phoneNumber: '', password: '',
    vehicleNumber: '', make: '', model: '', year: new Date().getFullYear(), color: '', vin: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: name === 'year' ? parseInt(value) : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/api/CustomerVehicle/register', formData);
      toast.success('Customer and vehicle registered successfully!');
      
      // Reset form
      setFormData({
        firstName: '', lastName: '', email: '', phoneNumber: '', password: '',
        vehicleNumber: '', make: '', model: '', year: new Date().getFullYear(), color: '', vin: ''
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Register New Customer</h1>
        <p className="text-slate-400 text-sm mt-1">Create a customer profile and add their primary vehicle</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Customer Details Section */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/5">
            <User className="text-purple-400" size={20} />
            <h2 className="text-lg font-semibold text-white">Customer Profile</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">First Name</label>
              <div className="relative">
                <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="text" name="firstName" required value={formData.firstName} onChange={handleChange} className="glass-input pl-11" placeholder="John" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Last Name</label>
              <div className="relative">
                <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="text" name="lastName" required value={formData.lastName} onChange={handleChange} className="glass-input pl-11" placeholder="Doe" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
              <div className="relative">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="email" name="email" required value={formData.email} onChange={handleChange} className="glass-input pl-11" placeholder="customer@example.com" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Phone Number</label>
              <div className="relative">
                <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="tel" name="phoneNumber" required value={formData.phoneNumber} onChange={handleChange} className="glass-input pl-11" placeholder="+1 234 567 8900" />
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-2">Temporary Password</label>
              <div className="relative">
                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input type="password" name="password" required value={formData.password} onChange={handleChange} className="glass-input pl-11" placeholder="••••••••" />
              </div>
            </div>
          </div>
        </div>

        {/* Vehicle Details Section */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/5">
            <Car className="text-cyan-400" size={20} />
            <h2 className="text-lg font-semibold text-white">Vehicle Information</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">License Plate / Vehicle No.</label>
              <input type="text" name="vehicleNumber" required value={formData.vehicleNumber} onChange={handleChange} className="glass-input" placeholder="ABC-1234" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Make (Brand)</label>
              <input type="text" name="make" required value={formData.make} onChange={handleChange} className="glass-input" placeholder="Toyota" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Model</label>
              <input type="text" name="model" required value={formData.model} onChange={handleChange} className="glass-input" placeholder="Camry" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Year</label>
              <input type="number" name="year" required min="1980" max={new Date().getFullYear() + 1} value={formData.year} onChange={handleChange} className="glass-input" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Color</label>
              <input type="text" name="color" required value={formData.color} onChange={handleChange} className="glass-input" placeholder="Silver" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">VIN (Optional)</label>
              <input type="text" name="vin" value={formData.vin} onChange={handleChange} className="glass-input" placeholder="1HGCM82633A..." />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 py-3 px-8 text-lg">
            {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <UserPlus size={20} />}
            Register Customer & Vehicle
          </button>
        </div>
      </form>
    </div>
  );
}
