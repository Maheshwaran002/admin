import {
  ChangeDetectorRef,
  Component,
  inject,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { AuthService } from '../../service/auth.service';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';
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
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { moduleName } from '../../static/info';
import { MatButtonModule } from '@angular/material/button';
import { LoadingService } from '../../service/loading.service';
const { editBankList, getAllBankList } = moduleName;

@Component({
  selector: 'app-get-bank-list',
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginator,
    MatIconModule,
    MatMenuModule,
    MatTooltipModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule,
    ReactiveFormsModule,
    MatButtonModule,
  ],
  templateUrl: './get-bank-list.component.html',
  styleUrl: './get-bank-list.component.scss',
})
export class GetBankListComponent {
  private api = inject(AuthService);
  private snackBar = inject(MatSnackBar);
  public loading = inject(LoadingService);
  private cdr = inject(ChangeDetectorRef);
  private dialog = inject(MatDialog);
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('editDialog') editDialog!: TemplateRef<any>;

  dataSource = new MatTableDataSource<any>([]);
  displayedColumns: string[] = [
    'sno',
    'id',
    'bankName',
    'bankCode',
    'ifsc',
    'accVerifyFlg',
    'balanceFlg',
    'otpTxnFlg',
    'status',
    'effDate',
    'transType',
    'stmtFlg',
    'nameLookUp',
    'more',
  ];
  dialogRef!: MatDialogRef<any>;
  showTable = true;
  pageSize = 9;
  pageIndex = 0;
  estimatedTotal = 0;
  currentPage = 0;
  allData: any[] = [];
  editingRow: any = null;
  editedRow: any = {};
  selectedElement: any = null;
  editForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.editForm = this.fb.group({
      id: [''],
      bankName: [''],
      bankCode: [''],
      transType: [''],
      ifsc: [''],
      status: ['', [Validators.pattern('^[0,1]{1}$')]],
      otpTxnFlg: ['', [Validators.pattern('^[0,1]{1}$')]],
      balanceFlg: ['', [Validators.pattern('^[0,1]{1}$')]],
      stmtFlg: ['', [Validators.pattern('^[0,1]{1}$')]],
      accVerifyFlg: ['', [Validators.pattern('^[0,1]{1}$')]],
      nameLookUp: ['', [Validators.pattern('^[0,1]{1}$')]],
    });
  }

  ngOnInit() {
    this.getBankList(0, 9);
  }
  toUpperCase(controlName: string) {
    const value = this.editForm.get(controlName)?.value;
    if (value) {
      this.editForm
        .get(controlName)
        ?.setValue(value.toUpperCase(), { emitEvent: false });
    }
  }
  ngAfterViewInit() {
    // this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
    this.cdr.detectChanges();
  }
  getBankList(pageIndex: number, pageSize: number) {
    const payload = {
      value: {},
    };
    this.api.manageAdminTasks(getAllBankList, payload).subscribe({
      next: (res) => {
        const { code, value, message } = res;
        if (code === 200) {
          this.allData = value || [];
          // The check for empty data should ideally be here as well
          if (this.allData.length === 0) {
            this.snackBar.open(message || 'No data available', '✖', {
              duration: 2000,
              panelClass: ['error-snackbar'],
            });
            this.showTable = false; // Hide the table if no data is found
            this.dataSource.data = []; // Clear the table data
          } else {
            this.showTable = true;
            this.dataSource.data = this.allData;
            if (this.paginator) {
              this.paginator.length = this.allData.length;
              this.paginator.pageIndex = pageIndex;
              this.paginator.pageSize = pageSize;
            }
          }
        } else {
          // This 'else' block handles non-200 success codes
          this.snackBar.open(message, '✖', {
            duration: 2000,
            panelClass: ['error-snackbar'],
          });
          this.dataSource.data = [];
        }
        this.cdr.markForCheck();
      },
      error: (err) => {
        // This is the key part: handling a network or server error
        this.snackBar.open(
          'Failed to fetch bank list. Please try again.',
          '✖',
          {
            duration: 2000,
            panelClass: ['error-snackbar'],
          }
        );
        this.dataSource.data = []; // Clear the data source on error

        this.cdr.markForCheck();
      },
    });
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.cdr.detectChanges();
  }

  editRow(row: any) {
    this.editForm.patchValue({
      id: row.id,
      bankName: row.bankName,
      bankCode: row.bankCode,
      transType: row.transType,
      ifsc: row.ifsc,
      status: row.status,
      otpTxnFlg: row.otpTxnFlg,
      balanceFlg: row.balanceFlg,
      stmtFlg: row.stmtFlg,
      nameLookUp: row.nameLookUp,
      accVerifyFlg: row.accVerifyFlg,
    });
    this.dialogRef = this.dialog.open(this.editDialog, {
      width: '500px',
      data: row,
    });
    this.cdr.detectChanges();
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
  saveEditedRow() {
    if (this.editForm.valid) {
      // const stringifyPayload = this.editForm.toS
      // // console.log("payloadOfEditBankList",stringifyPayload)
      const payload = {
        id: this.editForm.value.id.toString(),
        bankName: this.editForm.value.bankName,
        bankCode: this.editForm.value.bankCode,
        transType: this.editForm.value.transType.toString(),
        ifsc: this.editForm.value.ifsc,
        status: this.editForm.value.status.toString(),
        otpTxnFlg: this.editForm.value.otpTxnFlg.toString(),
        balFlg: this.editForm.value.balanceFlg.toString(),
        stmtFlg: this.editForm.value.stmtFlg.toString(),
        accVerFlg: this.editForm.value.accVerifyFlg.toString(),
        nameLookUp: this.editForm.value.nameLookUp.toString(),
      };

      console.log('payloadOfEditBankList', payload);
      this.api.manageAdminTasks(editBankList, payload).subscribe({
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
                bankName: payload.bankName,
                bankCode: payload.bankCode,
                transType: payload.transType,
                ifsc: payload.ifsc,
                status: payload.status,
                otpTxnFlg: payload.otpTxnFlg,
                balanceFlg: payload.balFlg,
                stmtFlg: payload.stmtFlg,
                accVerFlg: payload.accVerFlg,
                nameLookUp: payload.nameLookUp,
              };
              this.dataSource._updateChangeSubscription();
            }

            this.snackBar.open('Row Updated Successfully', '✖', {
              duration: 2000,
              panelClass: ['success-snackbar'],
            });
            this.dialogRef.close();
            this.getBankList(0, 9);
            console.log(this.getBankList(0, 9));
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
}
