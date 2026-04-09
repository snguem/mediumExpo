import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { catchError, throwError } from 'rxjs';

export const jwtInterceptorInterceptor: HttpInterceptorFn = (req, next) => {
  
  const auth = inject(AuthService);
  const router = inject(Router);
  let authRequest = req;

  if (auth.accessToken != null && !auth.isTokenExpired()) {
    
    authRequest = req.clone({
      setHeaders: {
        Authorization: `Bearer ${auth.accessToken}`
      }
    });
  }

  return next(authRequest).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        localStorage.clear();
        auth.logout()
        
        router.navigateByUrl('/auth/login?not-access=true');
      }
      return throwError(() => error);
    })
  );

  
};
