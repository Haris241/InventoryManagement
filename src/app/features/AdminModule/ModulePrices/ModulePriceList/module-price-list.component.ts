import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BaseApiService } from '../../../../services/base-api.service';
import { PaginationService } from '../../../../services/pagination.service';
import { AdminModulePriceSearch, PlatformModulePrice } from '../../../../Models/Admin.model';

@Component({
  selector: 'app-admin-module-price-list',
  imports: [CommonModule, DatePipe, DecimalPipe, RouterLink],
  templateUrl: './module-price-list.component.html',
  styleUrl: './module-price-list.component.css',
})
export class ModulePriceListComponent {
  private readonly base = inject(BaseApiService);
  private readonly pagination = inject(PaginationService);
  private readonly route = inject(ActivatedRoute);

  prices = signal<PlatformModulePrice[]>([]);
  moduleId = signal<number | null>(null);
  activeFilter = signal<'all' | 'active' | 'inactive'>('all');
  searchTerm = signal('');
  loading = signal(false);
  hasNextPage = signal(false);
  hasPreviousPage = signal(false);
  nextCursor = signal<string | null>(null);
  previousCursor = signal<string | null>(null);
  private readonly initialSearch: AdminModulePriceSearch = {
    moduleId: null,
    isActive: null,
    search: '',
    nextCursor: null,
    previousCursor: null,
  };

  ngOnInit() {
    const moduleId = Number(this.route.snapshot.queryParamMap.get('moduleId'));
    this.moduleId.set(moduleId > 0 ? moduleId : null);
    this.loadPrices();
  }

  loadPrices() {
    this.loading.set(true);
    const filter = this.activeFilter();
    const request: AdminModulePriceSearch = {
      ...this.initialSearch,
      moduleId: this.moduleId(),
      isActive: filter === 'all' ? null : filter === 'active',
      search: this.searchTerm().trim(),
      nextCursor: this.nextCursor(),
      previousCursor: this.previousCursor(),
    };

    this.pagination
      .getDataCursor<
        PlatformModulePrice,
        AdminModulePriceSearch
      >('admin/module-prices/GetAll', request)
      .subscribe({
        next: (result) => {
          this.prices.set(result.data ?? []);
          this.hasNextPage.set(result.hasNextPage);
          this.hasPreviousPage.set(result.hasPreviousPage);
          this.nextCursor.set(result.nextCursor);
          this.previousCursor.set(result.previousCursor);
          this.loading.set(false);
        },
        error: (error) => {
          this.base.handleError(error, error.error?.message ?? 'Unable to load module prices.');
          this.loading.set(false);
        },
      });
  }

  applyFilters() {
    this.nextCursor.set(null);
    this.previousCursor.set(null);
    this.loadPrices();
  }

  previousPage() {
    if (!this.hasPreviousPage()) return;
    this.nextCursor.set(null);
    this.loadPrices();
  }

  nextPage() {
    if (!this.hasNextPage()) return;
    this.previousCursor.set(null);
    this.loadPrices();
  }
}
