import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable, from, lastValueFrom } from "rxjs";
import { CryptoService } from "./crypto.service";
import { CheckValidity } from "./util.service";
import { request } from "node:http";
import { AuthService } from "./auth.service";
import { Module } from "node:module";

@Injectable()
export class payloadEncryptInterceptor implements HttpInterceptor {
  private encDec = inject(CryptoService);
  private api=inject(AuthService);

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const { method, body } = request;

    if (request.url.includes("vngsup")) {
      if (CheckValidity(body)) return next.handle(request);
      if ((method === 'POST' || method === 'PUT' || method === 'PATCH') && body) {
        const type: any = request.headers.get('type');
        return from(this.b64Request(request, next));
      }
      return next.handle(request);
    } else {
      if (CheckValidity(body)) return next.handle(request);
      if ((method === 'POST' || method === 'PUT' || method === 'PATCH') && body) {
        const type: any = request.headers.get('type');
        return from(this.handle(request, next));
      }
      return next.handle(request);
    }
  }

  async handle(req: HttpRequest<any>, next: HttpHandler) {
    const isRefreshToken =  req.url.includes('refreshToken') || req.url.includes('profile')|| req.url.includes('bank-list');
    const isLogin = req.url.includes('login')||req.url.includes('url'); // Check for B2B survey endpoint
    const isB2BSurvey = req.url.includes('b2bSurvey'); // Check for B2B survey endpoint
    // console.log('URL',req.url);
    const module=this.api.module;
    // console.log("Module",module)
    if (!isRefreshToken && !isB2BSurvey) {
      // console.log("Innnnnnnnnnnnnnnnnn ");
      console.log('%cPAYLOAD:', 'color: yellow; font-weight: bold', req.body);
    }

    let payload;
    if(isRefreshToken){
      payload = { value: await this.encDec.encrypt(JSON.stringify(req.body), isRefreshToken,isLogin) };
    }
    else if (module==='b2bSurvey') {
      // Use unencrypted payload for B2B survey
      console.log('%cB2B SURVEY PAYLOAD (UNENCRYPTED):', 'color: green; font-weight: bold', req.body);
      payload = {value:JSON.stringify(req.body)}; // Keep the original payload without encryption
    } else {

      payload = { value: await this.encDec.encrypt(JSON.stringify(req.body), isRefreshToken,isLogin) };
    }

    req = req.clone({ body: payload });
    return lastValueFrom(next.handle(req));
  }

  async b64Request(req: HttpRequest<any>, next: HttpHandler) {
    if (!req.url.includes('refreshToken')) {
      console.log('%cPAYLOAD:', 'color: yellow; font-weight: bold', req.body);
    }
    const payload = {
      value: btoa(JSON.stringify(req.body))
    };
    req = req.clone({ body: payload });
    return lastValueFrom(next.handle(req));
  }
}