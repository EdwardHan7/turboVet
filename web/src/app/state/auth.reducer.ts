import { createFeature, createReducer, on } from '@ngrx/store';
import { AuthActions } from './auth.actions';

export interface AuthState {
  accessToken: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  accessToken: typeof localStorage !== 'undefined' ? localStorage.getItem('accessToken') : null,
  loading: false,
  error: null,
};

const reducer = createReducer(
  initialState,
  on(AuthActions.login, (state) => ({ ...state, loading: true, error: null })),
  on(AuthActions.loginSuccess, (state, { accessToken }) => {
    if (typeof localStorage !== 'undefined') localStorage.setItem('accessToken', accessToken);
    return { ...state, loading: false, accessToken };
  }),
  on(AuthActions.loginFailure, (state, { error }) => ({ ...state, loading: false, error })),
  on(AuthActions.logout, (state) => {
    if (typeof localStorage !== 'undefined') localStorage.removeItem('accessToken');
    return { ...state, accessToken: null };
  })
);

export const authFeature = createFeature({ name: 'auth', reducer });
export const { name: authFeatureKey, reducer: authReducer, selectAuthState, selectAccessToken, selectLoading, selectError } = authFeature;


