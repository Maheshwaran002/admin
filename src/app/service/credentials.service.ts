import { inject, Injectable, signal } from '@angular/core';
import { BehaviorSubject, interval, Subject, switchMap, takeUntil } from 'rxjs';
import { tokenModel } from '../model/data.model';
import { AuthService } from './auth.service';
import { Router } from '@angular/router';
import { HttpRequest } from '@angular/common/http';
import { environment } from '../../environment/environment';
const { SECRET_KEY, IV_KEY } = environment;

@Injectable({
  providedIn: 'root',
})
export class CredentialsService {
  private usernameSubject = new BehaviorSubject<string | null>(null);
  username$ = this.usernameSubject.asObservable();

  // Keep the BehaviorSubject for the last login date
  private lastLoginDateSubject = new BehaviorSubject<string | null>(null);
  lastLoginDate$ = this.lastLoginDateSubject.asObservable();

  private refreshCodeSubject = new BehaviorSubject<number | null>(null);
  refreshCode$ = this.refreshCodeSubject.asObservable();
  private stopRefresh$ = new Subject<void>();
  private refreshTokenSubscription: any;
  private api = inject(AuthService);
  private router = inject(Router);
  private token = signal<string | null>(null);
  private userDtls = signal<string | null>(null);
  private userCtpe = signal<string | null>(null);
  private patron = signal<string | null>(null);
  private apiKey = signal<string | null>(null);
  private mobile = signal<string>('');
  private key = signal<string | null>(null);
  private authorizedValue = signal<any>(null);
  private custId = signal<string>('');
  private resetPwdStatus = signal<string>('');
  private ctpe = signal<string | null>(null);

  public allUser = signal<string>('AD001');
  public accountantUser = signal<string>('AD002');
  public configUser = signal<string>('UL001');

  private currentUserRole = signal<string | null>(null);

  setCurrentUserRole(role: string | null) {
    this.currentUserRole.set(role);
  }

  getCtpe(): string | null {
    return this.currentUserRole();
  }

  readonly Token = this.token.asReadonly();
  readonly Key = this.key.asReadonly();
  readonly USERDTLS = this.userDtls.asReadonly();
  readonly USERCTPE = this.userCtpe.asReadonly();
  readonly USERVALUE = this.authorizedValue.asReadonly();
  readonly ApiKey = this.apiKey.asReadonly();
  readonly Patron = this.patron.asReadonly();
  readonly Mobile = this.mobile.asReadonly();
  readonly CUST_ID = this.custId.asReadonly();
  readonly RST_PWD = this.resetPwdStatus.asReadonly();
  readonly Ctpe = this.ctpe.asReadonly();
  setMobile = (mobile: string) => this.mobile.update(() => mobile);
  setToken = (token: string | null) => this.token.set(token);
  setKey = (key: string | null) => this.key.set(key);
  setUserDetails = (userDtls: string) => this.userDtls.set(userDtls);
  setUserCtpe = (userCtpe: string | null) => this.userCtpe.set(userCtpe);
  setApiKey = (apiKey: string | null) => this.apiKey.set(apiKey);
  setPatron = (patron: string | null) => this.patron.set(patron);
  setResetPwdStatus = (rstPwd: string) => this.resetPwdStatus.set(rstPwd);
  setCustId = (id: string) => this.custId.set(id);
  setCtpe = (ctpe: string | null) => this.ctpe.set(ctpe);

  // This is the correct method to update the subject's value
  setLastLoginDate = (date: string | null) =>
    this.lastLoginDateSubject.next(date);

  month: string =
    (new Date().getMonth() + 1 < 10 ? '0' : '') + (new Date().getMonth() + 1);
  CREATE_IV(userID: string | any) {
    if (userID.length !== 10) return;
    let rawIV = userID.split('');
    rawIV.splice(5, 0, this.month);
    return `${rawIV.join('')}${new Date().getFullYear()}`;
  }
  CREATE_AES_KEY(key: string | any, custID: string | any) {
    let newString = key.slice(0, 10) + this.month + key.slice(10);
    return `${custID}${newString}VH${new Date().getFullYear()}`;
  }
  setAesId = (aesid: string, iv: string) => {
    if (!this.isSelelctedBank) {
      this.BANK_AES_KEY = aesid;
      this.BANK_IV_KEY = iv;
      this.isSelelctedBank = true;
    }
    const keyValue = this.key();
    const userIdValue = this.mobile();
    const custId = this.custId();
    this.REF_AES_KEY = this.CREATE_AES_KEY(keyValue, custId);
    this.REF_IV_KEY = this.CREATE_IV(userIdValue);
  };
  REF_AES_KEY: string = '';
  REF_IV_KEY: string | any = '';
  BANK_AES_KEY: string = '';
  BANK_IV_KEY: string = '';
  AES_KEY: string = SECRET_KEY;
  IV_KEY: string | any = IV_KEY;
  private isSelelctedBank = false;
  Role: string = '';
  setRole = (role: string) => {
    this.Role = role;
  };
  clearCredentials() {
    this.setApiKey(null);
    this.setPatron(null);
    this.setToken(null);
    this.AES_KEY, this.IV_KEY;
    localStorage.removeItem('username');
    localStorage.removeItem('token');
  }
  setCredentials(value: tokenModel) {
    this.setApiKey(value.tokenResponse.apiKey);
    this.setPatron(value.patron);
    this.setRole(value.role);
    this.setUserDetails(value.name);
    this.setCtpe(value.ctpe);
    this.setToken(value.tokenResponse.token);
    this.usernameSubject.next(value.name);
    this.setKey(value.key);
    this.setCustId(value.id);
    this.setMobile(value.mobileNo);
  }
  startTokenRefresh(mobileNo: string) {
    const payload = { mobileNo };
    this.refreshTokenSubscription = interval(20000)
      .pipe(
        switchMap(() => {
          if (this.router.url.includes('/auth')) {
            return [];
          }
          return this.api.refreshToken(payload);
        }),
        takeUntil(this.stopRefresh$)
      )
      .subscribe({
        next: (res) => {
          if (res && res.code) {
            const code = res.code;
            this.refreshCodeSubject.next(code);
            console.log('Refresh token response:', res);
          }
        },
        error: (error) => {
          console.error('Error refreshing token:', error);
          this.refreshCodeSubject.next(401);
        },
      });
  }
  stopTokenRefresh() {
    this.stopRefresh$.next();
    if (this.refreshTokenSubscription) {
      this.refreshTokenSubscription.unsubscribe();
      console.log('Refresh token subscription stopped');
    }
  }
}
