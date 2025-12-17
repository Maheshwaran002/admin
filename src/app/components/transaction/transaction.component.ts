import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, signal, ViewChild, WritableSignal } from '@angular/core';
import {FormBuilder,FormGroup,FormsModule,ReactiveFormsModule,} from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatNativeDateModule } from '@angular/material/core';
import { AuthService } from '../../service/auth.service';
import { LoadingService } from '../../service/loading.service';
import { ActivatedRoute } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import {MatPaginator,MatPaginatorModule,PageEvent,} from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { finalize } from 'rxjs';
import { MatIcon } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { moduleName} from '../../static/info';
const { transReport} = moduleName

@Component({
  selector: 'app-transaction',
  standalone: true,
  imports: [CommonModule,FormsModule,ReactiveFormsModule,MatFormFieldModule,MatSelectModule,MatDatepickerModule,MatInputModule,
            MatProgressSpinnerModule,MatNativeDateModule,MatTableModule,MatPaginatorModule,MatIcon],
  templateUrl: './transaction.component.html',
  styleUrl: './transaction.component.scss',
})
export class TransactionComponent {
  private api = inject(AuthService);
  public loading = inject(LoadingService);
  private cdr = inject(ChangeDetectorRef);
  private snackBar = inject(MatSnackBar);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  dataSource = new MatTableDataSource<any>([]);
  displayedColumns: string[] = ['sno','custMapId','issuedDate','lock','refId','debitAccount','creditAccount','amount','paymentStatus',
                                'remarks'];
  showTable = true;
  selectedRow: any = null;
  expandedRow: any = null;
  pageSize = 5; // Default page size
  pageIndex = 0; // Default page index
  estimatedTotal = 0; // Total items for paginator
  currentPage = 0;
  transactionLog: FormGroup;
  transactionReport: any[] = [];
  
  constructor(private fb: FormBuilder) {
    this.transactionLog = this.fb.group({
      custId: [''],
      fromDate: [null],
      toDate: [null],
    });
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.cdr.detectChanges(); // Ensure view is updated
  }

  // private formatDate(date: Date | null): string | null {
  //   return date ? date.toISOString().split('T')[0] : null;
  // }

  private formatDate(date: Date | null): string | null {
  if (!date) return null;

  // const year = date.getFullYear();
  // const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
  // const day = String(date.getDate()).padStart(2, '0');

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

  transactionLogDetails(pageIndex: number, pageSize: number) {
    if (this.transactionLog.valid) {
      this.loading.show();
      const payload = {
        custMapId: this.transactionLog.get('custId')?.value || null,
        fromDate: this.formatDate(this.transactionLog.get('fromDate')?.value),
        toDate: this.formatDate(this.transactionLog.get('toDate')?.value),
      };

      this.api.manageAdminTasks(transReport,payload).pipe(finalize(() => this.loading.hide())).subscribe({
          next: (res) => {
            const{code,value,response,message } = res
            if(code===200){
            this.transactionReport = value || [];
            this.estimatedTotal = this.transactionReport.length;
            this.showTable = this.transactionReport.length > 0;
            this.dataSource.data = this.transactionReport;
            this.dataSource.paginator = this.paginator;
            if (this.paginator) {
              this.paginator.length = this.estimatedTotal;
              this.paginator.pageIndex = pageIndex;
              this.paginator.pageSize = pageSize;
            }
            }
            else{
              this.snackBar.open(message, '✖', {
                duration: 2000,
                panelClass: ['error-snackbar'],
              });
              this.dataSource.data=[]
            }
            this.cdr.markForCheck();
          },
          error: (error) => {
            // console.log('Error:', error);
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
  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.cdr.detectChanges(); // Ensure view is updated
  }
}
