import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth-guard';
import { RouteGuard } from './guards/route-guard';

export const routes: Routes = [
  {
    path: 'auth',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import('../app/screens/auth/auth.component').then(
        (component) => component.AuthComponent
      ),
  },
  {
    path: 'page-not-found',
    title: 'Vanghee-Admin - Error',
    loadComponent: () =>
      import('../app/error-handling/error-handling.component').then(
        (component) => component.ErrorHandlingComponent
      ),
  },
  {
    path: 'b2b-config',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import('../app/components/b2b-config/b2b-config.component').then(
        (component) => component.B2bConfigComponent
      ),
    data: { hideSidebar: true },
    canActivate: [RouteGuard], // UL001 and AD001
  },
  {
    path: 'transaction',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import('../app/components/transaction/transaction.component').then(
        (component) => component.TransactionComponent
      ),
    canActivate: [RouteGuard], // AD002 and AD001
  },
  {
    path: 'home',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import('../app/screens/dashboard/dashboard.component').then(
        (component) => component.DashboardComponent
      ),
    canActivate: [AuthGuard, RouteGuard], // AD001 only
  },
  {
    path: 'user',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import('../app/screens/user/user.component').then(
        (component) => component.UserComponent
      ),
    canActivate: [AuthGuard, RouteGuard], // AD001 only
  },
  {
    path: 'report',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import('../app/screens/reports/reports.component').then(
        (component) => component.ReportsComponent
      ),
    canActivate: [AuthGuard, RouteGuard], // AD001 only
  },
  {
    path: 'company',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import('../app/screens/company-profile/company-profile.component').then(
        (component) => component.CompanyProfileComponent
      ),
    canActivate: [AuthGuard, RouteGuard], // AD001 only
  },
  {
    path: 'userCompany',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import(
        '../app/screens/get-usr-and-comp-profile/get-usr-and-comp-profile.component'
      ).then((component) => component.GetUsrAndCompProfileComponent),
    canActivate: [AuthGuard, RouteGuard], // AD001 only
  },
  {
    path: 'payment',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import('../app/screens/payment-log/payment-log.component').then(
        (component) => component.PaymentComponent
      ),
    canActivate: [AuthGuard, RouteGuard], // AD001 only
  },
  {
    path: 'onboardLog',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import('../app/screens/onboard-log/onboard-log.component').then(
        (component) => component.OnboardLogComponent
      ),
    canActivate: [AuthGuard, RouteGuard], // AD001 only
  },
  {
    path: 'invoice',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import('../app/screens/invoice-log/invoice-log.component').then(
        (component) => component.InvoiceLogComponent
      ),
    canActivate: [AuthGuard, RouteGuard], // AD001 only
  },
  {
    path: 'getCompanyBank',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import('../app/screens/get-company-bank/get-company-bank.component').then(
        (component) => component.GetCompanyBankComponent
      ),
    canActivate: [AuthGuard, RouteGuard], // AD001 only
  },
  {
    path: 'b2b-survey',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import('../app/screens/b2-bsurvey/b2-bsurvey.component').then(
        (component) => component.B2BSurveyComponent
      ),
    canActivate: [AuthGuard, RouteGuard], // AD001 only
  },
  {
    path: 'getBankList',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import('../app/screens/get-bank-list/get-bank-list.component').then(
        (component) => component.GetBankListComponent
      ),
    canActivate: [AuthGuard, RouteGuard], // AD001 only
  },

  {
    path: 'getProvider',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import(
        '../app/screens/get-service-provider/get-service-provider.component'
      ).then((component) => component.GetServiceProviderComponent),
    canActivate: [AuthGuard, RouteGuard], // AD001 only
  },
  {
    path: 'saveTan',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import('../app/screens/save-tan-details/save-tan-details.component').then(
        (component) => component.SaveTanDetailsComponent
      ),
    canActivate: [AuthGuard, RouteGuard], // AD001 only
  },
  {
    path: 'kycDetails',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import('../app/screens/kyc-details/kyc-details.component').then(
        (component) => component.KycDetailsComponent
      ),
    canActivate: [AuthGuard, RouteGuard], // AD001 only
  },
  {
    path: 'subscriptionDetails',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import(
        '../app/screens/subscription-details/subscription-details.component'
      ).then((component) => component.SubscriptionDetailsComponent),
    canActivate: [AuthGuard, RouteGuard], // AD001 only
  },
  {
    path: 'saveSubscription',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import(
        '../app/screens/save-subscription/save-subscription.component'
      ).then((component) => component.SaveSubscriptionComponent),
    canActivate: [AuthGuard, RouteGuard], // AD001 only
  },
  {
    path: 'allErpSubscription',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import(
        '../app/screens/all-erp-subscription/all-erp-subscription.component'
      ).then((component) => component.AllErpSubscriptionComponent),
    canActivate: [AuthGuard, RouteGuard], // AD001 only
  },
  {
    path: 'apiSubscription',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import(
        '../app/screens/api-key-subscription/api-key-subscription.component'
      ).then((component) => component.ApiKeySubscriptionComponent),
    canActivate: [AuthGuard, RouteGuard], // AD001 only
  },
  {
    path: 'reusable-table',
    title: 'Vanghee-Admin',
    loadComponent: () =>
      import('../app/components/check/check.component').then(
        (component) => component.CheckComponent
      ),
  },
  {
    path: '',
    redirectTo: 'auth',
    pathMatch: 'full',
  },
];
