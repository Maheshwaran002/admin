import { Component, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';

import { AuthService } from '../../service/auth.service';

interface DynamicColumn {
  id: string;
  header: string;
}

@Component({
  selector: 'app-report',
  standalone: true,
  templateUrl: './reports.component.html',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    
  ]
})
export class ReportsComponent implements OnInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  reportForm!: FormGroup;
  selectedReport = 'TRANSACTION';
  loading = false;
    pageSize = 5; // Default page size
  pageIndex = 0; // Default page index
  estimatedTotal = 0; // Total items for paginator
  currentPage = 0;
  dataSource = new MatTableDataSource<any>([]);
  displayedColumns: string[] = [];
  allColumns: DynamicColumn[] = [];

  reportTypes = [
    { label: 'Transaction Report', value: 'TRANSACTION' },
    { label: 'Customer Report', value: 'CUSTOMER' },
    { label: 'Date Wise Report', value: 'DATE' },
    { label: 'Company Settings', value: 'SETTINGS' }
  ];

  approveOptions = [
    { label: 'True', value: true },
    { label: 'False', value: false }
  ];

  columnConfig: Record<string, DynamicColumn[]> = {
  TRANSACTION: [
    { id: 'txnId', header: 'Transaction ID' },
    { id: 'batchId', header: 'Batch ID' },
    { id: 'accNo', header: 'Account No' },
    { id: 'accName', header: 'Account Name' },
    { id: 'ifscCode', header: 'IFSC Code' },
    { id: 'amount', header: 'Amount' },
    { id: 'paymentStatus', header: 'Payment Status' },
    { id: 'transMode', header: 'Transaction Mode' },
    { id: 'txnRemarks', header: 'Remarks' },
    { id: 'babkAbbr', header: 'Bank Name' },
    { id: 'payModule', header: 'Pay Module' },
    { id: 'usrId', header: 'User ID' },
    { id: 'utrNo', header: 'UTR No' }
  ],

    CUSTOMER : [
  { id: 'compId', header: 'Customer ID' },
  { id: 'compName', header: 'Customer Name' },
  { id: 'primaryEmail', header: 'Email' },
  { id: 'PrimaryPhone', header: 'Phone Number' },
  { id: 'accNo', header: 'Account Number' },
  { id: 'accStatus', header: 'Account Status' },
  { id: 'b2bStatus', header: 'B2B Status' },
  { id: 'ifsc', header: 'IFSC Code' },
  { id: 'effDate', header: 'Effective Date' }
],

    DATE: [
      { id: 'compId', header: 'Company ID' },
      { id: 'firstName', header: 'First Name' },
      { id: 'usrId', header: 'User ID' },
      { id: 'txnCount', header: 'Transaction Count' }
    ],
    SETTINGS: [
      { id: 'compId', header: 'Company ID' },
      { id: 'firstName', header: 'First Name' },
      { id: 'status', header: 'Status' },
      { id: 'message', header: 'Message' }
    ]
  };

  reportApiMap: Record<string, string> = {
    TRANSACTION: 'getTxnReportAll',
    CUSTOMER: 'getOnboardReportAll',
    DATE: 'getCustTxnCountAll',
    SETTINGS: 'compSettingUpd'
  };

  constructor(
    private fb: FormBuilder,
    private api: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.reportForm = this.fb.group({
      monthDate: [new Date()],
      compId: [''],
      approve: ['']
    });

    this.onReportChange();
  }

  onReportChange(): void {
    this.allColumns = this.columnConfig[this.selectedReport];
    this.displayedColumns = this.allColumns.map(c => c.id);

    // Clear old data
    this.dataSource.data = [];
  }

  onSearch(): void {
    this.callReportApi();
  }

  buildPayload() {
    if (this.selectedReport === 'SETTINGS') {
      return {
        compId: this.reportForm.get('compId')?.value,
        approve: this.reportForm.get('approve')?.value
      };
    }

    const date: Date = this.reportForm.get('monthDate')?.value;
    return {
      month: (date.getMonth() + 1).toString().padStart(2, '0'),
      year: date.getFullYear().toString()
    };
  }

  callReportApi(): void {
    const moduleName = this.reportApiMap[this.selectedReport];
    console.log('Calling API for module:', moduleName);
    if (!moduleName) return;

    this.loading = true;
    const payload = {value:{}}

    this.api.manageAdminTasks(moduleName, payload)
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (res: any) => {
          if (res?.code === 200) {
            console.log('API Response:', res);
            this.dataSource.data = res.value || [];
            this.dataSource.paginator = this.paginator;
          } else {
            this.dataSource.data = [];
          }
          this.cdr.markForCheck();
        },
        error: () => {
          this.dataSource.data = [];
        }
      });
  }

  getHeaderText(id: string): string {
    return this.allColumns.find(c => c.id === id)?.header || id;
  }
    onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.cdr.detectChanges(); // Ensure view is updated
  }
}
