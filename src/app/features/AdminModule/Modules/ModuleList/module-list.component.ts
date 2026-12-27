import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BaseApiService } from '../../../../services/base-api.service';
import { PaginationService } from '../../../../services/pagination.service';
import { AdminModuleSearch, PlatformModule } from '../../../../Models/Admin.model';

@Component({
  selector: 'app-admin-module-list',
  imports: [CommonModule, DatePipe, RouterLink],
  templateUrl: './module-list.component.html',
  styleUrl: './module-list.component.css',
})
export class ModuleListComponent {
  private readonly base = inject(BaseApiService);
  private readonly pagination = inject(PaginationService);

  modules = signal<PlatformModule[]>([]);
  searchTerm = signal('');
  activeFilter = signal<'all' | 'active' | 'inactive'>('all');
  loading = signal(false);
  hasNextPage = signal(false);
  hasPreviousPage = signal(false);
  nextCursor = signal<string | null>(null);
  previousCursor = signal<string | null>(null);
  private readonly initialSearch: AdminModuleSearch = {
    isActive: null,
    search: '',
    nextCursor: null,
    previousCursor: null,
  };

  ngOnInit() {
    this.loadModules();
  }

  loadModules() {
    this.loading.set(true);
    const filter = this.activeFilter();
    const request: AdminModuleSearch = {
      ...this.initialSearch,
      isActive: filter === 'all' ? null : filter === 'active',
      search: this.searchTerm().trim(),
      nextCursor: this.nextCursor(),
      previousCursor: this.previousCursor(),
    };

    this.pagination
      .getDataCursor<PlatformModule, AdminModuleSearch>('admin/modules/GetAll', request)
      .subscribe({
        next: (result) => {
          this.modules.set(result.data ?? []);
          this.hasNextPage.set(result.hasNextPage);
          this.hasPreviousPage.set(result.hasPreviousPage);
          this.nextCursor.set(result.nextCursor);
          this.previousCursor.set(result.previousCursor);
          this.loading.set(false);
        },
        error: (error) => {
          this.base.handleError(error, error.error?.message ?? 'Unable to load modules.');
          this.loading.set(false);
        },
      });
  }

  applyFilters() {
    this.nextCursor.set(null);
    this.previousCursor.set(null);
    this.loadModules();
  }

  previousPage() {
    if (!this.hasPreviousPage()) return;
    this.nextCursor.set(null);
    this.loadModules();
  }

  nextPage() {
    if (!this.hasNextPage()) return;
    this.previousCursor.set(null);
    this.loadModules();
  }
}
