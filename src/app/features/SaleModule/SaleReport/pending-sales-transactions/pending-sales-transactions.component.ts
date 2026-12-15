import { Component, DestroyRef, inject, signal, WritableSignal } from '@angular/core';
import {
  PendingSalesStage,
  PendingSalesTransactionsData,
  PendingSalesTransactionsSearch,
  PendingSalesTransactionType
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
  selector: 'app-pending-sales-transactions',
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
  templateUrl: './pending-sales-transactions.component.html',
  styleUrl: './pending-sales-transactions.component.css',
})
export class PendingSalesTransactionsComponent {
  base = inject(BaseApiService);
  pagination = inject(PaginationService);
  dataService = inject(DataLayerService);
  destroyRef = inject(DestroyRef);
  notifState = inject(NotificationService);

  // Customer Search
  customerSearch = this.pagination.autoSearchDropdown<AutoDropdown>('SalesDropDown/CustomersList');
  customerSearchList = this.customerSearch.result;

  // Warehouse Search
  wareHouseSearch = this.pagination.autoSearchDropdown<AutoDropdown>('DropDowns/WareHouseList');
  wareHouseSearchList = this.wareHouseSearch.result;

  transactionTypeOptions = [
    { name: 'All', value: PendingSalesTransactionType.All },
    { name: 'Sales Order', value: PendingSalesTransactionType.SalesOrder },
    { name: 'Outward Gate Pass', value: PendingSalesTransactionType.OutwardGatePass },
    { name: 'Sales Invoice', value: PendingSalesTransactionType.SalesInvoice },
    { name: 'Sales Return', value: PendingSalesTransactionType.SalesReturn }
  ];

  stageOptions = [
    { name: 'All', value: PendingSalesStage.All },
    { name: 'Draft', value: PendingSalesStage.Draft },
    { name: 'Pending Delivery', value: PendingSalesStage.PendingDelivery },
    { name: 'Pending Invoicing', value: PendingSalesStage.PendingInvoicing },
    { name: 'Pending Gate Exit', value: PendingSalesStage.PendingGateExit },
    { name: 'Pending Return Receipt', value: PendingSalesStage.PendingReturnReceipt }
  ];

  submit = signal<boolean>(false);
  formSubmitted = signal<boolean>(false);
  backendErrors = signal<Record<string, string[]>>({});
  pendingData = signal<PendingSalesTransactionsData | null>(null);
  closingMessage = signal<string>('');
  backgroundJobId = signal<string | null>(null);

  // Pagination signals
  hasNextPage = signal<boolean>(false);
  hasPreviousPage = signal<boolean>(false);
  nextCursor = signal<string | null>(null);
  previousCursor = signal<string | null>(null);

  // Search Model
  private readonly initialModel: PendingSalesTransactionsSearch = {
    fromDate: null,
    fromDateUI: null,
    toDate: null,
    toDateUI: null,
    transactionType: PendingSalesTransactionType.All,
    stage: PendingSalesStage.All,
    customerId: null,
    warehouseId: null,
    nextCursor: null,
    previousCursor: null,
  };

  pendingModel = signal<PendingSalesTransactionsSearch>({ ...this.initialModel });

  pendingForm = form(this.pendingModel);

  updateField<K extends keyof PendingSalesTransactionsSearch>(field: K, value: PendingSalesTransactionsSearch[K]) {
    this.pendingModel.update(prev => ({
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

  loadPending(event: Event, direction: 'next' | 'previous' | 'fresh' = 'fresh') {
    if (this.submit()) {
      return;
    }
    event.preventDefault();
    this.submit.set(true);
    this.formSubmitted.set(true);
    if (this.pendingForm().invalid()) {
      this.pendingForm().markAsTouched();
      this.submit.set(false);
      return;
    }

    this.backendErrors.set({});
    const formvalue = { ...this.pendingForm().value() } as PendingSalesTransactionsSearch;

    formvalue.fromDate = toDateOnlyString(formvalue.fromDateUI);
    formvalue.toDate = toDateOnlyString(formvalue.toDateUI);
    formvalue.nextCursor = direction === 'next' ? this.nextCursor() : null;
    formvalue.previousCursor = direction === 'previous' ? this.previousCursor() : null;

    const url = 'SaleReports/PendingSalesTransactionsList';
    const request$ = this.dataService.getAllPost<PendingSalesTransactionsData, PendingSalesTransactionsSearch>(url, formvalue);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (result) => {
        this.pendingData.set(result);
        this.hasNextPage.set(result.transactions.hasNextPage);
        this.hasPreviousPage.set(result.transactions.hasPreviousPage);
        this.nextCursor.set(result.transactions.nextCursor ?? null);
        this.previousCursor.set(result.transactions.previousCursor ?? null);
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
    this.loadPending(event, 'fresh');
  }

  generateReport() {
    if (this.pendingForm().invalid()) {
      this.pendingForm().markAsTouched();
      this.submit.set(false);
      return;
    }

    const formvalue = { ...this.pendingForm().value() } as PendingSalesTransactionsSearch;
    formvalue.fromDate = toDateOnlyString(formvalue.fromDateUI);
    formvalue.toDate = toDateOnlyString(formvalue.toDateUI);

    this.dataService.getReportOrJob<PendingSalesTransactionsSearch, BackgroundJobResponse>('SaleReports/PendingSalesTransactionsReport', formvalue)
      .subscribe({
        next: (res) => {
          this.submit.set(false);
          this.formSubmitted.set(false);

          if (res.type === 'file') {
            const newTab = openLoadingTab();
            showBlobInTab(newTab, res.blob, 'PendingSalesTransactions.pdf');
            return;
          }

          this.backgroundJobId.set(res.job.jobId);
          this.closingMessage.set('Pending Sales Transactions Report generation started. It will open automatically when ready.');

          const sub = this.notifState.onJobComplete(res.job.jobId, (envelope) => {
            if (envelope.type === NotificationType.Success) {
              const url = `SaleReports/DownloadReport/${res.job.jobId}/PendingSalesTransactions`;
              this.dataService.downloadReport(url).subscribe({
                next: (blob) => {
                  const newTab = openLoadingTab();
                  showBlobInTab(newTab, blob, 'PendingSalesTransactions.pdf');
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
