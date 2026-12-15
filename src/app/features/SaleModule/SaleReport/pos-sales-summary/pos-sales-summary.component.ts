import { Component, DestroyRef, inject, signal, WritableSignal } from '@angular/core';
import {
  CustomerType,
  PaymentMode,
  POSSalesSummaryData,
  POSSalesSummarySearch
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
  selector: 'app-pos-sales-summary',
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
  templateUrl: './pos-sales-summary.component.html',
  styleUrl: './pos-sales-summary.component.css',
})
export class PosSalesSummaryComponent {
  base = inject(BaseApiService);
  pagination = inject(PaginationService);
  dataService = inject(DataLayerService);
  destroyRef = inject(DestroyRef);
  notifState = inject(NotificationService);

  // Warehouse Search
  wareHouseSearch = this.pagination.autoSearchDropdown<AutoDropdown>('DropDowns/WareHouseList');
  wareHouseSearchList = this.wareHouseSearch.result;

  customerTypeOptions = [
    { name: 'Walk-In', value: CustomerType.WalkIn },
    { name: 'Regular', value: CustomerType.Regular },
    { name: 'Wholesale', value: CustomerType.Wholesale }
  ];

  paymentModeOptions = [
    { name: 'Cash', value: PaymentMode.Cash },
    { name: 'Card', value: PaymentMode.Card },
    { name: 'Bank Transfer', value: PaymentMode.BankTransfer },
    { name: 'Credit', value: PaymentMode.Credit }
  ];

  submit = signal<boolean>(false);
  formSubmitted = signal<boolean>(false);
  backendErrors = signal<Record<string, string[]>>({});
  posSummaryData = signal<POSSalesSummaryData | null>(null);
  closingMessage = signal<string>('');
  backgroundJobId = signal<string | null>(null);

  // Pagination signals
  hasNextPage = signal<boolean>(false);
  hasPreviousPage = signal<boolean>(false);
  nextCursor = signal<string | null>(null);
  previousCursor = signal<string | null>(null);

  // Search Model
  private readonly initialModel: POSSalesSummarySearch = {
    fromDate: null,
    fromDateUI: null,
    toDate: null,
    toDateUI: null,
    customerType: null,
    paymentMode: null,
    warehouseId: null,
    nextCursor: null,
    previousCursor: null,
  };

  posSummaryModel = signal<POSSalesSummarySearch>({ ...this.initialModel });

  posSummaryForm = form(this.posSummaryModel);

  updateField<K extends keyof POSSalesSummarySearch>(field: K, value: POSSalesSummarySearch[K]) {
    this.posSummaryModel.update(prev => ({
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

  loadPosSummary(event: Event, direction: 'next' | 'previous' | 'fresh' = 'fresh') {
    if (this.submit()) {
      return;
    }
    event.preventDefault();
    this.submit.set(true);
    this.formSubmitted.set(true);
    if (this.posSummaryForm().invalid()) {
      this.posSummaryForm().markAsTouched();
      this.submit.set(false);
      return;
    }

    this.backendErrors.set({});
    const formvalue = { ...this.posSummaryForm().value() } as POSSalesSummarySearch;

    formvalue.fromDate = toDateOnlyString(formvalue.fromDateUI);
    formvalue.toDate = toDateOnlyString(formvalue.toDateUI);
    formvalue.nextCursor = direction === 'next' ? this.nextCursor() : null;
    formvalue.previousCursor = direction === 'previous' ? this.previousCursor() : null;

    const url = 'SaleReports/POSSalesSummaryList';
    const request$ = this.dataService.getAllPost<POSSalesSummaryData, POSSalesSummarySearch>(url, formvalue);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (result) => {
        this.posSummaryData.set(result);
        this.hasNextPage.set(result.dailySummaries.hasNextPage);
        this.hasPreviousPage.set(result.dailySummaries.hasPreviousPage);
        this.nextCursor.set(result.dailySummaries.nextCursor ?? null);
        this.previousCursor.set(result.dailySummaries.previousCursor ?? null);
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
    this.loadPosSummary(event, 'fresh');
  }

  generateReport() {
    if (this.posSummaryForm().invalid()) {
      this.posSummaryForm().markAsTouched();
      this.submit.set(false);
      return;
    }

    const formvalue = { ...this.posSummaryForm().value() } as POSSalesSummarySearch;
    formvalue.fromDate = toDateOnlyString(formvalue.fromDateUI);
    formvalue.toDate = toDateOnlyString(formvalue.toDateUI);

    this.dataService.getReportOrJob<POSSalesSummarySearch, BackgroundJobResponse>('SaleReports/POSSalesSummaryReport', formvalue)
      .subscribe({
        next: (res) => {
          this.submit.set(false);
          this.formSubmitted.set(false);

          if (res.type === 'file') {
            const newTab = openLoadingTab();
            showBlobInTab(newTab, res.blob, 'POSSalesSummary.pdf');
            return;
          }

          this.backgroundJobId.set(res.job.jobId);
          this.closingMessage.set('POS Sales Summary Report generation started. It will open automatically when ready.');

          const sub = this.notifState.onJobComplete(res.job.jobId, (envelope) => {
            if (envelope.type === NotificationType.Success) {
              const url = `SaleReports/DownloadReport/${res.job.jobId}/POSSalesSummary`;
              this.dataService.downloadReport(url).subscribe({
                next: (blob) => {
                  const newTab = openLoadingTab();
                  showBlobInTab(newTab, blob, 'POSSalesSummary.pdf');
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
