import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTableModule } from '@angular/material/table';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';
import { DoughnutController, ArcElement, Tooltip, Legend } from 'chart.js';
import { LineController, LineElement, PointElement, LinearScale, CategoryScale } from 'chart.js';
import { AuthService } from '../services/auth';
import { FinanceService } from '../services/finance';
import { User, Transaction, FinancialGoal, MonthlySummary, UserProfile, PersonalExpense, MoneyRequestNotification } from '../models/user.model';
import { ProfileDialogComponent } from './profile-dialog/profile-dialog';
import { ExpenseDialogComponent } from './expense-dialog/expense-dialog';
import { GoalDialogComponent } from './goal-dialog/goal-dialog';

// Enregistrer les contrôleurs Chart.js
import { Chart } from 'chart.js';
Chart.register(DoughnutController, ArcElement, Tooltip, Legend);
Chart.register(LineController, LineElement, PointElement, LinearScale, CategoryScale);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatToolbarModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatDividerModule,
    MatSnackBarModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule,
    MatTooltipModule,
    MatTableModule,
    MatMenuModule,
    MatBadgeModule, // Ajouté pour matBadge
    BaseChartDirective
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit, OnDestroy {
  currentUser: User | null = null;
  monthlySummary: MonthlySummary | null = null;
  goals: FinancialGoal[] = [];
  userProfile: UserProfile | null = null;
  personalExpenses: PersonalExpense[] = [];
  isLoading = true;
  isSavingBudget = false;
  moneyRequests: MoneyRequestNotification[] = [];
  showTransferDialog = false;
  transferForm: FormGroup;
  isSendingTransfer = false;

  // Formulaire de budget
  budgetForm: FormGroup;

  // Graphiques
  expensesChartData: ChartData<'doughnut'> = {
    labels: [],
    datasets: [{
      data: [],
      backgroundColor: [],
      borderWidth: 2,
      borderColor: '#fff'
    }]
  };

  monthlyChartData: ChartData<'line'> = {
    labels: [],
    datasets: []
  };

  expensesChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          usePointStyle: true
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.parsed;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: €${value} (${percentage}%)`;
          }
        }
      }
    }
  };

  monthlyChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true
        }
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        callbacks: {
          label: function(context) {
            return `${context.dataset.label}: €${context.parsed.y}`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return '€' + value;
          }
        }
      }
    },
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false
    }
  };

  private destroy$ = new Subject<void>();

  constructor(
    private authService: AuthService,
    private financeService: FinanceService,
    private router: Router,
    private snackBar: MatSnackBar,
    private fb: FormBuilder,
    private dialog: MatDialog
  ) {
    this.budgetForm = this.fb.group({
      monthlyIncome: [0, [Validators.required, Validators.min(0)]],
      savingsGoal: [0, [Validators.required, Validators.min(0)]]
    });
    this.transferForm = this.fb.group({
      toEmail: ['', [Validators.required, Validators.email]],
      amount: [0, [Validators.required, Validators.min(1)]],
      message: ['']
    });
  }

  ngOnInit(): void {
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.currentUser = user;
        if (user) {
          this.loadUserData();
          this.loadMoneyRequests();
        } else {
          this.router.navigate(['/login']);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadUserData(): void {
    if (!this.currentUser) return;

    const currentMonth = new Date().toISOString().substring(0, 7);

    // Charger le profil utilisateur
    this.financeService.getUserProfile(this.currentUser.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (profile) => {
          this.userProfile = profile;
          if (profile) {
            this.budgetForm.patchValue({
              monthlyIncome: profile.monthlyIncome,
              savingsGoal: profile.savingsGoal
            });
          }
        },
        error: (error) => {
          console.error('Erreur lors du chargement du profil:', error);
        }
      });

    // Charger les transactions pour inclure les revenus
    if (this.currentUser) {
      this.financeService.getTransactions(this.currentUser.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (transactions) => {
            // Charger les dépenses personnelles après les transactions
            if (this.currentUser) {
              this.financeService.getPersonalExpenses(this.currentUser.id)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: (expenses) => {
                    this.personalExpenses = expenses;
                    // Mettre à jour le résumé mensuel avec les dépenses et transactions
                    this.updateMonthlySummaryWithTransactions(expenses, transactions, currentMonth);
                    this.updateMonthlyChart();
                  },
                  error: (error) => {
                    console.error('Erreur lors du chargement des dépenses personnelles:', error);
                    this.loadDefaultData();
                  }
                });
            }
          },
          error: (error) => {
            console.error('Erreur lors du chargement des transactions:', error);
            // Fallback: charger seulement les dépenses personnelles
            if (this.currentUser) {
              this.financeService.getPersonalExpenses(this.currentUser.id)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                  next: (expenses) => {
                    this.personalExpenses = expenses;
                    this.updateMonthlySummaryWithPersonalExpenses(expenses, currentMonth);
                    this.updateMonthlyChart();
                  },
                  error: (error) => {
                    console.error('Erreur lors du chargement des dépenses personnelles:', error);
                    this.loadDefaultData();
                  }
                });
            }
          }
        });
    }

    // Charger les objectifs
    if (this.currentUser) {
      this.financeService.getGoals(this.currentUser.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (goals) => {
            this.goals = goals;
          },
          error: (error) => {
            console.error('Erreur lors du chargement des objectifs:', error);
            this.createDefaultGoals();
          }
        });
    }

    this.isLoading = false;
  }

  private updateMonthlySummaryWithTransactions(expenses: PersonalExpense[], transactions: Transaction[], month: string): void {
    // Calculer le total des dépenses personnelles pour le mois
    const monthExpenses = expenses.filter(e => {
      const expenseMonth = new Date(e.date).toISOString().substring(0, 7);
      return expenseMonth === month;
    });

    const totalPersonalExpenses = monthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    
    // Calculer les revenus supplémentaires des transactions pour le mois
    const monthTransactions = transactions.filter(t => {
      const transactionMonth = new Date(t.date).toISOString().substring(0, 7);
      return transactionMonth === month;
    });

    const additionalIncome = monthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, transaction) => sum + transaction.amount, 0);

    const additionalExpenses = monthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, transaction) => sum + transaction.amount, 0);
    
    // Calculer la répartition par catégorie
    const expensesByCategory: { [category: string]: number } = {
      'Logement': 0,
      'Alimentation': 0,
      'Transports': 0,
      'Loisirs': 0,
      'Santé': 0,
      'Autres': 0
    };

    monthExpenses.forEach(expense => {
      const categoryLabel = this.getCategoryLabel(expense.category);
      expensesByCategory[categoryLabel] += expense.amount;
    });

    // Créer ou mettre à jour le résumé mensuel
    const baseMonthlyIncome = this.userProfile?.monthlyIncome || 3500;
    const totalIncome = baseMonthlyIncome + additionalIncome;
    // Pour éviter le double comptage, on utilise seulement les dépenses personnelles
    // Les transactions de transfert sont déjà incluses dans les dépenses personnelles
    const totalExpenses = totalPersonalExpenses;
    const savings = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? (savings / totalIncome) * 100 : 0;

    this.monthlySummary = {
      userId: this.currentUser!.id,
      month: month,
      totalIncome: totalIncome,
      totalExpenses: totalExpenses,
      savings: savings,
      savingsRate: savingsRate,
      expensesByCategory: expensesByCategory,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.updateExpensesChart(this.monthlySummary);
  }

  private updateMonthlySummaryWithPersonalExpenses(expenses: PersonalExpense[], month: string): void {
    // Calculer le total des dépenses personnelles pour le mois
    const monthExpenses = expenses.filter(e => {
      const expenseMonth = new Date(e.date).toISOString().substring(0, 7);
      return expenseMonth === month;
    });

    const totalPersonalExpenses = monthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    
    // Calculer la répartition par catégorie
    const expensesByCategory: { [category: string]: number } = {
      'Logement': 0,
      'Alimentation': 0,
      'Transports': 0,
      'Loisirs': 0,
      'Santé': 0,
      'Autres': 0
    };

    monthExpenses.forEach(expense => {
      const categoryLabel = this.getCategoryLabel(expense.category);
      expensesByCategory[categoryLabel] += expense.amount;
    });

    // Créer ou mettre à jour le résumé mensuel
    const monthlyIncome = this.userProfile?.monthlyIncome || 3500;
    const savings = monthlyIncome - totalPersonalExpenses;
    const savingsRate = monthlyIncome > 0 ? (savings / monthlyIncome) * 100 : 0;

    this.monthlySummary = {
      userId: this.currentUser!.id,
      month: month,
      totalIncome: monthlyIncome,
      totalExpenses: totalPersonalExpenses,
      savings: savings,
      savingsRate: savingsRate,
      expensesByCategory: expensesByCategory,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.updateExpensesChart(this.monthlySummary);
  }

  private loadDefaultData(): void {
    this.createDefaultSummary();
    this.createDefaultGoals();
  }

  saveBudget(): void {
    if (this.budgetForm.valid && this.currentUser) {
      this.isSavingBudget = true;
      const { monthlyIncome, savingsGoal } = this.budgetForm.value;

      this.financeService.saveUserProfile(this.currentUser.id, {
        monthlyIncome,
        savingsGoal,
        currency: 'EUR'
      }).subscribe({
        next: (profile) => {
          this.userProfile = profile;
          this.isSavingBudget = false;
          this.snackBar.open('Budget sauvegardé avec succès !', 'Fermer', {
            duration: 3000,
            horizontalPosition: 'center',
            verticalPosition: 'top'
          });
        },
        error: (error) => {
          this.isSavingBudget = false;
          this.snackBar.open('Erreur lors de la sauvegarde du budget', 'Fermer', {
            duration: 5000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
            panelClass: ['error-snackbar']
          });
        }
      });
    }
  }

  openProfileDialog(): void {
    if (!this.currentUser) return;

    const dialogRef = this.dialog.open(ProfileDialogComponent, {
      width: '500px',
      data: { user: this.currentUser }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.currentUser = result;
        this.snackBar.open('Profil mis à jour avec succès !', 'Fermer', {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top'
        });
      }
    });
  }

  openTransactionDialog(): void {
    // TODO: Implémenter le dialogue d'ajout de transaction
    this.snackBar.open('Fonctionnalité en cours de développement', 'Fermer', {
      duration: 3000
    });
  }

  openGoalDialog(goal?: FinancialGoal): void {
    const dialogRef = this.dialog.open(GoalDialogComponent, {
      width: '500px',
      data: { goal }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && this.currentUser) {
        if (goal) {
          // Modifier un objectif existant
          this.financeService.updateGoal(this.currentUser.id, goal.id, result)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
              next: (updatedGoal) => {
                const index = this.goals.findIndex(g => g.id === goal.id);
                if (index !== -1) {
                  this.goals[index] = updatedGoal;
                }
                this.snackBar.open('Objectif modifié avec succès', 'Fermer', { duration: 3000 });
              },
              error: (error) => {
                this.snackBar.open('Erreur lors de la modification de l\'objectif', 'Fermer', { duration: 3000 });
              }
            });
        } else {
          // Ajouter un nouvel objectif
          this.financeService.addGoal(this.currentUser.id, result)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
              next: (newGoal) => {
                this.goals.push(newGoal);
                this.snackBar.open('Objectif ajouté avec succès', 'Fermer', { duration: 3000 });
              },
              error: (error) => {
                this.snackBar.open('Erreur lors de l\'ajout de l\'objectif', 'Fermer', { duration: 3000 });
              }
            });
        }
      }
    });
  }

  openExpenseDialog(expense?: PersonalExpense): void {
    const dialogRef = this.dialog.open(ExpenseDialogComponent, {
      width: '500px',
      data: { expense }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && this.currentUser) {
        if (expense) {
          // Modifier une dépense existante
          this.financeService.updatePersonalExpense(this.currentUser.id, expense.id, result)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
              next: (updatedExpense) => {
                const index = this.personalExpenses.findIndex(e => e.id === expense.id);
                if (index !== -1) {
                  this.personalExpenses[index] = updatedExpense;
                }
                // Mettre à jour le résumé mensuel
                this.updateMonthlySummaryWithPersonalExpenses(this.personalExpenses, new Date().toISOString().substring(0, 7));
                this.snackBar.open('Dépense modifiée avec succès', 'Fermer', { duration: 3000 });
              },
              error: (error) => {
                this.snackBar.open('Erreur lors de la modification de la dépense', 'Fermer', { duration: 3000 });
              }
            });
        } else {
          // Ajouter une nouvelle dépense
          this.financeService.addPersonalExpense(this.currentUser.id, result)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
              next: (newExpense) => {
                this.personalExpenses.push(newExpense);
                // Mettre à jour le résumé mensuel
                this.updateMonthlySummaryWithPersonalExpenses(this.personalExpenses, new Date().toISOString().substring(0, 7));
                this.snackBar.open('Dépense ajoutée avec succès', 'Fermer', { duration: 3000 });
              },
              error: (error) => {
                this.snackBar.open('Erreur lors de l\'ajout de la dépense', 'Fermer', { duration: 3000 });
              }
            });
        }
      }
    });
  }

  deleteExpense(expense: PersonalExpense): void {
    if (this.currentUser) {
      this.financeService.deletePersonalExpense(this.currentUser.id, expense.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.personalExpenses = this.personalExpenses.filter(e => e.id !== expense.id);
            // Mettre à jour le résumé mensuel
            this.updateMonthlySummaryWithPersonalExpenses(this.personalExpenses, new Date().toISOString().substring(0, 7));
            this.snackBar.open('Dépense supprimée avec succès', 'Fermer', { duration: 3000 });
          },
          error: (error) => {
            this.snackBar.open('Erreur lors de la suppression de la dépense', 'Fermer', { duration: 3000 });
          }
        });
    }
  }

  getCategoryLabel(category: string): string {
    const labels: { [key: string]: string } = {
      'logement': 'Logement',
      'alimentation': 'Alimentation',
      'transports': 'Transports',
      'loisirs': 'Loisirs',
      'sante': 'Santé',
      'autres': 'Autres'
    };
    return labels[category] || category;
  }

  getCategoryIcon(category: string): string {
    const icons: { [key: string]: string } = {
      'logement': 'home',
      'alimentation': 'restaurant',
      'transports': 'directions_car',
      'loisirs': 'sports_esports',
      'sante': 'local_hospital',
      'autres': 'more_horiz'
    };
    return icons[category] || 'attach_money';
  }

  getCategoryColor(category: string): string {
    const colors: { [key: string]: string } = {
      'logement': '#FF6B6B',
      'alimentation': '#4ECDC4',
      'transports': '#45B7D1',
      'loisirs': '#96CEB4',
      'sante': '#FFEAA7',
      'autres': '#DDA0DD'
    };
    return colors[category] || '#CCCCCC';
  }

  deleteGoal(goal: FinancialGoal): void {
    if (this.currentUser) {
      this.financeService.deleteGoal(this.currentUser.id, goal.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.goals = this.goals.filter(g => g.id !== goal.id);
            this.snackBar.open('Objectif supprimé avec succès', 'Fermer', { duration: 3000 });
          },
          error: (error) => {
            this.snackBar.open('Erreur lors de la suppression de l\'objectif', 'Fermer', { duration: 3000 });
          }
        });
    }
  }


  private createDefaultSummary(): void {
    this.monthlySummary = {
      userId: this.currentUser!.id,
      month: new Date().toISOString().substring(0, 7),
      totalIncome: 3500,
      totalExpenses: 2800,
      savings: 700,
      savingsRate: 20,
      expensesByCategory: {
        'Alimentation': 450,
        'Logement': 1200,
        'Transports': 300,
        'Loisirs': 400,
        'Santé': 150,
        'Autres': 300
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.updateExpensesChart(this.monthlySummary);
  }

  private createDefaultGoals(): void {
    this.goals = [
      {
        id: '1',
        userId: this.currentUser!.id,
        name: 'Économiser pour un voyage',
        targetAmount: 5000,
        currentAmount: 3200,
        category: 'savings',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: '2',
        userId: this.currentUser!.id,
        name: 'Réduire les dépenses loisirs',
        targetAmount: 400,
        currentAmount: 300,
        category: 'other',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: '3',
        userId: this.currentUser!.id,
        name: 'Créer un fonds d\'urgence',
        targetAmount: 3000,
        currentAmount: 3500,
        category: 'savings',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
  }

  private updateExpensesChart(summary: MonthlySummary): void {
    const categories = Object.keys(summary.expensesByCategory);
    const amounts = Object.values(summary.expensesByCategory);
    const colors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'];

    this.expensesChartData = {
      labels: categories,
      datasets: [{
        data: amounts,
        backgroundColor: colors.slice(0, categories.length),
        borderWidth: 2,
        borderColor: '#fff'
      }]
    };
  }

  private updateMonthlyChart(): void {
    if (!this.currentUser) return;

    // Récupérer toutes les dépenses personnelles de l'utilisateur
    this.financeService.getPersonalExpenses(this.currentUser.id).subscribe(expenses => {
      // Grouper par mois
      const grouped: { [month: string]: { income: number, expenses: number } } = {};

      expenses.forEach(exp => {
        const month = new Date(exp.date).toISOString().substring(0, 7);
        if (!grouped[month]) grouped[month] = { income: 0, expenses: 0 };
        grouped[month].expenses += exp.amount;
      });

      // Si vous avez des transactions de type 'income', ajoutez-les ici
      // this.financeService.getTransactions(this.currentUser.id).subscribe(transactions => { ... });

      // Générer les labels et datasets
      const months = Object.keys(grouped).sort();
      const expensesData = months.map(m => grouped[m].expenses);
      // Si vous avez les revenus, remplissez incomeData, sinon mettez le revenu mensuel fixe
      const incomeData = months.map(m => this.userProfile?.monthlyIncome || 0);

      this.monthlyChartData = {
        labels: months,
        datasets: [
          {
            label: 'Revenus',
            data: incomeData,
            borderColor: '#4caf50',
            backgroundColor: 'rgba(76,175,80,0.1)',
            fill: false,
            tension: 0.3
          },
          {
            label: 'Dépenses',
            data: expensesData,
            borderColor: '#f44336',
            backgroundColor: 'rgba(244,67,54,0.1)',
            fill: false,
            tension: 0.3
          }
        ]
      };
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
    this.snackBar.open('Vous avez été déconnecté', 'Fermer', {
      duration: 3000
    });
  }

  getGoalProgress(goal: FinancialGoal): number {
    return (goal.currentAmount / goal.targetAmount) * 100;
  }

  getGoalStatus(goal: FinancialGoal): string {
    const progress = this.getGoalProgress(goal);
    if (progress >= 100) return 'completed';
    if (progress >= 75) return 'good';
    if (progress >= 50) return 'average';
    return 'low';
  }


  openTransferDialog(): void {
    this.showTransferDialog = true;
    this.transferForm.reset();
  }

  closeTransferDialog(): void {
    this.showTransferDialog = false;
  }

  sendMoney(): void {
    if (!this.currentUser || this.transferForm.invalid) return;
    this.isSendingTransfer = true;
    const { toEmail, amount, message } = this.transferForm.value;
    this.financeService.sendMoney(this.currentUser.id, toEmail, amount, message)
      .subscribe({
        next: (result) => {
          this.isSendingTransfer = false;
          this.showTransferDialog = false;
          this.snackBar.open(result.message, 'Fermer', { duration: 3000 });
          // Recharger les données pour mettre à jour les dépenses et revenus
          this.loadUserData();
        },
        error: (error) => {
          this.isSendingTransfer = false;
          this.snackBar.open('Erreur lors de l\'envoi: ' + (error.message || 'Erreur inconnue'), 'Fermer', { duration: 3000 });
        }
      });
  }

  loadMoneyRequests(): void {
    if (!this.currentUser) return;
    this.financeService.getMoneyRequests(this.currentUser.id)
      .subscribe(requests => {
        this.moneyRequests = requests.filter(r => r.status === 'pending');
      });
  }

  acceptMoney(notif: MoneyRequestNotification): void {
    if (!this.currentUser) return;
    this.financeService.acceptMoneyRequest(this.currentUser.id, notif.id)
      .subscribe({
        next: () => {
          this.snackBar.open('Argent accepté ! Les dépenses et revenus ont été mis à jour.', 'Fermer', { duration: 3000 });
          this.loadMoneyRequests();
          this.loadUserData(); // Recharge les transactions, dépenses personnelles et le résumé
        },
        error: (error) => {
          this.snackBar.open('Erreur lors de l\'acceptation: ' + (error.message || 'Erreur inconnue'), 'Fermer', { duration: 3000 });
        }
      });
  }

  declineMoney(notif: MoneyRequestNotification): void {
    if (!this.currentUser) return;
    this.financeService.declineMoneyRequest(this.currentUser.id, notif.id)
      .subscribe({
        next: () => {
          this.snackBar.open('Demande refusée.', 'Fermer', { duration: 3000 });
          this.loadMoneyRequests();
        },
        error: () => {
          this.snackBar.open('Erreur lors du refus', 'Fermer', { duration: 3000 });
        }
      });
  }
}