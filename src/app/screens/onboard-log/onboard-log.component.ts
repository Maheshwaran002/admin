import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute } from '@angular/router';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { provideNativeDateAdapter } from '@angular/material/core';
import { AuthService } from '../../service/auth.service';
import { LoadingService } from '../../service/loading.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { finalize } from 'rxjs';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Clipboard } from '@angular/cdk/clipboard';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { PageEvent } from '@angular/material/paginator'; // Import PageEvent for pagination
import {
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { TodayDateFormat } from '../../service/util.service';
import { moduleName } from '../../static/info';
const { getOnboardDtls } = moduleName;

@Component({
  selector: 'app-onboard-log',
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatDatepickerModule,
    MatInputModule,
    ReactiveFormsModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatExpansionModule,
    MatButtonModule,
    MatIconModule,
    MatPaginatorModule,
    MatDialogModule,
  ],
  templateUrl: './onboard-log.component.html',
  styleUrl: './onboard-log.component.scss',
  providers: [provideNativeDateAdapter()],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OnboardLogComponent {
  private api = inject(AuthService);
  private snackBar = inject(MatSnackBar);
  private clipboard = inject(Clipboard);
  private dialog = inject(MatDialog);

  code: any;
  id: any;
  selectedOption: string = '';
  placeholderText: string = 'Select an option';
  selected: any = [];
  onBoardLog: FormGroup;
  showTable = true;
  dataSource = new MatTableDataSource<any>([]);
  onBoardLogData: any[] = [];
  estimatedTotal = 0;
  pageSize = 10;
  currentPage = 0;
  selectedRow: any = null;
  row: any = null;
  displayedColumns: string[] = [
    'sno',
    'compId',
    'moduleName',
    'effDate',
    'txnId',
    'callBackStatus',
  ];
  selectedElement: any = null;
  dialogRef!: MatDialogRef<any>;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('detailsDialog') detailsDialog!: TemplateRef<any>;

  constructor(private fb: FormBuilder, private cdr: ChangeDetectorRef) {
    this.onBoardLog = this.fb.group({
      type: [''],
      fromDate: [''],
      toDate: [],
      compId: [],
      txnId: [],
    });
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.cdr.detectChanges();
  }

  options = [
    {
      value: 'companyId',
      placeholder: 'Enter  company Id',
      name: 'Company Id',
    },
    {
      value: 'transactionId',
      placeholder: 'Enter transaction Id',
      name: 'Transaction Id',
    },
    { value: 'Date', placeholder: 'Enter company Id', name: 'Date' },
  ];

  onOptionChange() {
    this.selected = this.options.find(
      (opt) => opt.value === this.selectedOption
    );
    this.placeholderText = this.selected
      ? this.selected.placeholder
      : 'Select an option';
    // console.log("selected", this.selected)
  }

  onBoard(pageIndex: number, pageSize: number) {
    const formValue = this.onBoardLog.value;
    let payload: any = { type: this.selectedOption };
    if (this.selectedOption === 'companyId') {
      payload = { ...payload, compId: formValue.compId }; // Add compId for companyId
    } else if (this.selectedOption === 'transactionId') {
      payload = { ...payload, txnId: formValue.txnId }; // Add txnId for transactionId
    } else if (this.selectedOption === 'Date') {
      payload = {
        ...payload,
        fromDate: TodayDateFormat(formValue.fromDate),
        toDate: TodayDateFormat(formValue.toDate),
        compId: formValue.compId,
      }; // Add date range for Date
    }
    // console.log('Final Payload:', payload);
    this.api.manageAdminTasks(getOnboardDtls, payload).subscribe({
      next: (res) => {
        const { code, value, response, message } = res;
        if (code === 200) {
          this.code = code;
          this.onBoardLogData = res.value || [];
          this.estimatedTotal = this.onBoardLogData.length;
          this.showTable = this.onBoardLogData.length >= 0;
          this.dataSource.data = this.onBoardLogData;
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
        // console.log('Error', error);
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
    this.cdr.detectChanges(); // Trigger change detection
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

  stringifyData(data: any): string {
    return data ? JSON.stringify(data, null, 2) : 'Not available';
  }
}
