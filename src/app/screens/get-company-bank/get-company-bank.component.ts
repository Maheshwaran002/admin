import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  inject,
  TemplateRef,
  ViewChild,
  OnInit,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import {
  MatPaginator,
  MatPaginatorModule,
  PageEvent,
} from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { LoadingService } from '../../service/loading.service';
import { AuthService } from '../../service/auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { finalize, retry } from 'rxjs';
import { MatSort, MatSortModule } from '@angular/material/sort';
import {
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { Clipboard } from '@angular/cdk/clipboard';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { moduleName } from '../../static/info';

const { getCompBank, editBank, delBank } = moduleName;

@Component({
  selector: 'app-get-company-bank',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatExpansionModule,
    MatButtonModule,
    MatIconModule,
    MatPaginatorModule,
    MatSortModule,
    MatDialogModule,
    MatMenuModule,
    MatTooltipModule,
  ],
  templateUrl: './get-company-bank.component.html',
  styleUrl: './get-company-bank.component.scss',
})
export class GetCompanyBankComponent {
  private api = inject(AuthService);
  public loading = inject(LoadingService);
  private snackBar = inject(MatSnackBar);
  private cdr = inject(ChangeDetectorRef);
  private clipboard = inject(Clipboard);
  private dialog = inject(MatDialog);

  getCompanyBank: FormGroup;
  editForm: FormGroup;
  dataSource = new MatTableDataSource<any>([]);
  displayedColumns: string[] = [
    'sno',
    'compId',
    'custMapId',
    'accountDetails',
    'bankDetails',
    'businessDetails',
    'flags',
    'status',
    'ifscCode',
    'corpId',
    'corpUserId',
    'aliasId',
    'more',
  ];
  showTable = true;
  selectedRow: any = null;
  pageSize = 10;
  pageIndex = 0;
  estimatedTotal = 0;
  currentPage = 0;
  allData: any[] = [];
  dialogRef!: MatDialogRef<any>;
  selectedElement: any = null;

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('detailsDialog') detailsDialog!: TemplateRef<any>;
  @ViewChild('confirmDeleteByIdDialog')
  confirmDeleteByIdDialog!: TemplateRef<any>;
  @ViewChild('editDialog') editDialog!: TemplateRef<any>;

  constructor(private fb: FormBuilder) {
    this.getCompanyBank = this.fb.group({
      compId: [],
    });
    this.editForm = this.fb.group({
      id: [''],
      accNo: [''],
      ifscCode: [''],
      corpId: [''],
      corpUserId: [''],
      aliasId: [''],
    });
  }

  // ngOnInit() {
  //   this.getComp(this.pageIndex, this.pageSize);
  // }

  ngAfterViewInit() {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
    this.cdr.detectChanges();
  }

  getComp(pageIndex: number = 0, pageSize: number = 10) {
    this.loading.show();
    const payload = {
      ...this.getCompanyBank.value,
      pageIndex,
      pageSize,
    };

    this.api
      .manageAdminTasks(getCompBank, payload)
      .pipe(
        retry({ count: 2, delay: 1000 }),
        finalize(() => this.loading.hide())
      )
      .subscribe({
        next: (res) => {
          console.log('getComp Response:', res);
          const { code, value, message, totalCount } = res;

          if (code === 200) {
            // ✅ Normalize data to keep property names consistent
            this.allData = (value || []).map((item: any) => ({
              ...item,
              // normalize corpUsrId so UI always works
              corpUsrId: item.corpUsrId ?? item.corpUserId ?? '',
              // also normalize other mismatched keys if needed
              corpId: item.corpId ?? '',
              aliasId: item.aliasId ?? '',
            }));

            console.log('Normalized allData:', this.allData);

            this.estimatedTotal = totalCount || this.allData.length;
            this.showTable = this.allData.length > 0;

            this.dataSource = new MatTableDataSource(this.allData);
            this.dataSource.sort = this.sort;
            this.dataSource.paginator = this.paginator;

            if (this.paginator) {
              this.paginator.length = this.estimatedTotal;
              this.paginator.pageIndex = pageIndex;
              this.paginator.pageSize = pageSize;
            }

            this.cdr.detectChanges();
          } else {
            this.snackBar.open(message, '✖', {
              duration: 2000,
              panelClass: ['error-snackbar'],
            });
            this.dataSource.data = [];
          }
        },
        error: () => {
          this.snackBar.open('Failed to fetch data', '✖', {
            duration: 2000,
            panelClass: ['error-snackbar'],
          });
        },
      });
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.getComp(this.currentPage, this.pageSize);
    this.cdr.detectChanges();
  }

