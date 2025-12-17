import {
  Component,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  AfterViewInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import {
  MatPaginator,
  MatPaginatorModule,
  PageEvent,
} from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatDatepickerModule } from '@angular/material/datepicker';
import {
  MatDateRangePicker,
  MatDateRangeInput,
} from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-reusable-table',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    ReactiveFormsModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './reusable-table.component.html',
  styleUrls: ['./reusable-table.component.scss'],
})
export class ReusableTableComponent implements AfterViewInit, OnChanges {
  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      companyId: [''],
      fromDate: [''],
      toDate: [''],
    });
  }

  @Input() title: string = '';
  @Input() displayedColumns: { key: string; label: string }[] = [];
  @Input() searchable: boolean = false;
  @Input() paginatable: boolean = true;
  @Input() pageSize: number = 10;
  @Input() currentPage: number = 0;
  @Input() noDataMessage: string = 'No records found';
  @Input() noDataImage: string = '';
  @Input() selectedOption: string = 'Date';
  @Input() action: string = ''; // Changed from string[] to string

  @Output() rowClick = new EventEmitter<any>();
  @Output() filter = new EventEmitter<string>();
  @Output() pageChange = new EventEmitter<PageEvent>();
  @Output() actionClick = new EventEmitter<{ type: string; row: any }>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  dataSource = new MatTableDataSource<any>();
  private _data: any[] = [];

  columnKeys: string[] = [];
  allColumnKeys: string[] = [];

  @Input()
  set data(value: any[]) {
    this._data = value || [];
    this.initializeTable();
  }

  get data(): any[] {
    return this._data;
  }

  ngAfterViewInit(): void {
    this.initializeTable();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['displayedColumns'] || changes['action']) {
      this.columnKeys = this.displayedColumns.map((col) => col.key);
      this.allColumnKeys = [...this.columnKeys];
      if (this.action) {
        this.allColumnKeys.push('action');
      }
      this.initializeTable();
    }
  }

  initializeTable(): void {
    this.dataSource = new MatTableDataSource(this._data);
    if (this.paginatable) {
      this.dataSource.paginator = this.paginator;
    }
    this.dataSource.sort = this.sort;
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();
    this.dataSource.filter = filterValue;
    this.filter.emit(filterValue);
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  onRowClick(row: any): void {
    this.rowClick.emit(row);
  }

  onPageChange(event: PageEvent): void {
    this.pageChange.emit(event);
  }

  onActionClick(type: string, row: any): void {
    this.actionClick.emit({ type, row });
  }
}
