import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { finalize } from 'rxjs';
import { AuthService } from '../../service/auth.service';
import { CryptoService } from '../../service/crypto.service';
import { LoadingService } from '../../service/loading.service';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSortModule } from '@angular/material/sort';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivationDialogComponent } from '../activation-dialog/activation-dialog.component';

@Component({
  selector: 'app-subscription-details',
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
    MatDialogModule,
    MatSnackBarModule,
    MatExpansionModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatSortModule,
    MatTooltipModule,
    ActivationDialogComponent,
  ],
  templateUrl: './subscription-details.component.html',
  styleUrls: ['./subscription-details.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubscriptionDetailsComponent {
  private api = inject(AuthService);
  private loading = inject(LoadingService);
  private snackBar = inject(MatSnackBar);
  private crypto = inject(CryptoService);
  private cdr = inject(ChangeDetectorRef);
  private dialog = inject(MatDialog);

  subscriptionLog: FormGroup;
  dataSource = new MatTableDataSource<any>([]);
  showTable = true;
  selectedCompId: string | null = null;
  userData: any[] = [];
  displayedColumns: string[] = [
    'idGroup',
    'b2bGroup',
    'flagsGroup',
    'datesGroup',
    'addOnsIdGroup',
    'addOnsFeesGroup',
    'addOnsStatutoryTxnGroup',
    'addOnsCdutyTxnGroup',
    'addOnsSezTxnGroup',
    'addOnsStkStmtTxnGroup',
    'addOnsMiscGroup',
    'statusGroup',
    'actions',
  ];

  constructor(private fb: FormBuilder) {
    this.subscriptionLog = this.fb.group({ compId: [''] });
  }

  getSubscription() {
    this.loading.show();
    const payload = this.subscriptionLog.value;
    this.api
      .manageAdminTasks('getSubSCription', payload)
      .pipe(finalize(() => this.loading.hide()))
      .subscribe({
        next: (res) => {
          const { code, value, message } = res;
          if (code === 200) {
            this.userData = Array.isArray(value) ? value : [value];
            this.dataSource.data = this.userData;
            this.cdr.detectChanges();
          } else {
            this.snackBar.open(message, '✖', {
              duration: 2000,
              panelClass: ['error-snackbar'],
            });
            this.dataSource.data = [];
            this.userData = [];
            this.cdr.detectChanges();
          }
        },
        error: (error) => {
          this.snackBar.open('An error occurred while fetching data', '✖', {
            duration: 2000,
            panelClass: ['error-snackbar'],
          });
          this.dataSource.data = [];
          this.userData = [];
          this.cdr.detectChanges();
        },
      });
  }

  getUserActiveDeactive(element: any) {
    const currentStatus = element.subStatus;
    this.selectedCompId = element.compId;

    if (currentStatus === 'Y') {
      // Deactivate flow: no form needed, just send the payload.
      const payload = { compId: this.selectedCompId, status: 'deactive' };
      this.callUpdateStatusAPI(payload);
    } else {
      // Activate flow: open modal to collect additional details.
      const dialogRef = this.dialog.open(ActivationDialogComponent, {
        width: '400px',
        data: { compId: this.selectedCompId },
      });
      dialogRef.afterClosed().subscribe((result) => {
        if (result) {
          const payload = {
            compId: this.selectedCompId,
            status: 'active',
            ...result,
          };
          this.callUpdateStatusAPI(payload);
        }
      });
    }
  }

  private callUpdateStatusAPI(payload: any) {
    this.loading.show();
    this.api
      .manageAdminTasks('updSubsciStatus', payload)
      .pipe(finalize(() => this.loading.hide()))
      .subscribe({
        next: (res) => {
          const { code, message } = res;
          if (code === 200) {
            this.snackBar.open(message, '✖', {
              duration: 3000,
              panelClass: ['success-snackbar'],
            });
            this.getSubscription();
          } else {
            this.snackBar.open(message, '✖', {
              duration: 3000,
              panelClass: ['error-snackbar'],
            });
          }
        },
        error: (error) => {
          console.error('Status update failed:', error);
          this.snackBar.open('Failed to update status', '✖', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
        },
      });
  }
}
