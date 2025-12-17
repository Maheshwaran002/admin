import {
  ChangeDetectorRef,
  Component,
  inject,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import {
  MatPaginator,
  MatPaginatorModule,
  PageEvent,
} from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { finalize } from 'rxjs';
import { AuthService } from '../../service/auth.service';
import { LoadingService } from '../../service/loading.service';
import { moduleName } from '../../static/info';

const {
  getServiceProviderDtls,
  updServiceProviderDtls,
  saveServiceProviderDtls,
  delServiceProviderDtls,
} = moduleName;

@Component({
  selector: 'app-get-service-provider',
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatIconModule,
    MatMenuModule,
    MatTooltipModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatSelectModule,
    MatOptionModule,
  ],
  templateUrl: './get-service-provider.component.html',
  styleUrl: './get-service-provider.component.scss',
})
export class GetServiceProviderComponent {
  private api = inject(AuthService);
  private snackBar = inject(MatSnackBar);
  public loading = inject(LoadingService);
  private cdr = inject(ChangeDetectorRef);
  private dialog = inject(MatDialog);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('editDialog') editDialog!: TemplateRef<any>;
  @ViewChild('saveDialog') saveDialog!: TemplateRef<any>;
  @ViewChild('deleteDialog') deleteDialog!: TemplateRef<any>;
  dialogRef!: MatDialogRef<any>;

  dataSource = new MatTableDataSource<any>([]);
  displayedColumns: string[] = [
    'sno',
    'keyword',
    'uatUrl',
    'userName',
    'pwd',
    'clientId',
    'clientSecret',
    'grantType',
    'produrl',
    'publicKey',
    'privateKey',
    'publicKeyLinux',
    'privateKeyLinux',
    'islive',
    'more',
  ];

  showTable = true;
  pageSize = 9;
  pageIndex = 0;
  estimatedTotal = 0;
  currentPage = 0;
  allData: any[] = [];
  userData: any[] = [];

