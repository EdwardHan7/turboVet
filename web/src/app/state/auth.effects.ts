import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { AuthActions } from './auth.actions';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, map, of, switchMap, tap } from 'rxjs';

@Injectable()
export class AuthEffects {
  private actions$ = inject(Actions);
  private http = inject(HttpClient);
  private router = inject(Router);

  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.login),
      switchMap(({ email, password }) =>
        this.http.post<{ accessToken: string; refreshToken?: string }>('http://localhost:3000/api/auth/login', { email, password }).pipe(
          map((res) => AuthActions.loginSuccess({ accessToken: res.accessToken, refreshToken: res.refreshToken })),
          catchError((e) => of(AuthActions.loginFailure({ error: e?.error?.message || 'Login failed' })))
        )
      )
    )
  );

  loginSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginSuccess),
        tap(({ refreshToken }) => {
          if (refreshToken) {
            try { localStorage.setItem('refreshToken', refreshToken); } catch {}
          }
          this.router.navigateByUrl('/tasks');
        })
      ),
    { dispatch: false }
  );
}


