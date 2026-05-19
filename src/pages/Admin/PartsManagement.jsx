import { useState, useEffect } from 'react';
import { Package, Plus, Search, Edit2, Trash2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/client';

export default function PartsManagement() {
  const [parts, setParts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ 
    id: 0, name: '', description: '', category: '', price: 0, stockQuantity: 0, minimumStockLevel: 10, vendorId: '' 
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [partsRes, vendorsRes] = await Promise.all([
        api.get('/api/Parts'),
        api.get('/api/Vendor')
      ]);
      setParts(partsRes.data);
      setVendors(vendorsRes.data);
    } catch (err) {
      toast.error('Failed to load catalog data');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setIsEditing(false);
    setFormData({ id: 0, name: '', description: '', category: '', price: 0, stockQuantity: 0, minimumStockLevel: 10, vendorId: vendors[0]?.id || '' });
    setShowModal(true);
  };

  const handleOpenEdit = (part) => {
    setIsEditing(true);
    setFormData(part);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await api.put(`/api/Parts/${formData.id}`, formData);
        toast.success('Part updated successfully');
      } else {
        await api.post('/api/Parts', formData);
        toast.success('Part added successfully');
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save part');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this part?')) return;
    try {
      await api.delete(`/api/Parts/${id}`);
      toast.success('Part deleted successfully');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot delete part because it is associated with existing invoices.');
    }
  };

  const filteredParts = parts.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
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
          <h1 className="text-2xl font-bold text-white">Parts Catalog</h1>
          <p className="text-slate-400 text-sm mt-1">Manage vehicle components and stock levels</p>
        </div>
        
        <button onClick={handleOpenAdd} className="btn-primary flex items-center gap-2">
          <Plus size={18} />
          Add Part
        </button>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-white/5 bg-white/5">
          <div className="relative max-w-md">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search by part name or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="glass-input pl-10"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Part Details</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock Level</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredParts.map((part) => (
                <tr key={part.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                        <Package size={14} />
                      </div>
                      <div>
                        <p className="font-medium text-white">{part.name}</p>
                        <p className="text-xs text-slate-400 truncate max-w-xs">{part.description}</p>
                      </div>
                    </div>
                  </td>
                  <td>{part.category}</td>
                  <td className="font-medium text-white">${part.price.toFixed(2)}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className={`badge ${part.stockQuantity <= part.minimumStockLevel ? 'badge-danger' : 'badge-success'}`}>
                        {part.stockQuantity} in stock
                      </span>
                      {part.stockQuantity <= part.minimumStockLevel && (
                        <AlertCircle size={14} className="text-red-400" title={`Low stock warning (Minimum: ${part.minimumStockLevel})`} />
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => handleOpenEdit(part)} className="p-2 text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(part.id)} className="p-2 text-red-400 hover:text-white bg-red-500/10 hover:bg-red-500/30 rounded-lg transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredParts.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-slate-400">
                    No parts found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Part Form Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content max-w-2xl" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-6">
              {isEditing ? 'Edit Part' : 'Add New Part'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-2">Part Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="glass-input"
                    placeholder="Brake Pads..."
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
                  <textarea
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="glass-input h-20 resize-none"
                    placeholder="Detailed description..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Category</label>
                  <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="glass-input"
                    placeholder="Engine, Brakes, etc."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Vendor</label>
                  <select
                    required
                    value={formData.vendorId}
                    onChange={(e) => setFormData({...formData, vendorId: e.target.value})}
                    className="glass-input bg-[#1e1e2e]"
                  >
                    <option value="" disabled>Select Vendor</option>
                    {vendors.map(v => (
                      <option key={v.id} value={v.id}>{v.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value)})}
                    className="glass-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Minimum Stock Level</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.minimumStockLevel}
                    onChange={(e) => setFormData({...formData, minimumStockLevel: parseInt(e.target.value)})}
                    className="glass-input"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-white/10 mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {isEditing ? 'Save Changes' : 'Create Part'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
