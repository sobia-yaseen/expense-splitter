import React, { useState, useEffect } from 'react';
import type { Participant, Category, Expense, Currency } from '../types';
import Button from './Button';

interface ExpenseFormProps {
  participants: Participant[];
  categories: Category[];
  onSave: (data: {id?: string, description: string, amount: number, paidById: string, categoryId: string}) => void;
  initialData: Expense | null;
  currency?: Currency;
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({ participants, categories, onSave, initialData, currency }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidById, setPaidById] = useState(participants.length > 0 ? participants[0].id : '');
  const [categoryId, setCategoryId] = useState(categories.length > 0 ? categories[0].id : '');

  useEffect(() => {
    if (initialData) {
      setDescription(initialData.description);
      setAmount(initialData.amount.toString());
      setPaidById(initialData.paidById);
      setCategoryId(initialData.categoryId);
    } else {
      // Reset form for "add new" mode
      setDescription('');
      setAmount('');
      if (participants.length > 0) setPaidById(participants[0].id);
      if (categories.length > 0) setCategoryId(categories[0].id);
    }
  }, [initialData, participants, categories]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: initialData?.id,
      description: description.trim(),
      amount: parseFloat(amount),
      paidById,
      categoryId,
    });
  };

  if (participants.length === 0) {
    return <p className="text-red-500">Please add at least one participant before logging an expense.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <input
          type="text"
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
          placeholder="e.g., Dinner"
          required
        />
      </div>
      <div>
        <label htmlFor="amount" className="block text-sm font-medium text-gray-700">
          Amount {currency && `(${currency.symbol})`}
        </label>
        <input
          type="number"
          id="amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
          placeholder="0.00"
          min="0.01"
          step="0.01"
          required
        />
      </div>
       <div>
        <label htmlFor="category" className="block text-sm font-medium text-gray-700">
          Category
        </label>
        <select
          id="category"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
          required
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="paidBy" className="block text-sm font-medium text-gray-700">
          Paid By
        </label>
        <select
          id="paidBy"
          value={paidById}
          onChange={(e) => setPaidById(e.target.value)}
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
          required
        >
          {participants.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <Button type="submit" variant="secondary" className="w-full">
        {initialData ? 'Save Changes' : 'Add Expense'}
      </Button>
    </form>
  );
};

export default ExpenseForm;