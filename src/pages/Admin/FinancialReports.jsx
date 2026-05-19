import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Calendar, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
import api from '../../api/client';

export default function FinancialReports() {
  const [reportType, setReportType] = useState('monthly');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport(reportType);
  }, [reportType]);

  const fetchReport = async (type) => {
    setLoading(true);
    try {
      let endpoint = '';
      if (type === 'daily') endpoint = '/api/FinancialReports/daily';
      if (type === 'monthly') endpoint = `/api/FinancialReports/monthly?year=${new Date().getFullYear()}`;
      if (type === 'yearly') endpoint = '/api/FinancialReports/yearly';

      const res = await api.get(endpoint);
      
      // Formatting the API response to fit the charts
      let formattedData = [];
      
      if (type === 'daily') {
        formattedData = [{
          name: 'Today',
          income: res.data.totalIncome,
          expense: res.data.totalExpenses,
          net: res.data.netMargin
        }];
      } else if (type === 'monthly') {
        formattedData = res.data.monthlyData.map(d => ({
          name: `Month ${d.month}`,
          income: d.income,
          expense: d.expenses,
          net: d.netMargin
        }));
      } else if (type === 'yearly') {
        formattedData = res.data.yearlyData.map(d => ({
          name: `${d.year}`,
          income: d.income,
          expense: d.expenses,
          net: d.netMargin
        }));
      }
      
      setData({ raw: res.data, chart: formattedData });
    } catch (err) {
      console.error('Failed to load report:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="skeleton h-10 w-48"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="skeleton h-32 rounded-xl"></div>
          <div className="skeleton h-32 rounded-xl"></div>
          <div className="skeleton h-32 rounded-xl"></div>
        </div>
        <div className="skeleton h-96 rounded-xl"></div>
      </div>
    );
  }

  const totals = {
    income: data.raw.totalIncome || data.raw.yearlyData?.reduce((a, b) => a + b.income, 0) || 0,
    expense: data.raw.totalExpenses || data.raw.yearlyData?.reduce((a, b) => a + b.expenses, 0) || 0,
    net: data.raw.netMargin || data.raw.yearlyData?.reduce((a, b) => a + b.netMargin, 0) || 0,
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Financial Analytics</h1>
          <p className="text-slate-400 text-sm mt-1">Real-time breakdown of income and expenses</p>
        </div>
        
        <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
          {['daily', 'monthly', 'yearly'].map((type) => (
            <button
              key={type}
              onClick={() => setReportType(type)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                reportType === type 
                  ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/20' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 border-t-2 border-t-emerald-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-400">Total Income</p>
              <h3 className="text-3xl font-bold text-white mt-1">
                ${totals.income.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </h3>
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/20">
              <TrendingUp className="text-emerald-400" size={24} />
            </div>
          </div>
        </div>

        <div className="glass-card p-6 border-t-2 border-t-red-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-400">Total Expenses</p>
              <h3 className="text-3xl font-bold text-white mt-1">
                ${totals.expense.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </h3>
            </div>
            <div className="p-3 rounded-xl bg-red-500/20">
              <TrendingDown className="text-red-400" size={24} />
            </div>
          </div>
        </div>

        <div className="glass-card p-6 border-t-2 border-t-purple-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-400">Net Margin</p>
              <h3 className="text-3xl font-bold text-white mt-1">
                ${totals.net.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </h3>
            </div>
            <div className="p-3 rounded-xl bg-purple-500/20">
              <DollarSign className="text-purple-400" size={24} />
            </div>
          </div>
        </div>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-6">
          <Calendar className="text-slate-400" size={20} />
          <h2 className="text-lg font-semibold text-white">
            {reportType.charAt(0).toUpperCase() + reportType.slice(1)} Comparison
          </h2>
        </div>
        
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.chart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
              <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis stroke="#64748b" tick={{ fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(value) => `$${value}`} />
              <Tooltip 
                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                contentStyle={{ backgroundColor: '#1e1e2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                itemStyle={{ color: '#e2e8f0' }}
                formatter={(value) => `$${value.toLocaleString()}`}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
              <Bar dataKey="net" name="Net Margin" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
