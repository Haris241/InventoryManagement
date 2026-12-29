import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { applyEach, FieldTree, form, FormField, required, validate } from '@angular/forms/signals';
import { FormsModule } from '@angular/forms';
import { FloatLabel } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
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
    RouterLink,
    FormField,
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

  private barcodeInputs = viewChildren<ElementRef<HTMLInputElement>>('barcodeInput');

  model = signal<SalesInvoiceDto>(this.createInitialPosModel());
  customer = signal<AutoDropdown | null>(null);
  warehouses = signal<AutoDropdown[]>([]);
  salesmen = signal<AutoDropdown[]>([]);
  taxes = signal<TaxDropDown[]>([]);
  negativeStock = signal(false);
  enableLocations = signal(false);
  locations = signal<Record<number, AutoDropdown[]>>({});
  editing = signal(false);
  busy = signal(false);
  scanning = signal(false);
  submitted = signal(false);
  errors = signal<string[]>([]);
  customers = this.pagination.autoSearchDropdown<AutoDropdown>('SalesDropDown/CustomersList');
  enableEInvoice = signal(false);
  private standardProducts =
    this.pagination.autoSearchDropdown<ProductVariantSearchDto>('DropDowns/ProductsVariants');
  private eInvoiceProducts = this.pagination.autoSearchDropdown<ProductVariantSearchDto>(
    'DropDowns/ProductsVariantsEInvoice',
  );
  get products() {
    return this.enableEInvoice() ? this.eInvoiceProducts : this.standardProducts;
  }

  readonly paymentModeEnum = PaymentMode;
  paymentModes = [
    { name: 'Cash', value: PaymentMode.Cash, icon: 'payments' },
    { name: 'Card', value: PaymentMode.Card, icon: 'credit_card' },
    { name: 'Bank', value: PaymentMode.BankTransfer, icon: 'account_balance' },
    { name: 'Wallet', value: PaymentMode.DigitalWallet, icon: 'account_balance_wallet' },
    { name: 'Cheque', value: PaymentMode.Cheque, icon: 'receipt_long' },
    { name: 'Credit', value: PaymentMode.Credit, icon: 'schedule' },
    { name: 'Other', value: PaymentMode.Other, icon: 'more_horiz' },
  ];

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

  nullableInputField<T>(field: FieldTree<T | null>): FieldTree<T> {
    return field as unknown as FieldTree<T>;
  }

  itemCount = computed(
    () => this.model().lines.filter((l) => !!l.productVariantId).length,
  );

  totalQuantity = computed(() =>
    Number(
      this.model()
        .lines.filter((l) => !!l.productVariantId)
        .reduce((sum, l) => sum + (Number(l.quantity) || 0), 0)
        .toFixed(2),
    ),
  );

  subtotal = computed(() =>
    Number(
      this.model()
        .lines.reduce((s, l) => s + (Number(l.quantity) || 0) * (Number(l.rate) || 0), 0)
        .toFixed(2),
    ),
  );

  totalDiscount = computed(() =>
    Number(
      this.model()
        .lines.reduce((s, l) => {
          const gross = (Number(l.quantity) || 0) * (Number(l.rate) || 0);
          return s + gross * ((Number(l.discountPercentage) || 0) / 100);
        }, 0)
        .toFixed(2),
    ),
  );

  totalTax = computed(() =>
    Number(
      this.model()
        .lines.reduce((s, l) => {
          const net =
            (Number(l.quantity) || 0) *
            (Number(l.rate) || 0) *
            (1 - (Number(l.discountPercentage) || 0) / 100);
          const tax = this.taxes().find((t) => t.id === l.taxId)?.rate ?? 0;
          return s + net * (tax / 100);
        }, 0)
        .toFixed(2),
    ),
  );

  total = computed(() =>
    Number(
      this.model()
        .lines.reduce((s, l) => s + this.lineTotal(l), 0)
        .toFixed(2),
    ),
  );

  changeDue = computed(() => {
    if (this.model().paymentMode !== PaymentMode.Cash || this.model().cashReceived == null) {
      return null;
    }
    return Number(((Number(this.model().cashReceived) || 0) - this.total()).toFixed(2));
  });

  private createInitialPosModel(): SalesInvoiceDto {
    return {
      ...this.svc.createDefault(SalesInvoiceType.Pos),
      paymentMode: PaymentMode.Cash,
    };
  }

  private createPosLine(warehouseId?: number | null, locationId?: number | null): SalesInvoiceLineDto {
    const line = this.svc.createLine();
    line.wareHouseId = warehouseId ?? null;
    line.warehouseLocationId = locationId ?? null;
    return line;
  }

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

          if (!this.editing() && r.warehouses.length > 0) {
            const firstWh = Number(r.warehouses[0].id);
            this.model.update((m) => ({
              ...m,
              lines: m.lines.map((l) => (l.wareHouseId ? l : { ...l, wareHouseId: firstWh })),
            }));
            if (r.enableLocations && firstWh) {
              this.ensureLocationsLoaded(firstWh);
            }
          }
          if (!this.editing()) {
            this.focusBarcode(0);
          }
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

  adjustQty(i: number, delta: number) {
    const current = Number(this.model().lines[i]?.quantity) || 0;
    const next = Math.max(1, Number((current + delta).toFixed(2)));
    this.setLine(i, 'quantity', next);
  }

  setQuickCash(amount: number, additive = false) {
    const current = Number(this.model().cashReceived) || 0;
    const value = additive ? Number((current + amount).toFixed(2)) : Number(amount.toFixed(2));
    this.update('cashReceived', value);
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

  onBarcodeKeydown(event: KeyboardEvent, index: number) {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    event.stopPropagation();

    const barcode = this.model().lines[index]?.barcode?.trim();
    if (!barcode) return;

    this.lookupBarcodeForLine(index, barcode);
  }

  private lookupBarcodeForLine(index: number, barcode: string) {
    this.scanning.set(true);
    this.errors.set([]);

    this.productSvc
      .getProductVariantByBarcode(barcode)
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (product) => {
          this.scanning.set(false);
          if (!product) {
            this.base.globalMessage('error', `No product found for barcode "${barcode}".`, false);
            this.focusBarcode(index);
            return;
          }

          this.applyProductToLine(index, product);

          if (this.missingEInvoiceDetails(this.model().lines[index])) {
            this.errors.set(['Tax rate and HS code are required for e-invoicing.']);
            return;
          }

          // Automatically append a fresh line if scanning on the last line
          // and immediately focus its barcode input for rapid continuous scanning.
          const currentLines = this.model().lines;
          if (index === currentLines.length - 1) {
            const refLine = currentLines[index];
            this.model.update((x) => ({
              ...x,
              lines: [...x.lines, this.createPosLine(refLine.wareHouseId, refLine.warehouseLocationId)],
            }));
            this.focusBarcode(index + 1);
          } else {
            const nextEmptyIndex = currentLines.findIndex(
              (l, idx) => idx > index && !l.productVariantId,
            );
            this.focusBarcode(nextEmptyIndex !== -1 ? nextEmptyIndex : currentLines.length - 1);
          }
        },
        error: (err) => {
          this.scanning.set(false);
          this.base.handleError(err, err.error?.message ?? 'Product not found for scanned barcode.', false);
          this.focusBarcode(index);
        },
      });
  }

  private applyProductToLine(i: number, p: ProductVariantSearchDto) {
    this.model.update((x) => {
      const lines = [...x.lines];
      const existing = lines[i];
      const fallbackWarehouse =
        existing.wareHouseId ??
        lines.find((l) => l.wareHouseId != null)?.wareHouseId ??
        (this.warehouses().length > 0 ? Number(this.warehouses()[0].id) : null);
      lines[i] = {
        ...existing,
        wareHouseId: fallbackWarehouse,
        productVariantId: p.id,
        productName: p.displayName,
        barcode: p.barcode ?? existing.barcode ?? '',
        uom: p.uom ?? '',
        quantity: existing.quantity && existing.quantity > 0 ? existing.quantity : 1,
        rate: existing.rate && existing.rate > 0 ? existing.rate : p.cost > 0 ? p.cost : 0,
        selectedProductVariant: p,
      };
      return { ...x, lines };
    });
    this.loadStock(i);
  }

  private focusBarcode(index: number) {
    setTimeout(() => {
      const inputs = this.barcodeInputs();
      const target = inputs[index]?.nativeElement;
      if (target) {
        target.focus();
        target.select();
      }
    }, 0);
  }

  productChanged(i: number, p: ProductVariantSearchDto | null) {
    if (!p) {
      this.setLine(i, 'productVariantId', null);
      return;
    }
    this.applyProductToLine(i, p);
  }

  private ensureLocationsLoaded(warehouseId: number) {
    if (this.enableLocations() && warehouseId && !this.locations()[warehouseId]) {
      this.productSvc
        .getLocationsByWarehouse(warehouseId)
        .pipe(takeUntilDestroyed(this.destroy))
        .subscribe((r) => this.locations.update((x) => ({ ...x, [warehouseId]: r })));
    }
  }

  warehouseChanged(i: number, id: number | null) {
    this.setLine(i, 'wareHouseId', id);
    this.setLine(i, 'warehouseLocationId', null);
    if (id) this.ensureLocationsLoaded(id);
    this.loadStock(i);
  }

  loadStock(i: number) {
    const l = this.model().lines[i];
    if (!l) return;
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
    if (this.model().lines.some((l) => this.missingEInvoiceDetails(l))) {
      this.errors.set(['Tax rate and HS code are required for e-invoicing.']);
      return;
    }
    this.errors.set([]);
    const lines = this.model().lines;
    const prev = lines[lines.length - 1];
    const nextIndex = lines.length;
    this.model.update((x) => ({
      ...x,
      lines: [...x.lines, this.createPosLine(prev?.wareHouseId, prev?.warehouseLocationId)],
    }));
    this.focusBarcode(nextIndex);
  }

  removeLine(i: number) {
    this.model.update((x) => {
      const remaining = x.lines.filter((_, idx) => idx !== i);
      if (remaining.length > 0) return { ...x, lines: remaining };
      const fallbackWh =
        x.lines[i]?.wareHouseId ??
        (this.warehouses().length > 0 ? Number(this.warehouses()[0].id) : null);
      return { ...x, lines: [this.createPosLine(fallbackWh)] };
    });
  }

  clearCart() {
    const current = this.model();
    const lastWh =
      current.lines.find((l) => l.wareHouseId != null)?.wareHouseId ??
      (this.warehouses().length > 0 ? Number(this.warehouses()[0].id) : null);
    const lastLoc = current.lines.find((l) => l.warehouseLocationId != null)?.warehouseLocationId ?? null;
    this.model.update((m) => ({
      ...m,
      cashReceived: null,
      changeAmount: null,
      transactionReference: '',
      lines: [this.createPosLine(lastWh, lastLoc)],
    }));
    this.errors.set([]);
    this.submitted.set(false);
    this.focusBarcode(0);
  }

  lineTotal(l: SalesInvoiceLineDto) {
    const net =
      (Number(l.quantity) || 0) *
      (Number(l.rate) || 0) *
      (1 - (Number(l.discountPercentage) || 0) / 100);
    const tax = this.taxes().find((t) => t.id === l.taxId)?.rate ?? 0;
    return net * (1 + tax / 100);
  }

  isLineInvalid(i: number): boolean {
    const l = this.model().lines[i];
    if (!l) return false;
    if (!l.wareHouseId || !l.productVariantId) return true;
    if (l.quantity == null || l.quantity <= 0) return true;
    if (!this.negativeStock() && l.availableQuantity != null && l.quantity > l.availableQuantity)
      return true;
    if (l.rate == null || l.rate <= 0) return true;
    return false;
  }

  save(e: Event) {
    e.preventDefault();
    this.submitted.set(true);
    this.errors.set([]);
    if (this.busy()) return;

    const current = this.model();
    const filledLines = current.lines.filter((l) => !!l.productVariantId || !!l.barcode?.trim());

    if (filledLines.length === 0) {
      this.form().markAsTouched();
      this.errors.set(['Add at least one product line.']);
      return;
    }

    // Drop blank auto-added trailing scan row before validation & submission
    if (filledLines.length !== current.lines.length) {
      this.model.update((x) => ({ ...x, lines: filledLines }));
    }

    if (this.form().invalid()) {
      this.form().markAsTouched();
      return;
    }

    if (this.model().lines.some((l) => this.missingEInvoiceDetails(l))) {
      this.errors.set(['Tax rate and HS code are required for e-invoicing.']);
      return;
    }

    const change = this.changeDue();
    const payload: SalesInvoiceDto = {
      ...this.model(),
      changeAmount:
        this.model().paymentMode === PaymentMode.Cash && change != null ? Math.max(0, change) : null,
      invoiceType: SalesInvoiceType.Pos,
      sourceModule: 0,
    };

    const receiptTab = this.enableEInvoice() ? window.open('', '_blank') : null;
    this.busy.set(true);
    this.svc
      .save(payload, this.editing())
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
            this.resetAfterPost();
          }
        },
        error: (e) => {
          receiptTab?.close();
          this.base.handleError(e, e.error?.message);
          this.busy.set(false);
        },
      });
  }

  /**
   * Resets only per-transaction fields while preserving active terminal/shift context
   * (invoice date, salesman, payment method, and active warehouse/location).
   */
  private resetAfterPost() {
    const prev = this.model();
    const defaultWh =
      prev.lines.find((l) => l.wareHouseId != null)?.wareHouseId ??
      (this.warehouses().length > 0 ? Number(this.warehouses()[0].id) : null);
    const defaultLoc =
      prev.lines.find((l) => l.warehouseLocationId != null)?.warehouseLocationId ?? null;

    this.model.set({
      ...this.svc.createDefault(SalesInvoiceType.Pos),
      invoiceDateUI: prev.invoiceDateUI ?? new Date(),
      salesManId: prev.salesManId,
      paymentMode: prev.paymentMode ?? PaymentMode.Cash,
      lines: [this.createPosLine(defaultWh, defaultLoc)],
    });
    this.customer.set(null);
    this.errors.set([]);
    this.submitted.set(false);
    this.busy.set(false);
    this.focusBarcode(0);
  }

  private openReceipt(id: string, tab: Window | null) {
    this.data.getReport('SaleInvoice/pos/receipt', id).subscribe({
      next: (b) => showBlobInTab(tab, b, `POS-Receipt-${id}.pdf`),
      error: (e) => {
        tab?.close();
        this.base.handleError(e, e.error?.message);
      },
    });
  }

  private bind(d: SalesInvoiceDto) {
    d.invoiceDateUI = d.invoiceDate ? new Date(d.invoiceDate) : new Date();
    d.dueDateUI = d.dueDate ? new Date(d.dueDate) : null;
    d.lines = d.lines.map((l) => {
      if (l.wareHouseId) this.ensureLocationsLoaded(l.wareHouseId);
      return {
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
      };
    });
    this.model.set({ ...d, invoiceType: SalesInvoiceType.Pos });
    if (d.customerId) {
      const c = { id: d.customerId, name: d.customerName ?? '' };
      this.customer.set(c);
      this.customers.setInitialValue([c]);
    }
  }
}
