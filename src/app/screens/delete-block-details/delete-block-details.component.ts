import {
  ChangeDetectorRef,
  Component,
  inject,
  Inject,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import {
  FormBuilder,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import { FormControl, FormGroup } from '@angular/forms';
import { AuthService } from '../../service/auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { moduleName } from '../../static/info';
import { finalize } from 'rxjs';
import { LoadingService } from '../../service/loading.service';
import { CredentialsService } from '../../service/credentials.service';
const { delBlockGst, delBlockPan, delBlockBank } = moduleName;
@Component({
  selector: 'app-delete-block-details',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    FormsModule,
    MatDialogModule,
    MatIcon,
    ReactiveFormsModule,
  ],
  templateUrl: './delete-block-details.component.html',
  styleUrl: './delete-block-details.component.scss',
})
export class DeleteBlockDetailsComponent {
  deletePan: FormGroup;
  deleteGst: FormGroup;
  deleteAcc: FormGroup;
  private api = inject(AuthService);
  private snackBar = inject(MatSnackBar);
  public loading = inject(LoadingService);
  private cdr = inject(ChangeDetectorRef);
  private credential = inject(CredentialsService);

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<DeleteBlockDetailsComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { type: 'pan' | 'gst' | 'acc' }
  ) {
    this.deletePan = this.fb.group({
      panNo: new FormControl('', [
        Validators.pattern('^[A-Z,a-z]{5}[0-9]{4}[A-Z,a-z]{1}$'),
        Validators.required,
      ]),
    });
    this.deleteGst = this.fb.group({
      gstNo: new FormControl('', [
        Validators.pattern(
          '^([0][1-9]|[1-2][0-9]|[3][0-7])([a-zA-Z]{5}[0-9]{4}[a-zA-Z]{1}[1-9a-zA-Z]{1}[zZ]{1}[0-9a-zA-Z]{1})+$'
        ),
        Validators.required,
      ]),
    });
    this.deleteAcc = this.fb.group({
      accNo: new FormControl('', [
        Validators.minLength(8),
        Validators.required,
      ]),
    });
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
  delBlockPanDetails() {
    // console.log("inside")
    const payload = {
      panNo: this.deletePan.value.panNo.toUpperCase(),
    };

    this.api.manageAdminTasks(delBlockPan, payload).subscribe({
      next: (res) => {
        const { code, message } = res;
        if (code === 200) {
          // console.log("pandeleteblockresres",res)
          this.snackBar.open(message, '✖', {
            duration: 3000,
            panelClass: ['success-snackbar'],
          });
        } else {
          this.snackBar.open(message || 'Failed to delete bank details', '✖', {
            duration: 2000,
            panelClass: ['error-snackbar'],
          });
        }
      },
      error: (err) => {
        // console.log("pandeleteblockresres",err)
      },
    });
  }
  delBlockGstDetails() {
    // console.log("inside")
    const payload = {
      panNo: this.deleteGst.value.gstNo.toUpperCase(),
    };
    this.api.manageAdminTasks(delBlockGst, payload).subscribe({
      next: (res) => {
        const { code, message } = res;
        if (code === 200) {
          // console.log("gstdeleteblockresres",res)
          this.snackBar.open(message, '✖', {
            duration: 3000,
            panelClass: ['success-snackbar'],
          });
        } else {
          this.snackBar.open(message || 'Failed to delete bank details', '✖', {
            duration: 2000,
            panelClass: ['error-snackbar'],
          });
        }
      },
      error: (err) => {
        // console.log("gstdeleteblockresres",err)
      },
    });
  }

  deletedRow() {
    const payload = { accNo: this.deleteAcc.value.accNo };
    console.log(payload);
    this.api
      .manageAdminTasks(delBlockBank, payload)
      .pipe(finalize(() => this.loading.hide()))
      .subscribe({
        next: (res) => {
          const { code, message } = res;
          if (code === 200) {
            this.snackBar.open(
              message ||
                `Bank details with Account No ${payload.accNo} deleted successfully`,
              '✖',
              {
                duration: 3000,
                panelClass: ['success-snackbar'],
              }
            );
          } else {
            this.snackBar.open(
              message || 'Failed to delete bank details',
              '✖',
              {
                duration: 2000,
                panelClass: ['error-snackbar'],
              }
            );
          }
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Deletion unsuccessful:', error);
          this.snackBar.open('Failed to delete bank details', '✖', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
          this.cdr.markForCheck();
        },
      });
  }
}
