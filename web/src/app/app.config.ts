import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { appRoutes } from './app.routes';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { authReducer } from './state/auth.reducer';
import { tasksReducer } from './state/tasks.reducer';
import { AuthEffects } from './state/auth.effects';
import { TasksEffects } from './state/tasks.effects';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './http/auth.interceptor';
import { provideAnimations } from '@angular/platform-browser/animations';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(appRoutes),
    provideStore({ auth: authReducer, tasks: tasksReducer }),
    provideEffects([AuthEffects, TasksEffects]),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideAnimations(),
  ],
};
