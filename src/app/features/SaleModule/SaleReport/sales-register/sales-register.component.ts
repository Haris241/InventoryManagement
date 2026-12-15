import { Component, DestroyRef, inject, signal, WritableSignal } from '@angular/core';
import {
  SalesOrderFulfillmentStatus,
  SalesOrderInvoicingStatus,
  SalesOrderStatus,
  SalesRegisterData,
  SalesRegisterSearch
} from '../../../../services/Sale/SaleReports.model';
import { form } from '@angular/forms/signals';
import { TableModule } from 'primeng/table';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { SelectModule } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { FloatLabel } from 'primeng/floatlabel';
import { CommonModule } from '@angular/common';
import { DatePickerModule } from 'primeng/datepicker';
import { openLoadingTab, showBlobInTab, toDateOnlyString } from '../../../../shared/Utility';
import { DataLayerService } from '../../../../services/data-layer.service';
import { PaginationService } from '../../../../services/pagination.service';
import { BaseApiService } from '../../../../services/base-api.service';
import { AutoDropdown } from '../../../../Models/Pagination.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BackgroundJobResponse } from '../../../../Models/Accouting/FiscalYear.model';
import { NotificationService } from '../../../../services/notification.service';
import { NotificationType } from '../../../../Models/Notification.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-sales-register',
  imports: [
    RouterLink,
    TableModule,
    AutoCompleteModule,
    SelectModule,
    FormsModule,
    FloatLabel,
    CommonModule,
    DatePickerModule
  ],
  templateUrl: './sales-register.component.html',
  styleUrl: './sales-register.component.css',
})
export class SalesRegisterComponent {
  base = inject(BaseApiService);
  pagination = inject(PaginationService);
  dataService = inject(DataLayerService);
  destroyRef = inject(DestroyRef);
  notifState = inject(NotificationService);

  // Customer Search
  customerSearch = this.pagination.autoSearchDropdown<AutoDropdown>('SalesDropDown/CustomersList');
  customerSearchList = this.customerSearch.result;

  statusOptions = [
    { name: 'Draft', value: SalesOrderStatus.Draft },
    { name: 'Approved', value: SalesOrderStatus.Approved },
    { name: 'Cancelled', value: SalesOrderStatus.Cancelled }
  ];

  fulfillmentStatusOptions = [
    { name: 'Open', value: SalesOrderFulfillmentStatus.Open },
    { name: 'Partially Fulfilled', value: SalesOrderFulfillmentStatus.PartiallyFulfilled },
    { name: 'Fully Fulfilled', value: SalesOrderFulfillmentStatus.FullyFulfilled },
    { name: 'Cancelled', value: SalesOrderFulfillmentStatus.Cancelled }
  ];

  invoicingStatusOptions = [
    { name: 'Not Invoiced', value: SalesOrderInvoicingStatus.NotInvoiced },
    { name: 'Partially Invoiced', value: SalesOrderInvoicingStatus.PartiallyInvoiced },
    { name: 'Fully Invoiced', value: SalesOrderInvoicingStatus.FullyInvoiced },
    { name: 'Cancelled', value: SalesOrderInvoicingStatus.Cancelled }
  ];

  submit = signal<boolean>(false);
  formSubmitted = signal<boolean>(false);
  backendErrors = signal<Record<string, string[]>>({});
  salesRegisterData = signal<SalesRegisterData | null>(null);
  closingMessage = signal<string>('');
  backgroundJobId = signal<string | null>(null);

  // Pagination signals
  hasNextPage = signal<boolean>(false);
  hasPreviousPage = signal<boolean>(false);
  nextCursor = signal<string | null>(null);
  previousCursor = signal<string | null>(null);

  // Search Model
  private readonly initialModel: SalesRegisterSearch = {
    fromDate: null,
    fromDateUI: null,
    toDate: null,
    toDateUI: null,
    customerId: null,
    status: null,
    fulfillmentStatus: null,
    invoicingStatus: null,
    nextCursor: null,
    previousCursor: null,
  };

  salesRegisterModel = signal<SalesRegisterSearch>({ ...this.initialModel });

  salesRegisterForm = form(this.salesRegisterModel);

  updateField<K extends keyof SalesRegisterSearch>(field: K, value: SalesRegisterSearch[K]) {
    this.salesRegisterModel.update(prev => ({
      ...prev,
      [field]: value
    }));
  }

  SearchDropDown(event: { query: string }, searchtermsignal: WritableSignal<string>) {
    const search = event.query?.trim() ?? '';
    if (search.length > 0) {
      searchtermsignal.set(search);
    }
  }

  loadSalesRegister(event: Event, direction: 'next' | 'previous' | 'fresh' = 'fresh') {
    if (this.submit()) {
      return;
    }
    event.preventDefault();
    this.submit.set(true);
    this.formSubmitted.set(true);
    if (this.salesRegisterForm().invalid()) {
      this.salesRegisterForm().markAsTouched();
      this.submit.set(false);
      return;
    }

    this.backendErrors.set({});
    const formvalue = { ...this.salesRegisterForm().value() } as SalesRegisterSearch;

    formvalue.fromDate = toDateOnlyString(formvalue.fromDateUI);
    formvalue.toDate = toDateOnlyString(formvalue.toDateUI);
    formvalue.nextCursor = direction === 'next' ? this.nextCursor() : null;
    formvalue.previousCursor = direction === 'previous' ? this.previousCursor() : null;

    const url = 'SaleReports/SalesRegisterList';
    const request$ = this.dataService.getAllPost<SalesRegisterData, SalesRegisterSearch>(url, formvalue);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (result) => {
        this.salesRegisterData.set(result);
        this.hasNextPage.set(result.orders.hasNextPage);
        this.hasPreviousPage.set(result.orders.hasPreviousPage);
        this.nextCursor.set(result.orders.nextCursor ?? null);
        this.previousCursor.set(result.orders.previousCursor ?? null);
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
    this.loadSalesRegister(event, 'fresh');
  }

  generateReport() {
    if (this.salesRegisterForm().invalid()) {
      this.salesRegisterForm().markAsTouched();
      this.submit.set(false);
      return;
    }

    const formvalue = { ...this.salesRegisterForm().value() } as SalesRegisterSearch;
    formvalue.fromDate = toDateOnlyString(formvalue.fromDateUI);
    formvalue.toDate = toDateOnlyString(formvalue.toDateUI);

    this.dataService.getReportOrJob<SalesRegisterSearch, BackgroundJobResponse>('SaleReports/SalesRegisterReport', formvalue)
      .subscribe({
        next: (res) => {
          this.submit.set(false);
          this.formSubmitted.set(false);

          if (res.type === 'file') {
            const newTab = openLoadingTab();
            showBlobInTab(newTab, res.blob, 'SalesRegister.pdf');
            return;
          }

          this.backgroundJobId.set(res.job.jobId);
          this.closingMessage.set('Sales Register Report generation started. It will open automatically when ready.');

          const sub = this.notifState.onJobComplete(res.job.jobId, (envelope) => {
            if (envelope.type === NotificationType.Success) {
              const url = `SaleReports/DownloadReport/${res.job.jobId}/SalesRegister`;
              this.dataService.downloadReport(url).subscribe({
                next: (blob) => {
                  const newTab = openLoadingTab();
                  showBlobInTab(newTab, blob, 'SalesRegister.pdf');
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
