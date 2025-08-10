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
import { PersonalExpense } from '../../models/user.model';

@Component({
  selector: 'app-expense-dialog',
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
  templateUrl: './expense-dialog.html',
  styleUrl: './expense-dialog.css'
})
export class ExpenseDialogComponent {
  expenseForm: FormGroup;
  categories = [
    { value: 'logement', label: 'Logement', icon: 'home' },
    { value: 'alimentation', label: 'Alimentation', icon: 'restaurant' },
    { value: 'transports', label: 'Transports', icon: 'directions_car' },
    { value: 'loisirs', label: 'Loisirs', icon: 'sports_esports' },
    { value: 'sante', label: 'Santé', icon: 'local_hospital' },
    { value: 'autres', label: 'Autres', icon: 'more_horiz' }
  ];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<ExpenseDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { expense?: PersonalExpense }
  ) {
    this.expenseForm = this.fb.group({
      category: ['', Validators.required],
      amount: ['', [Validators.required, Validators.min(0.01)]],
      description: ['', Validators.required],
      date: [new Date(), Validators.required]
    });

    if (data.expense) {
      this.expenseForm.patchValue({
        category: data.expense.category,
        amount: data.expense.amount,
        description: data.expense.description,
        date: new Date(data.expense.date)
      });
    }
  }

  onSubmit(): void {
    if (this.expenseForm.valid) {
      const expenseData = {
        ...this.expenseForm.value,
        date: this.expenseForm.value.date
      };
      this.dialogRef.close(expenseData);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  getErrorMessage(field: string): string {
    const control = this.expenseForm.get(field);
    if (control?.hasError('required')) {
      return 'Ce champ est requis';
    }
    if (field === 'amount' && control?.hasError('min')) {
      return 'Le montant doit être supérieur à 0';
    }
    return '';
  }
} 