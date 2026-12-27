import { CommonModule } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { InputTextModule } from 'primeng/inputtext';
import { RouterLink } from '@angular/router';
import { CurrencyDto, Month, Register } from '../../Models/Auth.model';
import { DataLayerService } from '../../services/data-layer.service';
import { BaseApiService } from '../../services/base-api.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FloatLabel } from 'primeng/floatlabel';
import { FormsModule } from '@angular/forms';
import { form, FormField, required, validate } from '@angular/forms/signals';
import { FieldErrorSComponent } from '../../shared/field-error-s/field-error-s.component';
import { SelectModule } from 'primeng/select';
import { enumToOptions } from '../../shared/Utility';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

@Component({
  selector: 'app-register',
  imports: [
    CommonModule,
    InputTextModule,
    FormsModule,
    FormField,
    RouterLink,
    FloatLabel,
    FieldErrorSComponent,
    SelectModule,
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  private dataService = inject(DataLayerService);
  private base = inject(BaseApiService);
  private destroyRef = inject(DestroyRef);

  currencies = signal<CurrencyDto[]>([]);
  submit = signal<boolean>(false);
  formSubmitted = signal<boolean>(false);
  passwordFocused = signal<boolean>(false);
  showPassword = false;
  showConfirmPassword = false;
  backendErrors = signal<Record<string, string[]>>({});
  monthsDropdown = signal(enumToOptions(Month, true));
  err: string[] = [];

  private readonly initialModel: Register = {
    email: '',
    userName: '',
    password: '',
    confirmPassword: '',
    phoneNo: '',
    name: '',
    fiscalStartMonth: null!,
    currencyCode: null,
  };
  registerModel = signal<Register>({ ...this.initialModel });

  registerForm = form(this.registerModel, (schemaPath) => {
    required(schemaPath.email, { message: 'Email is required' });
    validate(schemaPath.email, ({ value }) => {
      const email = (value() ?? '').trim();
      if (email && !EMAIL_PATTERN.test(email)) {
        return { kind: 'emailFormat', message: 'Please enter a valid email address' };
      }
      return undefined;
    });
    required(schemaPath.userName, { message: 'Username is required' });
    required(schemaPath.password, { message: 'Password is required' });
    validate(schemaPath.password, ({ value }) => {
      const pwd = value() ?? '';
      if (!pwd) return undefined;
      if (pwd.length < 7) {
        return { kind: 'minLength', message: 'Password must be at least 7 characters long' };
      }
      if (!/[A-Z]/.test(pwd)) {
        return { kind: 'uppercase', message: 'Password must contain at least one uppercase letter' };
      }
      if (!/[a-z]/.test(pwd)) {
        return { kind: 'lowercase', message: 'Password must contain at least one lowercase letter' };
      }
      if (!/\d/.test(pwd)) {
        return { kind: 'digit', message: 'Password must contain at least one number' };
      }
      return undefined;
    });
    required(schemaPath.confirmPassword, { message: 'Confirm Password is required' });
    required(schemaPath.phoneNo, { message: 'Phone No is required' });
    required(schemaPath.name, { message: 'Name is required' });
    required(schemaPath.fiscalStartMonth, { message: 'Fiscal Start Month is required' });
    required(schemaPath.currencyCode, { message: 'Currency is required' });
  });

  // Live password requirement rules matching backend Identity configuration
  passwordRules = computed(() => {
    const pwd = this.registerModel().password ?? '';
    return [
      { key: 'length', label: 'At least 7 characters', met: pwd.length >= 7 },
      { key: 'upper', label: 'One uppercase letter (A–Z)', met: /[A-Z]/.test(pwd) },
      { key: 'lower', label: 'One lowercase letter (a–z)', met: /[a-z]/.test(pwd) },
      { key: 'digit', label: 'One number (0–9)', met: /\d/.test(pwd) },
    ];
  });

  passwordScore = computed(() => this.passwordRules().filter((r) => r.met).length);

  passwordStrengthLabel = computed(() => {
    const pwd = this.registerModel().password ?? '';
    if (!pwd) return '';
    const score = this.passwordScore();
    if (score <= 1) return 'Weak';
    if (score === 2) return 'Fair';
    if (score === 3) return 'Good';
    return 'Strong';
  });

  passwordStrengthClass = computed(() => {
    const score = this.passwordScore();
    if (score <= 1) return 'strength-weak';
    if (score === 2) return 'strength-fair';
    if (score === 3) return 'strength-good';
    return 'strength-strong';
  });

  showPasswordHints = computed(
    () =>
      this.passwordFocused() ||
      this.formSubmitted() ||
      (this.registerModel().password?.length ?? 0) > 0,
  );

  // Live confirm password match status
  confirmPasswordStatus = computed<'empty' | 'match' | 'mismatch'>(() => {
    const confirm = this.registerModel().confirmPassword ?? '';
    if (!confirm) return 'empty';
    return this.registerModel().password === confirm ? 'match' : 'mismatch';
  });

  ngOnInit(): void {
    this.loadCurrencies();
  }

  loadCurrencies(): void {
    this.dataService
      .getAll<CurrencyDto[]>('Dropdowns/Currencies')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.currencies.set(res);
        },
        error: (err) => {
          this.base.handleError(err, err.error?.message);
        },
      });
  }

  registerUser(event: Event): void {
    event.preventDefault();
    if (this.submit()) {
      return;
    }

    this.submit.set(true);
    this.formSubmitted.set(true);
    this.err = [];
    this.backendErrors.set({});

    if (this.registerForm().invalid()) {
      this.registerForm().markAsTouched();
      this.submit.set(false);
      return;
    }

    const formValue = this.registerForm().value() as Register;

    if (formValue.password !== formValue.confirmPassword) {
      this.err = ['Passwords do not match'];
      this.submit.set(false);
      return;
    }

    this.dataService
      .create<Register>('Auth/register', formValue)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.base.globalMessage('success', 'User Registered Successfully', false);
          this.submit.set(false);
          this.formSubmitted.set(false);
          this.registerModel.set({ ...this.initialModel });
        },
        error: (err) => {
          if (err.status !== 0 && err.status < 500) {
            const rawErrors = err.error?.errors;
            if (Array.isArray(rawErrors)) {
              this.err = rawErrors;
            } else if (rawErrors && typeof rawErrors === 'object') {
              this.backendErrors.set(rawErrors);
            } else if (err.error?.message) {
              this.err = [err.error.message];
            }
          }
          this.submit.set(false);
          this.formSubmitted.set(false);
        },
      });
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  updateField(field: keyof Register, value: any): void {
    this.registerModel.update((m) => ({ ...m, [field]: value }));
  }
}
