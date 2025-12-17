import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  inject,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { AuthService } from '../../service/auth.service';
import { LoadingService } from '../../service/loading.service';
import { finalize } from 'rxjs';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { CryptoService } from '../../service/crypto.service';
import { userTableMode } from '../../model/data.model';
import {
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSortModule } from '@angular/material/sort';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatInputModule } from '@angular/material/input';
import { CredentialsService } from '../../service/credentials.service';

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [
    FormsModule,
    CommonModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatTableModule,
    MatInputModule,
    MatIconModule,
    MatMenuModule,
    MatButtonModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatExpansionModule,
    MatPaginatorModule,
    MatSortModule,
    MatDialogModule,
    MatTooltipModule,
  ],
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.scss'],
})
export class UserComponent {
  dialogRef!: MatDialogRef<any>;
  @ViewChild('editDialog') editDialog!: TemplateRef<any>;
  @ViewChild('lockUnlockDialog') lockUnlockDialog!: TemplateRef<any>;

  private api = inject(AuthService);
  public loading = inject(LoadingService);
  private snackBar = inject(MatSnackBar);
  private crypto = inject(CryptoService);
  private cdr = inject(ChangeDetectorRef);
  private dialog = inject(MatDialog);

  dataSource = new MatTableDataSource<userTableMode>([]);
  showTable = true;
  userData: any[] = [];
  userLog: FormGroup;
  editForm: FormGroup;
  lockUnlockForm: FormGroup;
  displayedColumns: string[] = [
    'id',
    'name',
    'createdDate',
    'emailId',
    'flag',
    'status',
    'actions',
  ];
  email: any = '';
  name: any = '';
  userType: any = '';
  accessType: any = '';
  private userToLockUnlock: any;
  lockUnlockTitle: string = '';

  constructor(private fb: FormBuilder, private credential: CredentialsService) {
    this.userLog = this.fb.group({ mobileNo: [''] });
    this.editForm = this.fb.group({
      emailId: [''],
      userId: [''],
    });
    this.lockUnlockForm = this.fb.group({
      remarks: ['', Validators.required],
    });
  }

  getUserDetails() {
    this.loading.show();
    const payload = this.userLog.value;
    this.api
      .manageAdminTasks('getUserProfile', payload)
      .pipe(finalize(() => this.loading.hide()))
      .subscribe({
        next: (res) => {
          let {
            code,
            value: { emailId, userName, userType, accessType, lastLoginDate },
            response,
            message,
          } = res;
          console.log('hi', response);
          // CORRECTED: Call the setLastLoginDate method from the service.
          // This updates the BehaviorSubject, and the NavbarComponent
          // automatically receives the new value.
          this.credential.setLastLoginDate(lastLoginDate);

          this.email = this.crypto.ePaste(emailId);
          this.name = this.crypto.ePaste(userName);
          this.userType = this.crypto.ePaste(userType);
          this.accessType = this.crypto.ePaste(accessType);
          console.log('Email', this.email);
          if (code === 200) {
            this.userData = [res.value];
            this.dataSource.data = this.userData;
            this.cdr.detectChanges();
          } else {
            this.snackBar.open(message, '✖', {
              duration: 2000,
              panelClass: ['error-snackbar'],
            });
          }
        },
        error: (error) => {
          // console.log('Error:', error);
        },
      });
  }

  openLockUnlockDialog(element: any) {
    this.userToLockUnlock = element;
    this.lockUnlockForm.reset();
    this.lockUnlockTitle = element.accStatus === 'Active' ? 'Lock' : 'Unlock';
    this.dialogRef = this.dialog.open(this.lockUnlockDialog, {
      width: '400px',
    });
  }

  confirmLockUnlock() {
    if (this.lockUnlockForm.valid) {
      this.loading.show();
      const currentStatus = this.userToLockUnlock.accStatus;
      const userId = this.userToLockUnlock.userId;
      const newStatus = currentStatus === 'Active' ? 1 : 0;
      const remarks = this.lockUnlockForm.value.remarks;

      const payload = {
        mobileNo: userId,
        lock: newStatus === 1 ? true : false,
        remarks: remarks,
      };

      this.api
        .manageAdminTasks('userLock', payload)
        .pipe(finalize(() => this.loading.hide()))
        .subscribe({
          next: (res) => {
            const { code, message } = res;
            if (code === 200) {
              this.snackBar.open(message, '✖', {
                duration: 3000,
                panelClass: ['success-snackbar'],
              });
              this.dialogRef.close();
              this.getUserDetails();
            } else {
              this.snackBar.open(message, '✖', {
                duration: 2000,
                panelClass: ['error-snackbar'],
              });
            }
          },
          error: (error) => {
            this.snackBar.open('Error performing action.', '✖', {
              duration: 2000,
              panelClass: ['error-snackbar'],
            });
          },
        });
    }
  }

