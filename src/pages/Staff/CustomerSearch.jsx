import { useState } from 'react';
import { Search, User, Car, Phone, Hash, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/client';

export default function CustomerSearch() {
  const [searchCriteria, setSearchCriteria] = useState('name');
  const [searchValue, setSearchValue] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchValue.trim()) {
      toast.error('Please enter a search value');
      return;
    }

    setLoading(true);
    setHasSearched(true);
    try {
      const endpointMap = {
        name: `/api/CustomerVehicle/search/name?name=${searchValue}`,
        phone: `/api/CustomerVehicle/search/phone?phoneNumber=${searchValue}`,
        vehicle: `/api/CustomerVehicle/search/vehicle?vehicleNumber=${searchValue}`,
        id: `/api/CustomerVehicle/search/id?customerId=${searchValue}`
      };

      const res = await api.get(endpointMap[searchCriteria]);
      setResults(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Search failed');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const criteriaOptions = [
    { id: 'name', label: 'Name', icon: User },
    { id: 'phone', label: 'Phone No.', icon: Phone },
    { id: 'vehicle', label: 'Vehicle No.', icon: Car },
    { id: 'id', label: 'Customer ID', icon: Hash }
  ];

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Advanced Customer Search</h1>
        <p className="text-slate-400 text-sm mt-1">Look up customers by multiple criteria</p>
      </div>

      <div className="glass-card p-6">
        <form onSubmit={handleSearch} className="space-y-6">
          
          <div className="flex flex-wrap gap-3">
            {criteriaOptions.map(option => (
              <button
                key={option.id}
                type="button"
                onClick={() => { setSearchCriteria(option.id); setSearchValue(''); setHasSearched(false); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-colors ${
                  searchCriteria === option.id 
                    ? 'bg-purple-500/20 border-purple-500/50 text-purple-400' 
                    : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                }`}
              >
                <option.icon size={16} />
                {option.label}
              </button>
            ))}
          </div>

          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder={`Search by ${criteriaOptions.find(c => c.id === searchCriteria)?.label.toLowerCase()}...`}
                className="glass-input pl-12 py-4 text-lg w-full"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary px-8">
              {loading ? <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Search'}
            </button>
          </div>
        </form>
      </div>

      {hasSearched && (
        <div className="glass-card overflow-hidden">
          <div className="p-4 border-b border-white/5 bg-white/5">
            <h2 className="font-semibold text-white">Search Results ({results.length})</h2>
          </div>
          
          {loading ? (
            <div className="p-8 flex justify-center"><div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" /></div>
          ) : results.length > 0 ? (
            <div className="divide-y divide-white/5">
              {results.map(customer => (
                <div key={customer.id} className="p-4 hover:bg-white/5 transition-colors flex flex-col md:flex-row justify-between items-start md:items-center gap-4 group">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center">
                      <User size={24} />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white group-hover:text-purple-400 transition-colors">{customer.fullName}</h3>
                      <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-slate-400">
                        <span className="flex items-center gap-1"><Phone size={14} /> {customer.phoneNumber || 'N/A'}</span>
                        <span className="text-white/20">•</span>
                        <span>Joined {new Date(customer.registeredDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 w-full md:w-auto">
                    <div className="flex -space-x-2">
                      {customer.vehicles?.slice(0, 3).map((v, i) => (
                        <div key={v.id} className="w-8 h-8 rounded-full bg-slate-800 border-2 border-[#1e1e2e] flex items-center justify-center text-xs font-medium text-slate-300" title={`${v.make} ${v.model}`}>
                          <Car size={14} className="text-cyan-400" />
                        </div>
                      ))}
                      {customer.vehicles?.length > 3 && (
                        <div className="w-8 h-8 rounded-full bg-slate-800 border-2 border-[#1e1e2e] flex items-center justify-center text-[10px] font-medium text-slate-400">
                          +{customer.vehicles.length - 3}
                        </div>
                      )}
                      {(!customer.vehicles || customer.vehicles.length === 0) && (
                        <span className="text-xs text-slate-500 bg-white/5 px-2 py-1 rounded">No vehicles</span>
                      )}
                    </div>
                    
                    <Link 
                      to={`/staff/history?customer=${customer.id}`}
                      className="ml-auto btn-secondary flex items-center gap-2 group-hover:bg-purple-500 group-hover:border-purple-500 group-hover:text-white transition-all"
                    >
                      View Profile <ChevronRight size={16} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center text-slate-400">
              <Search size={48} className="mx-auto mb-4 text-slate-500 opacity-50" />
              <p className="text-lg">No customers found</p>
              <p className="text-sm">Try adjusting your search criteria or value</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
