import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { TableModule } from 'primeng/table';
import { DataLayerService } from '../../../services/data-layer.service';
import { BaseApiService } from '../../../services/base-api.service';
import { PlatformAdminClient } from '../../../Models/Admin.model';

@Component({
  selector: 'app-admin-client-list',
  imports: [CommonModule, DatePipe, TableModule],
  templateUrl: './client-list.component.html',
  styleUrl: './client-list.component.css',
})
export class ClientListComponent {
  private api = inject(DataLayerService);
  private base = inject(BaseApiService);

  clients = signal<PlatformAdminClient[]>([]);
  loading = signal(false);

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.api.getAll<PlatformAdminClient[]>('admin/clients').subscribe({
      next: (r) => {
        this.clients.set(r ?? []);
        this.loading.set(false);
      },
      error: (e) => {
        this.base.handleError(e, e.error?.message ?? 'Unable to load platform clients.');
        this.loading.set(false);
      },
    });
  }
}
