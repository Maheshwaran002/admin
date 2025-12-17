import {
  ChangeDetectorRef,
  Component,
  inject,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { AuthService } from '../../service/auth.service';
import { finalize } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { LoadingService } from '../../service/loading.service';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { userTableMode } from '../../model/data.model';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import {
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { SaveSubscriptionComponent } from '../save-subscription/save-subscription.component';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-all-erp-subscription',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatInputModule,
    ReactiveFormsModule,
    MatMenuModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule, // Add datepicker module
    MatNativeDateModule,
    MatSelectModule,
  ],
  templateUrl: './all-erp-subscription.component.html',
  styleUrls: ['./all-erp-subscription.component.scss'],
})
export class AllErpSubscriptionComponent {
  estimatedTotal = 0;
  pageSize = 10;
  currentPage = 0;
  private api = inject(AuthService);
  private loading = inject(LoadingService);
  private snackBar = inject(MatSnackBar);
  private cdr = inject(ChangeDetectorRef);
  userData: any[] = [];
  editForm: FormGroup;
  private dialog = inject(MatDialog);
  dialogRef!: MatDialogRef<any>;
  @ViewChild('editDialog') editDialog!: TemplateRef<any>;

  showTable = true;
  dataSource = new MatTableDataSource<any>([]);
  displayedColumns: string[] = [
    'id',
    'subScriAmt',
    'subsScriDate',
    'expiryDate',
    'packType',
    'subStatus',
    'apiKey',
    'refNo',
    'effDate',
    'updDate',
    'more',
  ];
  constructor(private fb: FormBuilder) {
    this.editForm = this.fb.group({
      id: [''],
      amount: [''],
      subscriptionDate: [''],
      expiryDate: [''],
      packageType: [''],
      status: [''],
      apiKey: [''],
      refNo: [''],
      effDate: [''],
      updDate: [''],
    });
  }
  ngOnInit() {
    this.allErpSubscription();
  }

  allErpSubscription() {
    const payload = { apiKey: null };
    this.loading.show(); // Show loading spinner
    this.api
      .manageAdminTasks('getAllErpSubScription', payload)
      .pipe(finalize(() => this.loading.hide()))
      .subscribe({
        next: (res) => {
          const { code, message, value, response } = res;
          console.log('API Response:', res);
          if (code === 200) {
            this.userData = res.value;
            this.dataSource.data = this.userData; // Bind the array directly to dataSource
            this.cdr.detectChanges();
          } else {
            this.snackBar.open(message, '✖', {
              duration: 3000,
              panelClass: ['error-snackbar'],
            });
          }
        },
        error: (error) => {
          console.error('Fetch subscriptions failed:', error);
          this.snackBar.open(
            'An error occurred while fetching subscriptions',
            '✖',
            {
              duration: 3000,
              panelClass: ['error-snackbar'],
            }
          );
        },
      });
  }
  editRow(row: any) {
    this.editForm.patchValue({
      id: row.id,
      amount: row.subScriAmt,
      subscriptionDate: row.subsScriDate,
      expiryDate: row.expiryDate,
      packageType: row.packType,
      status: row.subStatus,
      apiKey: row.apiKey,
      refNo: row.refNo,
      effDate: row.effDate,
      updDate: row.updDate,
    });
    this.dialogRef = this.dialog.open(this.editDialog, {
      width: '500px',
      data: row,
    });
    this.cdr.detectChanges();
  }
  saveEditedRow() {
    if (this.editForm.valid) {
      const payload = {
        id: this.editForm.value.id.toString(),
        subsAmt: this.editForm.value.amount,
        subsDate: this.editForm.value.subscriptionDate,
        expiryDate: this.editForm.value.expiryDate,
        packType: this.editForm.value.packageType,
        subStatus: this.editForm.value.status,
        apiKey: this.editForm.value.apiKey,
        refNo: this.editForm.value.refNo,
        effDate: this.editForm.value.effDate,
        updDate: this.editForm.value.updDate,
      };

      console.log('updErpSubScription', payload);
      this.api.manageAdminTasks('updErpSubScription', payload).subscribe({
        next: (res) => {
          const { code, message } = res;
          if (code === 200) {
            const index = this.dataSource.data.findIndex(
              (item) => item.id === payload.id
            );
            if (index !== -1) {
              this.dataSource.data[index] = {
                ...this.dataSource.data[index],
                id: payload.id,
                subsAmt: payload.subsAmt,
                subsDate: payload.subsDate,
                expiryDate: payload.expiryDate,
                packType: payload.packType,
                subStatus: payload.subStatus,
                apiKey: payload.apiKey,
                refNo: payload.refNo,
                effDate: payload.effDate,
                updDate: payload.updDate,
              };
              this.dataSource._updateChangeSubscription();
            }
            this.snackBar.open('Row Updated Successfully', '✖', {
              duration: 2000,
              panelClass: ['success-snackbar'],
            });
            this.dialogRef.close();
            this.allErpSubscription();
          } else {
            this.snackBar.open(message || 'Update Failed', '✖', {
              duration: 2000,
              panelClass: ['error-snackbar'],
            });
          }
          this.cdr.markForCheck();
        },
        error: (error) => {
          // console.log('Error updating row:', error);
          this.snackBar.open('Error updating row', '✖', {
            duration: 2000,
            panelClass: ['error-snackbar'],
          });
          this.cdr.markForCheck();
        },
      });
    }
  }
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
      this.estimatedTotal = this.dataSource.filteredData.length;
      this.cdr.markForCheck();
    }
  }
  openSaveSubscription() {
    const dialogRef = this.dialog.open(SaveSubscriptionComponent, {
      width: '500px',
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result === 'saved') {
        this.allErpSubscription(); // Refresh table after saving
      }
    });
  }
}
