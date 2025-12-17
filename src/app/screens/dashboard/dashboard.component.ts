import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { SET_BASE_URL } from '../../../environment/environment';
import { AuthService } from '../../service/auth.service';
import { BankSelectionService } from '../../service/bank-selection.service';
import { CredentialsService } from '../../service/credentials.service';

interface Bank {
  bankName: string;
  role: string;
  aesKey: string;
  iv: string;
  url: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatSidenavModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatAutocompleteModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  constructor(
    private api: AuthService,
    private bankSelectionService: BankSelectionService,
    private routes: Router
  ) {}

  private credentials = inject(CredentialsService);
  private snackbar = inject(MatSnackBar);

  // Explicitly type the FormControl to accept Bank or string
  selectedBank = new FormControl<Bank | string>('');
  bankAccounts: Bank[] = [];
  filteredBanks!: Observable<Bank[]>;

  ngOnInit() {
    this.getBankList();
  }

  getBankList() {
    this.api.getBank().subscribe({
      next: (res) => {
        const { code, value, response, message } = res;
        if (code === 200) {
          this.bankAccounts = value as Bank[];
          console.log();

          // console.log('API Response:', res);
          // console.log('Bank Accounts:', this.bankAccounts);

          if (this.bankAccounts.length > 0) {
            const firstBank = this.bankAccounts[0];
            this.selectedBank.setValue(firstBank);
            this.onBankChange(firstBank);
          }

          this.setupBankFilter();
        } else {
          this.snackbar.open(message, '✖', {
            duration: 3000,
            panelClass: ['error-snackbar'],
          });
        }
      },
      error: (error) => {
        console.log('Error:', error);
      },
    });
  }

  private setupBankFilter() {
    this.filteredBanks = this.selectedBank.valueChanges.pipe(
      startWith(''),
      map((value) => {
        // Type guard to handle both string and Bank types
        const filterValue =
          typeof value === 'string' ? value : (value as Bank)?.bankName || '';
        return this._filter(filterValue);
      })
    );
  }

  private _filter(value: string): Bank[] {
    const filterValue = value.toLowerCase();
    return this.bankAccounts.filter((bank) =>
      bank.bankName.toLowerCase().includes(filterValue)
    );
  }

  onBankChange(bank: Bank) {
    this.bankSelectionService.setBankSelected(true);
    this.credentials.setRole(bank.role);
    this.credentials.setAesId(bank.aesKey, bank.iv);
    let baseurl = bank.url.split('/').slice(0, 3).join('/') + '/';
    if (!baseurl.includes('vanghee')) {
      baseurl = baseurl + 'api/';
    }
    SET_BASE_URL(baseurl);
    console.log('baseurl', baseurl);
  }

  displayFn(bank?: Bank): string {
    return bank && bank.bankName ? bank.bankName : '';
  }
}
