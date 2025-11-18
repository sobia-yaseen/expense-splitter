import React, { useMemo } from 'react';
import type { Participant, Expense, Transaction, Category } from '../types';
import BalanceSummary from './BalanceSummary';
import { formatCurrency } from '../utils/formatting';
import Card from './Card';
import type { SharedData } from '../App';


interface SharedExpenseViewProps {
  data: SharedData;
}

const SharedExpenseView: React.FC<SharedExpenseViewProps> = ({ data }) => {
  const { participants, expenses, currency, categories } = data;

  const getParticipantName = (id: string) => participants.find(p => p.id === id)?.name || 'Unknown';
  const getCategory = (id:string) => categories.find(c => c.id === id);

  const totalExpense = useMemo(() => {
    return expenses.reduce((sum, exp) => sum + exp.amount, 0);
  }, [expenses]);

  const transactions = useMemo<Transaction[]>(() => {
    if (participants.length < 2) return [];

    const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const sharePerPerson = participants.length > 0 ? total / participants.length : 0;

    const balances = new Map<string, number>();
    participants.forEach(p => balances.set(p.id, 0));

    expenses.forEach(exp => {
      balances.set(exp.paidById, (balances.get(exp.paidById) || 0) + exp.amount);
    });

    participants.forEach(p => {
      balances.set(p.id, (balances.get(p.id) || 0) - sharePerPerson);
    });

    const debtors = participants.filter(p => (balances.get(p.id) || 0) < -0.01).map(p => ({ id: p.id, balance: balances.get(p.id) || 0 }));
    const creditors = participants.filter(p => (balances.get(p.id) || 0) > 0.01).map(p => ({ id: p.id, balance: balances.get(p.id) || 0 }));

    debtors.sort((a, b) => a.balance - b.balance);
    creditors.sort((a, b) => b.balance - a.balance);

    const settlements: Transaction[] = [];
    while (debtors.length > 0 && creditors.length > 0) {
      const debtor = debtors[0];
      const creditor = creditors[0];
      const amount = Math.min(-debtor.balance, creditor.balance);
      settlements.push({ fromId: debtor.id, toId: creditor.id, amount });
      debtor.balance += amount;
      creditor.balance -= amount;
      if (Math.abs(debtor.balance) < 0.01) debtors.shift();
      if (Math.abs(creditor.balance) < 0.01) creditors.shift();
    }
    return settlements;
  }, [participants, expenses]);

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-800">
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-neutral-200/80">
        <div className="container mx-auto px-4 md:px-8 py-3">
          <h1 className="text-2xl font-bold text-primary">Splitly Lite</h1>
          <p className="text-sm text-neutral-500">Public Expense Summary (Read-Only)</p>
        </div>
      </header>
      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-8">
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4 text-neutral-700">Participants ({participants.length})</h2>
              {participants.length > 0 ? (
                <ul className="space-y-2">
                  {participants.map(p => (
                    <li key={p.id} className="bg-neutral-100 p-3 rounded-lg font-medium text-neutral-700">
                      {p.name}
                    </li>
                  ))}
                </ul>
              ) : <p className="text-neutral-500 italic">No participants in this summary.</p>}
            </Card>
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4 text-neutral-700">Balances</h2>
              <BalanceSummary transactions={transactions} participants={participants} currency={currency} formatCurrency={formatCurrency} />
            </Card>
          </div>
          <div className="lg:col-span-2">
            <Card className="p-6">
              <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-neutral-700">Expenses ({expenses.length})</h2>
                  <div className="text-right">
                      <p className="text-sm text-neutral-500">Total</p>
                      <p className="text-2xl font-bold text-primary">{formatCurrency(totalExpense, currency)}</p>
                  </div>
              </div>
              <div className="space-y-2">
                {expenses.length > 0 ? expenses.map((expense) => {
                  const category = getCategory(expense.categoryId);
                  const categoryName = category?.name || 'N/A';
                  const emoji = categoryName.match(/\p{Emoji}/u)?.[0] || '📎';

                  return (
                    <div key={expense.id} className="flex items-center gap-4 p-3 rounded-lg bg-neutral-50">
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
                      <div className="ml-auto text-right flex-shrink-0">
                        <p className="text-base font-bold text-neutral-800">{formatCurrency(expense.amount, currency)}</p>
                      </div>
                    </div>
                  )
                }) : <p className="text-center py-10 text-neutral-500">No expenses in this summary.</p>}
              </div>
            </Card>
          </div>
        </div>
        <div className="mt-12 text-center">
            <a href="/" className="px-6 py-3 bg-primary text-white font-bold rounded-lg shadow-md hover:bg-primary-hover transition-colors">
                Create Your Own Splitly Board
            </a>
        </div>
      </main>
    </div>
  );
};

export default SharedExpenseView;