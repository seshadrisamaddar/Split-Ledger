
import React, { useMemo, useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { Expense, Friend } from '../types';
import { getFinancialInsights } from '../services/geminiService';

interface DashboardProps {
  expenses: Expense[];
  friends: Friend[];
  isDarkMode?: boolean;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#64748b'];

const Dashboard: React.FC<DashboardProps> = ({ expenses, friends, isDarkMode }) => {
  const [insights, setInsights] = useState<string>('Loading financial insights...');

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const monthName = now.toLocaleString('default', { month: 'long' });

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.forEach(e => {
      map[e.category] = (map[e.category] || 0) + e.amount;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  const groupData = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.forEach(e => {
      if (e.group) {
        map[e.group] = (map[e.group] || 0) + e.amount;
      }
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [expenses]);

  const totalSpent = useMemo(() => {
    return expenses.reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  const primaryCurrency = useMemo(() => {
    return expenses.length > 0 ? expenses[0].currency : '$';
  }, [expenses]);

  // New: Calculate userwise monthly distribution
  const userMonthlySpending = useMemo(() => {
    const map: Record<string, number> = { 'me': 0 };
    friends.forEach(f => { map[f.id] = 0; });

    expenses.forEach(e => {
      const d = new Date(e.date);
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        const share = e.amount / (e.splitWithIds.length || 1);
        e.splitWithIds.forEach(uid => {
          if (map[uid] !== undefined) {
            map[uid] += share;
          }
        });
      }
    });

    return Object.entries(map)
      .map(([id, amount]) => ({
        id,
        name: id === 'me' ? 'Me' : friends.find(f => f.id === id)?.name || 'Unknown',
        amount
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [expenses, friends, currentMonth, currentYear]);

  useEffect(() => {
    const fetchInsights = async () => {
      const text = await getFinancialInsights(expenses);
      setInsights(text);
    };
    fetchInsights();
  }, [expenses]);

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);

  return (
    <div className="p-4 space-y-6">
      {/* Primary Total Card */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-blue-100 text-sm font-medium">All-time Cashflow</p>
          <h1 className="text-4xl font-bold mt-1">
            {primaryCurrency}{totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </h1>
          <div className="mt-4 inline-flex items-center px-3 py-1 bg-white/20 rounded-full text-xs backdrop-blur-sm">
            <span>{expenses.length} Transactions</span>
          </div>
        </div>
        <div className="absolute top-[-20%] right-[-10%] w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
      </div>

      {/* User-wise Monthly Breakdown Section */}
      <div className="space-y-3">
        <h3 className="text-xs font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest px-1">
          {monthName} Distribution
        </h3>
        
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4 snap-x">
          {userMonthlySpending.map((user, idx) => (
            <div 
              key={user.id} 
              className={`snap-center flex-shrink-0 w-40 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-slate-800 transition-colors ${idx === 0 ? 'bg-emerald-500 text-white border-none' : 'bg-white dark:bg-slate-900'}`}
            >
              <div className="flex items-center gap-2 mb-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold ${idx === 0 ? 'bg-white/20 text-white' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'}`}>
                  {getInitials(user.name)}
                </div>
                <span className={`text-[10px] font-bold uppercase truncate ${idx === 0 ? 'text-emerald-50' : 'text-gray-400 dark:text-slate-500'}`}>
                  {user.name}
                </span>
              </div>
              <p className={`text-xl font-black ${idx === 0 ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
                {primaryCurrency}{user.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </p>
              <p className={`text-[9px] mt-1 font-bold ${idx === 0 ? 'text-emerald-100' : 'text-gray-400'}`}>
                Responsible share
              </p>
            </div>
          ))}
          {userMonthlySpending.length === 0 && (
            <div className="w-full text-center py-8 text-gray-400 text-xs italic bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-gray-200 dark:border-slate-800">
              No activity for {monthName} yet.
            </div>
          )}
        </div>
      </div>

      {/* AI Insights Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-slate-800">
        <div className="flex items-center gap-2 mb-3">
          <div className="bg-purple-100 dark:bg-purple-900/30 p-1.5 rounded-lg">
            <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h3 className="font-bold text-gray-800 dark:text-white">AI Assistant</h3>
        </div>
        <div className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed italic">
          {insights}
        </div>
      </div>

      {/* Spending by Group */}
      {groupData.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-slate-800">
          <h3 className="text-sm font-bold text-gray-400 dark:text-slate-500 uppercase mb-4">Top Contexts</h3>
          <div className="space-y-4">
            {groupData.slice(0, 3).map((group, idx) => (
              <div key={group.name} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-gray-700 dark:text-slate-300">{group.name}</span>
                  <span className="font-bold text-gray-900 dark:text-white">{primaryCurrency}{group.value.toFixed(2)}</span>
                </div>
                <div className="h-2 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-slate-500 dark:bg-blue-500 rounded-full" 
                    style={{ width: `${Math.min(100, (group.value / totalSpent) * 100)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-slate-800 h-64">
          <h3 className="text-sm font-bold text-gray-400 dark:text-slate-500 uppercase mb-4">By Category</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: isDarkMode ? '#1e293b' : '#fff', 
                  border: 'none', 
                  borderRadius: '12px',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                }}
                itemStyle={{ color: isDarkMode ? '#f1f5f9' : '#1e293b' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-slate-800 h-64">
          <h3 className="text-sm font-bold text-gray-400 dark:text-slate-500 uppercase mb-4">Spending Volume</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData}>
              <XAxis 
                dataKey="name" 
                fontSize={10} 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: isDarkMode ? '#94a3b8' : '#64748b' }}
              />
              <YAxis hide />
              <Tooltip 
                cursor={{fill: isDarkMode ? '#1e293b' : '#f1f5f9'}}
                contentStyle={{ 
                  backgroundColor: isDarkMode ? '#1e293b' : '#fff', 
                  border: 'none', 
                  borderRadius: '12px' 
                }}
                itemStyle={{ color: isDarkMode ? '#f1f5f9' : '#1e293b' }}
              />
              <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
