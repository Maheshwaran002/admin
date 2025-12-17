import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../service/auth.service';
import { moduleName } from '../../static/info';
const { saveTanDtls } = moduleName

@Component({
  selector: 'app-save-tan-details',
  imports: [MatFormFieldModule,MatIconModule,MatInputModule,MatSnackBarModule,ReactiveFormsModule,CommonModule],
  templateUrl: './save-tan-details.component.html',
  styleUrl: './save-tan-details.component.scss'
})
export class SaveTanDetailsComponent {
  tanForm: FormGroup;

  private api = inject(AuthService);
    
    constructor(
      private fb: FormBuilder,
      private snackBar: MatSnackBar
    ) {
      // Initialize the form with validators
      this.tanForm = this.fb.group({
        tanNo: ['', [
          Validators.required,
          Validators.pattern(/^[a-zA-Z]{4}[0-9]{5}[a-zA-Z]{1}?$/) // Company Name: Letters, numbers, spaces, and some special chars
        ]],
        companyName: ['', [
          Validators.required,
          Validators.pattern(/^[a-zA-Z\s]{2,30}$/) // User Name: Letters and spaces only
        ]],
        message: ['', [
          Validators.required,
          Validators.pattern(/^[a-zA-Z\s]{2,30}$/) // Mobile No: 10 digits, starting with 6-9 (India format)
        ]],
        verify: ['', [
          Validators.required,
        ]]
      });
    }
  saveTan(){
    this.tanForm.markAllAsTouched();
    if (this.tanForm.invalid) {
        this.snackBar.open('Please Enter required Details', '✖', {
        duration: 3000,
        panelClass: ['error-snackbar'],
      });
      return;
    }
    const formvalue=this.tanForm.value;
    const payload = {
      tanNo:formvalue.tanNo,
      compName:formvalue.companyName,
      message:formvalue.message,
      verify:formvalue.verify,
    };
    this.api.manageAdminTasks(saveTanDtls,payload).subscribe({
      next: (res) => {
        const { code, value, message } = res;
        if (code === 200) {
          // console.log('API response:', res);
          this.snackBar.open(message, '✖', {
            duration: 3000,
            panelClass: ['success-snackbar'],
          });
          
        } else {
          this.snackBar.open(message, '✖', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
        }
      },
      error: (err) => {
        console.error('API error:', err);
        this.snackBar.open(err.error?.message || 'Failed to save bank details', '✖', {
          duration: 3000,
          panelClass: ['error-snackbar'],
        });
      }
    });
  }
}
