export interface Currency {
  code: string;
  name: string;
  symbol: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface Participant {
  id: string;
  name: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  paidById: string; // Corresponds to a Participant's id
  categoryId: string; // Corresponds to a Category's id
  createdAt: string; // ISO date string
}

export interface Transaction {
  fromId: string;
  toId: string;
  amount: number;
}