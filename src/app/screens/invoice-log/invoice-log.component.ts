import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  ViewChild,
  TemplateRef,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import {
  MatPaginator,
  MatPaginatorModule,
  PageEvent,
} from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { AuthService } from '../../service/auth.service';
import { LoadingService } from '../../service/loading.service';
import { environment } from '../../../environment/environment';
import { Clipboard, ClipboardModule } from '@angular/cdk/clipboard';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { moduleName } from '../../static/info';
const { invoiceLog } = moduleName;

const { NORECORD_IMG_URL } = environment;

@Component({
  selector: 'app-invoice-log',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatDatepickerModule,
    MatInputModule,
    MatTableModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatIconModule,
    MatTooltipModule,
    MatPaginatorModule,
    MatSortModule,
    MatDialogModule,
    ClipboardModule,
  ],
  templateUrl: './invoice-log.component.html',
  styleUrl: './invoice-log.component.scss',
  providers: [provideNativeDateAdapter()],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvoiceLogComponent implements AfterViewInit {
  private api = inject(AuthService);
  public loading = inject(LoadingService);
  private snackBar = inject(MatSnackBar);
  private clipboard = inject(Clipboard);
  private dialog = inject(MatDialog);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild('detailsDialog') detailsDialog!: TemplateRef<any>;

  dataSource = new MatTableDataSource<any>([]);
  expandedRow: any = null;
  selectedRow: any = null;
  allData: any[] = [];
  estimatedTotal = 0;
  pageSize = 10;
  currentPage = 0;
  noRecord = `${NORECORD_IMG_URL}`;
  displayedColumns: string[] = [
    'sno',
    'compId',
    'moduleName',
    'effDate',
    'txnId',
    'callBackStatus',
  ];
  editingRow: any = null;
  editedRow: any = {};
  dialogRef!: MatDialogRef<any>;
  invoiceLog: FormGroup;
  selectedOption: string = '';
  showTable = true;
  placeholderText: string = 'Select an option';

  options = [
    { value: 'companyId', placeholder: 'Enter company Id', name: 'Company Id' },
    {
      value: 'transactionId',
      placeholder: 'Enter transaction Id',
      name: 'Transaction Id',
    },
    { value: 'Date', placeholder: 'Enter Company Id', name: 'Date' },
  ];

  constructor(private fb: FormBuilder, private cdr: ChangeDetectorRef) {
    this.invoiceLog = this.fb.group({
      type: [''],
      fromDate: [''],
      toDate: [''],
      compId: [''],
      txnId: [''],
    });
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.cdr.detectChanges();
  }

  onOptionChange() {
    const selected = this.options.find(
      (opt) => opt.value === this.selectedOption
    );
    this.placeholderText = selected?.placeholder ?? 'Select an option';
  }

  getInvoiceReport(pageIndex: number, pageSize: number) {
    const formValue = this.invoiceLog.value;
    let payload: any = { type: this.selectedOption };

    if (this.selectedOption === 'companyId')
      payload = { ...payload, compId: formValue.compId };
    else if (this.selectedOption === 'transactionId')
      payload = { ...payload, txnId: formValue.txnId };
    else if (this.selectedOption === 'Date')
      payload = {
        ...payload,
        fromDate: formValue.fromDate,
        toDate: formValue.toDate,
        compId: formValue.compId,
      };

    this.api.manageAdminTasks(invoiceLog, payload).subscribe({
      next: (res) => {
        const { code, value, response, message } = res;
        if (code === 200) {
          this.allData = res.value || [];
          this.estimatedTotal = this.allData.length;
          this.showTable = this.allData.length > 0;
          this.dataSource.data = this.allData;
          this.dataSource.paginator = this.paginator;
          if (this.paginator) {
            this.paginator.length = this.estimatedTotal;
            this.paginator.pageIndex = pageIndex;
            this.paginator.pageSize = pageSize;
          }
        } else {
          this.snackBar.open(message, '✖', {
            duration: 2000,
            panelClass: ['error-snackbar'],
          });
          this.dataSource.data = [];
        }
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error:', error);
      },
    });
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
      if (success) {
        this.snackBar.open('Copied to clipboard', '✖', {
          duration: 2000,
          panelClass: ['success-snackbar'],
        });
      } else {
        this.snackBar.open('Failed to copy', '✖', {
          duration: 2000,
          panelClass: ['error-snackbar'],
        });
      }
    } else {
      this.snackBar.open('Nothing to copy', '✖', {
        duration: 2000,
        panelClass: ['success-snackbar'],
      });
    }
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.cdr.detectChanges();
  }

  stringifyData(data: any): string {
    return data ? JSON.stringify(data, null, 2) : 'Not available';
  }
}