  serviceProvider: FormGroup;
  editForm: FormGroup;
  saveForm: FormGroup;
  deleteForm: FormGroup;
  constructor(private fb: FormBuilder) {
    this.serviceProvider = this.fb.group({ type: [''] });

    this.editForm = this.fb.group({
      keyword: [{ value: '', disabled: true }], // not editable
      type: [{ value: '', disabled: true }], // not editable
      uatUrl: [''],
      userName: [''],
      pwd: [''],
      clientId: [''],
      clientSecret: [''],
      grantType: [''],
      produrl: [''],
      publicKey: [''],
      privateKey: [''],
      publicKeyLinux: [''],
      privateKeyLinux: [''],
      islive: ['', [Validators.pattern('^[0,1]{1}$')]],
    });
    this.saveForm = this.fb.group({
      keyword: [''],
      type: [''],
      uatUrl: [''],
      produrl: [''],
      userName: [''],
      pwd: [''],
      clientId: [''],
      clientSecret: [''],
      grantType: [''],
      publicKey: [''],
      privateKey: [''],
      publicKeyLinux: [''],
      privateKeyLinux: [''],
      islive: ['', [Validators.pattern('^[0,1]{1}$')]],
    });
    this.deleteForm = this.fb.group({
      type: [''],
      keyword: [''],
    });
  }
  providerFields = [
    { name: 'uatUrl', label: 'UAT URL' },
    { name: 'produrl', label: 'PROD URL' },
    { name: 'userName', label: 'User Name' },
    { name: 'pwd', label: 'Password' },
    { name: 'clientId', label: 'Client ID' },
    { name: 'clientSecret', label: 'Client Secret' },
    { name: 'grantType', label: 'Grant Type' },
    { name: 'publicKey', label: 'Public Key' },
    { name: 'privateKey', label: 'Private Key' },
    { name: 'publicKeyLinux', label: 'Public Key Linux' },
    { name: 'privateKeyLinux', label: 'Private Key Linux' },
    { name: 'islive', label: 'Is Live (0 or 1)' }, // 👈 add here
  ];

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
      this.estimatedTotal = this.dataSource.filteredData.length;
      this.cdr.markForCheck();
    }
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.cdr.detectChanges();
  }

  getProviderDetails(pageIndex: number, pageSize: number) {
    const payload = this.serviceProvider.value;
    this.loading.show();
    this.api
      .manageAdminTasks(getServiceProviderDtls, payload)
      .pipe(finalize(() => this.loading.hide()))
      .subscribe({
        next: (res) => {
          const { code, message, value } = res;
          if (code === 200) {
            try {
              const parsed =
                typeof value === 'string' ? JSON.parse(value) : value;
              this.userData = parsed;
              this.dataSource.data = this.userData;
              this.cdr.detectChanges();
            } catch (err) {
              this.snackBar.open('Failed to parse provider details', '✖', {
                duration: 3000,
                panelClass: ['error-snackbar'],
              });
            }
          } else {
            this.snackBar.open(message, '✖', {
              duration: 3000,
              panelClass: ['error-snackbar'],
            });
          }
        },
        error: () => {
          this.snackBar.open(
            'An error occurred while fetching providers',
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
    const cleanedRow = {
      ...row,
      userName: row.userName?.trim() || '',
      pwd: row.pwd?.trim() || '',
      clientId: row.clientId?.trim() || '',
      clientSecret: row.clientSecret?.trim() || '',
      grantType: row.grantType?.trim() || '',
      type: this.serviceProvider.value.type,
    };

    this.editForm.patchValue(cleanedRow);
    this.dialogRef = this.dialog.open(this.editDialog, {
      width: '600px',
      data: row,
    });
    this.cdr.detectChanges();
  }

  saveEditedRow() {
    if (this.editForm.valid) {
      const payload = this.editForm.getRawValue(); // includes disabled fields
      payload.type = this.serviceProvider.value.type; // ensure type included
      console.log('payloads', payload);
      this.api.manageAdminTasks(updServiceProviderDtls, payload).subscribe({
        next: (res) => {
          const { code, message } = res;
          if (code === 200) {
            const index = this.dataSource.data.findIndex(
              (item) => item.keyword === payload.keyword
            );
            if (index !== -1) {
              this.dataSource.data[index] = { ...payload };
              this.dataSource._updateChangeSubscription();
            }

            this.snackBar.open('Provider updated successfully', '✔', {
              duration: 2000,
              panelClass: ['success-snackbar'],
            });
            this.dialogRef.close();
            this.getProviderDetails(0, 9);
          } else {
            this.snackBar.open(message || 'Update failed', '✖', {
              duration: 2000,
              panelClass: ['error-snackbar'],
            });
          }
          this.cdr.markForCheck();
        },
        error: () => {
          this.snackBar.open('Error updating provider', '✖', {
            duration: 2000,
            panelClass: ['error-snackbar'],
          });
          this.cdr.markForCheck();
        },
      });
    }
  }
  openSaveDialog() {
    console.log('SAVE');
    this.saveForm.reset();
    this.dialogRef = this.dialog.open(this.saveDialog, {
      width: '600px',
    });
  }
  openDeleteDialog() {
    console.log('Delete');
    this.deleteForm.reset();
    this.dialogRef = this.dialog.open(this.deleteDialog, {
      width: '600px',
    });
  }
  saveNewProvider() {
    if (this.saveForm.valid) {
      const payload = this.saveForm.value;
      this.api.manageAdminTasks(saveServiceProviderDtls, payload).subscribe({
        next: (res) => {
          const { code, message } = res;
          if (code === 200) {
            this.snackBar.open('Provider saved successfully', '✔', {
              duration: 2000,
              panelClass: ['success-snackbar'],
            });
            this.dialogRef.close();
            this.getProviderDetails(0, 9);
          } else {
            this.snackBar.open(message || 'Save failed', '✖', {
              duration: 2000,
              panelClass: ['error-snackbar'],
            });
          }
        },
        error: () => {
          this.snackBar.open('Error saving provider', '✖', {
            duration: 2000,
            panelClass: ['error-snackbar'],
          });
        },
      });
    }
  }
  deleteNewProvider() {
    if (this.deleteForm.valid) {
      const payload = this.deleteForm.value;
      console.log('Delete', payload);
      this.api.manageAdminTasks(delServiceProviderDtls, payload).subscribe({
        next: (res) => {
          const { code, message } = res;
          if (code === 200) {
            this.snackBar.open(message, '✔', {
              duration: 2000,
              panelClass: ['success-snackbar'],
            });
            this.dialogRef.close();
            this.getProviderDetails(0, 9);
            this.deleteForm.reset();
          } else {
            this.snackBar.open(message || 'Save failed', '✖', {
              duration: 2000,
              panelClass: ['error-snackbar'],
            });
          }
        },
        error: () => {
          this.snackBar.open('Error saving provider', '✖', {
            duration: 2000,
            panelClass: ['error-snackbar'],
          });
        },
      });
    }
  }
}
