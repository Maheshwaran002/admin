import { ChangeDetectorRef, Component, inject, TemplateRef, ViewChild } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { finalize } from 'rxjs';
import { userTableMode } from '../../model/data.model';
import { AuthService } from '../../service/auth.service';
import { LoadingService } from '../../service/loading.service';
import { CommonModule } from '@angular/common';
import { MatInputModule } from '@angular/material/input';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';

@Component({
  selector: 'app-api-key-subscription',
  imports: [CommonModule, MatTableModule,MatInputModule,ReactiveFormsModule,MatMenuModule,MatDialogModule,MatIconModule,MatDatepickerModule, // Add datepicker module
    MatNativeDateModule,],
  templateUrl: './api-key-subscription.component.html',
  styleUrl: './api-key-subscription.component.scss'
})
export class ApiKeySubscriptionComponent {
private api = inject(AuthService);
  private loading = inject(LoadingService);
  private snackBar = inject(MatSnackBar);
  private cdr = inject(ChangeDetectorRef);
  userData: any[] = [];
  apiLog:FormGroup;
  editForm: FormGroup;
  showTable = true;
  dataSource = new MatTableDataSource<any>([]);
    @ViewChild('editDialog') editDialog!: TemplateRef<any>;
    private dialog = inject(MatDialog);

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
   dialogRef!: MatDialogRef<any>;
  constructor(private fb: FormBuilder) {
     this.apiLog = this.fb.group({ apiKey: [''] });
         this.editForm = this.fb.group({
             id: [''],
             amount: [''],
             subscriptionDate: [''],
             expiryDate: [''],
             packageType: [''],
             status: [''],
             apiKey: [''],
             refNo:[''],
             effDate:[''],
             updDate:[''],
           });
   }

  apiSubscription() {
    const payload = this.apiLog.value;
    this.loading.show(); // Show loading spinner
    this.api
      .manageAdminTasks('getApikeyErpSubScrip', payload)
      .pipe(finalize(() => this.loading.hide()))
      .subscribe({
        next: (res) => {
          const { code, message, value, response } = res;
          console.log('API Response:', res);
          if (code === 200) {
            this.userData=[res.value];
            this.dataSource.data = this.userData; 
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
          this.snackBar.open('An error occurred while fetching subscriptions', '✖', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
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
      refNo:row.refNo,
      effDate:row.effDate,
      updDate:row.updDate
    
    }) 
    this.dialogRef = this.dialog.open(this.editDialog, {
      width: '500px',
      data: row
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
        refNo:this.editForm.value.refNo,
        effDate:this.editForm.value.effDate,
        updDate:this.editForm.value.updDate,
      };
      
      console.log("updErpSubScription",payload)
      this.api.manageAdminTasks('updErpSubScription', payload).subscribe({
        next: (res) => {
          const { code, message } = res;
          if (code === 200) {
            const index = this.dataSource.data.findIndex(item => item.id === payload.id);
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
                refNo:payload.refNo,
                effDate:payload.effDate,
                updDate:payload.updDate
              };
              this.dataSource._updateChangeSubscription();
            }
            
            this.snackBar.open('Row Updated Successfully', '✖', {
              duration: 2000,
              panelClass: ['success-snackbar'],
            });
            this.dialogRef.close();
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
        }
      });
    }
  }
}
