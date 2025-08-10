export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile {
  userId: string;
  monthlyIncome: number;
  currency: string;
  savingsGoal: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string;
  date: Date;
  createdAt: Date;
}

// Nouvelle interface pour les dépenses personnelles
export interface PersonalExpense {
  id: string;
  userId: string;
  category: 'logement' | 'alimentation' | 'transports' | 'loisirs' | 'sante' | 'autres';
  amount: number;
  description: string;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface FinancialGoal {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate?: Date;
  category: 'savings' | 'investment' | 'debt' | 'other';
  createdAt: Date;
  updatedAt: Date;
}

export interface ExpenseCategory {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface MonthlySummary {
  userId: string;
  month: string; // Format: "2024-01"
  totalIncome: number;
  totalExpenses: number;
  savings: number;
  savingsRate: number;
  expensesByCategory: { [category: string]: number };
  createdAt: Date;
  updatedAt: Date;
}

// Notification de demande d'argent
export interface MoneyRequestNotification {
  id: string;
  fromUserId: string;
  toUserId: string;
  fromFirstName: string;
  fromLastName: string;
  amount: number;
  message?: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: Date;
  updatedAt?: Date;
}