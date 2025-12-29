
export type Category = string;

export interface Friend {
  id: string;
  name: string;
}

export interface Expense {
  id: string;
  amount: number;
  currency: string;
  category: Category;
  description: string;
  date: string;
  paidById: string; // "me" or Friend ID
  splitWithIds: string[]; // Array of IDs including "me" if I'm sharing
  group?: string; // e.g. "Trip to Paris", "Monthly Expense"
}

export interface AIProcessedExpense {
  amount?: number;
  currency?: string;
  category?: Category;
  description?: string;
  splitFriendName?: string;
  group?: string;
}

export interface FinancialInsight {
  title: string;
  advice: string;
  severity: 'low' | 'medium' | 'high';
}
