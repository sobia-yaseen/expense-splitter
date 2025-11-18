import React, { useState, useMemo, useRef, useEffect } from 'react';
import type { Participant, Expense, Transaction, Category } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { DEFAULT_CATEGORIES, SUPPORTED_CURRENCIES } from '../constants';
import { formatCurrency } from '../utils/formatting';
import { getDefaultCurrency } from '../utils/currency';
import Header from './Header';
import ParticipantForm from './ParticipantForm';
import ExpenseForm from './ExpenseForm';
import ExpenseList from './ExpenseList';
import BalanceSummary from './BalanceSummary';
import Modal from './Modal';
import Button from './Button';
import Card from './Card';
import SummaryModal from './SummaryModal';
import DeleteParticipantModal from './DeleteParticipantModal';
import ConfirmationModal from './ConfirmationModal';
import AdBanner from './AdBanner';
import ShareModal from './ShareModal';
import CategoryManagerModal from './CategoryManagerModal';
import DeleteCategoryModal from './DeleteCategoryModal';


type FilterPeriod = 'all' | 'week' | 'month' | 'year';
type DeletionItem = 
  | { type: 'expense'; id: string; description: string } 
  | { type: 'participant'; id: string; name: string }
  | { type: 'category'; id: string; name: string };

interface ExpenseManagerProps {
    userEmail: string;
    onLogout: () => void;
}

