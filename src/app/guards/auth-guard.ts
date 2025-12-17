import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { CredentialsService } from '../service/credentials.service';

@Injectable({ 
    providedIn: 'root'
})
export class AuthGuard {
    constructor(
        private credentials: CredentialsService,
        private router: Router
    ) { }

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
        const Token = this.credentials.Token();
        
        
        if(Token) {
            return true
        }
        else{
            this.router.navigateByUrl('/auth');
            return false;
        }
    }
}


// setTimeout(() => {
//     // // console.log("Delayed for 1 second.",this.refreshToken);
//   }, 21000);