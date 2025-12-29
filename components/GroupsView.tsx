
import React, { useState, useMemo } from 'react';
import { Expense, Friend } from '../types';

interface GroupsViewProps {
  groups: string[];
  expenses: Expense[];
  friends: Friend[];
  onAddGroup: (name: string) => void;
  onRemoveGroup: (name: string) => void;
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
}

const GroupsView: React.FC<GroupsViewProps> = ({ 
  groups, 
  expenses, 
  friends, 
  onAddGroup, 
  onRemoveGroup,
  onAddExpense 
}) => {
  const [newGroup, setNewGroup] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);

  const groupStats = useMemo(() => {
    const stats: Record<string, number> = {};
    expenses.forEach(e => {
      if (e.group) {
        stats[e.group] = (stats[e.group] || 0) + e.amount;
      }
    });
    return stats;
  }, [expenses]);

  const getGroupBalances = (groupName: string) => {
    const balances: Record<string, number> = {};
    const groupExpenses = expenses.filter(e => e.group === groupName);
    
    groupExpenses.forEach(e => {
      const numParticipants = e.splitWithIds.length;
      if (numParticipants === 0) return;
      
      const sharePerPerson = e.amount / numParticipants;

      if (e.paidById === 'me') {
        // I paid. Others in splitWithIds owe me.
        e.splitWithIds.forEach(participantId => {
          if (participantId !== 'me') {
            balances[participantId] = (balances[participantId] || 0) + sharePerPerson;
          }
        });
      } else {
        // Someone else paid.
        const payerId = e.paidById;
        // If "I" am a participant, I owe the payer.
        if (e.splitWithIds.includes('me')) {
          balances[payerId] = (balances[payerId] || 0) - sharePerPerson;
        }
        // Note: We don't track debts between other people, just Me vs Them.
      }
    });
    return balances;
  };

  const handleSettleUp = (friendId: string, groupName: string, balance: number) => {
    if (Math.abs(balance) < 0.01) return;
    
    const friend = friends.find(f => f.id === friendId);
    
    // Settlement logic:
    // If balance is POSITIVE: Friend owes me. Settle by Friend paying back.
    // If balance is NEGATIVE: I owe friend. Settle by me paying back.
    const settleAmount = Math.abs(balance);
    
    onAddExpense({
      amount: settleAmount,
      currency: expenses[0]?.currency || '$',
      category: 'Settlement',
      description: `Settled up w/ ${friend?.name || 'Friend'}`,
      date: new Date().toISOString().split('T')[0],
      paidById: balance > 0 ? friendId : 'me', // If friend owes me, friend pays
      splitWithIds: [balance > 0 ? 'me' : friendId], // The receiver "receives" the payment
      group: groupName
    });
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newGroup.trim() && !groups.includes(newGroup.trim())) {
      onAddGroup(newGroup.trim());
      setNewGroup('');
    }
  };

  if (selectedGroup) {
    const groupBalances = getGroupBalances(selectedGroup);
    const totalGroupOwedToMe = Object.values(groupBalances).reduce((a, b) => a + (b > 0 ? b : 0), 0);
    const totalIOweOthers = Math.abs(Object.values(groupBalances).reduce((a, b) => a + (b < 0 ? b : 0), 0));

    return (
      <div className="p-4 space-y-6 animate-in slide-in-from-right duration-300">
        <div className="flex items-center gap-4">
          <button onClick={() => setSelectedGroup(null)} className="p-2 bg-white dark:bg-slate-900 rounded-xl shadow-sm text-gray-500">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <h2 className="text-xl font-black text-gray-900 dark:text-white truncate">{selectedGroup}</h2>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-emerald-500 rounded-3xl p-5 text-white shadow-lg">
            <p className="text-emerald-100 text-[9px] font-bold uppercase tracking-widest mb-1">Owed To You</p>
            <h3 className="text-2xl font-black">${totalGroupOwedToMe.toFixed(2)}</h3>
          </div>
          <div className="bg-rose-500 rounded-3xl p-5 text-white shadow-lg">
            <p className="text-rose-100 text-[9px] font-bold uppercase tracking-widest mb-1">You Owe Others</p>
            <h3 className="text-2xl font-black">${totalIOweOthers.toFixed(2)}</h3>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase px-2 tracking-widest">Member Summaries</h3>
          {friends.length === 0 ? (
             <div className="text-center py-10 text-gray-400 text-xs italic">Add friends to start splitting.</div>
          ) : (
            friends.map(friend => {
              const balance = groupBalances[friend.id] || 0;
              const isSettled = Math.abs(balance) < 0.01;
              
              return (
                <div key={friend.id} className="bg-white dark:bg-slate-900 rounded-2xl p-4 flex justify-between items-center shadow-sm border border-gray-100 dark:border-slate-800 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 font-bold text-xs uppercase">
                      {friend.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-gray-800 dark:text-slate-200">{friend.name}</p>
                      <p className={`text-[10px] font-black uppercase tracking-tighter ${isSettled ? 'text-gray-400' : balance > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {isSettled ? 'Square' : balance > 0 ? 'Owes you' : 'You owe'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-4">
                    <div className="flex flex-col items-end">
                      <p className={`text-base font-black ${isSettled ? 'text-gray-300' : balance > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        ${Math.abs(balance).toFixed(2)}
                      </p>
                      {!isSettled && (
                        <button onClick={() => handleSettleUp(friend.id, selectedGroup, balance)} className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-tight hover:underline">Settle</button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6 pb-20">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-slate-800 transition-colors">
        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">Create New Group</h3>
        <form onSubmit={handleAdd} className="flex gap-2">
          <input type="text" placeholder="e.g. Hawaii 2024" value={newGroup} onChange={(e) => setNewGroup(e.target.value)} className="flex-1 bg-gray-50 dark:bg-slate-800 border-none rounded-xl px-4 py-3 text-sm text-gray-800 dark:text-slate-200" />
          <button type="submit" className="bg-blue-600 text-white rounded-xl px-4 py-2 font-bold uppercase text-xs">Create</button>
        </form>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-bold text-gray-400 dark:text-slate-500 uppercase px-2 tracking-widest">Active Groups</h3>
        {groups.map(group => (
          <div key={group} onClick={() => setSelectedGroup(group)} className="bg-white dark:bg-slate-900 rounded-2xl p-4 flex justify-between items-center shadow-sm border border-gray-100 dark:border-slate-800 group transition-all cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 font-black text-xs">#</div>
              <div>
                <span className="font-bold text-gray-800 dark:text-slate-200 block">{group}</span>
                <span className="text-[10px] text-gray-400 dark:text-slate-500 font-medium uppercase tracking-tighter">
                  Volume: ${groupStats[group]?.toFixed(2) || '0.00'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
              <button onClick={(e) => { e.stopPropagation(); onRemoveGroup(group); }} className="p-2 text-gray-300 hover:text-red-500 transition-colors"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GroupsView;
