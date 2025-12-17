import { Component, Inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-activation-dialog',
  templateUrl: './activation-dialog.component.html',
  styleUrls: ['./activation-dialog.component.scss'],
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    CommonModule,
  ],
})
export class ActivationDialogComponent {
  activationForm: FormGroup;

  constructor(
    public dialogRef: MatDialogRef<ActivationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder
  ) {
    this.activationForm = this.fb.group({
      totalAmt: ['', [Validators.required, Validators.min(1)]],
      custBankId: ['', Validators.required],
      paymentStatus: ['', Validators.required],
      debitTxnId: ['', Validators.required],
      debitUtr: ['', Validators.required],
      transMode: ['', Validators.required],
      expiryDate: ['', Validators.required],
    });
  }

  onSubmit() {
    if (this.activationForm.valid) {
      this.dialogRef.close(this.activationForm.value);
    } else {
      this.activationForm.markAllAsTouched();
    }
  }

  onCancel() {
    this.dialogRef.close();
  }
}
