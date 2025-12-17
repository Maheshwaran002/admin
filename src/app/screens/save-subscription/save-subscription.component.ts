import { Component, inject } from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { finalize } from 'rxjs';
import { AuthService } from '../../service/auth.service';
import { LoadingService } from '../../service/loading.service';
import { CommonModule } from '@angular/common';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-save-subscription',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatSnackBarModule,
    CommonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule,
  ],
  templateUrl: './save-subscription.component.html',
  styleUrl: './save-subscription.component.scss',
})
export class SaveSubscriptionComponent {
  private api = inject(AuthService);
  private loading = inject(LoadingService);
  private snackBar = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  subscriptionForm: FormGroup;
  showSubscriptionForm = false;

  openSubscriptionForm() {
    this.showSubscriptionForm = true;
  }

  closeDialog() {
    this.dialogRef.close();
  }
  constructor(private dialogRef: MatDialogRef<SaveSubscriptionComponent>) {
    this.subscriptionForm = this.fb.group({
      apiKey: ['', Validators.required],
      subsAmt: [
        '',
        [Validators.required, Validators.pattern(/^\d+(\.\d{1,2})?$/)],
      ],
      subsDate: ['', Validators.required],
      packType: ['', Validators.required],
      refNo: ['', Validators.required],
      subStatus: ['', Validators.required],
      expDate: ['', Validators.required],
    });
  }

  saveSubscription() {
    this.subscriptionForm.markAllAsTouched();
    if (this.subscriptionForm.invalid) {
      this.snackBar.open('Please fill all required fields correctly', '✖', {
        duration: 3000,
        panelClass: ['error-snackbar'],
      });
      return;
    }

    this.loading.show();
    const payload = this.subscriptionForm.value;
    this.api
      .manageAdminTasks('saveErpSubScription', payload)
      .pipe(finalize(() => this.loading.hide()))
      .subscribe({
        next: (res) => {
          const { code, message } = res;
          if (code === 200) {
            this.snackBar.open(
              message || 'Subscription saved successfully',
              '✖',
              {
                duration: 3000,
                panelClass: ['success-snackbar'],
              }
            );
          } else {
            this.snackBar.open(message || 'Failed to save subscription', '✖', {
              duration: 3000,
              panelClass: ['error-snackbar'],
            });
          }
        },
        error: (error) => {
          console.error('Save subscription failed:', error);
          this.snackBar.open('An error occurred while saving', '✖', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
        },
      });
  }
}
