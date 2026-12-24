import { Component, DestroyRef, inject, signal } from '@angular/core';
import { form, FormField, validate } from '@angular/forms/signals';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { FloatLabel } from 'primeng/floatlabel';
import { SelectModule } from 'primeng/select';
import { BaseApiService } from '../../../services/base-api.service';
import { DataLayerService } from '../../../services/data-layer.service';
import { PakistanProvince, SalesWorkflowDto } from '../../../Models/ClientSetting.model';
import { FieldErrorSComponent } from '../../../shared/field-error-s/field-error-s.component';
import { enumToOptions } from '../../../shared/Utility';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-sales-workflow',
  imports: [
    CommonModule,
    FormField,
    InputTextModule,
    FormsModule,
    FloatLabel,
    SelectModule,
    FieldErrorSComponent,
    RouterLink,
  ],
  templateUrl: './sales-workflow.component.html',
  styleUrl: './sales-workflow.component.css',
})
export class SalesWorkflowComponent {
  private readonly destroyRef = inject(DestroyRef);
  private base = inject(BaseApiService);
  private dataService = inject(DataLayerService);

  submit = signal<boolean>(false);
  formSubmitted = signal<boolean>(false);
  backendErrors = signal<Record<string, string[]>>({});
  errors = signal<string[]>([]);
  provinceList = signal(enumToOptions(PakistanProvince, true));

  //Initialize
  ngOnInit() {
    this.loadSalesWorkflow();
  }

  //Load Sales Workflow Data
  loadSalesWorkflow() {
    this.dataService
      .getAll<SalesWorkflowDto>('ClientSetting/sales-workflow')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data: SalesWorkflowDto) => {
          this.salesWorkflowModel.set({
            ...this.initialModel,
            ...data,
            fbrBearerToken: data.fbrBearerToken ?? '',
            ntnOrCnic: data.ntnOrCnic ?? '',
            businessName: data.businessName ?? '',
            address: data.address ?? '',
          });
        },
        error: (err) => {
          this.base.handleError(err, err.error?.message);
        },
      });
  }

  //Form
  private readonly initialModel: SalesWorkflowDto = {
    id: '',
    enableNegativeStock: false,
    enableEInvoice: false,
    fbrBearerToken: '',
    ntnOrCnic: '',
    businessName: '',
    province: null,
    address: '',
  };
  //Signal Model For FormData
  salesWorkflowModel = signal<SalesWorkflowDto>({ ...this.initialModel });

  // Signal form with validation schema
  salesWorkflowForm = form(this.salesWorkflowModel, (schemaPath) => {
    validate(schemaPath.fbrBearerToken, ({ value, valueOf }) => {
      if (valueOf(schemaPath.enableEInvoice) && !value()?.trim()) {
        return { kind: 'required', message: 'FBR Bearer Token is required' };
      }
      return null;
    });

    validate(schemaPath.ntnOrCnic, ({ value, valueOf }) => {
      if (valueOf(schemaPath.enableEInvoice) && !value()?.trim()) {
        return { kind: 'required', message: 'NTN / CNIC is required' };
      }
      return null;
    });

    validate(schemaPath.businessName, ({ value, valueOf }) => {
      if (valueOf(schemaPath.enableEInvoice) && !value()?.trim()) {
        return { kind: 'required', message: 'Business Name is required' };
      }
      return null;
    });

    validate(schemaPath.province, ({ value, valueOf }) => {
      if (valueOf(schemaPath.enableEInvoice) && value() == null) {
        return { kind: 'required', message: 'Province is required' };
      }
      return null;
    });

    validate(schemaPath.address, ({ value, valueOf }) => {
      if (valueOf(schemaPath.enableEInvoice) && !value()?.trim()) {
        return { kind: 'required', message: 'Address is required' };
      }
      return null;
    });
  });

  //Update Sales Workflow
  updateSalesWorkflow(event: Event) {
    if (this.submit()) {
      return;
    }
    event.preventDefault();
    this.submit.set(true);
    this.formSubmitted.set(true);
    this.errors.set([]);
    this.backendErrors.set({});

    if (this.salesWorkflowForm().invalid()) {
      this.salesWorkflowForm().markAsTouched();
      this.submit.set(false);
      return;
    }

    const formvalue = this.salesWorkflowForm().value() as SalesWorkflowDto;
    const payload = formvalue.enableEInvoice
      ? formvalue
      : {
          id: formvalue.id,
          enableNegativeStock: formvalue.enableNegativeStock,
          enableEInvoice: false,
          fbrBearerToken: null,
          ntnOrCnic: null,
          businessName: null,
          province: null,
          address: null,
        };

    this.dataService
      .edit('ClientSetting/sales-workflow', payload.id, payload as SalesWorkflowDto)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.base.globalMessage('success', 'Sales Workflow Updated Successfully', false);
          this.submit.set(false);
          this.formSubmitted.set(false);
        },
        error: (err) => {
          if (err.error?.errors) {
            this.backendErrors.set(err.error.errors);
          } else {
            this.base.handleError(err, err.error?.message);
          }
          this.submit.set(false);
        },
      });
  }
  //Method to Update Fields For Non supporting Primeng Fields
  updateField<K extends keyof SalesWorkflowDto>(field: K, value: SalesWorkflowDto[K]) {
    this.salesWorkflowModel.update((prev) => ({
      ...prev,
      [field]: value,
    }));
  }
}
