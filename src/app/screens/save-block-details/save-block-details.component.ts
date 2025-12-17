import { Component, inject, Inject } from '@angular/core';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule, NgForm } from '@angular/forms'; // Import NgForm for form reference
import { CommonModule } from '@angular/common';
import { AuthService } from '../../service/auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { moduleName } from '../../static/info';
import { CredentialsService } from '../../service/credentials.service';
const { saveBlockBank, saveBlockPan, saveBlockGst } = moduleName;

@Component({
  selector: 'app-save-block-details',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    FormsModule,
    MatDialogModule,
  ],
  templateUrl: './save-block-details.component.html',
  styleUrls: ['./save-block-details.component.scss'],
})
export class SaveBlockDetailsComponent {
  bankDetails = { accNo: '', bankName: '', remarks: '' };
  panDetails = { panNo: '', remarks: '' };
  gstDetails = { gstNo: '', remarks: '' };

  // Updated Regex patterns
  panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  remarksRegex = /^[A-Za-z\s]+$/;
  gstRegex = /^[0-3][0-9][A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  accountNumberRegex = /^[0-9]{10,16}$/;
  bankNameRegex = /^[A-Za-z0-9][A-Za-z0-9\s\-\.]{1,49}$/;

  private api = inject(AuthService);
  private snackBar = inject(MatSnackBar);
  private credential = inject(CredentialsService);
  constructor(
    public dialogRef: MatDialogRef<SaveBlockDetailsComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { type: 'bank' | 'pan' | 'gst' }
  ) {}

  ngOnInit(): void {
    const currentRole = this.credential.Ctpe();
    const allowedRole = this.credential.allUser();
    console.log('ngonint', currentRole);
    if (currentRole !== allowedRole) {
      console.log('Access Denied - Role:', currentRole);

      this.snackBar.open('Access denied: Unauthorized user role.', '✖', {
        duration: 3000,
        panelClass: ['error-snackbar'],
        horizontalPosition: 'center',
        verticalPosition: 'top',
      });

      this.dialogRef.close(); // Close the dialog immediately
    }
  }

  convertPanToUppercase(): void {
    this.panDetails.panNo = this.panDetails.panNo.toUpperCase();
  }

  convertGstToUppercase(): void {
    this.gstDetails.gstNo = this.gstDetails.gstNo.toUpperCase();
  }

  getTitle(): string {
    switch (this.data.type) {
      case 'bank':
        return 'Bank Details Search';
      case 'pan':
        return 'Save Block Pan Details';
      case 'gst':
        return 'Save Block GST Details';
      default:
        return 'KYC Details Search';
    }
  }

  saveBank(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched(); // Mark all fields as touched to show errors
      return;
    }

    const payload = {
      accNo: this.bankDetails.accNo,
      bankName: this.bankDetails.bankName,
      remarks: this.bankDetails.remarks,
    };
    // console.log('Payload:', payload);
    this.api.manageAdminTasks(saveBlockBank, payload).subscribe({
      next: (res) => {
        const { code, value, message } = res;
        if (code === 200) {
          // console.log('API response:', res);
          this.snackBar.open(message, '✖', {
            duration: 3000,
            panelClass: ['success-snackbar'],
          });
          this.dialogRef.close(this.bankDetails);
        } else {
          this.snackBar.open(message, '✖', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
        }
      },
      error: (err) => {
        console.error('API error:', err);
        this.snackBar.open(
          err.error?.message || 'Failed to save bank details',
          '✖',
          {
            duration: 3000,
            panelClass: ['error-snackbar'],
          }
        );
      },
    });
  }

  savePan(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    const payload = {
      panNo: this.panDetails.panNo,
      remarks: this.panDetails.remarks,
    };
    // console.log('Payload:', payload);
    this.api.manageAdminTasks(saveBlockPan, payload).subscribe({
      next: (res) => {
        const { code, value, message } = res;
        if (code === 200) {
          // console.log('API response:', res);
          this.snackBar.open(message, '✖', {
            duration: 3000,
            panelClass: ['success-snackbar'],
          });
          this.dialogRef.close(this.panDetails);
        } else {
          this.snackBar.open(message, '✖', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
        }
      },
      error: (err) => {
        console.error('API error:', err);
        this.snackBar.open(
          err.error?.message || 'Failed to save PAN details',
          '✖',
          {
            duration: 3000,
            panelClass: ['error-snackbar'],
          }
        );
      },
    });
  }

  saveGst(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    const payload = {
      gstNo: this.gstDetails.gstNo,
      remarks: this.gstDetails.remarks,
    };
    // console.log('Payload:', payload);
    this.api.manageAdminTasks(saveBlockGst, payload).subscribe({
      next: (res) => {
        const { code, value, message } = res;
        if (code === 200) {
          // console.log('API response:', res);
          this.snackBar.open(message, '✖', {
            duration: 3000,
            panelClass: ['success-snackbar'],
          });
          this.dialogRef.close(this.gstDetails); // Fixed: Close with gstDetails
        } else {
          this.snackBar.open(message, '✖', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
        }
      },
      error: (err) => {
        console.error('API error:', err);
        this.snackBar.open(
          err.error?.message || 'Failed to save GST details',
          '✖',
          {
            duration: 3000,
            panelClass: ['error-snackbar'],
          }
        );
      },
    });
  }
}
