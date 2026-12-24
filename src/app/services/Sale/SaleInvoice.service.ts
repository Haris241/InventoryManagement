import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DataLayerService } from '../data-layer.service';
import { toDateOnlyString } from '../../shared/Utility';
import {
  SalesInvoiceDto,
  SalesInvoiceFormLookupsDto,
  SalesInvoiceLineDto,
  SalesInvoiceType,
} from '../../Models/Sale/SaleInvoice.model';

@Injectable({ providedIn: 'root' })
export class SaleInvoiceService {
  private data = inject(DataLayerService);

  createDefault(type: SalesInvoiceType): SalesInvoiceDto {
    return {
      customerId: null,
      salesManId: null,
      invoiceType: type,
      sourceModule: type === SalesInvoiceType.Pos ? 0 : 1,
      invoiceDate: null,
      invoiceDateUI: new Date(),
      dueDate: null,
      dueDateUI: null,
      description: '',
      billingAddress: '',
      shippingAddress: '',
      customerReference: '',
      buyerName: '',
      creditDays: 0,
      paymentMode: null,
      cashReceived: null,
      changeAmount: null,
      transactionReference: '',
      lines: [this.createLine()],
      isEInvoiced: false,
      isEInvoicePending: false,
      eInvoice: null,
    };
  }

  createLine(): SalesInvoiceLineDto {
    return {
      quantity: 1,
      rate: 0,
      discountPercentage: 0,
      taxId: null,
      taxAmount: 0,
      deliveredQuantity: 0,
      returnedQuantity: 0,
      sourceRowId: null,
      wareHouseId: null,
      warehouseLocationId: null,
      warehouseLocationName: '',
      productId: null,
      productVariantId: null,
      productName: '',
      barcode: '',
      uom: '',
      availableQuantity: null,
    };
  }

  getFormLookups(): Observable<SalesInvoiceFormLookupsDto> {
    return this.data.getAll<SalesInvoiceFormLookupsDto>('SalesDropDown/SalesFormLookup');
  }
  getById(id: string): Observable<SalesInvoiceDto> {
    return this.data.getById<SalesInvoiceDto>('SaleInvoice', id);
  }
  getSalesOrderLines(id: string): Observable<SalesInvoiceLineDto[]> {
    return this.data.getById<SalesInvoiceLineDto[]>('SaleInvoice/getSaleOrder', id);
  }
  getOutwardGatePassLines(id: string): Observable<SalesInvoiceLineDto[]> {
    return this.data.getById<SalesInvoiceLineDto[]>('SaleInvoice/getOGP', id);
  }
  getCustomerDetails(id: string): Observable<any> {
    return this.data.getAll<any>(`SalesDropDown/CustomerDetails?customerId=${id}`);
  }
  updateField<K extends keyof SalesInvoiceDto>(
    dto: SalesInvoiceDto,
    key: K,
    value: SalesInvoiceDto[K],
  ): SalesInvoiceDto {
    return { ...dto, [key]: value };
  }
  updateLine<K extends keyof SalesInvoiceLineDto>(
    dto: SalesInvoiceDto,
    index: number,
    key: K,
    value: SalesInvoiceLineDto[K],
  ): SalesInvoiceDto {
    const lines = [...dto.lines];
    lines[index] = { ...lines[index], [key]: value };
    return { ...dto, lines };
  }
  deleteLine(dto: SalesInvoiceDto, index: number): SalesInvoiceDto {
    const lines = dto.lines.filter((_, i) => i !== index);
    return { ...dto, lines: lines.length ? lines : [this.createLine()] };
  }
  save(dto: SalesInvoiceDto, edit: boolean): Observable<any> {
    const payload = {
      ...dto,
      invoiceDate: toDateOnlyString(dto.invoiceDateUI),
      dueDate: toDateOnlyString(dto.dueDateUI),
    };
    return edit
      ? this.data.edit<any>('SaleInvoice', dto.id ?? '', payload)
      : this.data.create<any>('SaleInvoice', payload);
  }
}
