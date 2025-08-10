import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { FinancialGoal } from '../../models/user.model';

@Component({
  selector: 'app-goal-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule
  ],
  templateUrl: './goal-dialog.html',
  styleUrl: './goal-dialog.css'
})
export class GoalDialogComponent {
  goalForm: FormGroup;
  categories = [
    { value: 'savings', label: 'Épargne', icon: 'account_balance' },
    { value: 'investment', label: 'Investissement', icon: 'trending_up' },
    { value: 'debt', label: 'Remboursement de dette', icon: 'credit_card' },
    { value: 'other', label: 'Autre', icon: 'flag' }
  ];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<GoalDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { goal?: FinancialGoal }
  ) {
    this.goalForm = this.fb.group({
      name: ['', Validators.required],
      targetAmount: ['', [Validators.required, Validators.min(0.01)]],
      currentAmount: [0, [Validators.required, Validators.min(0)]],
      category: ['', Validators.required],
      targetDate: [null]
    });

    if (data.goal) {
      this.goalForm.patchValue({
        name: data.goal.name,
        targetAmount: data.goal.targetAmount,
        currentAmount: data.goal.currentAmount,
        category: data.goal.category,
        targetDate: data.goal.targetDate ? new Date(data.goal.targetDate) : null
      });
    }
  }

  onSubmit(): void {
    if (this.goalForm.valid) {
      const goalData = {
        ...this.goalForm.value,
        targetDate: this.goalForm.value.targetDate
      };
      this.dialogRef.close(goalData);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  getErrorMessage(field: string): string {
    const control = this.goalForm.get(field);
    if (control?.hasError('required')) {
      return 'Ce champ est requis';
    }
    if (field === 'targetAmount' && control?.hasError('min')) {
      return 'Le montant cible doit être supérieur à 0';
    }
    if (field === 'currentAmount' && control?.hasError('min')) {
      return 'Le montant actuel ne peut pas être négatif';
    }
    return '';
  }
} 