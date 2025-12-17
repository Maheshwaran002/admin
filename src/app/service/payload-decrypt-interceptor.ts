import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpResponse,
} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap, lastValueFrom, from, mergeMap } from 'rxjs';
import { CryptoService } from './crypto.service';
@Injectable()
export class PayloadDecryptInterceptor implements HttpInterceptor {
  private encDec = inject(CryptoService);
  decodeBase64(encoded: string): string {
    try {
      return atob(encoded);
    } catch (error) {
      console.error('Failed to decode Base64:', error);
      return encoded; // Fallback to the original value if decoding fails
    }
  }
  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    if (request.url.includes('vngsup')) {
      return next.handle(request).pipe(
        mergeMap(async (event: HttpEvent<any>) => {
          if (event instanceof HttpResponse) {
            // Check if response status and body meet the conditions
            if (
              event.status === 200 &&
              event.body.code === 300 &&
              event.body.value
            ) {
              // Decrypt the Base64 encoded value
              console.log('if check', event.body.value);
              const decodedBody = this.decodeBase64(event.body.value);
              // console.log("checking",decodedBody)
              if (!request.url.includes('refreshToken')) {
                console.log(
                  '%cRESPONSE:',
                  'color: red; font-weight: bold',
                  JSON.parse(decodedBody)
                );
              }
              // Clone the response with the modified body
              // console.log(decodedBody)
              return event.clone({
                body: { ...event.body, value: JSON.parse(decodedBody) },
              });
            }
          }
          return event;
        })
      );
    } else {
      return next.handle(request).pipe(
        mergeMap(async (event: HttpEvent<any>) => {
          if (event instanceof HttpResponse) {
            if (
              event.status === 200 &&
              event.body.code === 200 &&
              event.body.value
            ) {
              // console.log(event.body.value)
              const isRefreshToken =
                request.url.includes('refreshToken') ||
                request.url.includes('profile') ||
                request.url.includes('bank-list');
              const isLogin =
                request.url.includes('login') || request.url.includes('url');
              if (!isRefreshToken) {
                console.log(
                  '%cPAYLOAD:',
                  'color: yellow; font-weight: bold',
                  request.body
                );
              }
              console.log('else check', event.body.value);
              const _body = await this.encDec.decrypt(
                event.body.value,
                isRefreshToken,
                isLogin
              );
              console.log(_body);

              if (!request.url.includes('refreshToken')) {
                console.log(
                  '%cRESPONSE:',
                  'color: red; font-weight: bold',
                  JSON.parse(_body)
                );
              }
              return event.clone({
                body: { ...event.body, value: JSON.parse(_body) },
              });
            }
          }
          return event;
        })
      );
    }
  }
}
