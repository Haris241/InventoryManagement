import { DatePipe } from '@angular/common';
import { Component, inject, signal, computed } from '@angular/core';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { DataLayerService } from '../../../services/data-layer.service';
import { BaseApiService } from '../../../services/base-api.service';
import { PlatformAdminClient } from '../../../Models/Admin.model';

@Component({
  selector: 'app-admin-client-list',
  imports: [DatePipe, TableModule, InputTextModule, FormsModule],
  templateUrl: './client-list.component.html',
  styleUrl: './client-list.component.css',
})
export class ClientListComponent {
  private api = inject(DataLayerService);
  private base = inject(BaseApiService);
  clients = signal<PlatformAdminClient[]>([]);
  query = signal('');
  loading = signal(false);
  filtered = computed(() => {
    const q = this.query().trim().toLocaleLowerCase();
    return q
      ? this.clients().filter((x) =>
          `${x.name} ${x.email} ${x.phoneNo}`.toLocaleLowerCase().includes(q),
        )
      : this.clients();
  });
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
