import { HttpErrorResponse, HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Ticketservices } from '../services/ticketservices';
import { catchError, switchMap, throwError } from 'rxjs';

let isRefreshing = false;

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<any>, next: HttpHandlerFn) => {
  const ticketServices = inject(Ticketservices);
  const token = localStorage.getItem('token');
  const isAuthEndpoint = /\/(auth|User)\/(Login|Refresh|RefreshToken|Logout)/.test(req.url);

  if (token && !isAuthEndpoint) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }

  return next(req).pipe(
    catchError((error: any) => {
      const is401 = error instanceof HttpErrorResponse && error.status === 401;

      if (is401 && !isAuthEndpoint) {
        if (isRefreshing) {
          return throwError(() => error);
        }

        isRefreshing = true;

        return ticketServices.refreshToken().pipe(
          switchMap((result: any) => {
            isRefreshing = false;

            if (!result?.token) {
              return throwError(() => error);
            }

            localStorage.setItem('token', result.token);

            const retried = req.clone({ setHeaders: { Authorization: `Bearer ${result.token}` } });
            return next(retried);
          }),
          catchError((refreshError) => {
            isRefreshing = false;
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('role');
            return throwError(() => refreshError);
          })
        );
      }

      return throwError(() => error);
    })
  );
};
