import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { BaseApiService } from '../../../services/base-api.service';
import { AdminClientSearch, PlatformAdminClient } from '../../../Models/Admin.model';
import { PaginationService } from '../../../services/pagination.service';

@Component({
  selector: 'app-admin-client-list',
  imports: [CommonModule, DatePipe, FormsModule, TableModule],
  templateUrl: './client-list.component.html',
  styleUrl: './client-list.component.css',
})
export class ClientListComponent {
  private readonly base = inject(BaseApiService);
  private readonly pagination = inject(PaginationService);

  clients = signal<PlatformAdminClient[]>([]);
  loading = signal(false);
  hasNextPage = signal(false);
  hasPreviousPage = signal(false);
  nextCursor = signal<string | null>(null);
  previousCursor = signal<string | null>(null);
  search = signal('');
  statusFilter = signal<'all' | 'active' | 'inactive'>('all');
  private readonly initialSearch: AdminClientSearch = {
    isActive: null,
    search: '',
    nextCursor: null,
    previousCursor: null,
  };

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    const status = this.statusFilter();
    const request: AdminClientSearch = {
      ...this.initialSearch,
      isActive: status === 'all' ? null : status === 'active',
      search: this.search().trim(),
      nextCursor: this.nextCursor(),
      previousCursor: this.previousCursor(),
    };

    this.pagination
      .getDataCursor<PlatformAdminClient, AdminClientSearch>('admin/clients/GetAll', request)
      .subscribe({
        next: (result) => {
          this.clients.set(result.data ?? []);
          this.hasNextPage.set(result.hasNextPage);
          this.hasPreviousPage.set(result.hasPreviousPage);
          this.nextCursor.set(result.nextCursor);
          this.previousCursor.set(result.previousCursor);
          this.loading.set(false);
        },
        error: (e) => {
          this.base.handleError(e, e.error?.message ?? 'Unable to load platform clients.');
          this.loading.set(false);
        },
      });
  }

  applyFilters() {
    this.nextCursor.set(null);
    this.previousCursor.set(null);
    this.load();
  }

  previousPage() {
    if (!this.hasPreviousPage()) return;
    this.nextCursor.set(null);
    this.load();
  }

  nextPage() {
    if (!this.hasNextPage()) return;
    this.previousCursor.set(null);
    this.load();
  }
}
