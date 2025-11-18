import React from 'react';
import type { Expense, Participant, Category } from '../types';

interface ExpenseListProps {
  expenses: Expense[];
  participants: Participant[];
  categories: Category[];
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
  currency: string;
  formatCurrency: (amount: number, currencyCode: string) => string;
}

const ExpenseList: React.FC<ExpenseListProps> = ({ expenses, participants, categories, onDelete, onEdit, currency, formatCurrency }) => {
  const getParticipantName = (id: string) => {
    return participants.find(p => p.id === id)?.name || 'Unknown';
  };

  const getCategory = (id:string) => {
    return categories.find(c => c.id === id);
  }

  if (expenses.length === 0) {
    return (
      <div className="text-center py-12 border-2 border-dashed border-neutral-200 rounded-lg">
        <svg className="mx-auto h-12 w-12 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 className="mt-2 text-sm font-semibold text-neutral-800">No expenses yet</h3>
        <p className="mt-1 text-sm text-neutral-500">Get started by adding an expense.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {expenses.map((expense) => {
        const category = getCategory(expense.categoryId);
        const categoryName = category?.name || 'N/A';
        const emoji = categoryName.match(/\p{Emoji}/u)?.[0] || '📎';

        return (
          <div key={expense.id} className="group flex items-center gap-4 p-3 rounded-lg hover:bg-neutral-100 transition-colors duration-200">
            <div className="flex-shrink-0 h-10 w-10 bg-neutral-200 rounded-full flex items-center justify-center text-xl">
              {emoji}
            </div>
            <div className="flex-grow">
              <p className="font-semibold text-neutral-800">{expense.description}</p>
              <p className="text-sm text-neutral-500">
                Paid by <span className="font-medium text-secondary">{getParticipantName(expense.paidById)}</span> on{' '}
                {new Date(expense.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div className="text-right flex-shrink-0">
               <p className="text-base font-bold text-neutral-800">{formatCurrency(expense.amount, currency)}</p>
               <div className="mt-1 flex justify-end items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => onEdit(expense.id)} className="text-neutral-400 hover:text-blue-500" aria-label="Edit expense">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
                      <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
                    </svg>
                  </button>
                  <button onClick={() => onDelete(expense.id)} className="text-neutral-400 hover:text-red-500" aria-label="Delete expense">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
               </div>
            </div>
          </div>
        )
      })}
    </div>
  );
};

export default ExpenseList;