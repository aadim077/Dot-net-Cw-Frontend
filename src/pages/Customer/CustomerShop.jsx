import { useState, useEffect } from 'react';
import { ShoppingCart, Search, Plus, Trash2, CreditCard, Tag, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function CustomerShop() {
  const { user } = useAuth();
  const [parts, setParts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [categories, setCategories] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCart, setShowCart] = useState(false);

  useEffect(() => {
    fetchParts();
  }, []);

  const fetchParts = async () => {
    try {
      const res = await api.get('/api/Parts');
      const availableParts = res.data.filter(p => p.stockQuantity > 0);
      setParts(availableParts);
      
      const uniqueCategories = [...new Set(availableParts.map(p => p.category))];
      setCategories(uniqueCategories);
    } catch (err) {
      toast.error('Failed to load parts catalog');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (part) => {
    const existing = cart.find(item => item.partId === part.id);
    if (existing) {
      if (existing.quantity >= part.stockQuantity) {
        toast.error(`Only ${part.stockQuantity} available`);
        return;
      }
      setCart(cart.map(item => item.partId === part.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { partId: part.id, name: part.name, unitPrice: part.price, quantity: 1, max: part.stockQuantity }]);
    }
    toast.success(`${part.name} added to cart`);
  };

  const updateQuantity = (partId, delta) => {
    setCart(cart.map(item => {
      if (item.partId === partId) {
        const newQ = item.quantity + delta;
        if (newQ > item.max) { toast.error(`Only ${item.max} available`); return item; }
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
    if (cart.length === 0) return;

    // Creating an online order (SaleInvoice with staffId null implies online, or if there's a specific SalesOrder endpoint)
    // We'll use SaleInvoices here for consistency based on backend design, with a note online order
    const payload = {
      customerId: parseInt(user.id),
      staffId: null, // Online order
      paymentMethod: 1, // Card online
      notes: "Online Web Order",
      items: cart.map(i => ({ partId: i.partId, quantity: i.quantity }))
    };

    try {
      await api.post('/api/SaleInvoices', payload);
      toast.success('Order placed successfully! 10% discount applied if eligible.');
      setCart([]);
      setShowCart(false);
      fetchParts(); // Refresh stock
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed');
    }
  };

  const subTotal = cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
  const loyaltyDiscount = subTotal > 5000 ? subTotal * 0.10 : 0;
  const total = subTotal - loyaltyDiscount;

  const filteredParts = parts.filter(p => 
    (p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.description?.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (categoryFilter === '' || p.category === categoryFilter)
  );

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-10 w-1/3"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="skeleton h-64"></div>
          <div className="skeleton h-64"></div>
          <div className="skeleton h-64"></div>
          <div className="skeleton h-64"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Parts Shop</h1>
          <p className="text-slate-400 text-sm mt-1">Browse and purchase genuine vehicle parts</p>
        </div>
        
        <button 
          onClick={() => setShowCart(true)} 
          className="btn-primary flex items-center gap-2 relative"
        >
          <ShoppingCart size={18} />
          Cart
          {cart.length > 0 && (
            <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-bold">
              {cart.length}
            </span>
          )}
        </button>
      </div>

      <div className="glass-card p-4 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search parts by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="glass-input pl-12"
          />
        </div>
        <select 
          value={categoryFilter} 
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="glass-input bg-[#1e1e2e] md:w-64"
        >
          <option value="">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredParts.map(part => (
          <div key={part.id} className="glass-card overflow-hidden flex flex-col group border-t-2 border-t-transparent hover:border-t-purple-500 transition-all">
            <div className="h-48 bg-white/5 flex items-center justify-center relative overflow-hidden p-6">
              <div className="absolute inset-0 bg-gradient-to-t from-[#1e1e2e] to-transparent opacity-60 z-0"></div>
              <Package size={80} className="text-purple-500/20 group-hover:scale-110 group-hover:text-purple-500/40 transition-all duration-500 z-10" />
            </div>
            
            <div className="p-5 flex-1 flex flex-col">
              <span className="text-xs font-semibold text-purple-400 mb-1">{part.category}</span>
              <h3 className="font-bold text-white text-lg leading-tight mb-2">{part.name}</h3>
              <p className="text-sm text-slate-400 line-clamp-2 mb-4 flex-1">{part.description || 'No description available.'}</p>
              
              <div className="flex items-end justify-between mt-auto pt-4 border-t border-white/5">
                <div>
                  <p className="text-2xl font-bold text-emerald-400">${part.price.toFixed(2)}</p>
                  <p className="text-xs text-slate-500">{part.stockQuantity} available</p>
                </div>
                <button 
                  onClick={() => addToCart(part)}
                  className="w-10 h-10 rounded-xl bg-purple-500 hover:bg-purple-600 text-white flex items-center justify-center shadow-lg shadow-purple-500/20 transition-colors"
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {filteredParts.length === 0 && (
          <div className="col-span-full py-20 text-center text-slate-500">
            <Search size={48} className="mx-auto mb-4 opacity-30" />
            <p className="text-xl">No parts found</p>
          </div>
        )}
      </div>

      {/* Shopping Cart Drawer/Modal */}
      {showCart && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm" onClick={() => setShowCart(false)}>
          <div className="w-full max-w-md bg-[#1e1e2e] h-full shadow-2xl flex flex-col border-l border-white/10 animate-fade-in" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
              <div className="flex items-center gap-3">
                <ShoppingCart className="text-purple-400" size={24} />
                <h2 className="text-xl font-bold text-white">Your Cart</h2>
              </div>
              <button onClick={() => setShowCart(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cart.map(item => (
                <div key={item.partId} className="flex gap-4 bg-black/20 p-4 rounded-xl border border-white/5">
                  <div className="w-16 h-16 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                    <Package size={24} className="text-slate-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-white line-clamp-1">{item.name}</h4>
                    <p className="text-emerald-400 font-medium">${item.unitPrice.toFixed(2)}</p>
                    
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-3 bg-white/5 rounded-lg p-1">
                        <button onClick={() => updateQuantity(item.partId, -1)} className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center text-white">-</button>
                        <span className="w-4 text-center text-sm font-medium text-white">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.partId, 1)} className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center text-white">+</button>
                      </div>
                      <button onClick={() => removeFromCart(item.partId)} className="text-red-400 hover:text-red-300 p-2">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              
              {cart.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-slate-500">
                  <ShoppingCart size={64} className="mb-4 opacity-20" />
                  <p className="text-lg">Your cart is empty</p>
                  <button onClick={() => setShowCart(false)} className="mt-4 text-purple-400 hover:underline">Continue Shopping</button>
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 border-t border-white/10 bg-white/5">
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal</span>
                    <span>${subTotal.toFixed(2)}</span>
                  </div>
                  {loyaltyDiscount > 0 && (
                    <div className="flex justify-between text-emerald-400 p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                      <span className="flex items-center gap-1"><Tag size={14} /> Loyalty Discount (10%)</span>
                      <span>-${loyaltyDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  {loyaltyDiscount === 0 && subTotal > 0 && (
                    <div className="text-xs text-slate-500 text-right">
                      Spend ${(5000 - subTotal).toFixed(2)} more for a 10% discount!
                    </div>
                  )}
                  <div className="flex justify-between text-xl font-bold text-white pt-3 border-t border-white/10">
                    <span>Total</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>

                <button onClick={handleCheckout} className="btn-primary w-full py-4 flex justify-center items-center gap-2 text-lg">
                  <CreditCard size={20} /> Checkout Securely
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
