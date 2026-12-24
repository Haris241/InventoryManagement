import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FloatLabel } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { DataLayerService } from '../../services/data-layer.service';
import { ResetPasswordRequest } from '../../Models/Auth.model';

@Component({
  selector: 'app-reset-password',
  imports: [FormsModule, FormField, RouterLink, FloatLabel, InputTextModule],
  templateUrl: './reset-password.component.html',
  styleUrl: './password-form.css',
})
export class ResetPasswordComponent {
  private data = inject(DataLayerService);
  private destroy = inject(DestroyRef);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  model = signal<ResetPasswordRequest>({
    email: '',
    token: '',
    newPassword: '',
    confirmPassword: '',
  });
  busy = signal(false);
  submitted = signal(false);
  message = signal('');
  error = signal('');
  form = form(this.model, (s) => {
    required(s.email, { message: 'Email is required' });
    required(s.token, { message: 'Reset token is missing' });
    required(s.newPassword, { message: 'New password is required' });
    required(s.confirmPassword, { message: 'Please confirm your password' });
  });
  ngOnInit() {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe((p) =>
        this.model.update((x) => ({
          ...x,
          email: p.get('email') ?? '',
          token: p.get('token') ?? '',
        })),
      );
  }
  submit() {
    this.submitted.set(true);
    this.error.set('');
    if (this.form().invalid()) {
      this.form().markAsTouched();
      return;
    }
    if (this.model().newPassword !== this.model().confirmPassword) {
      this.error.set('Passwords do not match.');
      return;
    }
    this.busy.set(true);
    this.data
      .createResponse<ResetPasswordRequest, { message: string }>(
        'Auth/reset-password',
        this.model(),
      )
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (r) => {
          this.message.set(r.message);
          this.busy.set(false);
          setTimeout(() => this.router.navigate(['/login']), 1200);
        },
        error: (e) => {
          this.error.set(
            e.error?.errors?.join(' ') ??
              'This reset link is invalid or expired. Request a new link and try again.',
          );
          this.busy.set(false);
        },
      });
  }
}
