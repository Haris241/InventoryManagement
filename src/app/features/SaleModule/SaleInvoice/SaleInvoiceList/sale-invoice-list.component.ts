import { CommonModule } from '@angular/common';
import { Component, inject, signal, WritableSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { form } from '@angular/forms/signals';
import { ConfirmationService } from 'primeng/api';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { DatePickerModule } from 'primeng/datepicker';
import { FloatLabel } from 'primeng/floatlabel';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { AutoDropdown } from '../../../../Models/Pagination.model';
import {
  SalesInvoiceList,
  SalesInvoicePaymentStatus,
  SalesInvoiceSearch,
  SalesInvoiceSourceModule,
  SalesInvoiceStatus,
} from '../../../../Models/Sale/SaleInvoice.model';
import { BaseApiService } from '../../../../services/base-api.service';
import { DataLayerService } from '../../../../services/data-layer.service';
import { PaginationService } from '../../../../services/pagination.service';
import {
  enumToOptions,
  openLoadingTab,
  showBlobInTab,
  toDateOnlyString,
} from '../../../../shared/Utility';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sale-invoice-list',
  imports: [
    CommonModule,
    DatePickerModule,
    TableModule,
    AutoCompleteModule,
    FormsModule,
    FloatLabel,
    SelectModule,
  ],
  templateUrl: './sale-invoice-list.component.html',
  styleUrl: './sale-invoice-list.component.css',
})
export class SaleInvoiceListComponent {
  private base = inject(BaseApiService);
  private router = inject(Router);
  private pagination = inject(PaginationService);
  private data = inject(DataLayerService);
  private confirmation = inject(ConfirmationService);
  rows = signal<SalesInvoiceList[]>([]);
  customers = this.pagination.autoSearchDropdown<AutoDropdown>('SalesDropDown/CustomersList');
  hasNext = signal(false);
  hasPrevious = signal(false);
  next = signal<string | null>(null);
  previous = signal<string | null>(null);
  busy = signal(false);
  status = SalesInvoiceStatus;
  paymentStatus = SalesInvoicePaymentStatus;
  source = SalesInvoiceSourceModule;
  statuses = enumToOptions(SalesInvoiceStatus, true);
  paymentStatuses = enumToOptions(SalesInvoicePaymentStatus, true);
  sources = enumToOptions(SalesInvoiceSourceModule, true);
  model = signal<SalesInvoiceSearch>({
    id: null,
    customerId: null,
    invoiceType: null,
    sourceModule: null,
    status: null,
    paymentStatus: null,
    deliveryStatus: null,
    paymentMode: null,
    fromDate: null,
    toDate: null,
    fromDateUI: null,
    toDateUI: null,
    isEInvoicePending: null,
    nextCursor: null,
    previousCursor: null,
  });
  form = form(this.model);
  update<K extends keyof SalesInvoiceSearch>(k: K, v: SalesInvoiceSearch[K]) {
    this.model.update((x) => ({ ...x, [k]: v }));
  }
  searchCustomer(e: { query: string }, s: WritableSignal<string>) {
    const q = e.query?.trim();
    if (q) s.set(q);
  }
  load(direction: 'next' | 'previous' | 'fresh' = 'fresh') {
    const f = this.form().value();
    this.busy.set(true);
    const payload = {
      ...f,
      fromDate: toDateOnlyString(f.fromDateUI),
      toDate: toDateOnlyString(f.toDateUI),
      nextCursor: direction === 'next' ? this.next() : null,
      previousCursor: direction === 'previous' ? this.previous() : null,
    };
    this.pagination
      .getDataCursor<SalesInvoiceList, SalesInvoiceSearch>('SaleInvoice/GetAll', payload)
      .subscribe({
        next: (r) => {
          this.rows.set(r.data);
          this.hasNext.set(r.hasNextPage);
          this.hasPrevious.set(r.hasPreviousPage);
          this.next.set(r.nextCursor);
          this.previous.set(r.previousCursor);
          this.busy.set(false);
        },
        error: (e) => {
          this.base.handleError(e, e.error?.message);
          this.busy.set(false);
        },
      });
  }
  onSearch() {
    this.next.set(null);
    this.previous.set(null);
    this.load();
  }
  edit(id: string) {
    this.router.navigate(['Sales', 'saleinvoiceedit', id]);
  }
  approve(id: string) {
    this.data.postAction<void>('SaleInvoice/approve', id).subscribe({
      next: () => {
        this.base.globalMessage('success', 'Sales Invoice Approved', false);
        this.load();
      },
      error: (e) => this.base.handleError(e, e.error?.message),
    });
  }
  cancel(id: string) {
    this.confirmation.confirm({
      message: 'Cancel this sales invoice?',
      header: 'Cancel Sales Invoice',
      acceptLabel: 'Cancel Invoice',
      rejectLabel: 'Keep Invoice',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () =>
        this.data.postAction<void>('SaleInvoice/cancel', id).subscribe({
          next: () => {
            this.base.globalMessage('success', 'Sales Invoice Cancelled', false);
            this.load();
          },
          error: (e) => this.base.handleError(e, e.error?.message),
        }),
    });
  }
  delete(id: string) {
    this.confirmation.confirm({
      message: 'Delete this draft sales invoice?',
      header: 'Delete Sales Invoice',
      acceptLabel: 'Delete',
      rejectLabel: 'Keep',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () =>
        this.data.delete<void>('SaleInvoice', id).subscribe({
          next: () => {
            this.base.globalMessage('success', 'Sales Invoice Deleted', false);
            this.load();
          },
          error: (e) => this.base.handleError(e, e.error?.message),
        }),
    });
  }
  label(e: any, v: number) {
    return e[v] ?? '';
  }
  report(id: string, landscape: boolean) {
    const tab = openLoadingTab();
    this.data.getReport('SaleInvoice/report', `${id}?landscape=${landscape}`).subscribe({
      next: (b) => showBlobInTab(tab, b, `SalesInvoice-${id}.pdf`),
      error: (e) => {
        tab?.close();
        this.base.handleError(e, e.error?.message);
      },
    });
  }
  ngOnInit() {
    this.load();
  }
}
