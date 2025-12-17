import { Component, EventEmitter, OnInit, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterModule } from '@angular/router';
import { BankSelectionService } from '../../service/bank-selection.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { SaveBlockDetailsComponent } from '../../screens/save-block-details/save-block-details.component';
import { DeleteBlockDetailsComponent } from '../../screens/delete-block-details/delete-block-details.component';
import { KycDetailsComponent } from '../../screens/kyc-details/kyc-details.component';
import { CredentialsService } from '../../service/credentials.service';

@Component({
  selector: 'app-sidenav',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatSidenavModule,
    MatSelectModule,
    RouterModule,
    MatDialogModule,
  ],
  templateUrl: './sidenav.component.html',
  styleUrls: ['./sidenav.component.scss'],
})
export class SidenavComponent implements OnInit {
  selectedItem: any = null;
  isDisabled = true;
  openDropdown: string | null = null;

  @Output() menuItemClicked = new EventEmitter<void>();

  private router = inject(Router);
  private bankSelectionService = inject(BankSelectionService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  private credentialsService = inject(CredentialsService);

  showSidebar = true;

  menuItems = [
    { path: '/user', label: 'User Profile', icon: 'fa-user-circle' },
    { path: '/company', label: 'Company Profile', icon: 'fa-building' },
    {
      path: '/userCompany',
      label: 'User Company Profile',
      icon: 'fa-user-tie',
    },
    { path: '/payment', label: 'Payment Log', icon: 'fa-money-check-alt' },
    { path: '/onboardLog', label: 'Onboard Log', icon: 'fa-user-plus' },
    { path: '/invoice', label: 'Invoice Log', icon: 'fa-file-invoice' },
    {
      path: '/getCompanyBank',
      label: 'Get Company Bank',
      icon: 'fa-university',
    },
    { path: '/transaction', label: 'Transaction Report', icon: 'fa-chart-bar' },
    { path: '/report', label: ' Report', icon: 'fa-chart-bar' },
    {
      path: '/subscriptionDetails',
      label: 'Subscription Details',
      icon: 'fa-clipboard-list',
    },
    {
      path: '/allErpSubscription',
      label: 'All Erp Subscription ',
      icon: 'fa-list-alt',
    },
    {
      path: '/kyc',
      label: 'Save Block Details',
      icon: 'fa-id-card',
      hasDropdown: true,
      kycOptions: [
        { path: 'bank-details', label: 'Bank Details' },
        { path: 'pan-details', label: 'PAN Details' },
        { path: 'gst-details', label: 'GST Details' },
      ],
    },
    { path: '/b2b-survey', label: 'B2B-Onboard-Request', icon: 'fa-poll-h' },
    {
      path: '/support',
      label: 'Delete Block Details',
      icon: 'fa-trash-alt',
      hasDropdown: true,
      delOptions: [
        { path: 'delpan-details', label: 'PAN Details' },
        { path: 'delgst-details', label: 'GST Details' },
        { path: 'delAcc-details', label: 'A/c Details' },
      ],
    },
    { path: '/saveTan', label: 'Save Tan Details', icon: 'fa-save' },
    { path: '/getBankList', label: 'Get BankList', icon: 'fa-shield-alt' },
    {
      path: '/getProvider',
      label: 'Get Provider Details',
      icon: 'fa-user-shield',
    },
    {
      path: '/kycDetails',
      label: 'Kyc Details',
      icon: 'fa-user-check',
      hasDropdown: true,
      kycOptions: [
        { path: 'kyc-pan-details', label: 'Pan Details' },
        { path: 'kyc-gst-details', label: 'Gst Details' },
        { path: 'kyc-tan-details', label: 'Tan Details' },
      ],
    },
  ];

  ngOnInit() {
    // Disable menu items until bank is selected
    this.bankSelectionService.isBankSelected$.subscribe((selected) => {
      this.isDisabled = !selected;
    });

    // Role-based filtering
    const ctpe = this.credentialsService.Ctpe();
    if (ctpe === 'UL001') {
      this.showSidebar = false;
      return;
    }
    if (ctpe === this.credentialsService.accountantUser()) {
      this.menuItems = this.menuItems.filter(
        (item) => item.path === '/transaction'
      );
    }
  }

  sideNavMenu(path: string, hasDropdown: boolean = false) {
    if (this.isDisabled) {
      this.snackBar.open('Please select a bank name before proceeding.', '✖', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'bottom',
        panelClass: ['error-snackbar'],
      });
    } else if (!hasDropdown) {
      if (path === 'bank-details') {
        this.openSaveBlockDetailsDialog('bank');
      } else if (path === 'pan-details') {
        this.openSaveBlockDetailsDialog('pan');
      } else if (path === 'gst-details') {
        this.openSaveBlockDetailsDialog('gst');
      } else if (path === 'delpan-details') {
        this.openDeleteBlockDetailsDialog('pan');
      } else if (path === 'delgst-details') {
        this.openDeleteBlockDetailsDialog('gst');
      } else if (path === 'delAcc-details') {
        this.openDeleteBlockDetailsDialog('acc');
      } else if (path === 'kyc-pan-details') {
        this.openKycDetailsDialog('pan');
      } else if (path === 'kyc-gst-details') {
        this.openKycDetailsDialog('gst');
      } else if (path === 'kyc-tan-details') {
        this.openKycDetailsDialog('tan');
      } else {
        this.router.navigateByUrl(path);
        this.menuItemClicked.emit();
      }
    }
  }

  toggleDropDown(path: string) {
    // open if closed, close if open
    this.openDropdown = this.openDropdown === path ? null : path;
  }

  private openSaveBlockDetailsDialog(type: 'bank' | 'pan' | 'gst') {
    this.dialog.open(SaveBlockDetailsComponent, {
      width: '400px',
      data: { type },
    });
  }

  private openKycDetailsDialog(type: 'pan' | 'gst' | 'tan') {
    this.dialog.open(KycDetailsComponent, {
      width: '400px',
      data: { type },
    });
  }

  private openDeleteBlockDetailsDialog(type: 'pan' | 'gst' | 'acc') {
    this.dialog.open(DeleteBlockDetailsComponent, {
      width: '400px',
      data: { type },
    });
  }
}
