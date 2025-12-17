import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, NgForm, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../service/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-b2-bsurvey',
  imports: [MatFormFieldModule,MatIconModule,MatInputModule,MatSnackBarModule,ReactiveFormsModule,CommonModule],
  templateUrl: './b2-bsurvey.component.html',
  styleUrl: './b2-bsurvey.component.scss'
})
export class B2BSurveyComponent {
  surveyForm: FormGroup;
    private api = inject(AuthService);
  
  constructor(
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {
    // Initialize the form with validators
    this.surveyForm = this.fb.group({
      companyName: ['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9\s&.,()-]{2,50}$/) // Company Name: Letters, numbers, spaces, and some special chars
      ]],
      userName: ['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z\s]{2,30}$/) // User Name: Letters and spaces only
      ]],
      mobileNo: ['', [
        Validators.required,
        Validators.pattern(/^[6-9][0-9]{9}$/) // Mobile No: 10 digits, starting with 6-9 (India format)
      ]],
      email: ['', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/) // Email: Standard email format
      ]]
    });
  }
  saveSurvey(){
    this.surveyForm.markAllAsTouched();
    if (this.surveyForm.invalid) {
        this.snackBar.open('Please Enter required Details', '✖', {
        duration: 3000,
        panelClass: ['error-snackbar'],
      });
      return;
    }
    const formvalue=this.surveyForm.value;
    const payload = {
      compName: formvalue.companyName,
      userName: formvalue.userName,
      mobileNo: formvalue.mobileNo,
      emailId: formvalue.email,
    };
    // console.log('Payload:', payload);
    this.api.manageAdminTasks('b2bSurvey',payload).subscribe({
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
