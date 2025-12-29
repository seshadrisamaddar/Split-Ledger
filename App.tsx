
import React, { useState, useEffect } from 'react';
import { Expense, Friend, Category } from './types';
import Dashboard from './components/Dashboard';
import ExpenseForm from './components/ExpenseForm';
import FriendsView from './components/FriendsView';
import CategoriesView from './components/CategoriesView';
import GroupsView from './components/GroupsView';

const DEFAULT_CATEGORIES: Category[] = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Health', 'Utilities', 'Settlement', 'Other'];
const DEFAULT_GROUPS: string[] = ['Household', 'Personal', 'Work'];

const App: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('expenses');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [friends, setFriends] = useState<Friend[]>(() => {
    const saved = localStorage.getItem('friends');
    return saved ? JSON.parse(saved) : [];
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('categories');
    return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
  });

  const [groups, setGroups] = useState<string[]>(() => {
    const saved = localStorage.getItem('groups');
    return saved ? JSON.parse(saved) : DEFAULT_GROUPS;
  });

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('darkMode') === 'true';
  });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'people' | 'categories' | 'groups'>('dashboard');

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('friends', JSON.stringify(friends));
    // Apply dark mode class to body for global background transition
    if (isDarkMode) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, [friends, isDarkMode]);

  useEffect(() => {
    localStorage.setItem('categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('groups', JSON.stringify(groups));
  }, [groups]);

  useEffect(() => {
    localStorage.setItem('darkMode', isDarkMode.toString());
  }, [isDarkMode]);

  const addExpense = (newExpense: Omit<Expense, 'id'>) => {
    const expense: Expense = {
      ...newExpense,
      id: Math.random().toString(36).substring(2, 9)
    };
    setExpenses([expense, ...expenses]);
    setIsFormOpen(false);
  };

  const removeExpense = (id: string) => {
    setExpenses(expenses.filter(e => e.id !== id));
  };

  const addFriend = (name: string) => {
    const newFriend: Friend = {
      id: Math.random().toString(36).substring(2, 9),
      name
    };
    setFriends([...friends, newFriend]);
  };

  const removeFriend = (id: string) => {
    setFriends(friends.filter(f => f.id !== id));
  };

  const addCategory = (name: string) => {
    if (!categories.includes(name)) {
      setCategories([...categories, name]);
    }
  };

  const removeCategory = (name: string) => {
    if (categories.length > 1) {
      setCategories(categories.filter(c => c !== name));
    }
  };

  const editCategory = (oldName: string, newName: string) => {
    setCategories(categories.map(c => c === oldName ? newName : c));
    setExpenses(expenses.map(e => e.category === oldName ? { ...e, category: newName } : e));
  };

  const addGroup = (name: string) => {
    if (!groups.includes(name)) {
      setGroups([...groups, name]);
    }
  };

  const removeGroup = (name: string) => {
    setGroups(groups.filter(g => g !== name));
  };

  const getFriendName = (id: string) => {
    if (id === 'me') return 'Me';
    return friends.find(f => f.id === id)?.name || 'Unknown';
  };

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      {/* Main app container with floating effect */}
      <div className="min-h-screen max-w-2xl mx-auto shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] dark:shadow-[0_32px_64px_-12px_rgba(0,0,0,0.4)] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-x border-gray-200/50 dark:border-slate-800/50 relative overflow-x-hidden text-gray-900 dark:text-slate-100 transition-all duration-500 flex flex-col">
        
        <header className="px-6 pt-8 pb-4 sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-gray-100 dark:border-slate-800 transition-colors">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">SpendWise<span className="text-blue-600">AI</span></h1>
              <p className="text-xs text-gray-400 dark:text-slate-500 font-medium uppercase tracking-tighter">Finance for everyone</p>
            </div>
            <button onClick={() => setIsDarkMode(!isDarkMode)} className="w-10 h-10 rounded-full bg-gray-50 dark:bg-slate-800 flex items-center justify-center text-gray-600 dark:text-slate-300 shadow-sm border border-gray-200 dark:border-slate-700 active:scale-90 transition-all">
              {isDarkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </header>

        <main className="flex-1 animate-in fade-in duration-700">
          {activeTab === 'dashboard' && <Dashboard expenses={expenses} friends={friends} isDarkMode={isDarkMode} />}
          
          {activeTab === 'people' && (
            <FriendsView friends={friends} expenses={expenses} onAddFriend={addFriend} onRemoveFriend={removeFriend} />
          )}

          {activeTab === 'categories' && (
            <CategoriesView categories={categories} onAddCategory={addCategory} onRemoveCategory={removeCategory} onEditCategory={editCategory} />
          )}

          {activeTab === 'groups' && (
            <GroupsView groups={groups} expenses={expenses} friends={friends} onAddGroup={addGroup} onRemoveGroup={removeGroup} onAddExpense={addExpense} />
          )}

          {activeTab === 'history' && (
            <div className="p-4 space-y-4">
              <div className="flex justify-between items-center px-2">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white">History</h2>
                <span className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase">{expenses.length} Records</span>
              </div>
              {expenses.length === 0 ? (
                <div className="text-center py-20 bg-gray-50/50 dark:bg-slate-800/30 rounded-3xl border-2 border-dashed border-gray-200 dark:border-slate-800">
                  <p className="text-gray-400 dark:text-slate-500">No expenses yet.</p>
                </div>
              ) : (
                expenses.map(expense => {
                  const isSettlement = expense.category === 'Settlement';
                  const payerName = getFriendName(expense.paidById);
                  const isOthersPaying = expense.paidById !== 'me';
                  
                  return (
                    <div key={expense.id} className="bg-white/50 dark:bg-slate-900/40 backdrop-blur-sm rounded-2xl p-4 flex justify-between items-center shadow-sm border border-gray-100 dark:border-slate-800 group transition-all hover:bg-white dark:hover:bg-slate-800">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold ${isSettlement ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600' : 'bg-blue-50 dark:bg-blue-900/20 text-blue-600'}`}>
                          {expense.category[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1 mb-0.5">
                            <p className="font-bold text-gray-900 dark:text-white truncate max-w-[120px]">{expense.description || expense.category}</p>
                            {expense.group && (
                              <span className="bg-slate-100/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wide">
                                {expense.group}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-gray-400 dark:text-slate-500 font-medium">
                            {new Date(expense.date).toLocaleDateString()} • Paid by {payerName}
                            {expense.splitWithIds.length > 1 && ` • Split w/ ${expense.splitWithIds.length} people`}
                          </p>
                        </div>
                      </div>
                      <div className="text-right flex items-center gap-4">
                        <div className="flex flex-col items-end">
                          <p className={`font-black ${isOthersPaying ? 'text-red-500' : 'text-gray-900 dark:text-white'}`}>
                            {isOthersPaying ? '+' : '-'}{expense.currency}{Math.abs(expense.amount).toFixed(2)}
                          </p>
                          {expense.splitWithIds.includes('me') && expense.paidById !== 'me' && (
                             <p className="text-[9px] text-red-500 font-bold uppercase">You owe share</p>
                          )}
                        </div>
                        <button onClick={() => removeExpense(expense.id)} className="text-gray-300 dark:text-slate-700 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </main>

        <div className="fixed bottom-0 left-0 right-0 z-50 pointer-events-none max-w-2xl mx-auto">
          <div className="flex justify-center mb-8 pointer-events-auto">
            <button onClick={() => setIsFormOpen(true)} className="w-16 h-16 bg-blue-600 rounded-full shadow-2xl flex items-center justify-center text-white active:scale-90 transition-transform">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
            </button>
          </div>
          <nav className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-t border-gray-100 dark:border-slate-800 px-1 pt-3 pb-6 pointer-events-auto flex justify-between safe-bottom">
            <button onClick={() => setActiveTab('dashboard')} className={`flex flex-col items-center gap-1 flex-1 ${activeTab === 'dashboard' ? 'text-blue-600' : 'text-gray-400 dark:text-slate-600'}`}>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
              <span className="text-[8px] font-bold uppercase">Dash</span>
            </button>
            <button onClick={() => setActiveTab('history')} className={`flex flex-col items-center gap-1 flex-1 ${activeTab === 'history' ? 'text-blue-600' : 'text-gray-400 dark:text-slate-600'}`}>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/></svg>
              <span className="text-[8px] font-bold uppercase">Logs</span>
            </button>
            <button onClick={() => setActiveTab('people')} className={`flex flex-col items-center gap-1 flex-1 ${activeTab === 'people' ? 'text-blue-600' : 'text-gray-400 dark:text-slate-600'}`}>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>
              <span className="text-[8px] font-bold uppercase">People</span>
            </button>
            <button onClick={() => setActiveTab('groups')} className={`flex flex-col items-center gap-1 flex-1 ${activeTab === 'groups' ? 'text-blue-600' : 'text-gray-400 dark:text-slate-600'}`}>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 11c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm6 2c0-1.1-.9-2-2-2s-2 .9-2 2 .9 2 2 2 2-.9 2-2zm-6-8C7.58 5 4 8.58 4 13c0 4.42 3.58 8 8 8s8-3.58 8-8c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6z"/></svg>
              <span className="text-[8px] font-bold uppercase">Groups</span>
            </button>
            <button onClick={() => setActiveTab('categories')} className={`flex flex-col items-center gap-1 flex-1 ${activeTab === 'categories' ? 'text-blue-600' : 'text-gray-400 dark:text-slate-600'}`}>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/></svg>
              <span className="text-[8px] font-bold uppercase">Cats</span>
            </button>
          </nav>
        </div>

        {isFormOpen && (
          <div className="fixed inset-0 z-[60] flex flex-col justify-end bg-black/40 backdrop-blur-sm transition-opacity">
            <div className="h-20 w-full" onClick={() => setIsFormOpen(false)}></div>
            <div className="animate-in slide-in-from-bottom duration-300">
              <ExpenseForm 
                onAdd={addExpense} 
                onClose={() => setIsFormOpen(false)} 
                friends={friends}
                categories={categories}
                groups={groups}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
