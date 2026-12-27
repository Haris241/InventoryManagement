import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormField, form, required, validate } from '@angular/forms/signals';
import { BaseApiService } from '../../../../services/base-api.service';
import { AdminService } from '../../../../services/Admin/admin.service';
import { PlatformModuleRequest } from '../../../../Models/Admin.model';
import { FieldErrorSComponent } from '../../../../shared/field-error-s/field-error-s.component';

interface ModuleFormModel extends Omit<PlatformModuleRequest, 'description'> {
  description: string;
}

@Component({
  selector: 'app-admin-module-add-update',
  imports: [FieldErrorSComponent, FormField, RouterLink],
  templateUrl: './module-add-update.component.html',
  styleUrl: './module-add-update.component.css',
})
export class ModuleAddUpdateComponent {
  private readonly admin = inject(AdminService);
  private readonly base = inject(BaseApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  isEditMode = signal(false);
  submitting = signal(false);
  formSubmitted = signal(false);
  backendErrors = signal<Record<string, string[]>>({});

  private readonly initialModel: ModuleFormModel = {
    id: null,
    code: '',
    name: '',
    description: '',
    isFree: false,
    includedInTrial: false,
    isActive: true,
    sortOrder: 0,
  };

  moduleModel = signal<ModuleFormModel>({ ...this.initialModel });
  moduleForm = form(this.moduleModel, (schema) => {
    required(schema.code, { message: 'Module code is required.' });
    required(schema.name, { message: 'Module name is required.' });
    required(schema.sortOrder, { message: 'Sort order is required.' });

    validate(schema.code, ({ value }) => {
      if (value().trim().length > 50) {
        return { kind: 'moduleCodeLength', message: 'Module code cannot exceed 50 characters.' };
      }

      return null;
    });

    validate(schema.sortOrder, ({ value }) => {
      const sortOrder = value();
      if (!Number.isInteger(sortOrder) || sortOrder < 0) {
        return {
          kind: 'invalidSortOrder',
          message: 'Sort order must be a non-negative whole number.',
        };
      }

      return null;
    });
  });

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) return;

    this.isEditMode.set(true);
    this.admin.getModule(id).subscribe({
      next: (module) => {
        this.moduleModel.set({
          id: module.id,
          code: module.code,
          name: module.name,
          description: module.description ?? '',
          isFree: module.isFree,
          includedInTrial: module.includedInTrial,
          isActive: module.isActive,
          sortOrder: module.sortOrder,
        });
      },
      error: (error) =>
        this.base.handleError(error, error.error?.message ?? 'Unable to load module details.'),
    });
  }

  save(event: Event) {
    event.preventDefault();
    if (this.submitting()) return;

    this.formSubmitted.set(true);
    if (this.moduleForm().invalid()) {
      this.moduleForm().markAsTouched();
      return;
    }

    this.submitting.set(true);
    this.backendErrors.set({});
    const requestValue = this.moduleForm().value() as PlatformModuleRequest;
    const request = this.isEditMode()
      ? this.admin.updateModule(requestValue)
      : this.admin.createModule(requestValue);

    request.subscribe({
      next: () => {
        this.base.globalMessage(
          'success',
          this.isEditMode() ? 'Module updated successfully.' : 'Module created successfully.',
          false,
        );
        this.router.navigate(['/Admin/modules']);
      },
      error: (error) => {
        if (error.error?.errors) {
          this.backendErrors.set(error.error.errors);
        } else {
          this.base.handleError(error, error.error?.message ?? 'Unable to save module.');
        }
        this.submitting.set(false);
      },
    });
  }
}
