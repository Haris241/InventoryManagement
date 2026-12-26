import { Component, DestroyRef, inject, signal } from '@angular/core';
import { applyEach, form, required, validate } from '@angular/forms/signals';
import { FormsModule } from '@angular/forms';
import { FloatLabel } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { AutoDropdown, TaxDropDown } from '../../../../Models/Pagination.model';
import { ProductVariantSearchDto } from '../../../../Models/Inventory/ProductSearch.model';
import {
  PaymentMode,
  SalesInvoiceDto,
  SalesInvoiceLineDto,
  SalesInvoiceType,
} from '../../../../Models/Sale/SaleInvoice.model';
import { SaleInvoiceService } from '../../../../services/Sale/SaleInvoice.service';
import { ProductSearchService } from '../../../../services/Inventory/ProductSearch.service';
import { PaginationService } from '../../../../services/pagination.service';
import { BaseApiService } from '../../../../services/base-api.service';
import { showBlobInTab } from '../../../../shared/Utility';
import { DataLayerService } from '../../../../services/data-layer.service';
import { validateDecimalPlaces } from '../../../../shared/validators/decimal.validator';

@Component({
  selector: 'app-posadd-update',
  imports: [
    CommonModule,
    FloatLabel,
    FormsModule,
    InputTextModule,
    DatePickerModule,
    SelectModule,
    AutoCompleteModule,
  ],
  templateUrl: './posadd-update.component.html',
  styleUrl: './posadd-update.component.css',
})
export class POSAddUpdateComponent {
  private data = inject(DataLayerService);
  private svc = inject(SaleInvoiceService);
  private destroy = inject(DestroyRef);
  private base = inject(BaseApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private pagination = inject(PaginationService);
  private productSvc = inject(ProductSearchService);
  model = signal<SalesInvoiceDto>(this.svc.createDefault(SalesInvoiceType.Pos));
  customer = signal<AutoDropdown | null>(null);
  warehouses = signal<AutoDropdown[]>([]);
  salesmen = signal<AutoDropdown[]>([]);
  taxes = signal<TaxDropDown[]>([]);
  negativeStock = signal(false);
  enableLocations = signal(false);
  locations = signal<Record<number, AutoDropdown[]>>({});
  editing = signal(false);
  busy = signal(false);
  submitted = signal(false);
  errors = signal<string[]>([]);
  customers = this.pagination.autoSearchDropdown<AutoDropdown>('SalesDropDown/CustomersList');
  enableEInvoice = signal(false);
  private standardProducts = this.pagination.autoSearchDropdown<ProductVariantSearchDto>('DropDowns/ProductsVariants');
  private eInvoiceProducts = this.pagination.autoSearchDropdown<ProductVariantSearchDto>('DropDowns/ProductsVariantsEInvoice');
  get products() { return this.enableEInvoice() ? this.eInvoiceProducts : this.standardProducts; }
  form = form(this.model, (s) => {
    required(s.customerId, { message: 'Customer is required' });
    required(s.invoiceDateUI, { message: 'Invoice date is required' });
    required(s.paymentMode, { message: 'Payment method is required' });
    applyEach(s.lines, (l) => {
      required(l.wareHouseId, { message: 'Warehouse is required' });
      required(l.productVariantId, { message: 'Product is required' });
      validate(l.quantity, ({ value, valueOf }) => {
        const q = value();
        if (q == null || q <= 0)
          return { kind: 'quantity', message: 'Quantity must be greater than zero' };
        const available = valueOf(l.availableQuantity);
        if (!this.negativeStock() && available != null && q > available)
          return { kind: 'stock', message: 'Quantity exceeds available stock' };
        return validateDecimalPlaces(q);
      });
      validate(l.rate, ({ value }) => {
        const n = value();
        if (n == null || n <= 0) return { kind: 'rate', message: 'Rate must be greater than zero' };
        return validateDecimalPlaces(n);
      });
    });
  });
  paymentModes = [
    { name: 'Cash', value: PaymentMode.Cash },
    { name: 'Card', value: PaymentMode.Card },
    { name: 'Bank Transfer', value: PaymentMode.BankTransfer },
    { name: 'Digital Wallet', value: PaymentMode.DigitalWallet },
    { name: 'Cheque', value: PaymentMode.Cheque },
    { name: 'Credit', value: PaymentMode.Credit },
    { name: 'Other', value: PaymentMode.Other },
  ];
  ngOnInit() {
    this.svc
      .getFormLookups()
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (r) => {
          this.warehouses.set(r.warehouses);
          this.salesmen.set(r.salesMen);
          this.taxes.set(r.taxes);
          this.negativeStock.set(r.enableNegativeStock);
          this.enableLocations.set(r.enableLocations);
          this.enableEInvoice.set(r.enableEInvoice);
        },
        error: (e) => this.base.handleError(e, e.error?.message),
      });
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroy)).subscribe((p) => {
      const id = p.get('id');
      if (id) {
        this.editing.set(true);
        this.svc
          .getById(id)
          .pipe(takeUntilDestroyed(this.destroy))
          .subscribe({
            next: (d) => this.bind(d),
            error: (e) => {
              this.base.handleError(e, e.error?.message);
              this.router.navigate(['Sales', 'posinvoicelist']);
            },
          });
      }
    });
  }
  update<K extends keyof SalesInvoiceDto>(k: K, v: SalesInvoiceDto[K]) {
    this.model.update((x) => this.svc.updateField(x, k, v));
  }
  setLine<K extends keyof SalesInvoiceLineDto>(i: number, k: K, v: SalesInvoiceLineDto[K]) {
    this.model.update((x) => this.svc.updateLine(x, i, k, v));
  }
  search(e: { query: string }, s: { set(v: string): void }) {
    const q = e.query?.trim();
    if (q) s.set(q);
  }
  customerChange(v: AutoDropdown | string | null) {
    const c = typeof v === 'object' ? v : null;
    this.customer.set(c);
    this.update('customerId', c?.id == null ? null : String(c.id));
  }
  customerSelected(c: AutoDropdown) {
    this.svc
      .getCustomerDetails(String(c.id))
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (d) => {
          this.update('billingAddress', d.billingAddress ?? '');
          this.update('shippingAddress', d.shippingAddress ?? '');
          if (d.isTaxExempt)
            this.model.update((x) => ({
              ...x,
              lines: x.lines.map((l) => ({ ...l, taxId: null })),
            }));
        },
        error: (e) => this.base.handleError(e, e.error?.message),
      });
  }
  productChanged(i: number, p: ProductVariantSearchDto | null) {
    if (!p) {
      this.setLine(i, 'productVariantId', null);
      return;
    }
    this.model.update((x) => {
      const lines = [...x.lines];
      lines[i] = {
        ...lines[i],
        productVariantId: p.id,
        productName: p.displayName,
        barcode: p.barcode ?? '',
        uom: p.uom ?? '',
        selectedProductVariant: p,
      };
      return { ...x, lines };
    });
    this.loadStock(i);
  }
  warehouseChanged(i: number, id: number | null) {
    this.setLine(i, 'wareHouseId', id);
    this.setLine(i, 'warehouseLocationId', null);
    if (this.enableLocations() && id && !this.locations()[id])
      this.productSvc
        .getLocationsByWarehouse(id)
        .pipe(takeUntilDestroyed(this.destroy))
        .subscribe((r) => this.locations.update((x) => ({ ...x, [id]: r })));
    this.loadStock(i);
  }
  loadStock(i: number) {
    const l = this.model().lines[i];
    if (l.wareHouseId && l.productVariantId)
      this.productSvc
        .getProductVariantAvailableStock(l.wareHouseId, l.productVariantId, l.warehouseLocationId)
        .pipe(takeUntilDestroyed(this.destroy))
        .subscribe({
          next: (r) => this.setLine(i, 'availableQuantity', r.availableQuantity ?? 0),
          error: () => this.setLine(i, 'availableQuantity', 0),
        });
  }
  private missingEInvoiceDetails(l: SalesInvoiceLineDto) {
    const p = l.selectedProductVariant;
    return this.enableEInvoice() && !!l.productVariantId && (p?.taxRate == null || !p.hsCode?.trim());
  }
  addLine() {
    if (this.model().lines.some(l => this.missingEInvoiceDetails(l))) {
      this.errors.set(["Tax rate and HS code are required for e-invoicing."]);
      return;
    }
    this.errors.set([]);
    this.model.update((x) => ({ ...x, lines: [...x.lines, this.svc.createLine()] }));
  }
  removeLine(i: number) {
    this.model.update((x) => this.svc.deleteLine(x, i));
  }
  lineTotal(l: SalesInvoiceLineDto) {
    const net =
      (Number(l.quantity) || 0) *
      (Number(l.rate) || 0) *
      (1 - (Number(l.discountPercentage) || 0) / 100);
    const tax = this.taxes().find((t) => t.id === l.taxId)?.rate ?? 0;
    return net * (1 + tax / 100);
  }
  total() {
    return Number(
      this.model()
        .lines.reduce((s, l) => s + this.lineTotal(l), 0)
        .toFixed(2),
    );
  }
  save(e: Event) {
    e.preventDefault();
    this.submitted.set(true);
    if (this.busy()) return;
    if (this.form().invalid()) {
      this.form().markAsTouched();
      return;
    }
    if (this.model().lines.some(l => this.missingEInvoiceDetails(l))) {
      this.errors.set(["Tax rate and HS code are required for e-invoicing."]);
      return;
    }
    if (!this.model().lines.some((l) => l.productVariantId)) {
      this.errors.set(['Add at least one product line.']);
      return;
    }
    const receiptTab = this.enableEInvoice() ? window.open("", "_blank") : null;
    this.busy.set(true);
    this.svc
      .save({ ...this.model(), invoiceType: SalesInvoiceType.Pos, sourceModule: 0 }, this.editing())
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (result) => {
          const id = result?.id ?? this.model().id;
          if (this.enableEInvoice() && id) this.openReceipt(id, receiptTab);
          else receiptTab?.close();
          this.base.globalMessage(
            'success',
            this.editing() ? 'POS Invoice Updated Successfully' : 'POS Invoice Added Successfully',
            false,
          );
          if (this.editing()) this.router.navigate(['Sales', 'posinvoicelist']);
          else {
            this.model.set(this.svc.createDefault(SalesInvoiceType.Pos));
            this.customer.set(null);
            this.submitted.set(false);
            this.busy.set(false);
          }
        },
        error: (e) => {
          receiptTab?.close();
          this.base.handleError(e, e.error?.message);
          this.busy.set(false);
        },
      });
  }
  private openReceipt(id: string, tab: Window | null) {
    this.data.getReport("SaleInvoice/pos/receipt", id).subscribe({
      next: b => showBlobInTab(tab, b, `POS-Receipt-${id}.pdf`),
      error: e => { tab?.close(); this.base.handleError(e, e.error?.message); },
    });
  }
  private bind(d: SalesInvoiceDto) {
    d.invoiceDateUI = d.invoiceDate ? new Date(d.invoiceDate) : new Date();
    d.dueDateUI = d.dueDate ? new Date(d.dueDate) : null;
    d.lines = d.lines.map((l) => ({
      ...l,
      selectedProductVariant: {
        id: l.productVariantId!,
        displayName: l.productName,
        barcode: l.barcode,
        uom: l.uom,
        sku: '',
        cost: 0,
        taxRate: l.taxRate,
        hsCode: l.hsCode,
      },
    }));
    this.model.set({ ...d, invoiceType: SalesInvoiceType.Pos });
    if (d.customerId) {
      const c = { id: d.customerId, name: d.customerName ?? '' };
      this.customer.set(c);
      this.customers.setInitialValue([c]);
    }
  }
}
