import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  ViewChild,
  AfterViewInit,
  TemplateRef,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../service/auth.service';
import { LoadingService } from '../../service/loading.service';
import { Clipboard } from '@angular/cdk/clipboard';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  MatPaginator,
  MatPaginatorModule,
  PageEvent,
} from '@angular/material/paginator';
import {
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { moduleName } from '../../static/info';
import { TodayDateFormat } from '../../service/util.service';
const { getPayReqDtls } = moduleName;
@Component({
  selector: 'app-payment-log',
  standalone: true,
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
    MatSnackBarModule,
    MatIconModule,
    MatTooltipModule,
    MatPaginatorModule,
    MatDialogModule,
  ],
  templateUrl: './payment-log.component.html',
  styleUrls: ['./payment-log.component.scss'],
  providers: [provideNativeDateAdapter()],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaymentComponent implements AfterViewInit {
  private api = inject(AuthService);
  public loading = inject(LoadingService);
  private clipboard = inject(Clipboard);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('detailsDialog') detailsDialog!: TemplateRef<any>;

  dialogRef!: MatDialogRef<any>;
  paymentLog: FormGroup;
  selectedOption: string = '';
  showTable = true;
  placeholderText: string = 'Select an option';
  dataSource = new MatTableDataSource<any>([]);
  allData: any[] = [];
  estimatedTotal = 0;
  pageSize = 10;
  currentPage = 0;
  selectedRow: any = null;
  expandedRow: any = null;
  displayedColumns: string[] = [
    'sno',
    'compId',
    'moduleName',
    'effDate',
    'txnId',
    'callBackStatus',
  ];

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
    this.paymentLog = this.fb.group({
      type: [''],
      fromDate: [''],
      toDate: [''],
      compId: [''],
      txnId: [''],
    });
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.cdr.detectChanges(); // Ensure view is updated
  }

  onOptionChange() {
    const selected = this.options.find(
      (opt) => opt.value === this.selectedOption
    );
    this.placeholderText = selected?.placeholder ?? 'Select an option';
  }

  paymentLogDetails(pageIndex: number, pageSize: number) {
    const formValue = this.paymentLog.value;
    let payload: any = { type: this.selectedOption };
    if (this.selectedOption === 'companyId')
      payload = { ...payload, compId: formValue.compId };
    else if (this.selectedOption === 'transactionId')
      payload = { ...payload, txnId: formValue.txnId };
    else if (this.selectedOption === 'Date')
      payload = {
        ...payload,
        fromDate: TodayDateFormat(formValue.fromDate),
        toDate: TodayDateFormat(formValue.toDate),
        compId: formValue.compId,
      }; // Add date range for Date

    this.api.manageAdminTasks(getPayReqDtls, payload).subscribe({
      next: (res) => {
        const { code, value, response, message } = res;
        // console.log('API Response:', res);
        if (code === 200) {
          this.allData = res.value ?? [];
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
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error:', error);
      },
    });
  }

  openDetailsDialog(row: any) {
    this.selectedRow = row;
    this.dialogRef = this.dialog.open(this.detailsDialog, {
      width: '60%',
      maxHeight: '80vh',
      data: row, // Optional: passed for reference, but we use selectedRow directly
    });
    this.cdr.detectChanges();
  }

  copyToClipboard(text: any) {
    if (text) {
      this.clipboard.copy(JSON.stringify(text, null, 2));
      this.snackBar.open('Copied to clipboard', '✖', {
        duration: 2000,
        panelClass: ['success-snackbar'],
      });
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

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.cdr.detectChanges();
  }

  stringifyData(data: any): string {
    return data ? JSON.stringify(data, null, 2) : 'Not available';
  }
}