const ExpenseManager: React.FC<ExpenseManagerProps> = ({ userEmail, onLogout }) => {
  const [participants, setParticipants] = useLocalStorage<Participant[]>(`participants_${userEmail}`, []);
  const [expenses, setExpenses] = useLocalStorage<Expense[]>(`expenses_${userEmail}`, []);
  const [currency, setCurrency] = useLocalStorage<string>(`currency_${userEmail}`, getDefaultCurrency());
  const [categories, setCategories] = useLocalStorage<Category[]>(`categories_${userEmail}`, DEFAULT_CATEGORIES);
  const [filterPeriod, setFilterPeriod] = useState<FilterPeriod>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [isParticipantModalOpen, setIsParticipantModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
  const [isDeleteParticipantModalOpen, setIsDeleteParticipantModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isDeleteCategoryModalOpen, setIsDeleteCategoryModalOpen] = useState(false);


  const [participantToEdit, setParticipantToEdit] = useState<Participant | null>(null);
  const [expenseToEdit, setExpenseToEdit] = useState<Expense | null>(null);
  const [participantToDelete, setParticipantToDelete] = useState<Participant | null>(null);
  const [itemToDelete, setItemToDelete] = useState<DeletionItem | null>(null);
  const [shareLink, setShareLink] = useState('');
  const [categoryToEdit, setCategoryToEdit] = useState<Category | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    searchInputRef.current?.focus();
  }, []);

  const handleSaveParticipant = (data: { id?: string; name: string }) => {
    const trimmedName = data.name.trim();
    if (!trimmedName) return;

    const isNameTaken = participants.some(
      (p) => p.name.toLowerCase() === trimmedName.toLowerCase() && p.id !== data.id
    );

    if (isNameTaken) {
      alert('A participant with this name already exists.');
      return;
    }

    if (data.id) {
      setParticipants((prev) =>
        prev.map((p) => (p.id === data.id ? { ...p, name: trimmedName } : p))
      );
    } else {
      const newParticipant: Participant = { id: crypto.randomUUID(), name: trimmedName };
      setParticipants((prev) => [...prev, newParticipant]);
    }

    setIsParticipantModalOpen(false);
    setParticipantToEdit(null);
  };

  const handleOpenEditParticipantModal = (participantId: string) => {
    const participant = participants.find((p) => p.id === participantId);
    if (participant) {
      setParticipantToEdit(participant);
      setIsParticipantModalOpen(true);
    }
  };

  const handleCloseParticipantModal = () => {
    setIsParticipantModalOpen(false);
    setParticipantToEdit(null);
  };

  const handleDeleteParticipantAttempt = (id: string) => {
    const participant = participants.find((p) => p.id === id);
    if (!participant) return;

    const hasPaidExpenses = expenses.some((e) => e.paidById === id);

    if (hasPaidExpenses && participants.length > 1) {
      setParticipantToDelete(participant);
      setIsDeleteParticipantModalOpen(true);
    } else {
      setItemToDelete({ type: 'participant', id, name: participant.name });
      setIsConfirmModalOpen(true);
    }
  };
  
  const handleConfirmDeleteParticipant = (method: 'reassign' | 'deleteExpenses', reassignToId?: string) => {
    if (!participantToDelete) return;

    if (method === 'reassign' && reassignToId) {
        setExpenses(prev => prev.map(e => 
            e.paidById === participantToDelete.id ? { ...e, paidById: reassignToId } : e
        ));
    } else if (method === 'deleteExpenses') {
        setExpenses(prev => prev.filter(e => e.paidById !== participantToDelete.id));
    }

    setParticipants(prev => prev.filter(p => p.id !== participantToDelete.id));

    setParticipantToDelete(null);
    setIsDeleteParticipantModalOpen(false);
  };

  const handleCancelDeleteParticipant = () => {
      setParticipantToDelete(null);
      setIsDeleteParticipantModalOpen(false);
  };

  const handleSaveExpense = (data: {id?: string, description: string, amount: number, paidById: string, categoryId: string}) => {
    if (data.description && data.amount > 0 && data.paidById && data.categoryId) {
      if (data.id) { // Update existing expense
        setExpenses(prev => prev.map(exp => 
          exp.id === data.id ? { ...exp, ...data } as Expense : exp
        ));
      } else { // Add new expense
        const newExpense: Expense = { 
          id: crypto.randomUUID(),
          description: data.description,
          amount: data.amount,
          paidById: data.paidById,
          categoryId: data.categoryId,
          createdAt: new Date().toISOString()
        };
        setExpenses(prev => [newExpense, ...prev]);
      }
    }
    setIsExpenseModalOpen(false);
    setExpenseToEdit(null);
  };

  const handleDeleteExpenseAttempt = (expenseId: string) => {
    const expense = expenses.find(e => e.id === expenseId);
    if (expense) {
        setItemToDelete({ type: 'expense', id: expenseId, description: expense.description });
        setIsConfirmModalOpen(true);
    }
  };

  const handleConfirmDelete = () => {
    if (!itemToDelete) return;

    if (itemToDelete.type === 'expense') {
        setExpenses(prev => prev.filter(e => e.id !== itemToDelete.id));
    } else if (itemToDelete.type === 'participant') {
        setParticipants(prev => prev.filter(p => p.id !== itemToDelete.id));
        setExpenses(prev => prev.filter(e => e.paidById !== itemToDelete.id)); // Also delete their expenses
    } else if (itemToDelete.type === 'category') {
        setCategories(prev => prev.filter(c => c.id !== itemToDelete.id));
    }

    setIsConfirmModalOpen(false);
    setItemToDelete(null);
  };

  const handleCancelDelete = () => {
      setIsConfirmModalOpen(false);
      setItemToDelete(null);
  };

  const handleOpenEditModal = (expenseId: string) => {
    const expense = expenses.find(e => e.id === expenseId);
    if (expense) {
      setExpenseToEdit(expense);
      setIsExpenseModalOpen(true);
    }
  };

  const handleCloseExpenseModal = () => {
      setIsExpenseModalOpen(false);
      setExpenseToEdit(null);
  };

  const handleGenerateShareLink = () => {
    const dataToShare = {
      participants,
      expenses: filteredExpenses,
      currency,
      categories,
    };
    const jsonString = JSON.stringify(dataToShare);
    // URL-safe Base64 encoding
    const encodedData = btoa(jsonString)
        .replace(/\+/g, '-') // Convert '+' to '-'
        .replace(/\//g, '_') // Convert '/' to '_'
        .replace(/=+$/, ''); // Remove trailing '='

    const link = `${window.location.origin}${window.location.pathname}#/shared/${encodedData}`;
    setShareLink(link);
    setIsShareModalOpen(true);
  };
  
    const handleSaveCategory = (data: { id?: string; name: string }) => {
    const trimmedName = data.name.trim();
    if (!trimmedName) return;

    const isNameTaken = categories.some(
      (c) => c.name.toLowerCase() === trimmedName.toLowerCase() && c.id !== data.id
    );
    if (isNameTaken) {
      alert('A category with this name already exists.');
      return;
    }

    if (data.id) {
      setCategories((prev) =>
        prev.map((c) => (c.id === data.id ? { ...c, name: trimmedName } : c))
      );
    } else {
      const newCategory: Category = { id: crypto.randomUUID(), name: trimmedName };
      setCategories((prev) => [...prev, newCategory]);
    }

    setCategoryToEdit(null);
  };

  const handleDeleteCategoryAttempt = (id: string) => {
    const category = categories.find((c) => c.id === id);
    if (!category) return;

    const isCategoryInUse = expenses.some((e) => e.categoryId === id);

    if (isCategoryInUse) {
      setCategoryToDelete(category);
      setIsDeleteCategoryModalOpen(true);
    } else {
      setItemToDelete({ type: 'category', id, name: category.name });
      setIsConfirmModalOpen(true);
    }
  };

  const handleConfirmDeleteCategory = (reassignToId: string) => {
    if (!categoryToDelete) return;

    setExpenses(prev => prev.map(e =>
      e.categoryId === categoryToDelete.id ? { ...e, categoryId: reassignToId } : e
    ));

    setCategories(prev => prev.filter(c => c.id !== categoryToDelete.id));

    setCategoryToDelete(null);
    setIsDeleteCategoryModalOpen(false);
  };
  
  const handleCancelDeleteCategory = () => {
    setCategoryToDelete(null);
    setIsDeleteCategoryModalOpen(false);
  };

  const filteredExpenses = useMemo(() => {
    const now = new Date();
    let dateFilteredExpenses = expenses;

    if (filterPeriod === 'week') {
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      startOfWeek.setHours(0, 0, 0, 0);

      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      endOfWeek.setHours(23, 59, 59, 999);

      dateFilteredExpenses = expenses.filter(e => {
        const expenseDate = new Date(e.createdAt);
        return expenseDate >= startOfWeek && expenseDate <= endOfWeek;
      });
    } else if (filterPeriod === 'month') {
      dateFilteredExpenses = expenses.filter(e => {
        const expenseDate = new Date(e.createdAt);
        return expenseDate.getFullYear() === now.getFullYear() && expenseDate.getMonth() === now.getMonth();
      });
    } else if (filterPeriod === 'year') {
      dateFilteredExpenses = expenses.filter(e => {
        const expenseDate = new Date(e.createdAt);
        return expenseDate.getFullYear() === now.getFullYear();
      });
    }

    if (searchQuery.trim() === '') {
        return dateFilteredExpenses;
    }

    return dateFilteredExpenses.filter(expense => 
        expense.description.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );
  }, [expenses, filterPeriod, searchQuery]);

  const totalFilteredExpense = useMemo(() => {
    return filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  }, [filteredExpenses]);

  const transactions = useMemo<Transaction[]>(() => {
    if (participants.length < 2) return [];

    const totalExpense = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const sharePerPerson = participants.length > 0 ? totalExpense / participants.length : 0;

    const balances = new Map<string, number>();
    participants.forEach(p => balances.set(p.id, 0));

    filteredExpenses.forEach(exp => {
      balances.set(exp.paidById, (balances.get(exp.paidById) || 0) + exp.amount);
    });

    participants.forEach(p => {
      balances.set(p.id, (balances.get(p.id) || 0) - sharePerPerson);
    });

    const debtors = participants
      .filter(p => (balances.get(p.id) || 0) < -0.01)
      .map(p => ({ id: p.id, balance: balances.get(p.id) || 0 }));

    const creditors = participants
      .filter(p => (balances.get(p.id) || 0) > 0.01)
      .map(p => ({ id: p.id, balance: balances.get(p.id) || 0 }));
      
    debtors.sort((a, b) => a.balance - b.balance);
    creditors.sort((a, b) => b.balance - a.balance);

    const settlements: Transaction[] = [];

    while (debtors.length > 0 && creditors.length > 0) {
      const debtor = debtors[0];
      const creditor = creditors[0];
      const amount = Math.min(-debtor.balance, creditor.balance);

      settlements.push({
        fromId: debtor.id,
        toId: creditor.id,
        amount,
      });

      debtor.balance += amount;
      creditor.balance -= amount;

      if (Math.abs(debtor.balance) < 0.01) {
        debtors.shift();
      }
      if (Math.abs(creditor.balance) < 0.01) {
        creditors.shift();
      }
    }

    return settlements;
  }, [participants, filteredExpenses]);
  
  const deletionConfirmationText = useMemo(() => {
    if (!itemToDelete) return '';
    switch (itemToDelete.type) {
      case 'expense':
        return `the expense "${itemToDelete.description}"`;
      case 'participant':
        return `"${itemToDelete.name}"`;
      case 'category':
        return `the category "${itemToDelete.name}"`;
      default:
        return 'this item';
    }
  }, [itemToDelete]);


  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-800">
      <Header 
        currencies={SUPPORTED_CURRENCIES}
        selectedCurrency={currency}
        onCurrencyChange={setCurrency}
        userEmail={userEmail}
        onLogout={onLogout}
      />
      <main className="container mx-auto p-4 md:p-8">
        {/* Dashboard Overview Section */}
        <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4 text-neutral-700">
                Dashboard
                <span className="text-base font-normal text-neutral-500 ml-2 capitalize">
                  ({filterPeriod === 'all' ? 'All Time' : `This ${filterPeriod}`})
                </span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="!p-5 flex items-center gap-4 bg-gradient-to-br from-primary/10 to-transparent">
                    <div className="p-3 rounded-full bg-primary/20 text-primary">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-neutral-500">Total Expenses</p>
                        <p className="text-2xl font-bold text-neutral-800">
                            {formatCurrency(totalFilteredExpense, currency)}
                        </p>
                    </div>
                </Card>
                 <Card className="!p-5 flex items-center gap-4 bg-gradient-to-br from-secondary/10 to-transparent">
                    <div className="p-3 rounded-full bg-secondary/20 text-secondary">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.125-1.274-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.653.125-1.274.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-neutral-500">Participants</p>
                        <p className="text-2xl font-bold text-neutral-800">
                            {participants.length}
                        </p>
                    </div>
                </Card>
                <Card className="!p-5 flex items-center gap-4 bg-gradient-to-br from-amber-500/10 to-transparent">
                    <div className="p-3 rounded-full bg-amber-500/20 text-amber-600">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-neutral-500">Payments to Settle</p>
                        <p className="text-2xl font-bold text-neutral-800">
                            {transactions.length}
                        </p>
                    </div>
                </Card>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-8">
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4 text-neutral-700">Participants</h2>
              {participants.length > 0 ? (
                <ul className="space-y-2">
                  {participants.map(p => (
                    <li key={p.id} className="group flex justify-between items-center bg-neutral-100 p-3 rounded-lg">
                      <span className="font-medium text-neutral-700">{p.name}</span>
                      <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button onClick={() => handleOpenEditParticipantModal(p.id)} className="text-neutral-400 hover:text-blue-500" aria-label="Edit participant">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                         </button>
                         <button onClick={() => handleDeleteParticipantAttempt(p.id)} className="text-neutral-400 hover:text-red-500" aria-label="Remove participant">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                         </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-neutral-500 italic text-sm text-center py-4">Add some participants to get started!</p>
              )}
              <div className="mt-4 space-y-2">
                <Button onClick={() => setIsParticipantModalOpen(true)} className="w-full">
                  Add Participant
                </Button>
                 <button onClick={() => setIsCategoryModalOpen(true)} className="w-full px-4 py-2 rounded-md font-semibold text-secondary bg-secondary/10 hover:bg-secondary/20 transition-colors duration-200">
                    Manage Categories
                </button>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4 text-neutral-700">Balances</h2>
              <BalanceSummary transactions={transactions} participants={participants} currency={currency} formatCurrency={formatCurrency} />
            </Card>

            <AdBanner 
                title="Upgrade Your Finances"
                description="Track spending and save more with our premium tools."
                cta="Learn More"
              />
          </div>

          <div className="lg:col-span-2">
             <Card className="p-6">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4">
                <h2 className="text-xl font-bold text-neutral-700">Expenses</h2>
                <div className="flex-shrink-0">
                    <Button 
                        onClick={() => {
                          setExpenseToEdit(null);
                          setIsExpenseModalOpen(true);
                        }} 
                        disabled={participants.length < 1 || categories.length < 1}
                        variant="secondary"
                    >
                      Add Expense
                    </Button>
                </div>
              </div>

               <div className="mb-4 flex items-center justify-center gap-2 bg-neutral-100 p-1 rounded-lg">
                {(['all', 'week', 'month', 'year'] as FilterPeriod[]).map(period => (
                  <button
                    key={period}
                    onClick={() => setFilterPeriod(period)}
                    className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors w-full ${
                      filterPeriod === period
                        ? 'bg-white text-primary shadow-sm'
                        : 'text-neutral-600 hover:bg-white/60'
                    }`}
                  >
                    {period === 'all' ? 'All Time' : `This ${period}`}
                  </button>
                ))}
              </div>

              <div className="mb-4">
                <label htmlFor="search-expenses" className="sr-only">Search Expenses</label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="h-5 w-5 text-neutral-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <input
                        ref={searchInputRef}
                        type="search"
                        id="search-expenses"
                        className="block w-full pl-10 pr-10 py-2 border border-neutral-300 rounded-md leading-5 bg-white placeholder-neutral-500 focus:outline-none focus:placeholder-neutral-400 focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm"
                        placeholder="Search by description..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                     {searchQuery && (
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                            <button
                                onClick={() => setSearchQuery('')}
                                className="p-1 rounded-full text-neutral-400 hover:bg-neutral-200 hover:text-neutral-600 focus:outline-none focus:ring-2 focus:ring-primary"
                                aria-label="Clear search"
                            >
                                <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>
                    )}
                </div>
              </div>

              <ExpenseList 
                expenses={filteredExpenses} 
                participants={participants} 
                categories={categories} 
                onDelete={handleDeleteExpenseAttempt} 
                onEdit={handleOpenEditModal}
                currency={currency}
                formatCurrency={formatCurrency}
              />
            </Card>
          </div>
        </div>
        
        <div className="mt-8 flex justify-center items-center gap-4">
            <Button 
              onClick={() => setIsSummaryModalOpen(true)}
              disabled={expenses.length === 0}
              variant="primary"
              className="px-6 py-2"
            >
              Export Summary
            </Button>
             <Button 
              onClick={handleGenerateShareLink}
              disabled={expenses.length === 0}
              variant="secondary"
              className="px-6 py-2"
            >
              Share
            </Button>
        </div>
      </main>

      <Modal isOpen={isParticipantModalOpen} onClose={handleCloseParticipantModal}>
        <h3 className="text-lg font-medium leading-6 text-neutral-900 mb-4">{participantToEdit ? 'Edit Participant' : 'Add a New Participant'}</h3>
        <ParticipantForm onSave={handleSaveParticipant} initialData={participantToEdit} />
      </Modal>

      <Modal isOpen={isExpenseModalOpen} onClose={handleCloseExpenseModal}>
        <h3 className="text-lg font-medium leading-6 text-neutral-900 mb-4">{expenseToEdit ? 'Edit Expense' : 'Log a New Expense'}</h3>
        <ExpenseForm
          participants={participants}
          categories={categories}
          onSave={handleSaveExpense}
          initialData={expenseToEdit}
          currency={SUPPORTED_CURRENCIES.find(c => c.code === currency)}
        />
      </Modal>

      <SummaryModal 
        isOpen={isSummaryModalOpen}
        onClose={() => setIsSummaryModalOpen(false)}
        participants={participants}
        expenses={filteredExpenses}
        transactions={transactions}
        categories={categories}
        currency={currency}
        formatCurrency={formatCurrency}
      />
      
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        shareLink={shareLink}
      />

      <DeleteParticipantModal
        isOpen={isDeleteParticipantModalOpen}
        onClose={handleCancelDeleteParticipant}
        participant={participantToDelete}
        otherParticipants={participants.filter(p => p.id !== participantToDelete?.id)}
        onConfirm={handleConfirmDeleteParticipant}
      />

      <ConfirmationModal
        isOpen={isConfirmModalOpen}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title={`Confirm Deletion`}
      >
        <p>
            Are you sure you want to permanently delete{' '}
            <span className="font-bold text-red-600">
                {deletionConfirmationText}
            </span>?
        </p>
        <p className="mt-2 text-sm text-neutral-500">This action cannot be undone.</p>
      </ConfirmationModal>

      <CategoryManagerModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        categories={categories}
        onSave={handleSaveCategory}
        onDelete={handleDeleteCategoryAttempt}
        categoryToEdit={categoryToEdit}
        setCategoryToEdit={setCategoryToEdit}
      />
      
      <DeleteCategoryModal
        isOpen={isDeleteCategoryModalOpen}
        onClose={handleCancelDeleteCategory}
        category={categoryToDelete}
        otherCategories={categories.filter(c => c.id !== categoryToDelete?.id)}
        onConfirm={handleConfirmDeleteCategory}
      />

    </div>
  );
};

export default ExpenseManager;