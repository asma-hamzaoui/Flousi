import { Injectable } from '@angular/core';
import { Transaction, FinancialGoal, MonthlySummary, UserProfile } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class TestDataService {

  constructor() {}

  // Générer des transactions réalistes pour le mois en cours
  generateRealisticTransactions(userId: string): Transaction[] {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    
    const transactions: Transaction[] = [
      // Revenus
      {
        id: this.generateId(),
        userId,
        type: 'income',
        category: 'Salaire',
        amount: 3200,
        description: 'Salaire mensuel',
        date: new Date(currentYear, currentMonth, 1),
        createdAt: new Date()
      },
      {
        id: this.generateId(),
        userId,
        type: 'income',
        category: 'Freelance',
        amount: 450,
        description: 'Projet web freelance',
        date: new Date(currentYear, currentMonth, 15),
        createdAt: new Date()
      },
      
      // Dépenses - Logement
      {
        id: this.generateId(),
        userId,
        type: 'expense',
        category: 'Logement',
        amount: 850,
        description: 'Loyer appartement',
        date: new Date(currentYear, currentMonth, 5),
        createdAt: new Date()
      },
      {
        id: this.generateId(),
        userId,
        type: 'expense',
        category: 'Logement',
        amount: 120,
        description: 'Charges (électricité, eau, gaz)',
        date: new Date(currentYear, currentMonth, 10),
        createdAt: new Date()
      },
      
      // Dépenses - Alimentation
      {
        id: this.generateId(),
        userId,
        type: 'expense',
        category: 'Alimentation',
        amount: 180,
        description: 'Courses Carrefour',
        date: new Date(currentYear, currentMonth, 3),
        createdAt: new Date()
      },
      {
        id: this.generateId(),
        userId,
        type: 'expense',
        category: 'Alimentation',
        amount: 95,
        description: 'Courses Lidl',
        date: new Date(currentYear, currentMonth, 12),
        createdAt: new Date()
      },
      {
        id: this.generateId(),
        userId,
        type: 'expense',
        category: 'Alimentation',
        amount: 75,
        description: 'Restaurant avec amis',
        date: new Date(currentYear, currentMonth, 18),
        createdAt: new Date()
      },
      
      // Dépenses - Transports
      {
        id: this.generateId(),
        userId,
        type: 'expense',
        category: 'Transports',
        amount: 75,
        description: 'Pass Navigo mensuel',
        date: new Date(currentYear, currentMonth, 1),
        createdAt: new Date()
      },
      {
        id: this.generateId(),
        userId,
        type: 'expense',
        category: 'Transports',
        amount: 45,
        description: 'Essence voiture',
        date: new Date(currentYear, currentMonth, 8),
        createdAt: new Date()
      },
      
      // Dépenses - Loisirs
      {
        id: this.generateId(),
        userId,
        type: 'expense',
        category: 'Loisirs',
        amount: 120,
        description: 'Abonnement Netflix + Spotify',
        date: new Date(currentYear, currentMonth, 2),
        createdAt: new Date()
      },
      {
        id: this.generateId(),
        userId,
        type: 'expense',
        category: 'Loisirs',
        amount: 65,
        description: 'Cinéma + pop-corn',
        date: new Date(currentYear, currentMonth, 20),
        createdAt: new Date()
      },
      {
        id: this.generateId(),
        userId,
        type: 'expense',
        category: 'Loisirs',
        amount: 180,
        description: 'Week-end à la mer',
        date: new Date(currentYear, currentMonth, 25),
        createdAt: new Date()
      },
      
      // Dépenses - Santé
      {
        id: this.generateId(),
        userId,
        type: 'expense',
        category: 'Santé',
        amount: 25,
        description: 'Médecin généraliste',
        date: new Date(currentYear, currentMonth, 7),
        createdAt: new Date()
      },
      {
        id: this.generateId(),
        userId,
        type: 'expense',
        category: 'Santé',
        amount: 35,
        description: 'Pharmacie - médicaments',
        date: new Date(currentYear, currentMonth, 14),
        createdAt: new Date()
      },
      
      // Dépenses - Autres
      {
        id: this.generateId(),
        userId,
        type: 'expense',
        category: 'Autres',
        amount: 85,
        description: 'Vêtements H&M',
        date: new Date(currentYear, currentMonth, 9),
        createdAt: new Date()
      },
      {
        id: this.generateId(),
        userId,
        type: 'expense',
        category: 'Autres',
        amount: 45,
        description: 'Coiffeur',
        date: new Date(currentYear, currentMonth, 22),
        createdAt: new Date()
      }
    ];

    return transactions;
  }

  // Générer des objectifs financiers réalistes
  generateRealisticGoals(userId: string): FinancialGoal[] {
    return [
      {
        id: this.generateId(),
        userId,
        name: 'Fonds d\'urgence',
        targetAmount: 6000,
        currentAmount: 4200,
        category: 'savings',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: this.generateId(),
        userId,
        name: 'Voyage au Japon',
        targetAmount: 3500,
        currentAmount: 1800,
        category: 'savings',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: this.generateId(),
        userId,
        name: 'Achat voiture d\'occasion',
        targetAmount: 8000,
        currentAmount: 3200,
        category: 'savings',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: this.generateId(),
        userId,
        name: 'Réduire dépenses loisirs',
        targetAmount: 300,
        currentAmount: 365,
        category: 'other',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
  }

  // Calculer le résumé mensuel basé sur les transactions
  calculateMonthlySummary(userId: string, transactions: Transaction[]): MonthlySummary {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const savings = income - expenses;
    const savingsRate = income > 0 ? (savings / income) * 100 : 0;

    const expensesByCategory: { [category: string]: number } = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
      });

    return {
      userId,
      month: new Date().toISOString().substring(0, 7),
      totalIncome: income,
      totalExpenses: expenses,
      savings,
      savingsRate,
      expensesByCategory,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Générer un profil utilisateur réaliste
  generateRealisticProfile(userId: string): UserProfile {
    return {
      userId,
      monthlyIncome: 3200,
      currency: 'EUR',
      savingsGoal: 5000,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }
} 