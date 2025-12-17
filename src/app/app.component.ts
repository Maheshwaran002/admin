import {
  Component,
  HostListener,
  inject,
  Inject,
  PLATFORM_ID,
} from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SidenavComponent } from './components/sidenav/sidenav.component';
import { CredentialsService } from './service/credentials.service';
import { NavbarComponent } from './components/navbar/navbar.component';
import { LoadingService } from './service/loading.service';
import { LoadingSpinnerComponent } from './components/loading-spinner/loading-spinner.component';
import { isPlatformBrowser } from '@angular/common';
import { Subscription } from 'rxjs';
import { AuthService } from './service/auth.service';
import { LogoutConfirmationDialogComponent } from './components/logout-confirmation-dialog/logout-confirmation-dialog.component';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { CryptoService } from './service/crypto.service';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    SidenavComponent,
    CommonModule,
    NavbarComponent,
    LoadingSpinnerComponent,
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  showSidenav = false;
  isMobileView = false;
  subscription: Subscription | undefined; // Properly typed
  private api = inject(AuthService);
  private crypto = inject(CryptoService);
  private creds = inject(CredentialsService);
  constructor(
    private router: Router,
    public loading: LoadingService,
    private credentials: CredentialsService,
    private dialog: MatDialog, // MatDialog injection
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.checkScreenSize();
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.checkScreenSize();
  }

  checkScreenSize() {
    if (isPlatformBrowser(this.platformId)) {
      this.isMobileView = window.innerWidth <= 768;
    } else {
      this.isMobileView = false;
    }
  }

  ngOnInit() {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        const url = ['/auth'];
        // console.log('Current URL:', event.url);
        this.showSidenav = !url.includes(event.url);

        // Stop token refresh when on /auth
        if (event.url.includes('/auth')) {
          this.credentials.stopTokenRefresh();
          // Close all dialogs when navigating to /auth
          this.dialog.closeAll();
        }
      }
    });

    this.subscription = this.credentials.refreshCode$.subscribe((code) => {
      if (code && code !== 200) {
        // console.log('Redirecting due to refresh code:', code);
        if (
          !this.router.url.includes('/auth') &&
          !this.router.url.includes('/b2b-config')
        ) {
          // console.log('Redirecting to /auth');
          this.api.logOut().subscribe({
            next: (res) => {
              // console.log(res);
              this.credentials.clearCredentials();
              // Close all dialogs before navigation
              this.dialog.closeAll();
              this.router.navigate(['/auth']);
            },
            error: (err) => {
              // console.log(err);
              // Close all dialogs even on error, if desired
              this.dialog.closeAll();
              this.router.navigate(['/auth']);
            },
          });
          // console.log("logout");
        }
      }
    });
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    // Close all dialogs on component destruction
    this.dialog.closeAll();
  }
}
