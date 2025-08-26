import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { 
  Transaction, 
  FinancialGoal, 
  UserProfile, 
  MonthlySummary,
  ExpenseCategory,
  PersonalExpense,
  MoneyRequestNotification
} from '../models/user.model';
import { TestDataService } from './test-data';

@Injectable({
  providedIn: 'root'
})
export class FinanceService {

  constructor(private testDataService: TestDataService) {}

  // Gestion des dépenses personnelles
  addPersonalExpense(userId: string, expense: Omit<PersonalExpense, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Observable<PersonalExpense> {
    return new Observable(observer => {
      setTimeout(() => {
        const expenses = this.getStoredPersonalExpenses(userId);
        const newExpense: PersonalExpense = {
          id: this.generateId(),
          userId,
          ...expense,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        expenses.push(newExpense);
        localStorage.setItem(`personal_expenses_${userId}`, JSON.stringify(expenses));
        
        observer.next(newExpense);
        observer.complete();
      }, 500);
    });
  }

  getPersonalExpenses(userId: string): Observable<PersonalExpense[]> {
    return new Observable(observer => {
      setTimeout(() => {
        const expenses = this.getStoredPersonalExpenses(userId);
        observer.next(expenses);
        observer.complete();
      }, 300);
    });
  }

  getPersonalExpensesByMonth(userId: string, month: string): Observable<PersonalExpense[]> {
    return new Observable(observer => {
      setTimeout(() => {
        const expenses = this.getStoredPersonalExpenses(userId);
        const monthExpenses = expenses.filter(e => {
          const expenseMonth = new Date(e.date).toISOString().substring(0, 7);
          return expenseMonth === month;
        });
        observer.next(monthExpenses);
        observer.complete();
      }, 300);
    });
  }

  updatePersonalExpense(userId: string, expenseId: string, updates: Partial<PersonalExpense>): Observable<PersonalExpense> {
    return new Observable(observer => {
      setTimeout(() => {
        const expenses = this.getStoredPersonalExpenses(userId);
        const expenseIndex = expenses.findIndex(e => e.id === expenseId);
        
        if (expenseIndex === -1) {
          observer.error('Dépense non trouvée');
          return;
        }

        expenses[expenseIndex] = {
          ...expenses[expenseIndex],
          ...updates,
          updatedAt: new Date()
        };

        localStorage.setItem(`personal_expenses_${userId}`, JSON.stringify(expenses));
        observer.next(expenses[expenseIndex]);
        observer.complete();
      }, 500);
    });
  }

  deletePersonalExpense(userId: string, expenseId: string): Observable<void> {
    return new Observable(observer => {
      setTimeout(() => {
        const expenses = this.getStoredPersonalExpenses(userId);
        const filteredExpenses = expenses.filter(e => e.id !== expenseId);
        localStorage.setItem(`personal_expenses_${userId}`, JSON.stringify(filteredExpenses));
        observer.next();
        observer.complete();
      }, 500);
    });
  }

  getPersonalExpensesSummary(userId: string, month: string): Observable<{ [category: string]: number }> {
    return new Observable(observer => {
      setTimeout(() => {
        const expenses = this.getStoredPersonalExpenses(userId);
        const monthExpenses = expenses.filter(e => {
          const expenseMonth = new Date(e.date).toISOString().substring(0, 7);
          return expenseMonth === month;
        });

        const summary: { [category: string]: number } = {
          logement: 0,
          alimentation: 0,
          transports: 0,
          loisirs: 0,
          sante: 0,
          autres: 0
        };

        monthExpenses.forEach(expense => {
          summary[expense.category] += expense.amount;
        });

        observer.next(summary);
        observer.complete();
      }, 300);
    });
  }

  // Gestion des transactions
  addTransaction(userId: string, transaction: Omit<Transaction, 'id' | 'userId' | 'createdAt'>): Observable<Transaction> {
    return new Observable(observer => {
      setTimeout(() => {
        const transactions = this.getStoredTransactions(userId);
        const newTransaction: Transaction = {
          id: this.generateId(),
          userId,
          ...transaction,
          createdAt: new Date()
        };
        
        transactions.push(newTransaction);
        localStorage.setItem(`transactions_${userId}`, JSON.stringify(transactions));
        
        observer.next(newTransaction);
        observer.complete();
      }, 500);
    });
  }

  getTransactions(userId: string): Observable<Transaction[]> {
    return new Observable(observer => {
      setTimeout(() => {
        let transactions = this.getStoredTransactions(userId);
        
        // Si pas de transactions, générer des données de test réalistes
        if (transactions.length === 0) {
          transactions = this.testDataService.generateRealisticTransactions(userId);
          localStorage.setItem(`transactions_${userId}`, JSON.stringify(transactions));
        }
        
        observer.next(transactions);
        observer.complete();
      }, 300);
    });
  }

  getTransactionsByMonth(userId: string, month: string): Observable<Transaction[]> {
    return new Observable(observer => {
      setTimeout(() => {
        const transactions = this.getStoredTransactions(userId);
        const monthTransactions = transactions.filter(t => {
          const transactionMonth = new Date(t.date).toISOString().substring(0, 7);
          return transactionMonth === month;
        });
        observer.next(monthTransactions);
        observer.complete();
      }, 300);
    });
  }

  // Gestion des objectifs financiers
  addGoal(userId: string, goal: Omit<FinancialGoal, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Observable<FinancialGoal> {
    return new Observable(observer => {
      setTimeout(() => {
        const goals = this.getStoredGoals(userId);
        const newGoal: FinancialGoal = {
          id: this.generateId(),
          userId,
          ...goal,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        goals.push(newGoal);
        localStorage.setItem(`goals_${userId}`, JSON.stringify(goals));
        
        observer.next(newGoal);
        observer.complete();
      }, 500);
    });
  }

  getGoals(userId: string): Observable<FinancialGoal[]> {
    return new Observable(observer => {
      setTimeout(() => {
        let goals = this.getStoredGoals(userId);
        
        // Si pas d'objectifs, générer des données de test réalistes
        if (goals.length === 0) {
          goals = this.testDataService.generateRealisticGoals(userId);
          localStorage.setItem(`goals_${userId}`, JSON.stringify(goals));
        }
        
        observer.next(goals);
        observer.complete();
      }, 300);
    });
  }

  updateGoal(userId: string, goalId: string, updates: Partial<FinancialGoal>): Observable<FinancialGoal> {
    return new Observable(observer => {
      setTimeout(() => {
        const goals = this.getStoredGoals(userId);
        const goalIndex = goals.findIndex(g => g.id === goalId);
        
        if (goalIndex === -1) {
          observer.error('Objectif non trouvé');
          return;
        }

        goals[goalIndex] = {
          ...goals[goalIndex],
          ...updates,
          updatedAt: new Date()
        };

        localStorage.setItem(`goals_${userId}`, JSON.stringify(goals));
        observer.next(goals[goalIndex]);
        observer.complete();
      }, 500);
    });
  }

  deleteGoal(userId: string, goalId: string): Observable<void> {
    return new Observable(observer => {
      setTimeout(() => {
        const goals = this.getStoredGoals(userId);
        const filteredGoals = goals.filter(g => g.id !== goalId);
        localStorage.setItem(`goals_${userId}`, JSON.stringify(filteredGoals));
        observer.next();
        observer.complete();
      }, 500);
    });
  }

  // Gestion du profil utilisateur
  saveUserProfile(userId: string, profile: Omit<UserProfile, 'userId' | 'createdAt' | 'updatedAt'>): Observable<UserProfile> {
    return new Observable(observer => {
      setTimeout(() => {
        const userProfile: UserProfile = {
          userId,
          ...profile,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        localStorage.setItem(`profile_${userId}`, JSON.stringify(userProfile));
        observer.next(userProfile);
        observer.complete();
      }, 500);
    });
  }

  getUserProfile(userId: string): Observable<UserProfile | null> {
    return new Observable(observer => {
      setTimeout(() => {
        const stored = localStorage.getItem(`profile_${userId}`);
        let profile = stored ? JSON.parse(stored) : null;
        
        // Si pas de profil, générer un profil de test réaliste
        if (!profile) {
          profile = this.testDataService.generateRealisticProfile(userId);
          localStorage.setItem(`profile_${userId}`, JSON.stringify(profile));
        }
        
        observer.next(profile);
        observer.complete();
      }, 300);
    });
  }

  // Calculs et résumés
  getMonthlySummary(userId: string, month: string): Observable<MonthlySummary> {
    return new Observable(observer => {
      setTimeout(() => {
        const transactions = this.getStoredTransactions(userId);
        const monthTransactions = transactions.filter(t => {
          const transactionMonth = new Date(t.date).toISOString().substring(0, 7);
          return transactionMonth === month;
        });

        // Si pas de transactions pour ce mois, utiliser les données de test
        if (monthTransactions.length === 0) {
          const allTransactions = this.getStoredTransactions(userId);
          if (allTransactions.length === 0) {
            // Générer des transactions de test
            const testTransactions = this.testDataService.generateRealisticTransactions(userId);
            localStorage.setItem(`transactions_${userId}`, JSON.stringify(testTransactions));
            
            // Calculer le résumé avec les transactions de test
            const summary = this.testDataService.calculateMonthlySummary(userId, testTransactions);
            observer.next(summary);
            observer.complete();
            return;
          }
        }

        const income = monthTransactions
          .filter(t => t.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0);

        const expenses = monthTransactions
          .filter(t => t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0);

        const savings = income - expenses;
        const savingsRate = income > 0 ? (savings / income) * 100 : 0;

        const expensesByCategory: { [category: string]: number } = {};
        monthTransactions
          .filter(t => t.type === 'expense')
          .forEach(t => {
            expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
          });

        const summary: MonthlySummary = {
          userId,
          month,
          totalIncome: income,
          totalExpenses: expenses,
          savings,
          savingsRate,
          expensesByCategory,
          createdAt: new Date(),
          updatedAt: new Date()
        };

        observer.next(summary);
        observer.complete();
      }, 500);
    });
  }

  // Catégories de dépenses prédéfinies
  getExpenseCategories(): ExpenseCategory[] {
    return [
      { id: '1', name: 'Alimentation', color: '#FF6384', icon: 'restaurant' },
      { id: '2', name: 'Logement', color: '#36A2EB', icon: 'home' },
      { id: '3', name: 'Transports', color: '#FFCE56', icon: 'directions_car' },
      { id: '4', name: 'Loisirs', color: '#4BC0C0', icon: 'sports_esports' },
      { id: '5', name: 'Santé', color: '#9966FF', icon: 'local_hospital' },
      { id: '6', name: 'Autres', color: '#FF9F40', icon: 'more_horiz' }
    ];
  }

  // --- Gestion des transferts d'argent ---

  sendMoney(fromUserId: string, toEmail: string, amount: number, message?: string): Observable<{ success: boolean; message: string }> {
    return new Observable(observer => {
      setTimeout(() => {
        try {
          const users = JSON.parse(localStorage.getItem('users') || '[]');
          const toUser = users.find((u: any) => u.email === toEmail);
          
          if (!toUser) {
            observer.error('Aucun utilisateur avec cet email');
            return;
          }

          const fromUser = users.find((u: any) => u.id === fromUserId);
          
          if (!fromUser) {
            observer.error('Utilisateur expéditeur non trouvé');
            return;
          }

          // Créer une notification de demande d'argent au lieu d'un transfert direct
          const notifications = this.getStoredMoneyRequests(toUser.id);
          
          const newNotif: MoneyRequestNotification = {
            id: this.generateId(),
            fromUserId,
            toUserId: toUser.id,
            fromFirstName: fromUser.firstName,
            fromLastName: fromUser.lastName,
            amount,
            message,
            status: 'pending',
            createdAt: new Date(),
            updatedAt: new Date()
          };

          notifications.push(newNotif);
          localStorage.setItem(`money_requests_${toUser.id}`, JSON.stringify(notifications));

          observer.next({ 
            success: true, 
            message: `Demande d'envoi de ${amount}€ envoyée à ${toUser.firstName} ${toUser.lastName}. En attente de confirmation.` 
          });
          observer.complete();
        } catch (error) {
          observer.error('Erreur lors de l\'envoi de la demande');
        }
      }, 300);
    });
  }

  // --- Gestion des notifications de demande d'argent ---

  sendMoneyRequest(fromUserId: string, toEmail: string, amount: number, message?: string): Observable<MoneyRequestNotification> {
  return new Observable(observer => {
    setTimeout(() => {
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const toUser = users.find((u: any) => u.email === toEmail);
      
      if (!toUser) {
        observer.error('Aucun utilisateur avec cet email');
        return;
      }

      const fromUser = users.find((u: any) => u.id === fromUserId);
      const notifications = this.getStoredMoneyRequests(toUser.id);
      
      const newNotif: MoneyRequestNotification = {
        id: this.generateId(),
        fromUserId,
        toUserId: toUser.id,
        fromFirstName: fromUser?.firstName || '',
        fromLastName: fromUser?.lastName || '',
        amount,
        message,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      notifications.push(newNotif);
      localStorage.setItem(`money_requests_${toUser.id}`, JSON.stringify(notifications));
      observer.next(newNotif);
      observer.complete();
    }, 300);
  });
}

  getMoneyRequests(userId: string): Observable<MoneyRequestNotification[]> {
    return new Observable(observer => {
      setTimeout(() => {
        const notifications = this.getStoredMoneyRequests(userId);
        observer.next(notifications);
        observer.complete();
      }, 200);
    });
  }

  acceptMoneyRequest(userId: string, notifId: string): Observable<MoneyRequestNotification> {
  return new Observable(observer => {
    setTimeout(() => {
      try {
        // 1. Mettre à jour le statut de la notification
        const notifications = this.getStoredMoneyRequests(userId);
        const notifIndex = notifications.findIndex(n => n.id === notifId);
        
        if (notifIndex === -1) {
          observer.error('Notification non trouvée');
          return;
        }

        // Create an updated copy of the notification
        const updatedNotif: MoneyRequestNotification = {
          ...notifications[notifIndex],
          status: 'accepted',
          updatedAt: new Date()
        };

        notifications[notifIndex] = updatedNotif;
        
        // 2. Récupérer les profils complets des utilisateurs
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const toUser = users.find((u: any) => u.id === userId);
        const fromUser = users.find((u: any) => u.id === updatedNotif.fromUserId);

        if (!toUser || !fromUser) {
          observer.error('Utilisateurs non trouvés');
          return;
        }

        // 3. Créer la transaction pour le destinataire (revenu)
        const recipientTransactions = this.getStoredTransactions(userId);
        const recipientTransaction: Transaction = {
          id: this.generateId(),
          userId,
          type: 'income',
          category: 'transfer',
          amount: updatedNotif.amount,
          description: `Transfert reçu de ${fromUser.firstName} ${fromUser.lastName}`,
          date: new Date(),
          createdAt: new Date()
        };
        recipientTransactions.push(recipientTransaction);
        localStorage.setItem(`transactions_${userId}`, JSON.stringify(recipientTransactions));

        // 4. Créer la transaction pour l'expéditeur (dépense)
        const senderTransactions = this.getStoredTransactions(updatedNotif.fromUserId);
        const senderTransaction: Transaction = {
          id: this.generateId(),
          userId: updatedNotif.fromUserId,
          type: 'expense',
          category: 'transfer',
          amount: updatedNotif.amount,
          description: `Transfert envoyé à ${toUser.firstName} ${toUser.lastName}`,
          date: new Date(),
          createdAt: new Date()
        };
        senderTransactions.push(senderTransaction);
        localStorage.setItem(`transactions_${updatedNotif.fromUserId}`, JSON.stringify(senderTransactions));

        // 5. Ajouter la dépense personnelle pour l'expéditeur (pour les catégories)
        const senderExpenses = this.getStoredPersonalExpenses(updatedNotif.fromUserId);
        const senderPersonalExpense: PersonalExpense = {
          id: this.generateId(),
          userId: updatedNotif.fromUserId,
          category: 'autres',
          amount: updatedNotif.amount,
          description: `Transfert envoyé à ${toUser.firstName} ${toUser.lastName}`,
          date: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        };
        senderExpenses.push(senderPersonalExpense);
        localStorage.setItem(`personal_expenses_${updatedNotif.fromUserId}`, JSON.stringify(senderExpenses));

        // 6. Sauvegarder la notification mise à jour
        localStorage.setItem(`money_requests_${userId}`, JSON.stringify(notifications));

        observer.next(updatedNotif);
        observer.complete();
      } catch (error) {
        observer.error('Erreur lors du traitement de la demande');
      }
    }, 300);
  });
}

  declineMoneyRequest(userId: string, notifId: string): Observable<MoneyRequestNotification> {
  return new Observable(observer => {
    setTimeout(() => {
      const notifications = this.getStoredMoneyRequests(userId);
      const notifIndex = notifications.findIndex(n => n.id === notifId);
      
      if (notifIndex === -1) {
        observer.error('Notification non trouvée');
        return;
      }

      const updatedNotif: MoneyRequestNotification = {
        ...notifications[notifIndex],
        status: 'declined',
        updatedAt: new Date()
      };

      notifications[notifIndex] = updatedNotif;
      localStorage.setItem(`money_requests_${userId}`, JSON.stringify(notifications));
      observer.next(updatedNotif);
      observer.complete();
    }, 300);
  });
}

  // Méthodes privées pour la gestion du localStorage
  private getStoredTransactions(userId: string): Transaction[] {
    const stored = localStorage.getItem(`transactions_${userId}`);
    return stored ? JSON.parse(stored) : [];
  }

  private getStoredGoals(userId: string): FinancialGoal[] {
    const stored = localStorage.getItem(`goals_${userId}`);
    return stored ? JSON.parse(stored) : [];
  }


  private getStoredPersonalExpenses(userId: string): PersonalExpense[] {
    const stored = localStorage.getItem(`personal_expenses_${userId}`);
    return stored ? JSON.parse(stored) : [];
  }

  private getStoredMoneyRequests(userId: string): MoneyRequestNotification[] {
    const stored = localStorage.getItem(`money_requests_${userId}`);
    return stored ? JSON.parse(stored) : [];
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}