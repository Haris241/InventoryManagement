import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormField, form, required, validate } from '@angular/forms/signals';
import { BillingCycle, PlatformModule, PlatformModulePriceRequest, } from '../../../../Models/Admin.model';
import { BaseApiService } from '../../../../services/base-api.service';
import { AdminService } from '../../../../services/Admin/admin.service';
import { FieldErrorSComponent } from '../../../../shared/field-error-s/field-error-s.component';

interface ModulePriceFormModel {
  id: number | null;
  moduleId: string;
  billingCycle: string;
  currencyCode: string;
  amount: number;
  discountPercent: number;
  effectiveFromUtc: string;
  effectiveToUtc: string;
  isActive: boolean;
}

@Component({
  selector: 'app-admin-module-price-add-update',
  imports: [FieldErrorSComponent, FormField, RouterLink],
  templateUrl: './module-price-add-update.component.html',
  styleUrl: './module-price-add-update.component.css',
})
export class ModulePriceAddUpdateComponent {
  private readonly admin = inject(AdminService);
  private readonly base = inject(BaseApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  modules = signal<PlatformModule[]>([]);
  isEditMode = signal(false);
  submitting = signal(false);
  formSubmitted = signal(false);
  backendErrors = signal<Record<string, string[]>>({});

  billingCycles = [
    { label: 'Monthly', value: String(BillingCycle.Monthly) },
    { label: 'Annual', value: String(BillingCycle.Annual) },
  ];

  private readonly initialModel: ModulePriceFormModel = {
    id: null,
    moduleId: '',
    billingCycle: String(BillingCycle.Monthly),
    currencyCode: 'PKR',
    amount: 0,
    discountPercent: 0,
    effectiveFromUtc: new Date().toISOString().slice(0, 10),
    effectiveToUtc: '',
    isActive: true,
  };

  priceModel = signal<ModulePriceFormModel>({ ...this.initialModel });
  priceForm = form(this.priceModel, (schema) => {
    required(schema.moduleId, { message: 'Module is required.' });
    required(schema.billingCycle, { message: 'Billing cycle is required.' });
    required(schema.currencyCode, { message: 'Currency code is required.' });
    required(schema.amount, { message: 'Amount is required.' });
    required(schema.effectiveFromUtc, { message: 'Effective start date is required.' });

    validate(schema.moduleId, ({ value }) => {
      if (Number(value()) <= 0) {
        return { kind: 'invalidModule', message: 'Select a module.' };
      }

      return null;
    });

    validate(schema.currencyCode, ({ value }) => {
      if (!/^[A-Za-z]{3}$/.test(value().trim())) {
        return { kind: 'invalidCurrency', message: 'Enter a 3-letter currency code.' };
      }

      return null;
    });

    validate(schema.amount, ({ value }) => {
      const amount = value();
      if (amount < 0) {
        return { kind: 'invalidAmount', message: 'Amount must be zero or greater.' };
      }

      return null;
    });

    validate(schema.discountPercent, ({ value }) => {
      const discount = value();
      if (discount < 0 || discount > 100) {
        return { kind: 'invalidDiscount', message: 'Discount must be between 0 and 100 percent.' };
      }

      return null;
    });

    validate(schema.effectiveToUtc, ({ value, valueOf }) => {
      const endDate = value();
      const startDate = valueOf(schema.effectiveFromUtc);
      if (endDate && startDate && endDate <= startDate) {
        return { kind: 'invalidEndDate', message: 'End date must be later than the start date.' };
      }

      return null;
    });
  });

  ngOnInit() {
    const moduleId = Number(this.route.snapshot.queryParamMap.get('moduleId'));
    if (moduleId > 0) {
      this.priceModel.update((model) => ({ ...model, moduleId: String(moduleId) }));
    }

    this.admin.getModules().subscribe({
      next: (modules) => {
        this.modules.set(modules ?? []);
        if (!this.priceModel().moduleId && modules.length > 0) {
          this.priceModel.update((model) => ({ ...model, moduleId: String(modules[0].id) }));
        }
      },
      error: (error) =>
        this.base.handleError(error, error.error?.message ?? 'Unable to load modules.'),
    });

    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) return;

    this.isEditMode.set(true);
    this.admin.getModulePrice(id).subscribe({
      next: (price) => {
        this.priceModel.set({
          id: price.id,
          moduleId: String(price.moduleId),
          billingCycle: String(price.billingCycle),
          currencyCode: price.currencyCode,
          amount: price.amount,
          discountPercent: price.discountPercent ?? 0,
          effectiveFromUtc: price.effectiveFromUtc.slice(0, 10),
          effectiveToUtc: price.effectiveToUtc?.slice(0, 10) ?? '',
          isActive: price.isActive,
        });
      },
      error: (error) =>
        this.base.handleError(error, error.error?.message ?? 'Unable to load price details.'),
    });
  }

  save(event: Event) {
    event.preventDefault();
    if (this.submitting()) return;

    this.formSubmitted.set(true);
    if (this.priceForm().invalid()) {
      this.priceForm().markAsTouched();
      return;
    }

    this.submitting.set(true);
    this.backendErrors.set({});
    const value = this.priceForm().value();
    const requestValue: PlatformModulePriceRequest = {
      id: value.id,
      moduleId: Number(value.moduleId),
      billingCycle: Number(value.billingCycle) as BillingCycle,
      currencyCode: value.currencyCode.trim().toUpperCase(),
      amount: value.amount ?? 0,
      discountPercent: value.discountPercent || null,
      effectiveFromUtc: value.effectiveFromUtc,
      effectiveToUtc: value.effectiveToUtc || null,
      isActive: value.isActive,
    };

    const request = this.isEditMode()
      ? this.admin.updateModulePrice(requestValue)
      : this.admin.createModulePrice(requestValue);

    request.subscribe({
      next: () => {
        this.base.globalMessage(
          'success',
          this.isEditMode()
            ? 'Module price updated successfully.'
            : 'Module price created successfully.',
          false,
        );
        this.router.navigate(['/Admin/module-prices'], {
          queryParams: { moduleId: requestValue.moduleId },
        });
      },
      error: (error) => {
        if (error.error?.errors) {
          this.backendErrors.set(error.error.errors);
        } else {
          this.base.handleError(error, error.error?.message ?? 'Unable to save module price.');
        }
        this.submitting.set(false);
      },
    });
  }
}
