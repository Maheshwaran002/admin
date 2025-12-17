import { HttpClient } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { finalize, Observable, from } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { apiResponseModel } from '../model/data.model';
import { environment } from '../../environment/environment';
import { LoadingService } from './loading.service';
import { CryptoService } from './crypto.service';

const {
  HTTP_OPTIONS,
  BASE_URL,
  MAIN_PCK,
  UTIL_PCK,
  ADMIN_PCK,
  HTTP_OPTIONS_WITH_CAPTCHA,
  HTTP_OPTIONS_WITH_ROLE,
  HTTP_OPTIONS_WITH_Patron,
  HTTP_OPTIONS_NO_TOKEN,
  SUPPORT_PCK,
} = environment;

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private cryptoService!: CryptoService;
  module = '';

  constructor(
    private http: HttpClient,
    private loading: LoadingService,
    private injector: Injector
  ) {}

  private getCryptoService(): CryptoService {
    if (!this.cryptoService) {
      this.cryptoService = this.injector.get(CryptoService);
    }
    return this.cryptoService;
  }

  loginApi(payload: any): Observable<any> {
    this.loading.show();
    const url = `${BASE_URL}vngmain/v1/api/vanghee/login`;
    return this.http
      .post<apiResponseModel>(url, payload, HTTP_OPTIONS_WITH_CAPTCHA)
      .pipe(finalize(() => this.loading.hide()));
  }

  refreshToken(payload: {
    mobileNo: string;
  }): Observable<{ token: string; code: number }> {
    const url = `${BASE_URL}${MAIN_PCK}v1/api/vanghee/refreshToken`;
    return this.http.post<{ token: string; code: number }>(
      url,
      payload,
      HTTP_OPTIONS
    );
  }

  getBank(): Observable<any> {
    this.loading.show();
    const url = `${BASE_URL}${UTIL_PCK}v1/api/utility/get/ifsc/url`;
    return this.http
      .get<apiResponseModel>(url, HTTP_OPTIONS)
      .pipe(finalize(() => this.loading.hide()));
  }
  test() {
    return new Observable((observer) => {
      observer.error('error');
      observer.next('response');
    });
  }
  logOut(): Observable<any> {
    this.loading.show();
    const url = `${BASE_URL}${MAIN_PCK}v1/api/vanghee/logout`;
    return this.http
      .get<apiResponseModel>(url, HTTP_OPTIONS)
      .pipe(finalize(() => this.loading.hide()));
  }

  // getUser(payload: any): Observable<any> {
  //   this.loading.show();
  //   const url = `${environment.BANK_BASE_URL}vngmain/v1/api/vanghee/get/profile`;
  //   return this.http
  //     .post<apiResponseModel>(url, payload, HTTP_OPTIONS_WITH_Patron)
  //     .pipe(finalize(() => this.loading.hide()));
  // }

  vangheeGetConfig(): Observable<any> {
    this.loading.show();
    const url = `${BASE_URL}${SUPPORT_PCK}v1/api/maintenance/get-config`;
    return this.http
      .get<any>(url, HTTP_OPTIONS_NO_TOKEN)
      .pipe(finalize(() => this.loading.hide()));
  }
  // getBankList(): Observable<any> {
  //   this.loading.show();
  //   const url = `${environment.BANK_BASE_URL}${MAIN_PCK}v1/api/vanghee/get/bank-list`;
  //   return this.http
  //     .get<any>(url, HTTP_OPTIONS_WITH_Patron)
  //     .pipe(finalize(() => this.loading.hide()));
  // }
  vangheeSaveConfig(data: any): Observable<any> {
    this.loading.show();
    const url = `${BASE_URL}${SUPPORT_PCK}v1/api/maintenance/save-config`;
    return this.http
      .post<apiResponseModel>(url, data, HTTP_OPTIONS_NO_TOKEN)
      .pipe(finalize(() => this.loading.hide()));
  }

  manageAdminTasks(module: string, payload: any): Observable<any> {
    this.loading.show();
    this.module = module;
    const encryptedData = this.getCryptoService().eCopy(module);
    const url = `${environment.BANK_BASE_URL}${ADMIN_PCK}v1/api/admin/manageAdminTasks?module=${encryptedData}`;
    console.log(url);
    return this.http
      .post<apiResponseModel>(url, payload, HTTP_OPTIONS_WITH_ROLE)
      .pipe(finalize(() => this.loading.hide()));
  }
}
