import {
  ChangeDetectorRef,
  Component,
  HostListener,
  Inject,
  PLATFORM_ID,
} from '@angular/core';
import { Router } from '@angular/router';
import { CredentialsService } from '../../service/credentials.service';
import { MatDialog } from '@angular/material/dialog';
import { CommonModule, SlicePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { LogoutConfirmationDialogComponent } from '../logout-confirmation-dialog/logout-confirmation-dialog.component';
import { isPlatformBrowser } from '@angular/common';
import { SidenavComponent } from '../sidenav/sidenav.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { DashboardComponent } from '../../screens/dashboard/dashboard.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    SidenavComponent,
    MatFormFieldModule,
    MatSelectModule,
    DashboardComponent,
    SlicePipe,
  ],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent {
  username: string | null = '';
  showMenu = false;
  isMobileView = false;
  lastLoginDate: string | null = null;

  constructor(
    private credentialsService: CredentialsService,
    private router: Router,
    private dialog: MatDialog,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.credentialsService.username$.subscribe((name) => {
      this.username = name;
    });
    // This subscription will automatically receive the updated date
    this.credentialsService.lastLoginDate$.subscribe((date) => {
      this.lastLoginDate = date;
    });
    this.checkScreenSize();
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.checkScreenSize();
  }
  b2bConfig() {
    this.router.navigateByUrl('/b2b-config');
  }
  checkScreenSize() {
    if (isPlatformBrowser(this.platformId)) {
      this.isMobileView = window.innerWidth <= 768;
      if (!this.isMobileView) {
        this.showMenu = false;
      }
    } else {
      this.isMobileView = false;
    }
  }

  toggleMenu() {
    this.showMenu = !this.showMenu;
  }
  closeMenu() {
    this.showMenu = false;
  }
  logout() {
    const dialogRef = this.dialog.open(LogoutConfirmationDialogComponent, {
      width: '300px',
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.credentialsService.clearCredentials();
        this.router.navigate(['/auth']);
      }
    });
  }
}