  toggleOtp(element: any) {
    this.loading.show();
    const userId = element.userId;
    const newOtpStatus = element.emailFlg === '0' ? '1' : '0';
    const payload = {
      mobileNo: userId,
      approve: newOtpStatus === '1' ? true : false,
    };
    console.log(payload);
    this.api
      .manageAdminTasks('mailOtpEnable', payload)
      .pipe(finalize(() => this.loading.hide()))
      .subscribe({
        next: (res) => {
          const { code, message } = res;
          console.log('toggle', res);
          if (code === 200) {
            const index = this.userData.findIndex(
              (user) => user.userId === userId
            );
            if (index !== -1) {
              this.userData[index].emailFlg = newOtpStatus;
              this.dataSource.data = [...this.userData];
              this.snackBar.open(message, '✖', {
                duration: 2000,
                panelClass: ['success-snackbar'],
              });
            }
            this.getUserDetails();
          } else {
            this.snackBar.open(message, '✖', {
              duration: 2000,
              panelClass: ['error-snackbar'],
            });
          }
          this.cdr.detectChanges();
        },
        error: (error) => {
          this.snackBar.open('Error toggling OTP status', '✖', {
            duration: 2000,
            panelClass: ['error-snackbar'],
          });
        },
      });
  }

  approveUser(element: any) {
    let currentStatus = element.exclusion;
    const userId = element.userId;
    const newStatus = currentStatus === 1 ? 0 : 1;

    const payload = {
      mobileNo: userId,
      approve: newStatus === 1 ? true : false,
    };
    this.api
      .manageAdminTasks('approveUser', payload)
      .pipe(finalize(() => this.loading.hide()))
      .subscribe({
        next: (res) => {
          const { code, value, response, message } = res;
          if (code === 200) {
            const index = this.userData.findIndex(
              (user) => user.userId === userId
            );
            if (index !== -1) {
              this.userData[index].status = newStatus;
              this.dataSource.data = [...this.userData];
            }
            this.snackBar.open(message, '✖', {
              duration: 3000,
              panelClass: ['success-snackbar'],
            });
            this.getUserDetails();
          } else {
            this.snackBar.open(message, '✖', {
              duration: 2000,
              panelClass: ['error-snackbar'],
            });
            this.dataSource.data = [];
          }
          this.cdr.detectChanges();
        },
        error: (error) => {
          // console.log('lockunsucessful', error);
        },
      });
  }

  editRow(row: any) {
    this.editForm.patchValue({
      userId: row.userId,
      emailId: this.email,
    });

    this.dialogRef = this.dialog.open(this.editDialog, {
      width: '400px',
    });
  }

  saveEditedRow() {
    if (this.editForm.valid) {
      const payload = {
        emailId: this.editForm.value.emailId,
        mobileNo: this.editForm.value.userId,
      };
      this.api
        .manageAdminTasks('usrEmailUpd', payload)
        .pipe(finalize(() => this.loading.hide()))
        .subscribe({
          next: (res) => {
            const { code, message } = res;
            if (code === 200) {
              const index = this.dataSource.data.findIndex(
                (item) => item.userId === payload.mobileNo
              );
              if (index !== -1) {
                this.dataSource.data[index].emailId = payload.emailId;
                this.email = this.crypto.ePaste(payload.emailId);
                this.dataSource._updateChangeSubscription();
              }
              this.snackBar.open('Email Updated Successfully', '✖', {
                duration: 2000,
                panelClass: ['success-snackbar'],
              });
              this.dialogRef.close();
            } else {
              this.snackBar.open(message, '✖', {
                duration: 2000,
                panelClass: ['error-snackbar'],
              });
            }
            this.cdr.markForCheck();
          },
          error: (error) => {
            this.snackBar.open('Error updating email', '✖', {
              duration: 2000,
              panelClass: ['error-snackbar'],
            });
            this.cdr.markForCheck();
          },
        });
    }
  }
}
