import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { getUserRoleFromToken } from '../utils/jwt';

type NavItem = { label: string; path: string; roles?: string[] };

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="layout">
      <aside class="nav card">
        <div class="logo">TurboVets</div>
        <nav>
          <a *ngFor="let item of visibleNav()" [routerLink]="item.path" routerLinkActive="active">{{ item.label }}</a>
        </nav>
      </aside>
      <main class="main">
        <header class="toolbar card">
          <div class="spacer"></div>
          <button (click)="toggleTheme()">{{ theme() === 'dark' ? 'Light' : 'Dark' }} Mode</button>
          <button (click)="logout()">Logout</button>
        </header>
        <section class="content">
          <router-outlet></router-outlet>
        </section>
      </main>
    </div>
  `,
  styles: [
    `.layout{display:grid;grid-template-columns:260px 1fr;min-height:100vh}`,
    `.nav{padding:16px}`,
    `.logo{font-weight:700;margin-bottom:12px;font-size:36px}`,
    `nav{display:flex;flex-direction:column;gap:8px}`,
    `a{color:var(--text);text-decoration:none;padding:8px;border-radius:8px}`,
    `.active{background:var(--active)}`,
    `.main{display:flex;flex-direction:column;gap:12px}`,
    `.toolbar{display:flex;align-items:center;gap:8px;margin:12px}`,
    `.content{margin:0 12px 12px}`,
    `.spacer{flex:1}`,
    `@media(max-width: 900px){.layout{grid-template-columns:1fr}.nav{display:none}}`
  ],
})
export class ShellComponent {
  private role = signal<string | null>(getUserRoleFromToken());

  nav: NavItem[] = [
    { label: 'My Tasks', path: '/tasks' },
    { label: 'Other', path: '/other' },
  ];

  visibleNav = computed(() => {
    const r = this.role();
    return this.nav.filter((n) => !n.roles || (r && n.roles.includes(r)));
  });

  theme = signal<'dark' | 'light'>(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  toggleTheme() {
    const next = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
  }

  logout() {
    try {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    } catch (e) {
      // ignore storage errors
    }
    location.href = '/login';
  }
}


