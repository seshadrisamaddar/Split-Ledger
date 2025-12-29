
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Category, Expense, Friend } from '../types';
import { processExpenseText } from '../services/geminiService';

interface ExpenseFormProps {
  onAdd: (expense: Omit<Expense, 'id'>) => void;
  onClose: () => void;
  friends: Friend[];
  categories: Category[];
  groups: string[];
}

const COMMON_CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'INR', symbol: '₹' },
  { code: 'JPY', symbol: '¥' },
  { code: 'CNY', symbol: '¥' },
  { code: 'CAD', symbol: 'CA$' },
  { code: 'AUD', symbol: 'A$' },
];

const ExpenseForm: React.FC<ExpenseFormProps> = ({ onAdd, onClose, friends, categories, groups }) => {
  const [aiInput, setAiInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('$');
  const [category, setCategory] = useState<Category>(categories[0] || 'Other');
  const [description, setDescription] = useState('');
  const [group, setGroup] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  
  const [paidById, setPaidById] = useState<string>('me');
  const [splitWithIds, setSplitWithIds] = useState<string[]>(['me']);

  // Searchable Group Dropdown State
  const [isGroupDropdownOpen, setIsGroupDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredGroups = useMemo(() => {
    if (!group) return groups;
    return groups.filter(g => g.toLowerCase().includes(group.toLowerCase()));
  }, [group, groups]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsGroupDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const perPersonAmount = useMemo(() => {
    const val = parseFloat(amount);
    if (isNaN(val) || splitWithIds.length === 0) return 0;
    return val / splitWithIds.length;
  }, [amount, splitWithIds]);

  const handleAiProcess = async () => {
    if (!aiInput.trim()) return;
    setIsProcessing(true);
    const result = await processExpenseText(aiInput, categories);
    if (result) {
      if (result.amount) setAmount(result.amount.toString());
      if (result.category && categories.includes(result.category)) {
         setCategory(result.category);
      }
      if (result.description) setDescription(result.description);
      if (result.group) setGroup(result.group);
      
      if (result.splitFriendName) {
        const found = friends.find(f => f.name.toLowerCase().includes(result.splitFriendName!.toLowerCase()));
        if (found) {
          if (!splitWithIds.includes(found.id)) {
            setSplitWithIds([...splitWithIds, found.id]);
          }
        }
      }
      setAiInput('');
    }
    setIsProcessing(false);
  };

  const toggleSplitParticipant = (id: string) => {
    if (splitWithIds.includes(id)) {
      setSplitWithIds(splitWithIds.filter(sid => sid !== id));
    } else {
      setSplitWithIds([...splitWithIds, id]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount)) || splitWithIds.length === 0) return;
    onAdd({
      amount: Number(amount),
      currency: currency || '$',
      category,
      description,
      date,
      paidById,
      splitWithIds,
      group: group.trim() || undefined
    });
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-t-3xl shadow-2xl w-full max-w-lg mx-auto border-t dark:border-slate-800 overflow-y-auto max-h-[90vh] transition-colors relative">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">New Expense</h2>
        <button onClick={onClose} className="p-2 text-gray-400 dark:text-slate-500">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      <div className="mb-6">
        <label className="block text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-2">AI Input</label>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="e.g. 50 on dinner with John"
            value={aiInput}
            onChange={(e) => setAiInput(e.target.value)}
            className="flex-1 bg-blue-50 dark:bg-slate-800 border-none rounded-xl px-4 py-3 text-sm text-gray-800 dark:text-slate-200"
          />
          <button onClick={handleAiProcess} disabled={isProcessing} className="bg-blue-600 text-white rounded-xl px-4 py-2 hover:bg-blue-700 disabled:opacity-50">
            {isProcessing ? '...' : 'Magic'}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 gap-4">
          <div className="flex gap-3">
            <div className="w-24">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Currency</label>
              <div className="relative">
                <select 
                  value={currency} 
                  onChange={(e) => setCurrency(e.target.value)} 
                  className="w-full border-b-2 border-gray-100 dark:border-slate-800 bg-transparent py-2 text-xl font-black text-gray-800 dark:text-white appearance-none cursor-pointer focus:border-blue-500 transition-colors"
                >
                  {COMMON_CURRENCIES.map(curr => (
                    <option key={curr.code} value={curr.symbol} className="dark:bg-slate-900">
                      {curr.symbol} ({curr.code})
                    </option>
                  ))}
                  {!COMMON_CURRENCIES.find(c => c.symbol === currency) && (
                    <option value={currency}>{currency}</option>
                  )}
                </select>
                <div className="absolute right-0 bottom-3 pointer-events-none text-gray-400">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
            </div>
            <div className="flex-1">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Amount</label>
              <input type="number" step="0.01" required value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full border-b-2 border-gray-100 dark:border-slate-800 bg-transparent py-2 text-2xl font-black text-gray-800 dark:text-white" placeholder="0.00" />
            </div>
          </div>
        </div>

        {/* Paid By Selection */}
        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Paid By</label>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setPaidById('me')} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${paidById === 'me' ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-800 text-gray-500'}`}>Me</button>
            {friends.map(f => (
              <button key={f.id} type="button" onClick={() => setPaidById(f.id)} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${paidById === f.id ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-800 text-gray-500'}`}>
                {f.name}
              </button>
            ))}
          </div>
        </div>

        {/* Split Among Selection */}
        <div>
          <div className="flex justify-between items-end mb-2">
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Split Among</label>
            {perPersonAmount > 0 && (
               <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase">
                 {currency}{perPersonAmount.toFixed(2)} / Person
               </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => toggleSplitParticipant('me')} className={`px-4 py-2 rounded-xl text-xs font-bold border-2 transition-all ${splitWithIds.includes('me') ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600' : 'border-gray-100 dark:border-slate-800 text-gray-400'}`}>
              Me {splitWithIds.includes('me') && '✓'}
            </button>
            {friends.map(f => (
              <button key={f.id} type="button" onClick={() => toggleSplitParticipant(f.id)} className={`px-4 py-2 rounded-xl text-xs font-bold border-2 transition-all ${splitWithIds.includes(f.id) ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600' : 'border-gray-100 dark:border-slate-800 text-gray-400'}`}>
                {f.name} {splitWithIds.includes(f.id) && '✓'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Date</label>
            <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="w-full border-b-2 border-gray-100 dark:border-slate-800 bg-transparent py-2 text-sm text-gray-700 dark:text-slate-300" />
          </div>

          {/* Searchable Group Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Group</label>
            <div className="relative">
              <input 
                type="text" 
                value={group} 
                onFocus={() => setIsGroupDropdownOpen(true)}
                onChange={(e) => {
                  setGroup(e.target.value);
                  setIsGroupDropdownOpen(true);
                }} 
                className="w-full border-b-2 border-gray-100 dark:border-slate-800 bg-transparent py-2 text-sm text-gray-700 dark:text-slate-300 pr-8 focus:border-blue-500 transition-colors" 
                placeholder="Search or new..." 
              />
              <div className="absolute right-0 bottom-3 text-gray-400">
                <svg className={`w-4 h-4 transition-transform ${isGroupDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
              </div>
            </div>

            {isGroupDropdownOpen && (
              <div className="absolute left-0 right-0 top-full mt-1 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-xl shadow-2xl z-[70] max-h-48 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
                <div 
                  className="px-4 py-2 text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest border-b border-gray-50 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-800/50"
                >
                  {group ? 'Matching Groups' : 'All Groups'}
                </div>
                {filteredGroups.length === 0 ? (
                  <div className="px-4 py-3 text-xs text-gray-400 italic">
                    {group ? `Create new: "${group}"` : 'No groups yet'}
                  </div>
                ) : (
                  filteredGroups.map(g => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        setGroup(g);
                        setIsGroupDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 text-sm text-gray-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors flex items-center justify-between"
                    >
                      <span>{g}</span>
                      {group === g && <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
                    </button>
                  ))
                )}
                <button
                  type="button"
                  onClick={() => {
                    setGroup('');
                    setIsGroupDropdownOpen(false);
                  }}
                  className="w-full text-left px-4 py-3 text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors border-t border-gray-50 dark:border-slate-700"
                >
                  None / Clear
                </button>
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Category</label>
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => (
              <button key={cat} type="button" onClick={() => setCategory(cat)} className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase transition-all ${category === cat ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' : 'bg-gray-100 dark:bg-slate-800 text-gray-500'}`}>{cat}</button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Description</label>
          <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border-b-2 border-gray-100 dark:border-slate-800 bg-transparent py-2 text-gray-800 dark:text-white" placeholder="What was this for?" />
        </div>

        <button type="submit" className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black shadow-xl hover:bg-blue-700 active:scale-95 transition-transform uppercase tracking-widest">
          Add Expense
        </button>
      </form>
    </div>
  );
};

export default ExpenseForm;
