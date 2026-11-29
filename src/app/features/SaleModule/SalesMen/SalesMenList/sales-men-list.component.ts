import { Component, WritableSignal, inject, signal } from '@angular/core';
import { TableModule } from 'primeng/table';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { FormsModule } from '@angular/forms';
import { BaseApiService } from '../../../../services/base-api.service';
import { DataLayerService } from '../../../../services/data-layer.service';
import { Router } from '@angular/router';
import { PaginationService } from '../../../../services/pagination.service';
import { AutoDropdown } from '../../../../Models/Pagination.model';
import { form, FormField } from '@angular/forms/signals';
import { FloatLabel } from 'primeng/floatlabel';
import { SelectModule } from 'primeng/select';
import { CommonModule } from '@angular/common';
import { SalesManListDto, SalesManSearch } from '../../../../Models/Sale/SalesMen.model';

@Component({
  selector: 'app-sales-men-list',
  imports: [TableModule, AutoCompleteModule, FormsModule, FloatLabel, SelectModule, FormField, CommonModule],
  templateUrl: './sales-men-list.component.html',
  styleUrl: './sales-men-list.component.css',
})
export class SalesMenListComponent {
  base = inject(BaseApiService);
  router = inject(Router);
  pagination = inject(PaginationService);
  dataService = inject(DataLayerService);

  salesmenList = signal<SalesManListDto[]>([]);
  salesmenSearch = this.pagination.autoSearchDropdown<AutoDropdown>('SalesDropDown/SalesMenList');
  salesmenSearchList = this.salesmenSearch.result;

  //pagination signals
  hasNextPage = signal<boolean>(false);
  hasPreviousPage = signal<boolean>(false);
  nextCursor = signal<string | null>(null);
  previousCursor = signal<string | null>(null);

  formSubmitted = signal<boolean>(false);
  backendErrors = signal<Record<string, string[]>>({});

  //Model For FormData
  private readonly initialModel: SalesManSearch = {
    id: null,
    isActive: true,
    nextCursor: null,
    previousCursor: null,
  };
  //Signal Model For FormData
  salesMenFormModel = signal<SalesManSearch>({ ...this.initialModel });

  // Signal form with validation schema
  salesMenForm = form(this.salesMenFormModel);

  //Method to Update Fields For Non supporting Primeng Fields
  updateField<K extends keyof SalesManSearch>(field: K, value: SalesManSearch[K]) {
    this.salesMenFormModel.update(prev => ({
      ...prev,
      [field]: value
    }));
  }

  loadsalesmen(direction: 'next' | 'previous' | 'fresh' = 'fresh') {
    const formValue = this.salesMenForm().value();
    this.formSubmitted.set(true);


    // attach cursors based on direction
    const payload = { ...formValue, nextCursor: direction === 'next' ? this.nextCursor() : null, previousCursor: direction === 'previous' ? this.previousCursor() : null };
    this.pagination.getDataCursor<SalesManListDto, SalesManSearch>('SalesMen/GetAll', payload).subscribe({
      next: (result) => {
        this.salesmenList.set(result.data);
        this.hasNextPage.set(result.hasNextPage);
        this.hasPreviousPage.set(result.hasPreviousPage);
        this.nextCursor.set(result.nextCursor ?? null);
        this.previousCursor.set(result.previousCursor ?? null);
        this.formSubmitted.set(false);

      },
      error: (err) => {
        this.base.handleError(err, err.error.message);
        this.formSubmitted.set(false);

      }
    })
  }
  OnSearch() {
    this.nextCursor.set(null);
    this.previousCursor.set(null);
    this.loadsalesmen('fresh');
  }

  editsalesmen(id: string) {
    this.router.navigate(['Sales/salesmenedit', id]);
  }
  SearchDropDown(event: { query: string }, searchtermsignal: WritableSignal<string>) {
    const search = event.query?.trim() ?? '';
    if (search.length > 0) {
      searchtermsignal.set(search);
    }
  }


}
