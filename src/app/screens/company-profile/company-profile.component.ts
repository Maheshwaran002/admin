import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, TemplateRef, ViewChild } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { AuthService } from '../../service/auth.service';
import { LoadingService } from '../../service/loading.service';
import { finalize } from 'rxjs';
import { CryptoService } from '../../service/crypto.service';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSortModule } from '@angular/material/sort';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-company-profile',
  imports: [
    FormsModule,
    CommonModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MatTableModule,
    MatIconModule,
    MatMenuModule,
    MatButtonModule,
    MatSnackBarModule,
    CommonModule, FormsModule, MatFormFieldModule, MatInputModule, ReactiveFormsModule, MatProgressSpinnerModule, MatTableModule,
        MatExpansionModule, MatButtonModule, MatIconModule, MatPaginatorModule, MatSortModule, MatDialogModule, MatMenuModule, MatTooltipModule
  ],
  templateUrl: './company-profile.component.html',
  styleUrl: './company-profile.component.scss',
})
export class CompanyProfileComponent {
  public loading = inject(LoadingService); // Injecting LoadingService
  private api = inject(AuthService);
  private snackBar = inject(MatSnackBar);
  private crypto = inject(CryptoService);
  dataSource = new MatTableDataSource<any>([]); // Data source for the table
  showTable = true; // Control visibility of the table
  userData: any[] = [];
  dialogRef!: MatDialogRef<any>;
  @ViewChild('editDialog') editDialog!: TemplateRef<any>;
  private dialog = inject(MatDialog);
  
  
  name: any=null;
  displayedColumns: string[] = [
    'sno',
    'id',
    'compId',
    'custId',
    'name',
    'flag',
    'date',
    'remarks',
    'organisation',
    'more',
  ];
  CompanyLog: FormGroup;
  editForm: FormGroup;
  constructor(private fb: FormBuilder, private cdr: ChangeDetectorRef) {
    this.CompanyLog = this.fb.group({ compId: [''] });
    this.editForm = this.fb.group({
      firstName:[''],
      compId:[''],
    });
  }
  CompanyProfile() {
    this.loading.show(); // Show loading indicator
    const payload = this.CompanyLog.value;
    this.api
      .manageAdminTasks('getCompProfile', payload)
      .pipe(finalize(() => this.loading.hide()))
      .subscribe({
        next: (res) => {
          const { code, value:{firstName}, response, message } = res;
          this.name=this.crypto.ePaste(firstName);
          if (code === 200) {
            console.log('res', res);
            this.userData = [res.value]; // Wrap the object in an array
            this.dataSource.data = this.userData;
         
          } else{
            console.log('Fail',message)
            this.snackBar.open(message, '✖', {
              duration: 2000,
              panelClass: ['error-snackbar'],
            });
          }
        },
        error: (error) => {
          // console.log('Error:', error); // Log any errors
        },
      });
  }
  saveEditedRow(){
    if (this.editForm.valid) {
      const payload = {
        compId:this.editForm.value.compId,
        compName:this.editForm.value.firstName,
      };
      console.log("Check",payload)
      this.api.manageAdminTasks('compNameUpdate', payload).pipe(
        finalize(() => this.loading.hide())
      ).subscribe({
        next: (res) => {
          const { code, message } = res;
          if (code === 200) {
            const index = this.dataSource.data.findIndex(item => item.id === payload.compId);
            if (index !== -1) {
              this.dataSource.data[index] = {
                ...this.dataSource.data[index],
                compId: payload.compId,
                compName: payload.compName,
                
              };
              this.dataSource._updateChangeSubscription();
            }
            
            this.snackBar.open('Row Updated Successfully', '✖', {
              duration: 2000,
              panelClass: ['success-snackbar'],
            });
            this.dialogRef.close();
            this.CompanyProfile()
          } else {
            this.snackBar.open(message, '✖', {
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
  editRow(row: any) {
    this.editForm.patchValue({
      compId:row.compId,
      firstName: this.name,
    });
    
    this.dialogRef = this.dialog.open(this.editDialog, {
      width: '400px',
    });
  }
}
