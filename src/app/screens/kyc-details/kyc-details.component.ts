import { CommonModule } from '@angular/common';
import { Component, Inject, inject } from '@angular/core';
import { FormsModule, NgForm, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../service/auth.service';
import { SaveBlockDetailsComponent } from '../save-block-details/save-block-details.component';
import { CryptoService } from '../../service/crypto.service';
import { MatIconModule } from '@angular/material/icon';
import { CredentialsService } from '../../service/credentials.service';

@Component({
  selector: 'app-kyc-details',
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    FormsModule,
    MatDialogModule,
    ReactiveFormsModule,
    MatIconModule,
  ],
  templateUrl: './kyc-details.component.html',
  styleUrl: './kyc-details.component.scss',
})
export class KycDetailsComponent {
  title: any;
  subTitle: any;
  placeholder: any;
  formControlName: any;
  panDigiDetails: any;
  gstDigiDetails: any;
  tanDigiDetails: any;
  panUpdated: boolean = false;
  gstUpdated: boolean = false;
  tanUpdated: boolean = false;
  kycValue: string = ''; // Added to ensure kycValue is defined
  private crypto = inject(CryptoService);

  tanDetails = { tanNo: '' };
  panDetails = { panNo: '' };
  gstDetails = { gstNo: '' };

  // Updated Regex patterns
  panRegex = /^[a-zA-Z]{5}[0-9]{4}[a-zA-Z]{1}$/;
  gstRegex = /^[0-3][0-9][A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  tanRegex = /^[A-Z]{4}[0-9]{5}[A-Z]{1}$/;

  private api = inject(AuthService);
  private snackBar = inject(MatSnackBar);
  private credential = inject(CredentialsService);

  constructor(
    public dialogRef: MatDialogRef<SaveBlockDetailsComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { type: 'pan' | 'gst' | 'tan' }
  ) {
    this.setDynamicFields();
  }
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
  setDynamicFields(): void {
    switch (this.data.type) {
      case 'pan':
        this.title = 'Get PAN Details';
        this.subTitle = 'PAN Details';
        this.placeholder = 'Enter Your PAN No';
        this.formControlName = 'panNo';
        break;
      case 'gst':
        this.title = 'Get GST Details';
        this.subTitle = 'GST Details';
        this.placeholder = 'Enter Your GST No';
        this.formControlName = 'gstNo';
        break;
      case 'tan':
        this.title = 'Get TAN Details';
        this.subTitle = 'TAN Details';
        this.placeholder = 'Enter Your TAN No';
        this.formControlName = 'tanNo';
        break;
      default:
        this.title = 'Get KYC Details';
        this.subTitle = 'KYC Details';
        this.placeholder = 'Enter Your Details';
        this.formControlName = 'kycNo';
    }
  }

  convertPanToUppercase(): void {
    this.panDetails.panNo = this.panDetails.panNo.toUpperCase();
  }

  convertGstToUppercase(): void {
    this.gstDetails.gstNo = this.gstDetails.gstNo.toUpperCase();
  }

  searchKyc(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.callKycApi(form, false);
  }

  saveKyc(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.callKycApi(form, true);
  }

  private callKycApi(form: NgForm, isSave: boolean): void {
    let payload: any;
    let details: any;
    let apiMethod: any;

    switch (this.data.type) {
      case 'pan':
        payload = { panNo: this.kycValue.toUpperCase() }; // Use kycValue directly
        details = this.panDetails;
        apiMethod = 'getPanDtls';
        break;
      case 'gst':
        payload = { gstNo: this.kycValue.toUpperCase() }; // Use kycValue directly
        details = this.gstDetails;
        apiMethod = 'getGstDtls';
        break;
      case 'tan':
        payload = { tanNo: this.kycValue.toUpperCase() }; // Use kycValue directly
        details = this.tanDetails;
        apiMethod = 'getTanDtls';
        break;
      default:
        return;
    }

    this.api.manageAdminTasks(apiMethod, payload).subscribe({
      next: (res) => {
        const { code, value, message, response } = res;
        if (code === 200) {
          switch (apiMethod) {
            case 'getPanDtls':
              this.panDigiDetails = value.name;
              console.log('pandigiDetails', this.panDigiDetails);
              this.panUpdated = true;
              break;
            case 'getGstDtls':
              this.gstDigiDetails = value.legalNameofBusiness;
              this.gstUpdated = true;
              break;
            case 'getTanDtls':
              this.tanDigiDetails = value.compName;
              this.tanUpdated = true;
              break;
          }
          this.snackBar.open(response, '✖', {
            duration: 3000,
            panelClass: ['success-snackbar'],
          });
          if (isSave) {
            this.dialogRef.close(details);
          }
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
          err.error?.message ||
            `Failed to ${
              isSave ? 'save' : 'search'
            } ${this.data.type.toUpperCase()} details`,
          '✖',
          {
            duration: 3000,
            panelClass: ['error-snackbar'],
          }
        );
      },
    });
  }

  closeDialog(): void {
    this.dialogRef.close('cancel');
  }
}
