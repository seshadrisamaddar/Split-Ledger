
import React, { useState } from 'react';
import { Category } from '../types';

interface CategoriesViewProps {
  categories: Category[];
  onAddCategory: (name: string) => void;
  onRemoveCategory: (name: string) => void;
  onEditCategory: (oldName: string, newName: string) => void;
}

const CategoriesView: React.FC<CategoriesViewProps> = ({ 
  categories, 
  onAddCategory, 
  onRemoveCategory,
  onEditCategory 
}) => {
  const [newCat, setNewCat] = useState('');
  const [editingCat, setEditingCat] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCat.trim() && !categories.includes(newCat.trim())) {
      onAddCategory(newCat.trim());
      setNewCat('');
    }
  };

  const startEdit = (cat: string) => {
    setEditingCat(cat);
    setEditValue(cat);
  };

  const saveEdit = () => {
    if (editingCat && editValue.trim() && editValue.trim() !== editingCat) {
      onEditCategory(editingCat, editValue.trim());
    }
    setEditingCat(null);
  };

  return (
    <div className="p-4 space-y-6 pb-20">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-slate-800 transition-colors">
        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Add Custom Category</h3>
        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            placeholder="e.g. Subscriptions, Gym"
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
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
        <h3 className="text-sm font-bold text-gray-400 dark:text-slate-500 uppercase px-2 tracking-widest">Available Categories</h3>
        <div className="grid grid-cols-1 gap-3">
          {categories.map(cat => (
            <div key={cat} className="bg-white dark:bg-slate-900 rounded-2xl p-4 flex justify-between items-center shadow-sm border border-gray-100 dark:border-slate-800 group transition-colors">
              {editingCat === cat ? (
                <div className="flex-1 flex gap-2">
                  <input 
                    type="text" 
                    value={editValue} 
                    onChange={(e) => setEditValue(e.target.value)}
                    className="flex-1 bg-gray-50 dark:bg-slate-800 rounded-lg px-3 py-1 text-sm border dark:border-slate-700 focus:ring-1 text-gray-800 dark:text-slate-200"
                    autoFocus
                  />
                  <button onClick={saveEdit} className="text-blue-600 dark:text-blue-400 font-bold text-sm">Save</button>
                  <button onClick={() => setEditingCat(null)} className="text-gray-400 dark:text-slate-500 text-sm">Cancel</button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-slate-800 flex items-center justify-center text-gray-400 dark:text-slate-600 font-bold text-xs uppercase">
                      {cat.substring(0, 2)}
                    </div>
                    <span className="font-bold text-gray-800 dark:text-slate-200">{cat}</span>
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => startEdit(cat)}
                      className="p-2 text-gray-400 dark:text-slate-600 hover:text-blue-500 dark:hover:text-blue-400"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button 
                      onClick={() => onRemoveCategory(cat)}
                      className="p-2 text-gray-400 dark:text-slate-600 hover:text-red-500"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoriesView;
