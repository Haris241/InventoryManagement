import { CommonModule } from '@angular/common';
import { Component, inject, signal, WritableSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { form } from '@angular/forms/signals';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { DatePickerModule } from 'primeng/datepicker';
import { FloatLabel } from 'primeng/floatlabel';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { AutoDropdown } from '../../../../Models/Pagination.model';
import {
  PaymentMode,
  PosSalesInvoiceListDto,
  SalesInvoicePaymentStatus,
  SalesInvoiceSearch,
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

@Component({
  selector: 'app-poslist',
  imports: [
    CommonModule,
    DatePickerModule,
    TableModule,
    AutoCompleteModule,
    FormsModule,
    FloatLabel,
    SelectModule,
  ],
  templateUrl: './poslist.component.html',
  styleUrl: './poslist.component.css',
})
export class POSListComponent {
  private base = inject(BaseApiService);
  private pagination = inject(PaginationService);
  private data = inject(DataLayerService);
  rows = signal<PosSalesInvoiceListDto[]>([]);
  customers = this.pagination.autoSearchDropdown<AutoDropdown>('SalesDropDown/CustomersList');
  hasNext = signal(false);
  hasPrevious = signal(false);
  next = signal<string | null>(null);
  previous = signal<string | null>(null);
  busy = signal(false);
  status = SalesInvoiceStatus;
  paymentStatus = SalesInvoicePaymentStatus;
  paymentMode = PaymentMode;
  statuses = enumToOptions(SalesInvoiceStatus, true);
  paymentStatuses = enumToOptions(SalesInvoicePaymentStatus, true);
  model = signal<SalesInvoiceSearch>({
    id: null,
    customerId: null,
    invoiceType: 1,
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
      .getDataCursor<PosSalesInvoiceListDto, SalesInvoiceSearch>('SaleInvoice/pos/GetAll', payload)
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
  label(e: any, v: number) {
    return e[v] ?? '';
  }
  receipt(id: string) {
    const tab = openLoadingTab();
    this.data.getReport('SaleInvoice/pos/receipt', id).subscribe({
      next: (b) => showBlobInTab(tab, b, `POS-Receipt-${id}.pdf`),
      error: (e) => {
        tab?.close();
        this.base.handleError(e, e.error?.message);
      },
    });
  }
  invoiceReport(id: string, landscape = false) {
    const tab = openLoadingTab();
    this.data.getReport('SaleInvoice/report', `${id}?landscape=${landscape}`).subscribe({
      next: (b) => showBlobInTab(tab, b, `POS-${landscape ? "Detailed" : "Invoice"}-${id}.pdf`),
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
