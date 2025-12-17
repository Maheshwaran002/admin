import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReusableTableComponent } from '../reusable-table/reusable-table.component';

@Component({
  selector: 'app-check',
  standalone: true,
  imports: [CommonModule, ReusableTableComponent],
  templateUrl: './check.component.html',
  styleUrl: './check.component.scss',
})
export class CheckComponent implements OnInit {
  columns = [
    { key: 'invoiceId', label: 'Invoice ID' },
    { key: 'customerName', label: 'Customer Name' },
    { key: 'amount', label: 'Amount' },
    { key: 'status', label: 'Status' },
    { key: 'date', label: 'Date' },
  ];

  invoiceData = [
    {
      invoiceId: 'INV001',
      customerName: 'Alice',
      amount: 1000,
      status: 'Paid',
      date: '2025-07-01',
    },
    {
      invoiceId: 'INV002',
      customerName: 'Bob',
      amount: 750,
      status: 'Pending',
      date: '2025-07-05',
    },
    {
      invoiceId: 'INV003',
      customerName: 'Charlie',
      amount: 600,
      status: 'Unpaid',
      date: '2025-07-06',
    },
  ];

  ngOnInit(): void {}

  handleRowClick(row: any): void {
    console.log('Row clicked:', row);
  }

  handleFilter(value: string): void {
    console.log('Filter applied:', value);
  }

  handlePageChange(event: any): void {
    console.log('Page changed:', event);
  }

  handleSearchSubmit(values: any): void {
    console.log('Search form submitted:', values);
  }
  handleAction(event: { type: string; row: any }): void {
    const { type, row } = event;
    switch (type) {
      case 'edit':
        this.editRow(row);
        break;
      case 'delete':
        this.deleteRow(row);
        break;
      case 'print':
        this.printRow(row);
        break;
      default:
        console.warn(`Unknown action: ${type}`);
    }
  }
  private editRow(row: any): void {
    console.log('Edit row:', row);
    // Implement edit logic, e.g., open a dialog or navigate to an edit page
  }

  // Example delete handler
  private deleteRow(row: any): void {
    console.log('Delete row:', row);
    // Implement delete logic, e.g., call a service to delete the row
  }

  // Example print handler
  private printRow(row: any): void {
    console.log('Print row:', row);
    // Implement print logic, e.g., generate a PDF or open print dialog
    window.print();
  }
}
