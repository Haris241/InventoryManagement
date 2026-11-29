import { Component, DestroyRef, inject, signal, WritableSignal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BaseApiService } from '../../../../services/base-api.service';
import { DataLayerService } from '../../../../services/data-layer.service';
import { form, FormField, required, validate } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import { FloatLabel } from 'primeng/floatlabel';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { FieldErrorSComponent } from '../../../../shared/field-error-s/field-error-s.component';
import { PaginationService } from '../../../../services/pagination.service';
import { AutoDropdown } from '../../../../Models/Pagination.model';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { SalesManDto } from '../../../../Models/Sale/SalesMen.model';
import { validateDecimalPlaces } from '../../../../shared/validators/decimal.validator';

@Component({
  selector: 'app-sales-men-add-update',
  imports: [AutoCompleteModule, FieldErrorSComponent, FormField, FormsModule, FloatLabel, InputTextModule],
  templateUrl: './sales-men-add-update.component.html',
  styleUrl: './sales-men-add-update.component.css',
})
export class SalesMenAddUpdateComponent {
  dataService = inject(DataLayerService);
  destroyRef = inject(DestroyRef);
  base = inject(BaseApiService);
  pagination = inject(PaginationService);
  submit = signal<boolean>(false);
  formSubmitted = signal<boolean>(false);
  backendErrors = signal<Record<string, string[]>>({});
  isEditMode = signal<boolean>(false);
  activatedRoute = inject(ActivatedRoute);
  router = inject(Router);
  coaSearch = this.pagination.autoSearchDropdown<AutoDropdown>('AccountsDropDown/COAActive');
  coaSearchList = this.coaSearch.result;

  ngOnInit() {
    this.activatedRoute.paramMap.pipe(
      takeUntilDestroyed(this.destroyRef)).subscribe(param => {
        const id = param.get('id');
        if (id) {

          this.isEditMode.set(true);
          this.loadSalesMen(id);
        }
      });
  }

  private readonly initialModel: SalesManDto = {
    name: '',
    code: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    commissionRate: 0,
    isActive: true,
    chartOfAccountId: null,
    chartOfAccountName: '',
  };

  //Signal Model For FormData
  salesmenModel = signal<SalesManDto>({ ...this.initialModel });


  // Signal form with validation schema
  salesmenForm = form(this.salesmenModel, (schemaPath) => {
    required(schemaPath.name, { message: 'Name is required' });
    required(schemaPath.code, { message: 'Code is required' });
    validate(schemaPath.commissionRate, ({ value }) => {
      const commissionRate = value();
      if (commissionRate < 0) {
        return { kind: 'positiveQuantity', message: 'Commission Rate must be greater than or Equal to 0' };
      }
      return validateDecimalPlaces(commissionRate);
    });
  });

  //Method to Update Fields For Non supporting Primeng Fields
  updateField<K extends keyof SalesManDto>(field: K, value: SalesManDto[K]) {
    this.salesmenModel.update(prev => ({
      ...prev,
      [field]: value
    }));
  }


  //Creating Salesmen
  createSalesMen(event: Event) {
    if (this.submit()) {
      return;
    }
    //Validating the Form
    event.preventDefault();
    this.submit.set(true);
    this.formSubmitted.set(true);
    if (this.salesmenForm().invalid()) {
      this.salesmenForm().markAsTouched();
      this.submit.set(false);
      return;
    }

    //Accessing Form Value
    this.backendErrors.set({});
    const formvalue = this.salesmenForm().value() as SalesManDto;

    //for update and create
    const url = `SalesMen`;
    const request$ = this.isEditMode() ?
      this.dataService.edit<SalesManDto>(url, this.activatedRoute.snapshot.paramMap.get('id')!, formvalue)
      : this.dataService.create<SalesManDto>(url, formvalue);

    //Making Api Call
    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        //Redirect To List For Edit
        if (this.isEditMode()) {
          this.router.navigate(['Sales', 'salesmenlist']);
          this.base.globalMessage('success', 'Salesman Updated Successfully', false);
          return;
        }
        this.base.globalMessage('success', 'Salesman Added Successfully', false);

        this.salesmenForm().reset({ ...this.initialModel });
        this.submit.set(false);
        this.formSubmitted.set(false);
      },
      error: (err) => {
        if (err.error.errors) {
          this.backendErrors.set(err.error.errors);
        } else {
          this.base.handleError(err, err.error.message);
        }
        this.submit.set(false);
      }
    });

  }

  loadSalesMen(id: string) {
    this.dataService.getById<SalesManDto>('SalesMen', id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data) => {
        this.salesmenModel.set(data);
      },
      error: (err) => {
        this.base.handleError(err, err.error?.message);
        this.router.navigate(['Sales', 'salesmenlist']);
      }
    });
  }
  SearchDropDown(event: { query: string }, searchtermsignal: WritableSignal<string>) {
    const search = event.query?.trim() ?? '';
    if (search.length > 0) {
      searchtermsignal.set(search);
    }
  }

}
