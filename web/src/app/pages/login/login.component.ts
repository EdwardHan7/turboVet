import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { AuthActions } from '../../state/auth.actions';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login card elevated">
      <h1 class="title">Welcome back</h1>
      <p class="muted">Sign in to manage your tasks</p>
      <form [formGroup]="form" (ngSubmit)="submit()" class="form">
        <label for="email">Email</label>
        <input id="email" placeholder="you@example.com" formControlName="email" [class.invalid]="touched('email') && form.controls['email'].invalid" />
        <small class="hint" *ngIf="touched('email') && form.controls['email'].invalid">Enter a valid email</small>

        <label for="password">Password</label>
        <div class="password-field">
          <input id="password" [type]="showPwd ? 'text' : 'password'" placeholder="••••••••" formControlName="password" [class.invalid]="touched('password') && form.controls['password'].invalid" />
          <button type="button" class="icon" (click)="showPwd = !showPwd" aria-label="Toggle password">{{ showPwd ? '🙈' : '👁️' }}</button>
        </div>
        <small class="hint" *ngIf="touched('password') && form.controls['password'].invalid">Password is required</small>

        <button type="submit" [disabled]="form.invalid || loading" [class.loading]="loading">
          <span *ngIf="!loading">Login</span>
          <span *ngIf="loading" class="spinner"></span>
        </button>
      </form>
      <p *ngIf="error" class="error">{{ error }}</p>
    </div>
  `,
  styles: [
    `.login{max-width:420px;margin:80px auto;border-radius:16px}`,
    `.elevated{box-shadow:0 6px 24px rgba(0,0,0,.08)}`,
    `.title{font-size:28px;font-weight:700;margin:0 0 4px 0}`,
    `.form{display:flex;flex-direction:column;gap:12px}`,
    `.muted{color:var(--muted);margin-top:-6px;margin-bottom:12px}`,
    `input{border-radius:12px}`,
    `.password-field{display:flex;align-items:center;gap:8px}`,
    `.password-field input{flex:1}`,
    `.password-field .icon{background:transparent;border:1px solid var(--border);border-radius:10px;padding:8px 10px}`,
    `button{transition:transform .08s ease;}
     button:hover{transform:scale(1.02)}
     button.loading{pointer-events:none;opacity:.8}
     .spinner{width:16px;height:16px;border:2px solid var(--border);border-top-color:var(--text);border-radius:50%;display:inline-block;animation:spin .8s linear infinite}
     @keyframes spin{to{transform:rotate(360deg)}}`,
    `.hint{color:var(--danger);font-size:12px;margin-top:-6px}`,
    `.error{color:var(--danger);margin-top:8px}`,
    `input.invalid{border-color:var(--danger)}`,
  ],
})
export class LoginComponent {
  loading = false;
  error = '';
  form!: FormGroup;
  showPwd = false;

  constructor(private fb: FormBuilder, private http: HttpClient, private router: Router, private store: Store) {
    this.form = this.fb.group({
      email: ['owner@demo.dev', [Validators.required, Validators.email]],
      password: ['Password123!', Validators.required],
    });
  }

  submit() {
    if (this.form.invalid || this.loading) return;
    this.loading = true;
    this.error = '';
    const { email, password } = this.form.value as { email: string; password: string };
    this.store.dispatch(AuthActions.login({ email, password }));
  }

  touched(control: 'email' | 'password'): boolean {
    const c = this.form.controls[control];
    return c.touched || c.dirty;
  }
}


