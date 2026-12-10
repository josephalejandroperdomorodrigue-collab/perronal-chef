import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { Icon, IconName } from '../icon/icon';

interface NavItem {
  label: string;
  path: string;
  icon: IconName;
}

@Component({
  selector: 'pc-app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.css',
})
export class AppShell {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  readonly menuOpen = signal(false);
  readonly user = this.auth.currentUser;
  readonly displayName = computed(() => this.user()?.name ?? 'Invitado');
  readonly initials = computed(() => {
    const words = this.displayName().trim().split(/\s+/).filter(Boolean);

    if (words.length === 0) {
      return 'PC';
    }

    const first = words[0]?.charAt(0) ?? '';
    const second = words.length > 1 ? (words[1]?.charAt(0) ?? '') : (words[0]?.charAt(1) ?? '');

    return `${first}${second}`.toUpperCase();
  });

  readonly navItems: readonly NavItem[] = [
    { label: 'Panel', path: '/dashboard', icon: 'dashboard' },
    { label: 'Mis perros', path: '/perros', icon: 'paw' },
    { label: 'Nutrición', path: '/nutricion', icon: 'calculator' },
    { label: 'Alimentación', path: '/alimentacion', icon: 'bowl' },
    { label: 'Planificador', path: '/planificador', icon: 'calendar' },
    { label: 'Seguimiento', path: '/seguimiento', icon: 'chart' },
    { label: 'Fuentes', path: '/fuentes', icon: 'book' },
  ];

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.menuOpen.set(false));
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  async logout(): Promise<void> {
    this.auth.logout();
    this.closeMenu();
    await this.router.navigateByUrl('/login');
  }
}
