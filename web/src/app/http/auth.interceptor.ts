import { HttpBackend, HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }
  const router = inject(Router);
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status !== 401) return throwError(() => err);

      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        router.navigateByUrl('/login');
        return throwError(() => err);
      }

      // Use HttpClient without interceptors for refresh
      const httpNoAuth = new HttpClient(inject(HttpBackend));
      return httpNoAuth
        .post<{ accessToken: string; refreshToken?: string }>(
          'http://localhost:3000/api/auth/refresh',
          { refreshToken }
        )
        .pipe(
          switchMap((data) => {
            localStorage.setItem('accessToken', data.accessToken);
            if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken);
            const retried = req.clone({ setHeaders: { Authorization: `Bearer ${data.accessToken}` } });
            return next(retried);
          }),
          catchError(() => {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            router.navigateByUrl('/login');
            return throwError(() => err);
          })
        );
    })
  );
};




