import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { CredentialsService } from '../service/credentials.service';

@Injectable({ 
    providedIn: 'root'
})
export class RouteGuard {
    constructor(
        private credentials: CredentialsService,
        private router: Router
    ) { }

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
        const ctpe = this.credentials.Ctpe();
        // const ctpe = this.credentials.accountantUser();
        console.log("Guard",ctpe)
        // If no ctpe, redirect to auth
        if (!ctpe) {
            this.router.navigateByUrl('/auth');
            return false;
        }

        const requestedPath = state.url.split('?')[0]; // Get the path without query params
        const ACC_ACCESS = ['/transaction']
        console.log(ctpe)
        // Access control logic based on ctpe
        switch (ctpe) {
            case this.credentials.allUser():
                
                console.log("alluser",ctpe)
                return true;
            case this.credentials.accountantUser():
                if (ACC_ACCESS.includes(requestedPath)) {
                console.log("Account USer",ctpe)
                    return true;
                }
                this.router.navigateByUrl('/page-not-found'); // Redirect if unauthorized
                return false;
            case this.credentials.configUser():
                if (requestedPath === '/b2b-config') {
                    console.log("configUser",ctpe)
                    return true;
                }
                this.router.navigateByUrl('/page-not-found'); 
                return false;
            default:
                // Unknown ctpe, deny access
                // this.router.navigateByUrl('/error');
               return false
        }
    }
}