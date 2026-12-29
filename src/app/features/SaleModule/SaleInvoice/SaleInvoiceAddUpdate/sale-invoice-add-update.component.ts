import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { applyEach, FieldTree, form, FormField, required, validate } from '@angular/forms/signals';
import { FormsModule } from '@angular/forms';
import { FloatLabel } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { AutoDropdown, TaxDropDown } from '../../../../Models/Pagination.model';
import { ProductVariantSearchDto } from '../../../../Models/Inventory/ProductSearch.model';
import {
  SalesInvoiceDto,
  SalesInvoiceLineDto,
  SalesInvoiceSourceModule,
  SalesInvoiceType,
} from '../../../../Models/Sale/SaleInvoice.model';
import { SaleInvoiceService } from '../../../../services/Sale/SaleInvoice.service';
import { ProductSearchService } from '../../../../services/Inventory/ProductSearch.service';
import { PaginationService } from '../../../../services/pagination.service';
import { BaseApiService } from '../../../../services/base-api.service';
import { FieldErrorSComponent } from '../../../../shared/field-error-s/field-error-s.component';
import { validateDecimalPlaces } from '../../../../shared/validators/decimal.validator';

@Component({
  selector: 'app-sale-invoice-add-update',
  imports: [
    FloatLabel,
    FieldErrorSComponent,
    FormField,
    FormsModule,
    InputTextModule,
    DatePickerModule,
    SelectModule,
    AutoCompleteModule,
  ],
  templateUrl: './sale-invoice-add-update.component.html',
  styleUrl: './sale-invoice-add-update.component.css',
})
export class SaleInvoiceAddUpdateComponent {
  private svc = inject(SaleInvoiceService);
  private destroy = inject(DestroyRef);
  private base = inject(BaseApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private pagination = inject(PaginationService);
  private productSvc = inject(ProductSearchService);
  model = signal<SalesInvoiceDto>(this.svc.createDefault(SalesInvoiceType.Standard));
  warehouses = signal<AutoDropdown[]>([]);
  taxes = signal<TaxDropDown[]>([]);
  salesmen = signal<AutoDropdown[]>([]);
  negativeStock = signal(false);
  locationsEnabled = signal(false);
  locations = signal<Record<number, AutoDropdown[]>>({});
  customer = signal<AutoDropdown | null>(null);
  sourceCustomerLocked = signal(false);
  editing = signal(false);
  busy = signal(false);
  submitted = signal(false);
  errors = signal<string[]>([]);
  backendErrors = signal<Record<string, string[]>>({});
  customers = this.pagination.autoSearchDropdown<AutoDropdown>('SalesDropDown/CustomersList');
  orders = this.pagination.autoSearchDropdown<AutoDropdown>('SalesDropDown/SaleOrderList');
  ogps = this.pagination.autoSearchDropdown<AutoDropdown>('DropDowns/OGPListForSalesInvoice');
  products = this.pagination.autoSearchDropdown<ProductVariantSearchDto>(
    'DropDowns/ProductsVariants',
  );
  taxMap = computed(() => new Map(this.taxes().map((t) => [t.id!, t.rate])));
  total = computed(() =>
    Number(
      this.model()
        .lines.reduce((sum, l) => {
          const gross = (+l.quantity! || 0) * (+l.rate! || 0);
          const net = gross * (1 - (+l.discountPercentage! || 0) / 100);
          return sum + net + (net * (this.taxMap().get(l.taxId!) || 0)) / 100;
        }, 0)
        .toFixed(2),
    ),
  );
  form = form(this.model, (s) => {
    required(s.customerId, { message: 'Customer is required' });
    required(s.invoiceDateUI, { message: 'Invoice date is required' });
    if (this.getInvoiceType() === SalesInvoiceType.Pos)
      required(s.paymentMode, { message: 'Payment mode is required' });
    applyEach(s.lines, (l) => {
      required(l.wareHouseId, { message: 'Warehouse is required' });
      required(l.productVariantId, { message: 'Product is required' });
      validate(l.quantity, ({ value, valueOf }) => {
        const q = value();
        if (q == null || q <= 0)
          return { kind: 'quantity', message: 'Quantity must be greater than 0' };
        const available = valueOf(l.availableQuantity);
        if (
          this.model().sourceModule !== SalesInvoiceSourceModule.General &&
          available != null &&
          q > available
        )
          return {
            kind: 'sourceQuantity',
            message: 'Quantity exceeds the remaining source quantity',
          };
        if (
          !this.negativeStock() &&
          this.model().sourceModule === SalesInvoiceSourceModule.General &&
          available != null &&
          q > available
        )
          return { kind: 'stock', message: 'Quantity exceeds available stock' };
        return validateDecimalPlaces(q);
      });
      validate(l.rate, ({ value }) => {
        const v = value();
        if (v == null || v <= 0) return { kind: 'rate', message: 'Rate must be greater than 0' };
        return validateDecimalPlaces(v);
      });
      validate(l.discountPercentage, ({ value }) => {
        const v = value() ?? 0;
        if (v < 0 || v > 100)
          return { kind: 'discount', message: 'Discount must be between 0 and 100' };
        return validateDecimalPlaces(v);
      });
    });
  });

  nullableInputField<T>(field: FieldTree<T | null>): FieldTree<T> {
    return field as unknown as FieldTree<T>;
  }

  ngOnInit() {
    this.svc
      .getFormLookups()
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (r) => {
          this.warehouses.set(r.warehouses);
          this.taxes.set(r.taxes);
          this.salesmen.set(r.salesMen);
          this.negativeStock.set(r.enableNegativeStock);
          this.locationsEnabled.set(r.enableLocations);
        },
        error: (e) => this.base.handleError(e, e.error?.message),
      });
    this.model.update((x) => ({
      ...x,
      invoiceType: this.getInvoiceType(),
      sourceModule:
        this.getInvoiceType() === SalesInvoiceType.Pos
          ? SalesInvoiceSourceModule.General
          : x.sourceModule,
    }));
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
              this.router.navigate(['Sales', 'saleinvoicelist']);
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
  addLine() {
    this.model.update((x) => ({ ...x, lines: [...x.lines, this.svc.createLine()] }));
  }
  removeLine(i: number) {
    this.model.update((x) => this.svc.deleteLine(x, i));
  }
  search(e: { query: string }, s: { set(v: string): void }) {
    const q = e.query?.trim();
    if (q) s.set(q);
  }
  customerChange(v: AutoDropdown | string | null) {
    if (this.sourceCustomerLocked()) return;
    const c = typeof v === 'object' ? v : null;
    this.customer.set(c);
    this.update('customerId', String(c?.id ?? '') || null);
  }
  onCustomerSelect(c: AutoDropdown) {
    this.svc
      .getCustomerDetails(String(c.id))
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe((d) => {
        this.update('billingAddress', d.billingAddress ?? '');
        this.update('shippingAddress', d.shippingAddress ?? '');
        this.model.update((x) => ({
          ...x,
          creditDays: d.creditDays ?? 0,
          lines: x.lines.map((l) => ({ ...l, taxId: d.isTaxExempt ? null : l.taxId })),
        }));
      });
  }
  sourceChanged(m: SalesInvoiceSourceModule) {
    this.update('sourceModule', m);
    this.sourceCustomerLocked.set(false);
    this.model.update((x) => ({ ...x, lines: [this.svc.createLine()] }));
  }
  loadSource(id: string) {
    const m = this.model().sourceModule;
    if (m === SalesInvoiceSourceModule.General || !id) return;
    const call =
      m === SalesInvoiceSourceModule.SalesOrder
        ? this.svc.getSalesOrderLines(id)
        : this.svc.getOutwardGatePassLines(id);
    call.pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: (ls) => {
        if (!ls?.length) {
          this.errors.set(['No invoiceable lines were returned for this source.']);
          return;
        }
        const customerId = (ls as any[]).find((x) => x.customerId)?.customerId;
        const current = this.model().customerId;
        if (customerId && current && customerId !== current) {
          this.errors.set(['The source document belongs to another customer.']);
          return;
        }
        this.model.update((x) => ({
          ...x,
          customerId: customerId ?? current,
          lines: ls.map((l) => ({ ...l, availableQuantity: l.quantity ?? null })),
        }));
        if (customerId) {
          const c = {
            id: customerId,
            name: (ls as any[]).find((x) => x.customerName)?.customerName ?? '',
          };
          this.customer.set(c);
          this.customers.setInitialValue([c]);
        }
        this.sourceCustomerLocked.set(true);
        this.errors.set([]);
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
  warehouseChanged(i: number, id: number | null) {
    this.setLine(i, 'wareHouseId', id);
    if (this.locationsEnabled()) {
      this.setLine(i, 'warehouseLocationId', null);
      if (id && !this.locations()[id])
        this.productSvc
          .getLocationsByWarehouse(id)
          .pipe(takeUntilDestroyed(this.destroy))
          .subscribe((r) => this.locations.update((x) => ({ ...x, [id]: r })));
    }
    this.loadStock(i);
  }
  save(e: Event) {
    e.preventDefault();
    this.submitted.set(true);
    if (this.busy()) return;
    if (this.form().invalid()) {
      this.form().markAsTouched();
      return;
    }
    if (!this.model().lines.some((l) => l.productVariantId)) {
      this.errors.set(['Add at least one product line.']);
      return;
    }
    this.busy.set(true);
    this.svc
      .save(this.model(), this.editing())
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: () => {
          this.base.globalMessage(
            'success',
            this.editing()
              ? 'Sales Invoice Updated Successfully'
              : 'Sales Invoice Added Successfully',
            false,
          );
          if (this.editing()) this.router.navigate(['Sales', 'saleinvoicelist']);
          else {
            this.model.set(this.svc.createDefault(this.getInvoiceType()));
            this.customer.set(null);
            this.submitted.set(false);
            this.busy.set(false);
          }
        },
        error: (e) => {
          this.backendErrors.set(e.error?.errors ?? {});
          if (!e.error?.errors) this.base.handleError(e, e.error?.message);
          this.busy.set(false);
        },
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
      },
    }));
    this.model.set(d);
    if (d.customerId) {
      const c = { id: d.customerId, name: d.customerName ?? '' };
      this.customer.set(c);
      this.customers.setInitialValue([c]);
    }
    this.sourceCustomerLocked.set(d.sourceModule !== SalesInvoiceSourceModule.General);
  }
  protected getInvoiceType(): SalesInvoiceType {
    return SalesInvoiceType.Standard;
  }
}
