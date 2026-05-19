import { useState, useEffect } from 'react';
import { FileText, Plus, Search, PlusCircle, Trash2, DollarSign, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/client';

export default function PurchaseInvoices() {
  const [invoices, setInvoices] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [showWizard, setShowWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [newInvoice, setNewInvoice] = useState({ vendorId: '', notes: '', items: [] });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [invRes, vendorRes, partsRes] = await Promise.all([
        api.get('/api/PurchaseInvoices'),
        api.get('/api/Vendor'),
        api.get('/api/Parts')
      ]);
      setInvoices(invRes.data);
      setVendors(vendorRes.data);
      setParts(partsRes.data);
    } catch (err) {
      toast.error('Failed to load purchase data');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenWizard = () => {
    setNewInvoice({ vendorId: vendors[0]?.id || '', notes: '', items: [] });
    setWizardStep(1);
    setShowWizard(true);
  };

  const handleAddItem = () => {
    const defaultPart = parts.filter(p => p.vendorId == newInvoice.vendorId)[0];
    if (!defaultPart) {
      toast.error('No parts available for this vendor');
      return;
    }
    setNewInvoice({
      ...newInvoice,
      items: [...newInvoice.items, { partId: defaultPart.id, quantity: 1, unitPrice: defaultPart.price }]
    });
  };

  const handleUpdateItem = (index, field, value) => {
    const updated = [...newInvoice.items];
    updated[index][field] = value;
    
    // Auto-update price if part changes
    if (field === 'partId') {
      const part = parts.find(p => p.id == value);
      if (part) updated[index].unitPrice = part.price;
    }
    
    setNewInvoice({ ...newInvoice, items: updated });
  };

  const handleRemoveItem = (index) => {
    const updated = newInvoice.items.filter((_, i) => i !== index);
    setNewInvoice({ ...newInvoice, items: updated });
  };

  const handleSubmit = async () => {
    if (newInvoice.items.length === 0) {
      toast.error('Add at least one item to the invoice');
      return;
    }
    
    try {
      await api.post('/api/PurchaseInvoices', newInvoice);
      toast.success('Purchase invoice created! Stock levels have been updated.');
      setShowWizard(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create invoice');
    }
  };

  const calculateTotal = () => {
    return newInvoice.items.reduce((total, item) => total + (item.quantity * item.unitPrice), 0);
  };

  const filteredInvoices = invoices.filter(inv => 
    inv.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    inv.vendorName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const vendorParts = parts.filter(p => p.vendorId == newInvoice.vendorId);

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
          <h1 className="text-2xl font-bold text-white">Purchase Invoices</h1>
          <p className="text-slate-400 text-sm mt-1">Record incoming stock from vendors</p>
        </div>
        
        <button onClick={handleOpenWizard} className="btn-primary flex items-center gap-2">
          <Plus size={18} />
          New Purchase Invoice
        </button>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-white/5 bg-white/5">
          <div className="relative max-w-md">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search by invoice number or vendor..."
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
                <th>Invoice #</th>
                <th>Vendor</th>
                <th>Date</th>
                <th>Total Amount</th>
                <th>Items</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.map((inv) => (
                <tr key={inv.id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <FileText size={16} className="text-purple-400" />
                      <span className="font-mono text-white">{inv.invoiceNumber}</span>
                    </div>
                  </td>
                  <td>{inv.vendorName}</td>
                  <td>{new Date(inv.invoiceDate).toLocaleDateString()}</td>
                  <td className="font-medium text-white">${inv.totalAmount.toFixed(2)}</td>
                  <td>
                    <span className="badge badge-info">{inv.items?.length || 0} line items</span>
                  </td>
                </tr>
              ))}
              {filteredInvoices.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-slate-400">
                    No purchase invoices found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Invoice Wizard Modal */}
      {showWizard && (
        <div className="modal-overlay" onClick={() => setShowWizard(false)}>
          <div className="modal-content max-w-3xl" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white">Create Purchase Invoice</h2>
              <div className="flex gap-2">
                <span className={`w-3 h-3 rounded-full ${wizardStep === 1 ? 'bg-purple-500 shadow-lg shadow-purple-500/50' : 'bg-white/10'}`}></span>
                <span className={`w-3 h-3 rounded-full ${wizardStep === 2 ? 'bg-purple-500 shadow-lg shadow-purple-500/50' : 'bg-white/10'}`}></span>
              </div>
            </div>

            {wizardStep === 1 ? (
              <div className="space-y-4 animate-fade-in">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Select Vendor</label>
                  <select
                    value={newInvoice.vendorId}
                    onChange={(e) => setNewInvoice({...newInvoice, vendorId: e.target.value, items: []})}
                    className="glass-input bg-[#1e1e2e]"
                  >
                    <option value="" disabled>Select a vendor...</option>
                    {vendors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                  </select>
                  <p className="text-xs text-slate-500 mt-2">Changing the vendor will reset the item list.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Internal Notes (Optional)</label>
                  <textarea
                    value={newInvoice.notes}
                    onChange={(e) => setNewInvoice({...newInvoice, notes: e.target.value})}
                    className="glass-input h-24 resize-none"
                    placeholder="Delivery notes, PO numbers..."
                  />
                </div>
                
                <div className="flex justify-end gap-3 pt-4 border-t border-white/10 mt-6">
                  <button type="button" onClick={() => setShowWizard(false)} className="btn-secondary">Cancel</button>
                  <button 
                    type="button" 
                    onClick={() => setWizardStep(2)} 
                    disabled={!newInvoice.vendorId}
                    className="btn-primary"
                  >
                    Next Step: Add Items
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 animate-fade-in">
                <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/10">
                  <div className="flex items-center gap-3">
                    <Package className="text-purple-400" />
                    <div>
                      <p className="text-sm text-slate-400">Vendor</p>
                      <p className="text-white font-medium">{vendors.find(v => v.id == newInvoice.vendorId)?.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-400">Total Amount</p>
                    <p className="text-2xl font-bold text-white">${calculateTotal().toFixed(2)}</p>
                  </div>
                </div>

                <div className="space-y-3 max-h-64 overflow-y-auto scrollbar-thin pr-2">
                  {newInvoice.items.map((item, index) => (
                    <div key={index} className="flex gap-3 items-end bg-black/20 p-3 rounded-xl border border-white/5">
                      <div className="flex-1">
                        <label className="block text-xs text-slate-400 mb-1">Part</label>
                        <select
                          value={item.partId}
                          onChange={(e) => handleUpdateItem(index, 'partId', e.target.value)}
                          className="glass-input bg-[#1e1e2e] py-2"
                        >
                          {vendorParts.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                      </div>
                      <div className="w-24">
                        <label className="block text-xs text-slate-400 mb-1">Quantity</label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleUpdateItem(index, 'quantity', parseInt(e.target.value))}
                          className="glass-input py-2 text-center"
                        />
                      </div>
                      <div className="w-32">
                        <label className="block text-xs text-slate-400 mb-1">Unit Cost ($)</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.unitPrice}
                          onChange={(e) => handleUpdateItem(index, 'unitPrice', parseFloat(e.target.value))}
                          className="glass-input py-2 text-right"
                        />
                      </div>
                      <button 
                        type="button" 
                        onClick={() => handleRemoveItem(index)}
                        className="p-3 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors mb-px"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                  
                  {newInvoice.items.length === 0 && (
                    <div className="text-center py-8 text-slate-400 border-2 border-dashed border-white/10 rounded-xl">
                      No items added to invoice. Click below to add.
                    </div>
                  )}
                </div>

                <button 
                  type="button" 
                  onClick={handleAddItem}
                  className="w-full py-3 border border-dashed border-purple-500/50 text-purple-400 rounded-xl hover:bg-purple-500/10 transition-colors flex items-center justify-center gap-2 font-medium"
                >
                  <PlusCircle size={18} /> Add Line Item
                </button>

                <div className="flex justify-between pt-4 border-t border-white/10 mt-6">
                  <button type="button" onClick={() => setWizardStep(1)} className="btn-secondary">Back</button>
                  <button type="button" onClick={handleSubmit} className="btn-primary flex items-center gap-2">
                    <DollarSign size={18} /> Submit Invoice
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
