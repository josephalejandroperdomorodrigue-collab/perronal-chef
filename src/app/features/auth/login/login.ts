import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthError, AuthService } from '../../../core/auth/auth.service';
import { Icon } from '../../../shared/components/icon/icon';
import { AuthLayout } from '../auth-layout/auth-layout';

@Component({
  selector: 'pc-login-page',
  imports: [ReactiveFormsModule, RouterLink, AuthLayout, Icon],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class LoginPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  readonly submitting = signal(false);
  readonly error = signal('');
  readonly showPassword = signal(false);

  get email() {
    return this.form.controls.email;
  }

  get password() {
    return this.form.controls.password;
  }

  togglePassword(): void {
    this.showPassword.update((visible) => !visible);
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.error.set('');

    try {
      await this.auth.login(this.form.getRawValue());

      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
      const target =
        returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//')
          ? returnUrl
          : '/dashboard';

      await this.router.navigateByUrl(target);
    } catch (error) {
      this.error.set(
        error instanceof AuthError
          ? error.message
          : 'No se pudo iniciar sesión. Inténtalo de nuevo.',
      );
    } finally {
      this.submitting.set(false);
    }
  }
}
