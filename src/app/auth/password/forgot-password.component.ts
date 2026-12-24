import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { FloatLabel } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { DataLayerService } from '../../services/data-layer.service';

@Component({
  selector: 'app-forgot-password',
  imports: [FormsModule, FormField, RouterLink, FloatLabel, InputTextModule],
  templateUrl: './forgot-password.component.html',
  styleUrl: './password-form.css',
})
export class ForgotPasswordComponent {
  private data = inject(DataLayerService);
  private destroy = inject(DestroyRef);
  model = signal({ email: '' });
  busy = signal(false);
  submitted = signal(false);
  message = signal('');
  error = signal('');
  form = form(this.model, (s) => required(s.email, { message: 'Email is required' }));
  submit() {
    this.submitted.set(true);
    this.error.set('');
    this.message.set('');
    if (this.form().invalid()) {
      this.form().markAsTouched();
      return;
    }
    this.busy.set(true);
    this.data
      .createResponse<{ email: string }, { message: string }>('Auth/forgot-password', this.model())
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (r) => {
          this.message.set(r.message);
          this.busy.set(false);
        },
        error: () => {
          this.message.set(
            'If an account exists for that email, password reset instructions will be sent.',
          );
          this.busy.set(false);
        },
      });
  }
}
