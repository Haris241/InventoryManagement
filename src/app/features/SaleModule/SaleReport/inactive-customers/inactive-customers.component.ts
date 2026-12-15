import { Component, DestroyRef, inject, signal } from '@angular/core';
import {
  CustomerType,
  InactiveCustomersData,
  InactiveCustomersSearch
} from '../../../../services/Sale/SaleReports.model';
import { form } from '@angular/forms/signals';
import { TableModule } from 'primeng/table';
import { SelectModule } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { FloatLabel } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { CommonModule } from '@angular/common';
import { DatePickerModule } from 'primeng/datepicker';
import { openLoadingTab, showBlobInTab, toDateOnlyString } from '../../../../shared/Utility';
import { DataLayerService } from '../../../../services/data-layer.service';
import { BaseApiService } from '../../../../services/base-api.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BackgroundJobResponse } from '../../../../Models/Accouting/FiscalYear.model';
import { NotificationService } from '../../../../services/notification.service';
import { NotificationType } from '../../../../Models/Notification.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-inactive-customers',
  imports: [
    RouterLink,
    TableModule,
    SelectModule,
    FormsModule,
    FloatLabel,
    InputTextModule,
    CommonModule,
    DatePickerModule
  ],
  templateUrl: './inactive-customers.component.html',
  styleUrl: './inactive-customers.component.css',
})
export class InactiveCustomersComponent {
  base = inject(BaseApiService);
  dataService = inject(DataLayerService);
  destroyRef = inject(DestroyRef);
  notifState = inject(NotificationService);

  customerTypeOptions = [
    { name: 'Walk-In', value: CustomerType.WalkIn },
    { name: 'Regular', value: CustomerType.Regular },
    { name: 'Wholesale', value: CustomerType.Wholesale }
  ];

  submit = signal<boolean>(false);
  formSubmitted = signal<boolean>(false);
  backendErrors = signal<Record<string, string[]>>({});
  inactiveData = signal<InactiveCustomersData | null>(null);
  closingMessage = signal<string>('');
  backgroundJobId = signal<string | null>(null);

  // Pagination signals
  hasNextPage = signal<boolean>(false);
  hasPreviousPage = signal<boolean>(false);
  nextCursor = signal<string | null>(null);
  previousCursor = signal<string | null>(null);

  // Search Model
  private readonly initialModel: InactiveCustomersSearch = {
    fromDate: null,
    fromDateUI: null,
    toDate: null,
    toDateUI: null,
    daysThreshold: 30,
    customerType: null,
    includeNeverOrdered: true,
    nextCursor: null,
    previousCursor: null,
  };

  inactiveModel = signal<InactiveCustomersSearch>({ ...this.initialModel });

  inactiveForm = form(this.inactiveModel);

  updateField<K extends keyof InactiveCustomersSearch>(field: K, value: InactiveCustomersSearch[K]) {
    this.inactiveModel.update(prev => ({
      ...prev,
      [field]: value
    }));
  }

  loadInactiveCustomers(event: Event, direction: 'next' | 'previous' | 'fresh' = 'fresh') {
    if (this.submit()) {
      return;
    }
    event.preventDefault();
    this.submit.set(true);
    this.formSubmitted.set(true);
    if (this.inactiveForm().invalid()) {
      this.inactiveForm().markAsTouched();
      this.submit.set(false);
      return;
    }

    this.backendErrors.set({});
    const formvalue = { ...this.inactiveForm().value() } as InactiveCustomersSearch;

    formvalue.fromDate = toDateOnlyString(formvalue.fromDateUI);
    formvalue.toDate = toDateOnlyString(formvalue.toDateUI);
    formvalue.nextCursor = direction === 'next' ? this.nextCursor() : null;
    formvalue.previousCursor = direction === 'previous' ? this.previousCursor() : null;

    const url = 'SaleReports/InactiveCustomersList';
    const request$ = this.dataService.getAllPost<InactiveCustomersData, InactiveCustomersSearch>(url, formvalue);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (result) => {
        this.inactiveData.set(result);
        this.hasNextPage.set(result.customers.hasNextPage);
        this.hasPreviousPage.set(result.customers.hasPreviousPage);
        this.nextCursor.set(result.customers.nextCursor ?? null);
        this.previousCursor.set(result.customers.previousCursor ?? null);
        this.submit.set(false);
        this.formSubmitted.set(false);
      },
      error: (err) => {
        this.submit.set(false);
        if (err.error?.errors) {
          this.backendErrors.set(err.error.errors);
        } else {
          this.base.handleError(err, err.error?.message, false);
        }
      }
    });
  }

  OnSearch(event: Event) {
    this.closingMessage.set('');
    this.loadInactiveCustomers(event, 'fresh');
  }

  generateReport() {
    if (this.inactiveForm().invalid()) {
      this.inactiveForm().markAsTouched();
      this.submit.set(false);
      return;
    }

    const formvalue = { ...this.inactiveForm().value() } as InactiveCustomersSearch;
    formvalue.fromDate = toDateOnlyString(formvalue.fromDateUI);
    formvalue.toDate = toDateOnlyString(formvalue.toDateUI);

    this.dataService.getReportOrJob<InactiveCustomersSearch, BackgroundJobResponse>('SaleReports/InactiveCustomersReport', formvalue)
      .subscribe({
        next: (res) => {
          this.submit.set(false);
          this.formSubmitted.set(false);

          if (res.type === 'file') {
            const newTab = openLoadingTab();
            showBlobInTab(newTab, res.blob, 'InactiveCustomers.pdf');
            return;
          }

          this.backgroundJobId.set(res.job.jobId);
          this.closingMessage.set('Inactive Customers Report generation started. It will open automatically when ready.');

          const sub = this.notifState.onJobComplete(res.job.jobId, (envelope) => {
            if (envelope.type === NotificationType.Success) {
              const url = `SaleReports/DownloadReport/${res.job.jobId}/InactiveCustomers`;
              this.dataService.downloadReport(url).subscribe({
                next: (blob) => {
                  const newTab = openLoadingTab();
                  showBlobInTab(newTab, blob, 'InactiveCustomers.pdf');
                },
                error: (err) => {
                  this.base.handleError(err, err.error?.message);
                }
              });
            }
            sub.unsubscribe();
          });
        },
        error: (err) => {
          this.submit.set(false);
          this.base.handleError(err, err.error?.message);
        }
      });
  }
}