  openDetailsDialog(row: any) {
    this.selectedRow = row;
    this.dialogRef = this.dialog.open(this.detailsDialog, {
      width: '60%',
      maxHeight: '80vh',
      data: row,
    });
    this.cdr.detectChanges();
  }

  copyToClipboard(text: any) {
    if (text) {
      const textString = JSON.stringify(text, null, 2);
      const success = this.clipboard.copy(textString);
      this.snackBar.open(
        success ? 'Copied to clipboard' : 'Failed to copy',
        '✖',
        {
          duration: 2000,
          panelClass: success ? ['success-snackbar'] : ['error-snackbar'],
        }
      );
    } else {
      this.snackBar.open('Nothing to copy', '✖', {
        duration: 2000,
        panelClass: ['success-snackbar'],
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

  editRow(row: any) {
    this.editForm.patchValue({
      id: row.id,
      accNo: row.accNo,
      ifscCode: row.ifscCode,
      corpId: row.corpId,
      corpUserId: row.corpUsrId,
      aliasId: row.aliasId,
    });

    this.dialogRef = this.dialog.open(this.editDialog, {
      width: '400px',
      data: row,
    });
  }

  saveEditedRow() {
    if (this.editForm.valid) {
      const payload = {
        bankId: this.editForm.value.id,
        accNo: this.editForm.value.accNo,
        ifscCode: this.editForm.value.ifscCode,
        corpId: this.editForm.value.corpId,
        corpUsrId: this.editForm.value.corpUserId, // Match backend field name
        aliasId: this.editForm.value.aliasId,
      };

      console.log('Edit payload:', JSON.stringify(payload, null, 2));
      this.loading.show();
      this.api
        .manageAdminTasks(editBank, payload)
        .pipe(finalize(() => this.loading.hide()))
        .subscribe({
          next: (res) => {
            console.log(
              'editBank Full Response:',
              JSON.stringify(res, null, 2)
            );
            if (res.code === 200) {
              const index = this.dataSource.data.findIndex(
                (item) => item.id === payload.bankId
              );
              if (index !== -1) {
                this.dataSource.data[index] = {
                  ...this.dataSource.data[index],
                  accNo: payload.accNo,
                  ifscCode: payload.ifscCode,
                  corpId: payload.corpId,
                  corpUsrId: payload.corpUsrId, // Update normalized field
                  aliasId: payload.aliasId,
                };
                this.dataSource._updateChangeSubscription();
                this.cdr.detectChanges();
              }
              this.snackBar.open('Row updated successfully', '✖', {
                duration: 2000,
                panelClass: ['success-snackbar'],
              });
              this.dialogRef.close();
              setTimeout(() => {
                this.getComp(this.currentPage, this.pageSize);
              }, 3000); // Increased delay
            } else {
              this.snackBar.open(res.message || 'Update failed', '✖', {
                duration: 2000,
                panelClass: ['error-snackbar'],
              });
            }
          },
          error: (err) => {
            console.error('editBank Error:', err);
            this.snackBar.open('Error updating row: ' + err.message, '✖', {
              duration: 2000,
              panelClass: ['error-snackbar'],
            });
          },
        });
    }
  }

  deleteRow(element: any) {
    this.selectedElement = element;
    this.dialogRef = this.dialog.open(this.confirmDeleteByIdDialog, {
      width: '300px',
    });

    this.dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loading.show();
        const payload = { bankId: element.id };
        this.api
          .manageAdminTasks(delBank, payload)
          .pipe(finalize(() => this.loading.hide()))
          .subscribe({
            next: (res) => {
              if (res.code === 200) {
                this.snackBar.open(res.message || 'Row deleted', '✖', {
                  duration: 3000,
                  panelClass: ['success-snackbar'],
                });
                this.getComp(this.currentPage, this.pageSize);
              } else {
                this.snackBar.open(res.message || 'Failed to delete', '✖', {
                  duration: 2000,
                  panelClass: ['error-snackbar'],
                });
              }
            },
            error: () => {
              this.snackBar.open('Delete error', '✖', {
                duration: 3000,
                panelClass: ['error-snackbar'],
              });
            },
          });
      }
    });
  }

  onYesClick() {
    if (this.dialogRef) {
      this.dialogRef.close(true);
    }
  }

  onYesClicked() {
    if (this.dialogRef) {
      this.dialogRef.close(true);
    }
  }
}
