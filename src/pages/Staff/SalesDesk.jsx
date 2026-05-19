import { useState, useEffect } from 'react';
import { ShoppingCart, Plus, Trash2, Tag, Search, CreditCard, Banknote, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function SalesDesk() {
  const { user } = useAuth();
  const [parts, setParts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState([]);
  const [customerSearch, setCustomerSearch] = useState('');
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState(0); // 0 = Cash, 1 = Card, 2 = Credit
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchParts();
  }, []);

  const fetchParts = async () => {
    try {
      const res = await api.get('/api/Parts');
      setParts(res.data.filter(p => p.stockQuantity > 0)); // Only show items in stock
    } catch (err) {
      toast.error('Failed to load parts catalog');
    } finally {
      setLoading(false);
    }
  };

  const searchCustomers = async () => {
    if (!customerSearch) return;
    try {
      // First try phone, then vehicle, then name as a fallback based on user input length/format
      // For simplicity, we just use the name search here for the UI demo
      const res = await api.get(`/api/CustomerVehicle/search/name?name=${customerSearch}`);
      setCustomers(res.data);
      if (res.data.length === 0) toast('No customers found');
    } catch (err) {
      toast.error('Failed to search customers');
    }
  };

  const addToCart = (part) => {
    const existing = cart.find(item => item.partId === part.id);
    if (existing) {
      if (existing.quantity >= part.stockQuantity) {
        toast.error(`Only ${part.stockQuantity} in stock`);
        return;
      }
      setCart(cart.map(item => item.partId === part.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { partId: part.id, name: part.name, unitPrice: part.price, quantity: 1, max: part.stockQuantity }]);
    }
  };

  const updateQuantity = (partId, delta) => {
    setCart(cart.map(item => {
      if (item.partId === partId) {
        const newQ = item.quantity + delta;
        if (newQ > item.max) { toast.error(`Only ${item.max} in stock`); return item; }
        if (newQ < 1) return item;
        return { ...item, quantity: newQ };
      }
      return item;
    }));
  };

  const removeFromCart = (partId) => {
    setCart(cart.filter(item => item.partId !== partId));
  };

  const handleCheckout = async () => {
    if (!selectedCustomer) { toast.error('Please select a customer first'); return; }
    if (cart.length === 0) { toast.error('Cart is empty'); return; }

    const payload = {
      customerId: selectedCustomer.id,
      staffId: user.id, // Using the logged-in staff's ID
      paymentMethod,
      notes,
      items: cart.map(i => ({ partId: i.partId, quantity: i.quantity }))
    };

    try {
      await api.post('/api/SaleInvoices', payload);
      toast.success('Sale completed successfully! Loyalty discount checked.');
      setCart([]);
      setSelectedCustomer(null);
      setCustomerSearch('');
      setCustomers([]);
      setNotes('');
      fetchParts(); // Refresh stock
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed');
    }
  };

  // Calculations
  const subTotal = cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
  const loyaltyDiscount = subTotal > 5000 ? subTotal * 0.10 : 0;
  const total = subTotal - loyaltyDiscount;

  const filteredParts = parts.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Sales Desk</h1>
          <p className="text-slate-400 text-sm mt-1">Process over-the-counter parts sales</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Parts Catalog Sidebar */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass-card p-4">
            <div className="relative mb-4">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search catalog for parts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="glass-input pl-10"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto scrollbar-thin pr-2">
              {loading ? (
                Array(4).fill(0).map((_, i) => <div key={i} className="skeleton h-24 rounded-xl"></div>)
              ) : (
                filteredParts.map(part => (
                  <div key={part.id} className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-purple-500/50 transition-colors flex justify-between items-center cursor-pointer group" onClick={() => addToCart(part)}>
                    <div>
                      <p className="font-semibold text-white group-hover:text-purple-400 transition-colors">{part.name}</p>
                      <p className="text-xs text-slate-400 mb-2">{part.category}</p>
                      <span className="text-emerald-400 font-bold">${part.price.toFixed(2)}</span>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="text-xs px-2 py-1 bg-white/10 rounded text-slate-300">{part.stockQuantity} in stock</span>
                      <button className="w-8 h-8 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
              {filteredParts.length === 0 && !loading && (
                <div className="col-span-2 text-center py-10 text-slate-500">No parts found matching your search.</div>
              )}
            </div>
          </div>
        </div>

        {/* Checkout / Cart Panel */}
        <div className="space-y-4">
          
          {/* Customer Selection */}
          <div className="glass-card p-4">
            <h2 className="text-sm font-bold text-white mb-3 uppercase tracking-wider text-slate-400">Customer</h2>
            {selectedCustomer ? (
              <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl flex justify-between items-center">
                <div>
                  <p className="font-semibold text-white">{selectedCustomer.fullName}</p>
                  <p className="text-xs text-purple-300">{selectedCustomer.email}</p>
                </div>
                <button onClick={() => setSelectedCustomer(null)} className="text-xs text-red-400 hover:text-red-300">Change</button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Search by name..." 
                  className="glass-input flex-1"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && searchCustomers()}
                />
                <button onClick={searchCustomers} className="btn-secondary px-3"><Search size={18} /></button>
              </div>
            )}
            
            {customers.length > 0 && !selectedCustomer && (
              <div className="mt-2 max-h-40 overflow-y-auto scrollbar-thin border border-white/10 rounded-xl">
                {customers.map(c => (
                  <button 
                    key={c.id} 
                    onClick={() => { setSelectedCustomer(c); setCustomers([]); }}
                    className="w-full text-left p-3 hover:bg-white/5 border-b border-white/5 last:border-0"
                  >
                    <p className="text-sm font-medium text-white">{c.fullName}</p>
                    <p className="text-xs text-slate-400">{c.phoneNumber || c.email}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Cart */}
          <div className="glass-card p-4 flex flex-col h-[500px]">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/10">
              <ShoppingCart className="text-cyan-400" size={18} />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">Current Cart</h2>
            </div>
            
            <div className="flex-1 overflow-y-auto scrollbar-thin space-y-3 pr-2">
              {cart.map(item => (
                <div key={item.partId} className="p-3 bg-black/20 rounded-xl flex justify-between items-center border border-white/5">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white truncate max-w-[120px]" title={item.name}>{item.name}</p>
                    <p className="text-xs text-emerald-400">${item.unitPrice.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQuantity(item.partId, -1)} className="w-6 h-6 rounded bg-white/10 text-white flex items-center justify-center hover:bg-white/20">-</button>
                    <span className="w-4 text-center text-sm">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.partId, 1)} className="w-6 h-6 rounded bg-white/10 text-white flex items-center justify-center hover:bg-white/20">+</button>
                    <button onClick={() => removeFromCart(item.partId)} className="w-6 h-6 rounded bg-red-500/20 text-red-400 flex items-center justify-center hover:bg-red-500/40 ml-1"><Trash2 size={12} /></button>
                  </div>
                </div>
              ))}
              {cart.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-50">
                  <ShoppingCart size={48} className="mb-2" />
                  <p>Cart is empty</p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-white/10 mt-auto">
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm text-slate-400">
                  <span>Subtotal</span>
                  <span>${subTotal.toFixed(2)}</span>
                </div>
                {loyaltyDiscount > 0 && (
                  <div className="flex justify-between text-sm text-emerald-400 animate-fade-in p-2 bg-emerald-500/10 rounded border border-emerald-500/20">
                    <span className="flex items-center gap-1"><Tag size={14} /> Loyalty Discount (10%)</span>
                    <span>-${loyaltyDiscount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold text-white pt-2 border-t border-white/5">
                  <span>Total</span>
                  <span className={loyaltyDiscount > 0 ? "text-emerald-400" : ""}>${total.toFixed(2)}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-4">
                <button onClick={() => setPaymentMethod(0)} className={`py-2 text-xs font-medium rounded border transition-colors flex flex-col items-center gap-1 ${paymentMethod === 0 ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400' : 'bg-transparent border-white/10 text-slate-400'}`}><Banknote size={16} /> Cash</button>
                <button onClick={() => setPaymentMethod(1)} className={`py-2 text-xs font-medium rounded border transition-colors flex flex-col items-center gap-1 ${paymentMethod === 1 ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400' : 'bg-transparent border-white/10 text-slate-400'}`}><CreditCard size={16} /> Card</button>
                <button onClick={() => setPaymentMethod(2)} className={`py-2 text-xs font-medium rounded border transition-colors flex flex-col items-center gap-1 ${paymentMethod === 2 ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400' : 'bg-transparent border-white/10 text-slate-400'}`}><DollarSign size={16} /> Credit</button>
              </div>

              <button 
                onClick={handleCheckout} 
                disabled={cart.length === 0 || !selectedCustomer}
                className="btn-primary w-full py-3 flex justify-center items-center gap-2"
              >
                Checkout Now
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
