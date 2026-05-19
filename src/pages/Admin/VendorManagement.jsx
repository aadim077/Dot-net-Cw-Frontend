import { useState, useEffect } from 'react';
import { Truck, Plus, Search, Edit2, Trash2, Mail, Phone, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/client';

export default function VendorManagement() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ id: 0, name: '', contactPerson: '', email: '', phone: '', address: '' });

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      const res = await api.get('/api/Vendor');
      setVendors(res.data);
    } catch (err) {
      toast.error('Failed to load vendors');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setIsEditing(false);
    setFormData({ id: 0, name: '', contactPerson: '', email: '', phone: '', address: '' });
    setShowModal(true);
  };

  const handleOpenEdit = (vendor) => {
    setIsEditing(true);
    setFormData(vendor);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await api.put(`/api/Vendor/${formData.id}`, formData);
        toast.success('Vendor updated successfully');
      } else {
        await api.post('/api/Vendor', formData);
        toast.success('Vendor added successfully');
      }
      setShowModal(false);
      fetchVendors();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save vendor');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this vendor? This might fail if the vendor has associated parts.')) return;
    try {
      await api.delete(`/api/Vendor/${id}`);
      toast.success('Vendor deleted successfully');
      fetchVendors();
    } catch (err) {
      // Backend error handling gracefully (Feature 5)
      toast.error(err.response?.data?.message || 'Cannot delete vendor because they have existing parts or invoices linked.');
    }
  };

  const filteredVendors = vendors.filter(v => 
    v.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    v.contactPerson.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Vendor Management</h1>
          <p className="text-slate-400 text-sm mt-1">Manage parts suppliers and manufacturers</p>
        </div>
        
        <button onClick={handleOpenAdd} className="btn-primary flex items-center gap-2">
          <Plus size={18} />
          Add Vendor
        </button>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-white/5 bg-white/5">
          <div className="relative max-w-md">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search vendors by name or contact..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="glass-input pl-10"
            />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 p-6">
          {filteredVendors.map((vendor) => (
            <div key={vendor.id} className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all group">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                    <Truck size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-lg leading-tight">{vendor.name}</h3>
                    <p className="text-sm text-slate-400">{vendor.contactPerson}</p>
                  </div>
                </div>
                
                <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleOpenEdit(vendor)} className="p-2 text-slate-400 hover:text-white transition-colors">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => handleDelete(vendor.id)} className="p-2 text-red-400 hover:text-red-300 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="space-y-3 mt-5">
                <div className="flex items-center gap-3 text-sm text-slate-300">
                  <Mail size={16} className="text-slate-500" />
                  <a href={`mailto:${vendor.email}`} className="hover:text-purple-400 transition-colors">{vendor.email}</a>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-300">
                  <Phone size={16} className="text-slate-500" />
                  <span>{vendor.phone}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-300">
                  <MapPin size={16} className="text-slate-500 flex-shrink-0" />
                  <span className="truncate" title={vendor.address}>{vendor.address}</span>
                </div>
              </div>
            </div>
          ))}
          {filteredVendors.length === 0 && (
            <div className="col-span-full py-10 text-center text-slate-400">
              No vendors found matching your search.
            </div>
          )}
        </div>
      </div>

      {/* Vendor Form Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-6">
              {isEditing ? 'Edit Vendor' : 'Add New Vendor'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Company Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="glass-input"
                  placeholder="AutoParts Inc."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Contact Person</label>
                  <input
                    type="text"
                    required
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({...formData, contactPerson: e.target.value})}
                    className="glass-input"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Phone</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="glass-input"
                    placeholder="+1 234 567 8900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="glass-input"
                  placeholder="contact@autoparts.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Physical Address</label>
                <textarea
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  className="glass-input resize-none h-24"
                  placeholder="123 Industrial Park..."
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-white/10 mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {isEditing ? 'Save Changes' : 'Create Vendor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
