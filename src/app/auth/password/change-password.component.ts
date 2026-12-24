import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { FloatLabel } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { BaseApiService } from '../../services/base-api.service';
import { DataLayerService } from '../../services/data-layer.service';
import { ChangePasswordRequest } from '../../Models/Auth.model';

@Component({
  selector: 'app-change-password',
  imports: [FormsModule, FormField, RouterLink, FloatLabel, InputTextModule],
  templateUrl: './change-password.component.html',
  styleUrl: './password-form.css',
})
export class ChangePasswordComponent {
  private data = inject(DataLayerService);
  private destroy = inject(DestroyRef);
  private base = inject(BaseApiService);
  model = signal<ChangePasswordRequest>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  busy = signal(false);
  error = signal('');
  form = form(this.model, (s) => {
    required(s.currentPassword, { message: 'Current password is required' });
    required(s.newPassword, { message: 'New password is required' });
    required(s.confirmPassword, { message: 'Please confirm the new password' });
  });
  submit() {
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
      .createResponse<ChangePasswordRequest, { message: string }>(
        'Auth/change-password',
        this.model(),
      )
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (r) => {
          this.base.globalMessage('success', r.message, false);
          this.base.logout();
        },
        error: (e) => {
          this.error.set(
            e.error?.errors?.join(' ') ?? e.error?.message ?? 'Unable to change password.',
          );
          this.busy.set(false);
        },
      });
  }
}
