import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {

      
    // controles des accesss par le rôles
    const hasRole = next.data['hasRole'] as string;
    const notRole = next.data['notRole'] as string;
    if (hasRole || notRole) {
      var positiveRole = this.authService.hasRole(hasRole);
      var negativeRole = this.authService.hasRole(notRole);

      if (!positiveRole || negativeRole) {
        this.router.navigateByUrl('/auth/login?acces-denied=true');
        return false;
      }
    }


    if (!this.authService.currentUserValue) {
      this.logout('/auth/login', state.url);
      return false;
    }else if (!this.authService.currentUserValue.active) {
      this.logout('/auth/login?not-access=true', state.url);
      return false;
    }

    var isExpired = this.authService.isTokenExpired()
    if (isExpired) {
      if (this.authService.currentUserValue) {
        this.router.navigateByUrl('/auth/login?exp=true');
        return false
        
      }else{
        this.logout('/auth/login', state.url);
      }
      return false
    }
    return true;
  }

  private logout(url: string, returnUrl: string = ''): void {
    this.authService.logout();
    this.router.navigate([url], { queryParams: returnUrl ? { returnUrl } : {} });
  }
}