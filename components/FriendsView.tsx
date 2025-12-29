
import React, { useState, useMemo } from 'react';
import { Friend, Expense } from '../types';

interface FriendsViewProps {
  friends: Friend[];
  expenses: Expense[];
  onAddFriend: (name: string) => void;
  onRemoveFriend: (id: string) => void;
}

const FriendsView: React.FC<FriendsViewProps> = ({ friends, expenses, onAddFriend, onRemoveFriend }) => {
  const [newName, setNewName] = useState('');

  const primaryCurrency = useMemo(() => {
    return expenses.length > 0 ? expenses[0].currency : '$';
  }, [expenses]);

  const balances = useMemo(() => {
    const res: Record<string, number> = {};
    friends.forEach(f => res[f.id] = 0);
    
    expenses.forEach(e => {
      const numParticipants = e.splitWithIds.length;
      if (numParticipants === 0) return;
      
      const sharePerPerson = e.amount / numParticipants;

      if (e.paidById === 'me') {
        e.splitWithIds.forEach(participantId => {
          if (participantId !== 'me' && res[participantId] !== undefined) {
            res[participantId] += sharePerPerson;
          }
        });
      } else {
        const payerId = e.paidById;
        if (e.splitWithIds.includes('me') && res[payerId] !== undefined) {
          res[payerId] -= sharePerPerson;
        }
      }
    });
    return res;
  }, [friends, expenses]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName.trim()) {
      onAddFriend(newName.trim());
      setNewName('');
    }
  };

  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);

  return (
    <div className="p-4 space-y-6 pb-20">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-slate-800 transition-colors">
        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Add Friend</h3>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            placeholder="Friend's name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="flex-1 bg-gray-50 dark:bg-slate-800 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 text-sm text-gray-800 dark:text-slate-200"
          />
          <button 
            type="submit"
            className="bg-blue-600 text-white rounded-xl px-4 py-2 hover:bg-blue-700 transition-colors font-bold"
          >
            Add
          </button>
        </form>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-bold text-gray-400 dark:text-slate-500 uppercase px-2 tracking-widest">Global Net Worth</h3>
        {friends.length === 0 ? (
          <div className="text-center py-10 text-gray-400 dark:text-slate-600 text-sm italic">
            No friends added yet.
          </div>
        ) : (
          friends.map(friend => {
            const balance = balances[friend.id] || 0;
            const isOwed = balance > 0;
            const isSettled = Math.abs(balance) < 0.01;

            return (
              <div key={friend.id} className="bg-white dark:bg-slate-900 rounded-2xl p-4 flex justify-between items-center shadow-sm border border-gray-100 dark:border-slate-800 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-sm">
                    {getInitials(friend.name)}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white">{friend.name}</p>
                    <p className={`text-xs font-medium ${isSettled ? 'text-gray-400' : isOwed ? 'text-emerald-600' : 'text-rose-500'}`}>
                      {isSettled ? 'Settled' : isOwed ? 'Owes you' : 'You owe them'}
                    </p>
                  </div>
                </div>
                <div className="text-right flex items-center gap-4">
                  <p className={`text-lg font-black ${isSettled ? 'text-gray-200' : isOwed ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {primaryCurrency}{Math.abs(balance).toFixed(2)}
                  </p>
                  <button 
                    onClick={() => onRemoveFriend(friend.id)}
                    className="p-2 text-gray-300 dark:text-slate-700 hover:text-red-500 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default FriendsView;
