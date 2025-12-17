import { CommonModule } from '@angular/common';
import {
  Component,
  inject,
  ViewChild,
  TemplateRef,
  OnInit,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../service/auth.service';
import { CredentialsService } from '../../service/credentials.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatDialogModule,
  ],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss'],
})
export class AuthComponent implements OnInit {
  private routes = inject(Router);
  private api = inject(AuthService);
  private credentialsService = inject(CredentialsService);
  private snackbar = inject(MatSnackBar);
  private dialog = inject(MatDialog);

  @ViewChild('unauthorizedDialog') unauthorizedDialog!: TemplateRef<any>;

  loginForm: FormGroup;
  showPassword: boolean = false;
  dialogData: { message: string } | null = null;

  captchaQuestion: string = '';
  captchaAnswer: number = 0;

  constructor(private fb: FormBuilder) {
    this.loginForm = this.fb.group({
      mobileNo: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      pwd: [
        '',
        [
          Validators.required,
          Validators.pattern(
            '^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$'
          ),
        ],
      ],
      // captcha: ['', [Validators.required, Validators.pattern('^[0-9]+$')]],
    });
  }

  ngOnInit(): void {
    this.generateCaptcha();
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  generateCaptcha() {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    this.captchaAnswer = num1 + num2;
    this.captchaQuestion = `${num1} + ${num2} = ?`;
  }

  loginUser() {
    this.loginForm.markAllAsTouched();
    if (this.loginForm.invalid) {
      this.snackbar.open('Your mobile no or password is incorrect', '✖', {
        duration: 3000,
        panelClass: ['error-snackbar'],
      });
      return;
    }

    const formValue = this.loginForm.value;

    // Captcha validation
    // if (parseInt(formValue.captcha) !== this.captchaAnswer) {
    //   this.snackbar.open('Captcha is incorrect. Try again.', '✖', {
    //     duration: 3000,
    //     panelClass: ['error-snackbar'],
    //   });
    //   this.generateCaptcha();
    //   this.loginForm.get('captcha')?.reset();
    //   return;
    // }

    const payload = {
      mobileNo: formValue.mobileNo,
      pwd: formValue.pwd,
    };

    this.api.loginApi(payload).subscribe({
      next: (res) => {
        const { code, value } = res;
        if (code === 200) {
          this.credentialsService.setCredentials(value);
          this.credentialsService.startTokenRefresh(value.mobileNo);
          const ctpe = this.credentialsService.Ctpe();

          if (ctpe === this.credentialsService.configUser()) {
            this.routes.navigateByUrl('/b2b-config');
          } else if (ctpe === this.credentialsService.accountantUser()) {
            this.routes.navigateByUrl('/transaction'); // ✅ Accountant → Transaction
          } else if (ctpe === this.credentialsService.allUser()) {
            this.routes.navigateByUrl('/user');
          } else {
            this.dialogData = { message: 'You are an unauthorized user' };
            this.dialog
              .open(this.unauthorizedDialog, {
                width: '400px',
                data: this.dialogData,
                panelClass: 'custom-dialog',
              })
              .afterClosed()
              .subscribe(() => {
                this.credentialsService.clearCredentials();
                this.routes.navigateByUrl('/auth');
                this.dialogData = null;
              });
          }
        } else {
          this.snackbar.open(res.message, '✖', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
        }
      },
      error: (error) => {
        this.snackbar.open('Login failed. Please try again.', '✖', {
          duration: 3000,
          panelClass: ['error-snackbar'],
        });
        console.error('Login error:', error);
      },
    });
  }
}
