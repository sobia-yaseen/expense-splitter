import React from 'react';
import type { Transaction, Participant } from '../types';

interface BalanceSummaryProps {
  transactions: Transaction[];
  participants: Participant[];
  currency: string;
  formatCurrency: (amount: number, currencyCode: string) => string;
}

const BalanceSummary: React.FC<BalanceSummaryProps> = ({ transactions, participants, currency, formatCurrency }) => {
  const getParticipantName = (id: string) => {
    return participants.find(p => p.id === id)?.name || 'Unknown';
  };

  if (participants.length < 2) {
    return <p className="text-neutral-500 italic text-center text-sm py-4">Add at least two people to see balances.</p>;
  }
  
  if (transactions.length === 0) {
    return (
      <div className="text-center py-4">
        <p className="font-medium text-green-600">All settled up!</p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {transactions.map((t, index) => (
        <li key={index} className="flex items-center text-neutral-700 p-2 bg-neutral-50 rounded-md">
          <span className="font-medium text-primary flex-1 truncate">{getParticipantName(t.fromId)}</span>
          <svg className="w-5 h-5 mx-2 text-neutral-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path></svg>
          <span className="font-medium text-secondary flex-1 truncate">{getParticipantName(t.toId)}</span>
          <span className="ml-auto font-bold text-neutral-800 pl-2">{formatCurrency(t.amount, currency)}</span>
        </li>
      ))}
    </ul>
  );
};

export default BalanceSummary;