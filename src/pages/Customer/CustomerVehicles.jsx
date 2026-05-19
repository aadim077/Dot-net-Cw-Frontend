import { useState, useEffect } from 'react';
import { Car, Plus, Trash2, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/client';

export default function CustomerVehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    vehicleNumber: '', make: '', model: '', year: new Date().getFullYear(), color: '', vin: ''
  });

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      const res = await api.get('/api/Customer/vehicles');
      setVehicles(res.data);
    } catch (err) {
      toast.error('Failed to load vehicles');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/Customer/vehicles', formData);
      toast.success('Vehicle added successfully');
      setShowModal(false);
      setFormData({ vehicleNumber: '', make: '', model: '', year: new Date().getFullYear(), color: '', vin: '' });
      fetchVehicles();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add vehicle');
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-10 w-1/3"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="skeleton h-48"></div>
          <div className="skeleton h-48"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">My Vehicles</h1>
          <p className="text-slate-400 text-sm mt-1">Manage vehicles associated with your account</p>
        </div>
        
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Add Vehicle
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {vehicles.map((v) => (
          <div key={v.id} className="glass-card p-6 border-t-2 border-t-cyan-500 relative overflow-hidden group">
            <Car size={120} className="absolute -bottom-10 -right-10 text-cyan-500/5 group-hover:text-cyan-500/10 transition-colors pointer-events-none" />
            
            <div className="flex justify-between items-start mb-4 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                  <Car size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-white text-xl">{v.year} {v.make}</h3>
                  <p className="text-cyan-400 font-medium">{v.model}</p>
                </div>
              </div>
            </div>

            <div className="space-y-3 mt-6 relative z-10">
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-sm text-slate-400">License Plate</span>
                <span className="font-mono bg-white/10 px-2 py-1 rounded text-white">{v.vehicleNumber}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-sm text-slate-400">Color</span>
                <span className="text-white capitalize">{v.color}</span>
              </div>
              {v.vin && (
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm text-slate-400 flex items-center gap-1"><ShieldCheck size={14}/> VIN</span>
                  <span className="text-xs font-mono text-slate-300">{v.vin}</span>
                </div>
              )}
            </div>
          </div>
        ))}

        {vehicles.length === 0 && (
          <div className="col-span-full py-16 flex flex-col items-center justify-center text-slate-400 glass-card border-dashed">
            <Car size={64} className="mb-4 text-slate-500 opacity-50" />
            <p className="text-lg font-medium text-white">No vehicles found</p>
            <p className="mb-6">Add your first vehicle to start booking appointments and buying parts.</p>
            <button onClick={() => setShowModal(true)} className="btn-secondary flex items-center gap-2">
              <Plus size={18} /> Add Vehicle
            </button>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content max-w-2xl" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-6">Add New Vehicle</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">License Plate</label>
                  <input type="text" required value={formData.vehicleNumber} onChange={(e) => setFormData({...formData, vehicleNumber: e.target.value})} className="glass-input" placeholder="ABC-1234" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Make (Brand)</label>
                  <input type="text" required value={formData.make} onChange={(e) => setFormData({...formData, make: e.target.value})} className="glass-input" placeholder="Honda" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Model</label>
                  <input type="text" required value={formData.model} onChange={(e) => setFormData({...formData, model: e.target.value})} className="glass-input" placeholder="Civic" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Year</label>
                  <input type="number" required min="1980" max={new Date().getFullYear() + 1} value={formData.year} onChange={(e) => setFormData({...formData, year: parseInt(e.target.value)})} className="glass-input" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Color</label>
                  <input type="text" required value={formData.color} onChange={(e) => setFormData({...formData, color: e.target.value})} className="glass-input" placeholder="Blue" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">VIN (Optional)</label>
                  <input type="text" value={formData.vin} onChange={(e) => setFormData({...formData, vin: e.target.value})} className="glass-input" placeholder="1HGCM82633A..." />
                </div>
              </div>
              
              <div className="flex justify-end gap-3 pt-4 border-t border-white/10 mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save Vehicle</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
