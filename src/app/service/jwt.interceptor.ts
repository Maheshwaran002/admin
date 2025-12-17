import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CredentialsService } from './credentials.service';


@Injectable()
export class JwtInterceptor implements HttpInterceptor {
  constructor(private credentials: CredentialsService) {}

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    if (request.headers.get('skipToken')) {
      const newHeaders = request.headers.delete('skipToken');
      const newRequest = request.clone({ headers: newHeaders });
      return next.handle(newRequest);
    }
    return next.handle(this.handleRequest(request));
  }
  handleRequest(request: HttpRequest<any>): HttpRequest<any> {
    let headers: any;
     if (this.credentials.Token()) {
       headers={
        Authorization: `Bearer ${this.credentials.Token()}`,
        key: this.credentials.ApiKey(),
        patron: this.credentials.Patron(),
     
      };
      if(request.headers.get('role')) {
        const newHeaders = request.headers.delete('role');
        headers = { ...headers, Role: this.credentials.Role, };
        request = request.clone({ setHeaders: headers });
      }  
      if(request.headers.get('patron')) {
        const newHeaders = request.headers.delete('patron');
        headers = { ...headers, Patron: this.credentials.Patron, };
        request = request.clone({ setHeaders: headers });
      }  
      
      
      request = request.clone({ setHeaders: headers });
    }
    if(request.headers.get('g-captcha')) {
      headers = { ...headers, 'g-captcha': "true"};
      request = request.clone({ setHeaders: headers });
    }
    return request;
    
  }
}


