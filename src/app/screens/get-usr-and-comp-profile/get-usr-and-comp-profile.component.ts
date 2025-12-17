import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, ViewChild } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { LoadingService } from '../../service/loading.service';
import { AuthService } from '../../service/auth.service';
import { finalize } from 'rxjs';
import { MatSortModule } from '@angular/material/sort';
import {
  MatPaginator,
  MatPaginatorModule,
  PageEvent,
} from '@angular/material/paginator';
import { CryptoService } from '../../service/crypto.service';

@Component({
  selector: 'app-get-usr-and-comp-profile',
  imports: [
    FormsModule,
    CommonModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MatTableModule,
    MatIconModule,
    MatMenuModule,
    MatButtonModule,
    MatSnackBarModule,
    MatSortModule,
    MatPaginatorModule,
  ],
  templateUrl: './get-usr-and-comp-profile.component.html',
  styleUrl: './get-usr-and-comp-profile.component.scss',
})
export class GetUsrAndCompProfileComponent {
  public loading = inject(LoadingService); // Injecting LoadingService
  private api = inject(AuthService);
  private snackBar = inject(MatSnackBar);
  private crypto = inject(CryptoService);
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  showTable = true;
  userData: any[] = [];
  dataSource = new MatTableDataSource<any>([]);
  displayedColumns: string[] = ['sno', 'user','company','bank'];
  estimatedTotal = 0;
  pageSize = 10;
  currentPage = 0;
  pageIndex=0;
  userCompanyLog: FormGroup;

  user_name:any=null;
  access_type:any=null;
  email_id:any=null;
  user_type:any=null;
  first_name:any=null;
  acc_name:any=null
  acc_no:any=null
  bank_abbr:any=null
  bank_name:any=null
  br_name:any=null
  ifsc_code:any=null
  name:any=null







  constructor(private fb: FormBuilder, private cdr: ChangeDetectorRef) {
    this.userCompanyLog = this.fb.group({ mobileNo: [''] });
  }
  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.cdr.detectChanges(); // Ensure view is updated
  }
  getUsrAndCompProfile(pageIndex: number, pageSize: number) {
    this.loading.show(); // Show loading indicator
    const payload = this.userCompanyLog.value; // Get form values
    this.api
      .manageAdminTasks('getUsrAndCompProfile', payload)
      .pipe(finalize(() => this.loading.hide()))
      .subscribe({
        next: (res) => {
          const { code, value:[{user_name,access_type,email_id,user_type,first_name,acc_name,acc_no,bank_abbr,bank_name,br_name,ifsc_code,name}], response, message } = res;

          this.user_name=this.crypto.ePaste(user_name)
          this.access_type=this.crypto.ePaste(access_type)
          this.email_id=this.crypto.ePaste(email_id)
          this.user_type=this.crypto.ePaste(user_type)
          this.first_name=this.crypto.ePaste(first_name)
          this.acc_name=this.crypto.ePaste(acc_name)
          this.acc_no=this.crypto.ePaste(acc_no)
          this.bank_abbr=this.crypto.ePaste(bank_abbr)
          this.bank_name=this.crypto.ePaste(bank_name)
          this.br_name=this.crypto.ePaste(br_name)
          this.ifsc_code=this.crypto.ePaste(ifsc_code)
          this.name=this.crypto.ePaste(name)







          if (code === 200) {
            this.userData = res.value||[]; // Wrap the object in an array
            this.estimatedTotal = this.userData.length;
            this.showTable = this.userData.length > 0;
            this.dataSource.data = this.userData;
            this.dataSource.paginator = this.paginator;
            if (this.paginator) {
              this.paginator.length = this.estimatedTotal;
              this.paginator.pageIndex = pageIndex;
              this.paginator.pageSize = pageSize;
            }
            console.log('res', this.dataSource.data);
            this.cdr.detectChanges();
          } else {
            this.snackBar.open(message, '✖', {
              duration: 2000,
              panelClass: ['error-snackbar'],
            });
          }
        },
        error: (error) => {
          // console.log('Error:', error); // Log any errors
        },
      });
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.cdr.detectChanges();
  }
  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    // Reset to the first page when filtering
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }
}
